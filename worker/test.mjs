// node worker/test.mjs : checks the Worker against a fake Stripe (no network, no key).
import { checkout } from './cart.js';
import assert from 'node:assert/strict';
const links = [
  { id: 'plink_print', url: 'https://buy.stripe.com/print', metadata: { no: 'BPC-001' }, shipping_address_collection: { allowed_countries: ['US'] }, shipping_options: [{ shipping_rate: 'shr_8' }] },
  { id: 'plink_card', url: 'https://buy.stripe.com/card', metadata: { no: 'BPC-030' }, shipping_address_collection: { allowed_countries: ['US'] }, shipping_options: [] },
  { id: 'plink_framed', url: 'https://buy.stripe.com/framed', metadata: {}, shipping_address_collection: null, shipping_options: [] },
];
const items = { plink_print: 'price_60', plink_card: 'price_5', plink_framed: 'price_95' };
let created;
const fake = async (url, opts) => {
  const u = new URL(url);
  const ok = (d) => ({ ok: true, json: async () => d });
  if (u.pathname === '/v1/payment_links') return ok({ data: links, has_more: false });
  const m = u.pathname.match(/payment_links\/(\w+)\/line_items/);
  if (m) return ok({ data: [{ price: { id: items[m[1]] }, quantity: 1, adjustable_quantity: { enabled: true, maximum: 10 } }] });
  if (u.pathname === '/v1/checkout/sessions') { created = new URLSearchParams(opts.body); return ok({ url: 'https://checkout.stripe.com/c/pay/x' }); }
  throw new Error('unexpected ' + url);
};
const env = { STRIPE_KEY: 'rk_test' };

let [s, out] = await checkout({ items: [{ link: 'https://buy.stripe.com/print', qty: 1 }, { link: 'https://buy.stripe.com/card', qty: 3 }], back: 'https://backyardpress.club/prints/green-water.html' }, env, fake);
assert.equal(s, 200); assert.equal(out.url, 'https://checkout.stripe.com/c/pay/x');
assert.equal(created.get('line_items[0][price]'), 'price_60');
assert.equal(created.get('line_items[1][quantity]'), '3');
assert.equal(created.get('shipping_options[0][shipping_rate]'), 'shr_8');
assert.equal(created.get('cancel_url'), 'https://backyardpress.club/prints/green-water.html?cart=open');
assert.equal(created.get('metadata[items]'), 'BPC-001 BPC-030');

[s] = await checkout({ items: [{ link: 'https://buy.stripe.com/card', qty: 2 }] }, env, fake);
assert.equal(s, 200); assert.equal(created.get('shipping_options[0][shipping_rate]'), null);   // postcards only: free

[s] = await checkout({ items: [{ link: 'https://buy.stripe.com/framed', qty: 1 }] }, env, fake);
assert.equal(s, 400);
[s] = await checkout({ items: [{ link: 'https://buy.stripe.com/gone', qty: 1 }] }, env, fake);
assert.equal(s, 409);
[s] = await checkout({ items: [{ link: 'https://buy.stripe.com/card', qty: 11 }] }, env, fake);
assert.equal(s, 400);
[s] = await checkout({ items: [{ link: 'https://buy.stripe.com/card', qty: 6 }, { link: 'https://buy.stripe.com/card', qty: 6 }] }, env, fake);
assert.equal(s, 400);
[s] = await checkout({ items: [{ link: 'https://buy.stripe.com/card', qty: 1 }], back: 'https://evil.example/x' }, env, fake);
assert.equal(created.get('cancel_url'), 'https://backyardpress.club/?cart=open');
console.log('worker: all checks passed');
