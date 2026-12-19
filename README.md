# Backyard Press Club website

Plain HTML, CSS and JavaScript. No build step: open `index.html` in a browser to see it.

## Pages
- `index.html` — Shop: everything on sale, with filters. Click a print for the quick look.
- `catalog.html` — every edition, numbered BPC–001 onwards, list or grid.
- `printing.html` — riso printing services, file guide, ink picker, quote.
- `info.html` — who we are, shipping, returns, framing and care, contact. `about.html` redirects here.

## Adding a print
Everything comes from `assets/works.js`. Copy a block, fill it in, and:
1. Put photos in an `images/` folder and set `image`. Then run `python3 tools/build.py` (see below).
2. In Stripe, create a Payment Link for the print (Products → Payment Links), turn on "Let customers adjust quantity" and collect shipping address. Paste the link into `buy`.
3. When it sells out, set `status: "sold-out"`. It moves to the end of the shop, fades back, and stays in the catalog.

## Still to fill
Every `[bracketed]` item: titles, prices, paper, city, email, Instagram handle, and the margin size on the printing page.

## Generated files: `python3 tools/build.py`
Run this after changing `assets/works.js`, `print.html`, or any page's title or description.
It needs Python 3 with Pillow and Node. It rebuilds:
- `prints/<name>.html`: one page per print, so a link shared in a text or on Instagram shows that
  print's picture, title and price. `<name>` is the scan's file name (`images/green-water.jpg` →
  `prints/green-water.html`). The old `print.html?no=bpc-001` addresses still work.
- `images/og/`: the 1200 × 630 link-preview pictures (one per print, plus `site.jpg` for the other pages).
- `images/1200/` and `images/480/`: smaller copies of each scan for the shop and catalog, so phones
  don't download full scans. The print pages still show the full scan.
- the image sizes at the end of `works.js`, the link-preview block in each page's `<head>`,
  `sitemap.xml` and `robots.txt`.

## Visitor stats
The site counts visits with GoatCounter (free, no cookies, so no cookie banner). It counts page views,
each print's quick look, and clicks on Buy buttons. To turn it on:
1. Sign up at goatcounter.com and pick a code, e.g. `backyardpressclub` (the dashboard is then
   backyardpressclub.goatcounter.com).
2. Put the code in `BPC_GOATCOUNTER` in `assets/works.js`.

Connected Nov 29 to the `backyardpressclub` account: https://backyardpressclub.goatcounter.com
Visits from your own computer while testing locally aren't counted.

## Hosting
Any static host works (Netlify, Cloudflare Pages, GitHub Pages). Upload this folder as is.

## Publishing
GitHub Pages serves the `main` branch as is (Settings → Pages → Deploy from a branch → `main` / root). Every merge to `main` updates the live site in a minute or two.

## Email signup
The signup in the footer adds people to the free Mailchimp audience "Backyard Press Club" (free up to 500 contacts and 1,000 sends a month).
- It's single opt-in: no confirmation email. The first email anyone gets is one you send.
- The form address is `BPC_SIGNUP_FORM` in `assets/works.js` (Mailchimp → Audience → Signup forms → Embedded form shows it). Set it to "" to show "coming soon".
- See who signed up in Mailchimp under Audience → All contacts.
- Moved from Kit on Nov 29 (Kit's confirmation email landed in spam and didn't look like ours).

## Domain
The site lives at https://backyardpress.club (bought on Porkbun, Nov 29 2026). The old
jon-goldman.github.io/backyard-press-club address forwards there automatically.
- `CNAME` at the root holds the domain. Don't delete it, or GitHub Pages drops the domain.
- DNS at Porkbun: four `A` records for the bare domain (185.199.108.153, 185.199.109.153,
  185.199.110.153, 185.199.111.153), four `AAAA` records (2606:50c0:8000::153, 2606:50c0:8001::153,
  2606:50c0:8002::153, 2606:50c0:8003::153) and a `CNAME` for `www` pointing to `jon-goldman.github.io`.
- HTTPS: repo Settings → Pages → "Enforce HTTPS" is ticked.
- `SITE` at the top of `tools/build.py` is the domain, so link previews, the sitemap and search
  results use it. All links on the site are relative, so nothing else needs to change.

## Cart
Every print has **Buy now** (straight to its own Stripe Payment Link, as before) and **Add to cart** under it.
The cart lives in the visitor's browser. **Check out** sends the cart's Payment Links and quantities to a small
Cloudflare Worker (`worker/cart.js`), which reads the real prices from Stripe and opens one Stripe Checkout
for the whole order: one shipping charge ($8 if anything in it is a print, free for postcards only), US addresses.
New prints need nothing extra: once a print has a Payment Link in `works.js`, it can go in the cart.
Turning a Payment Link off in Stripe takes it out of the cart's checkout too. Framed prints stay Buy now only (pickup).

Until `BPC_CART_API` in `assets/works.js` is set, the site shows Buy now only.

Setting up the Worker (once, free plan):
1. Stripe → Developers → API keys → Create restricted key, named "Cart". Permissions: Checkout Sessions Write;
   Payment Links, Prices, Products, Shipping rates Read. Copy the `rk_live_...` key.
2. In this folder: `cd worker`, `npx wrangler login` (makes or signs in to a free Cloudflare account),
   `npx wrangler secret put STRIPE_KEY` (paste the key), `npx wrangler deploy`.
3. Wrangler prints the address, like `https://bpc-cart.<name>.workers.dev`. Put it in `BPC_CART_API` and merge.

`node worker/test.mjs` checks the Worker against a fake Stripe (no key needed).
Cart orders show in Stripe as Checkout payments with metadata `source: cart` and the catalog numbers.
