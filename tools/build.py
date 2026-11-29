#!/usr/bin/env python3
"""
Backyard Press Club: rebuild the generated files after changing assets/works.js or a page.

    python3 tools/build.py

Needs Python 3 with Pillow (pip install Pillow) and Node (to read works.js).
It is safe to run any number of times. It makes:

  images/1200/*.jpg, images/480/*.jpg  smaller copies of each scan for the shop and catalog
                                       (the number is the long side in pixels)
  images/og/*.jpg                      link-preview pictures (1200 × 630), one per print plus one for the site
  prints/<name>.html                   one page per print, copied from print.html with that print's
                                       title, description and preview picture in the <head>, so a link
                                       shared in a text or on Instagram shows the right print
  the link-preview block in the <head> of every other page (between the "link previews" comments)
  sitemap.xml and robots.txt
  the image sizes at the end of assets/works.js (so the page keeps room for each picture
  before it loads, which lets phones skip the pictures further down until they scroll)

When the domain is bought, change SITE below and run this again.
"""
import html
import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageFilter

SITE = 'https://jon-goldman.github.io/backyard-press-club/'
NAME = 'Backyard Press Club'

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

# Pages that are not for search results.
NOINDEX = {'404.html', 'thanks.html', 'print.html', 'catalogue.html'}
# Pictures on the site-wide link preview, left to right.
SITE_PREVIEW = ['BPC–001', 'BPC–002', 'BPC–008', 'BPC–004', 'BPC–014']


def load_works():
    js = ("global.window = {};"
          "require(" + json.dumps(os.path.join(ROOT, 'assets/works.js')) + ");"
          "console.log(JSON.stringify({works: window.BPC_WORKS, sets: window.BPC_SETS || []}));")
    out = subprocess.run(['node', '-e', js], check=True, capture_output=True, text=True).stdout
    data = json.loads(out)
    works = data['works']
    # Same rule as site.js: versions of one image are told apart by their inks.
    for w in works:
        same = sum(1 for x in works if x['title'] == w['title']) > 1
        if not w.get('colorway') and same and w.get('inks'):
            w['colorway'] = ' and '.join(w['inks'])
    return works, data['sets']


def slug(no):
    return re.sub(r'[^a-z0-9]+', '-', no.lower())


def page_name(w):
    """Same rule as pageName() in site.js: the scan's file name, else the catalog number."""
    m = re.search(r'([^/]+)\.[a-z]+$', w.get('image') or '', re.I)
    return m.group(1) if m else slug(w['no'])


def newer(src, dst):
    return not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)


def save_jpeg(im, path, quality=82):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.convert('RGB').save(path, 'JPEG', quality=quality, optimize=True, progressive=True)


# ---------- smaller copies ----------
def small_copies(works):
    made = 0
    for w in works:
        src = w.get('image') or ''
        m = re.match(r'^images/([^/]+\.jpe?g)$', src, re.I)
        if not m or not os.path.exists(src):
            continue
        for px in (1200, 480):
            dst = 'images/%d/%s' % (px, m.group(1))
            if not newer(src, dst):
                continue
            im = Image.open(src)
            k = px / max(im.size)
            if k < 1:
                im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            save_jpeg(im, dst, 78)
            made += 1
    return made


# ---------- link-preview pictures ----------
OG_W, OG_H = 1200, 630


def shadowed(canvas, im, x, y):
    """Paste a print with a soft shadow under it, like it is lying on white paper."""
    sh = Image.new('L', (im.width + 80, im.height + 80), 0)
    sh.paste(70, (40, 52, 40 + im.width, 40 + im.height))
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    dark = Image.new('RGB', sh.size, (17, 17, 17))
    canvas.paste(dark, (x - 40, y - 40), sh)
    canvas.paste(im.convert('RGB'), (x, y))


