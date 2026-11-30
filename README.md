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
The signup in the footer posts to a free Kit form (kit.com, free up to 10,000 subscribers, no monthly fee).
1. Make a free Kit account, then Grow → Landing pages & forms → New → Form → Inline.
2. Copy the form's number from its embed code (`app.kit.com/forms/1234567/...`).
3. Paste it into `BPC_SIGNUP_FORM` in `assets/works.js`. Until then the form shows as "coming soon".

Connected Nov 28 to the Backyard Press Club Kit account, form 10253741. Kit sends each new subscriber a confirmation email; the subscriber list is in Kit under Grow → Subscribers.

## Your own domain
Once the domain is bought:
1. Add a file named `CNAME` at the root containing just the domain, e.g. `backyardpressclub.com`.
2. At the domain registrar, add four `A` records for the bare domain pointing to GitHub Pages
   (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a `CNAME` record
   for `www` pointing to `jon-goldman.github.io`.
3. In the repo, Settings → Pages → Custom domain, enter the domain, wait for the check, then tick "Enforce HTTPS".
4. Change `SITE` at the top of `tools/build.py` to the new address and run it, so link previews,
   the sitemap and search results use the domain.
All links on the site are relative, so nothing else needs to change.
