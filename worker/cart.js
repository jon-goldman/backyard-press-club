/* Backyard Press Club cart checkout (Cloudflare Worker, Dec 19 2026).

   The site's cart sends POST /checkout with { items: [{ link, qty }], back } where link is a print's
   Stripe Payment Link (the same one Buy now uses). This Worker:
     1. finds each link among the account's ACTIVE Payment Links (a link that's turned off can't be bought),
     2. reads its price from Stripe (never from the browser),
     3. opens one Stripe Checkout with everything, one shipping charge for the order
        ($8 if any item's own link charges shipping, otherwise free), US addresses, billing address required,
        same as the Payment Links,
     4. returns { url } for the browser to go to.
   Framed prints (pickup, no shipping address on their link) are refused: they stay Buy now only.

   Secret: STRIPE_KEY, a restricted key (Stripe → Developers → API keys → Create restricted key) with
   Checkout Sessions: Write, Payment Links: Read, Prices: Read, Products: Read, Shipping rates: Read. */

const SITE = 'https://backyardpress.club';
const ORIGINS = [SITE, 'https://www.backyardpress.club', 'https://jon-goldman.github.io'];
const MAX_QTY = 10;
const MAX_LINES = 30;

let linkCache = null; // { at, byUrl }
const itemsCache = new Map(); // payment link id -> { at, items }
const TTL = 5 * 60 * 1000;

function allowedOrigin(origin, env) {
  const extra = (env.EXTRA_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  return ORIGINS.includes(origin) || extra.includes(origin);
}

function json(body, status, cors) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors } });
}

function form(obj, prefix = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === 'object') form(v, key, out);
    else out.append(key, String(v));
  }
  return out;
}

async function stripe(env, method, path, params, fetchImpl = fetch) {
  const url = 'https://api.stripe.com/v1' + path + (method === 'GET' && params ? '?' + form(params) : '');
  const res = await fetchImpl(url, {
    method,
    headers: { Authorization: `Bearer ${env.STRIPE_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: method === 'GET' ? undefined : form(params || {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data.error && data.error.message) || `Stripe ${res.status}`);
  return data;
}

async function activeLinks(env, f) {
  if (linkCache && Date.now() - linkCache.at < TTL) return linkCache.byUrl;
  const byUrl = new Map();
  let after;
  for (let page = 0; page < 10; page++) {
    const list = await stripe(env, 'GET', '/payment_links', { active: 'true', limit: 100, starting_after: after }, f);
    for (const l of list.data) byUrl.set(l.url, l);
    if (!list.has_more || !list.data.length) break;
    after = list.data[list.data.length - 1].id;
  }
  linkCache = { at: Date.now(), byUrl };
  return byUrl;
}

async function lineItems(env, id, f) {
  const hit = itemsCache.get(id);
  if (hit && Date.now() - hit.at < TTL) return hit.items;
  const list = await stripe(env, 'GET', `/payment_links/${id}/line_items`, { limit: 20 }, f);
  itemsCache.set(id, { at: Date.now(), items: list.data });
  return list.data;
}

function backUrl(back) {
  try {
    const u = new URL(back);
    if (u.origin !== SITE) return SITE + '/?cart=open';
    u.hash = '';
    u.searchParams.set('cart', 'open');
    return u.toString();
  } catch (e) {
    return SITE + '/?cart=open';
  }
}

export async function checkout(body, env, f = fetch) {
  const items = Array.isArray(body && body.items) ? body.items : [];
  if (!items.length) return [400, { error: 'Your cart is empty.' }];
  if (items.length > MAX_LINES) return [400, { error: 'Too many items in one order.' }];

  const links = await activeLinks(env, f);
  const lines = new Map(); // price id -> { quantity, max }
  let shippingRate = null;
  const nos = [];

  for (const it of items) {
    const qty = Math.floor(Number(it && it.qty));
    if (!(qty >= 1 && qty <= MAX_QTY)) return [400, { error: 'A quantity in your cart is not between 1 and 10.' }];
    const link = links.get(String(it.link || ''));
    if (!link) return [409, { error: 'Something in your cart just sold out. Remove it and try again.', link: it.link }];
    if (!link.shipping_address_collection) return [400, { error: 'Framed prints are pickup only. Buy them on their own.' }];
    if (link.metadata && link.metadata.no) nos.push(link.metadata.no);
    if (!shippingRate && link.shipping_options && link.shipping_options.length) shippingRate = link.shipping_options[0].shipping_rate;
    for (const li of await lineItems(env, link.id, f)) {
      const price = li.price.id;
      const cap = (li.adjustable_quantity && li.adjustable_quantity.enabled && li.adjustable_quantity.maximum) || MAX_QTY;
      const prev = lines.get(price) || { quantity: 0, max: cap };
      prev.quantity += qty * (li.quantity || 1);
      if (prev.quantity > prev.max) return [400, { error: `We can sell at most ${prev.max} of one print per order.` }];
      lines.set(price, prev);
    }
  }

  const params = {
    mode: 'payment',
    line_items: [...lines].map(([price, l]) => ({
      price,
      quantity: l.quantity,
      adjustable_quantity: { enabled: true, minimum: 0, maximum: l.max },
    })),
    billing_address_collection: 'required',
    shipping_address_collection: { allowed_countries: ['US'] },
    success_url: SITE + '/thanks.html?paid=cart',
    cancel_url: backUrl(body.back),
    metadata: { source: 'cart', items: nos.join(' ').slice(0, 500) },
  };
  if (shippingRate) params.shipping_options = [{ shipping_rate: shippingRate }];
  const session = await stripe(env, 'POST', '/checkout/sessions', params, f);
  return [200, { url: session.url }];
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = allowedOrigin(origin, env)
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' }
      : { Vary: 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const path = new URL(req.url).pathname;
    if (req.method !== 'POST' || path !== '/checkout') return json({ error: 'Not found' }, 404, cors);
    if (!allowedOrigin(origin, env)) return json({ error: 'Not allowed' }, 403, cors);
    let body;
    try { body = await req.json(); } catch (e) { return json({ error: 'Bad request' }, 400, cors); }
    try {
      const [status, out] = await checkout(body, env);
      return json(out, status, cors);
    } catch (e) {
      console.log('checkout failed', e && e.message);
      return json({ error: '' }, 502, cors);
    }
  },
};