def og_for(w):
    src = w['image']
    dst = 'images/og/%s.jpg' % page_name(w)
    if not newer(src, dst) and not newer(__file__, dst):
        return dst
    im = Image.open(src)
    scale = min((OG_H - 110) / im.height, (OG_W - 160) / im.width)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    canvas = Image.new('RGB', (OG_W, OG_H), (255, 255, 255))
    shadowed(canvas, im, (OG_W - im.width) // 2, (OG_H - im.height) // 2 - 4)
    save_jpeg(canvas, dst)
    return dst


def og_site(works):
    dst = 'images/og/site.jpg'
    picks = [w for no in SITE_PREVIEW for w in works if w['no'] == no and w.get('image')]
    ims = [Image.open(w['image']) for w in picks]
    h = OG_H - 150
    ims = [im.resize((round(im.width * h / im.height), h), Image.LANCZOS) for im in ims]
    gap = 36
    total = sum(im.width for im in ims) + gap * (len(ims) - 1)
    if total > OG_W - 80:   # shrink the row to fit
        k = (OG_W - 80) / total
        ims = [im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS) for im in ims]
        gap = round(gap * k)
        total = sum(im.width for im in ims) + gap * (len(ims) - 1)
    canvas = Image.new('RGB', (OG_W, OG_H), (255, 255, 255))
    x = (OG_W - total) // 2
    for im in ims:
        shadowed(canvas, im, x, (OG_H - im.height) // 2 - 4)
        x += im.width + gap
    save_jpeg(canvas, dst)
    return dst


# ---------- <head> block ----------
START, END = '<!-- link previews (made by tools/build.py) -->', '<!-- /link previews -->'


def meta_block(title, desc, url, image, kind='website', extra=''):
    e = lambda s: html.escape(s, quote=True)
    lines = [
        START,
        '<link rel="canonical" href="%s">' % e(url),
        '<meta property="og:site_name" content="%s">' % NAME,
        '<meta property="og:type" content="%s">' % kind,
        '<meta property="og:title" content="%s">' % e(title),
        '<meta property="og:description" content="%s">' % e(desc),
        '<meta property="og:url" content="%s">' % e(url),
        '<meta property="og:image" content="%s">' % e(SITE + image),
        '<meta property="og:image:width" content="%d">' % OG_W,
        '<meta property="og:image:height" content="%d">' % OG_H,
        '<meta name="twitter:card" content="summary_large_image">',
    ]
    if extra:
        lines.append(extra)
    lines.append(END)
    return '\n'.join(lines)


def put_block(doc, block):
    if START in doc:
        return re.sub(re.escape(START) + r'.*?' + re.escape(END), lambda m: block, doc, flags=re.S)
    # First time: right after the description.
    return re.sub(r'(<meta name="description"[^>]*>\n)', lambda m: m.group(1) + block + '\n', doc, count=1)


def head_text(doc, pattern):
    m = re.search(pattern, doc)
    return html.unescape(m.group(1)) if m else ''


# ---------- print pages ----------
def describe(w):
    title = w['title'] + (', ' + w['colorway'] if w.get('colorway') else '')
    bits = [w.get('about', '').strip()]
    kind = 'Risograph ' + w['type'].lower()
    inks = w.get('inks') or []
    if inks:
        kind += ' in ' + (', '.join(inks[:-1]) + ' and ' + inks[-1] if len(inks) > 1 else inks[0])
    bits.append('%s, %s, %s.' % (kind, w['size'], 'sold out' if w.get('status') == 'sold-out' else w['price']))
    return title, ' '.join(b for b in bits if b)


def product_ld(w, title, desc, url):
    price = re.sub(r'[^0-9.]', '', w.get('price', ''))
    data = {
        '@context': 'https://schema.org', '@type': 'Product',
        'name': title, 'description': desc, 'url': url,
        'image': SITE + w['image'], 'sku': w['no'],
        'brand': {'@type': 'Brand', 'name': NAME},
    }
    if price:
        data['offers'] = {
            '@type': 'Offer', 'price': price, 'priceCurrency': 'USD', 'url': url,
            'availability': 'https://schema.org/' + ('SoldOut' if w.get('status') == 'sold-out' else 'InStock'),
        }
    return '<script type="application/ld+json">%s</script>' % json.dumps(data, ensure_ascii=False).replace('</', '<\\/')


def print_pages(works):
    tpl = open('print.html', encoding='utf-8').read()
    os.makedirs('prints', exist_ok=True)
    keep = set()
    for w in works:
        if not w.get('image'):
            continue
        name = page_name(w)
        keep.add(name + '.html')
        title, desc = describe(w)
        url = SITE + 'prints/%s.html' % name
        doc = tpl
        # Relative links resolve from the site root, as on print.html.
        doc = doc.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../">', 1)
        doc = re.sub(r'<title>.*?</title>', lambda m: '<title>%s · %s</title>' % (html.escape(title), NAME), doc, count=1)
        doc = re.sub(r'<meta name="description" content="[^"]*">',
                     lambda m: '<meta name="description" content="%s">' % html.escape(desc, quote=True), doc, count=1)
        doc = doc.replace('<meta name="robots" content="noindex">\n', '')
        doc = put_block(doc, meta_block(title + ' · ' + NAME, desc, url, og_for(w), 'product', product_ld(w, title, desc, url)))
        # The skip link would otherwise follow <base> back to the shop.
        doc = doc.replace('href="#main"', 'href="prints/%s.html#main"' % name)
        doc = doc.replace('data-print>', 'data-print data-no="%s">' % slug(w['no']), 1)
        doc = doc.replace('<!doctype html>', '<!doctype html>\n<!-- Made by tools/build.py from print.html. Edit print.html or assets/works.js, then run it again. -->', 1)
        with open('prints/' + name + '.html', 'w', encoding='utf-8') as f:
            f.write(doc)
    for f in os.listdir('prints'):
        if f.endswith('.html') and f not in keep:
            os.remove(os.path.join('prints', f))
    return sorted(keep)


# ---------- other pages ----------
def site_pages(works):
    site_img = og_site(works)
    pages = []
    for f in sorted(os.listdir('.')):
        if not f.endswith('.html') or f in ('catalogue.html', '404.html'):
            continue
        doc = open(f, encoding='utf-8').read()
        if 'http-equiv="refresh"' in doc:
            continue   # a page that only forwards to another one (e.g. about.html -> info.html)
        if f == 'print.html':
            # The page by number (print.html?no=…) stays for old links; search engines get prints/ instead.
            if '<meta name="robots"' not in doc:
                doc = doc.replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"', 1)
            open(f, 'w', encoding='utf-8').write(doc)
            continue
        title = head_text(doc, r'<title>(.*?)</title>') or NAME
        desc = head_text(doc, r'<meta name="description" content="([^"]*)"')
        url = SITE + ('' if f == 'index.html' else f)
        doc = put_block(doc, meta_block(title, desc, url, site_img))
        if f in NOINDEX and '<meta name="robots"' not in doc:
            doc = doc.replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"', 1)
        open(f, 'w', encoding='utf-8').write(doc)
        if f not in NOINDEX:
            pages.append(f)
    return pages


def sitemap(pages, prints):
    urls = [SITE + ('' if p == 'index.html' else p) for p in pages] + [SITE + 'prints/' + p for p in prints]
    body = ''.join('  <url><loc>%s</loc></url>\n' % html.escape(u) for u in urls)
    open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n'
                                   '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '</urlset>\n')
    open('robots.txt', 'w').write('User-agent: *\nAllow: /\n\nSitemap: %ssitemap.xml\n' % SITE)
    return len(urls)


# ---------- image sizes ----------
SZ_START, SZ_END = '/* Image sizes in pixels (made by tools/build.py, do not edit by hand) */', '/* /image sizes */'


def image_sizes(works):
    sizes = {}
    for w in works:
        src = w.get('image') or ''
        m = re.match(r'^images/([^/]+\.jpe?g)$', src, re.I)
        for path in ([src] + (['images/1200/' + m.group(1), 'images/480/' + m.group(1)] if m else [])):
            if path and os.path.exists(path):
                sizes[path] = list(Image.open(path).size)
    block = SZ_START + '\nwindow.BPC_IMAGE_SIZES = ' + json.dumps(sizes, indent=0).replace('\n', ' ').replace('[ ', '[').replace(' ]', ']') + ';\n' + SZ_END
    js = open('assets/works.js', encoding='utf-8').read()
    if SZ_START in js:
        js = re.sub(re.escape(SZ_START) + r'.*?' + re.escape(SZ_END), lambda m: block, js, flags=re.S)
    else:
        js = js.rstrip('\n') + '\n\n' + block + '\n'
    open('assets/works.js', 'w', encoding='utf-8').write(js)


def main():
    works, _sets = load_works()
    made = small_copies(works)
    image_sizes(works)
    prints = print_pages(works)
    pages = site_pages(works)
    n = sitemap(pages, prints)
    print('%d smaller copies made, %d print pages, %d pages in the sitemap.' % (made, len(prints), n))


if __name__ == '__main__':
    sys.exit(main())
