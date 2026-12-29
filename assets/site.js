/* Backyard Press Club — shared page behaviour.
   Reads window.BPC_WORKS and window.BPC_INKS from works.js. */
(function () {
  'use strict';

  var WORKS = window.BPC_WORKS || [];
  // Versions of one image (same title) are told apart by their inks, e.g. "Kelly Green and Teal".
  WORKS.forEach(function (w) {
    var same = WORKS.filter(function (x) { return x.title === w.title; }).length > 1;
    if (!w.colorway && same && w.inks.length) w.colorway = w.inks.join(' and ');
  });
  var INKS = window.BPC_INKS || {};

  function editionText(w) {
    return w.edition ? esc(w.edition) + ', signed and numbered' : 'Open run, unsigned';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hex(name) { return INKS[name] || '#3d3b38'; }
  function slug(no) { return String(no).toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function store(key, val) {
    try {
      if (val === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  /* Until a photo exists, each work is shown as a two-ink sketch.
     The layout varies by catalog position so the grid doesn't repeat. */
  var LAYOUTS = [
    ['left:9%;top:9%;width:58%;height:62%', 'right:9%;bottom:9%;width:56%;height:52%;border-radius:50%'],
    ['left:10%;top:16%;width:58%;aspect-ratio:1;border-radius:50%', 'right:10%;top:34%;width:58%;aspect-ratio:1;border-radius:50%'],
    ['left:9%;top:10%;right:9%;height:38%', 'left:9%;bottom:10%;right:9%;height:52%;clip-path:polygon(0 100%,50% 0,100% 100%)'],
    ['left:12%;top:9%;width:34%;bottom:9%', 'right:12%;top:20%;width:52%;height:60%;border-radius:999px 999px 0 0']
  ];

  function sheet(w, i, opts) {
    opts = opts || {};
    var inner = '';
    if (w.image) {
      inner += '<img src="' + esc(sized(w.image, 480)) + '"' + dims(sized(w.image, 480)) + ' alt="" loading="lazy" decoding="async">';
    } else {
      var L = LAYOUTS[i % LAYOUTS.length];
      inner += '<span class="shape s1" style="' + L[0] + ';background:' + hex(w.inks[0]) + '"></span>';
      if (w.inks[1]) inner += '<span class="shape s2" style="' + L[1] + ';background:' + hex(w.inks[1]) + '"></span>';
    }
    inner += '<span class="grain"></span>';
    return '<span class="sheet" aria-hidden="true">' + inner + '</span>';
  }

  // Smaller copies of each scan (made by tools/build.py; the folder is the long side in px) for the shop and catalog, so phones
  // don't download the full 1600px scan for a thumbnail. The print page and quick look keep the full scan.
  function sized(src, px) {
    var m = String(src).match(/^images\/([^/]+\.jpe?g)$/i);
    return m ? 'images/' + px + '/' + m[1] : src;
  }
  // Width and height from works.js, so the page keeps room for a picture before it loads.
  function dims(src) {
    var d = (window.BPC_IMAGE_SIZES || {})[src];
    return d ? ' width="' + d[0] + '" height="' + d[1] + '" style="--ar:' + (d[0] / d[1]).toFixed(4) + '"' : '';
  }
  // If a smaller copy hasn't been made yet, fall back to the full scan.
  document.addEventListener('error', function (e) {
    var im = e.target;
    if (im.tagName !== 'IMG') return;
    var full = String(im.getAttribute('src')).replace(/^images\/(480|1200)\//, 'images/');
    if (full !== im.getAttribute('src')) im.src = full;
  }, true);

  function inksText(w) { return w.inks.length ? w.inks.join(', ') : '[Inks]'; }

  // A real photo of the print, shown whole. On hover it lifts slightly off the mat.
  function photo(w, opts) {
    var src = opts && opts.full ? w.image : sized(w.image, 1200);
    return '<span class="photo" aria-hidden="true"><img src="' + esc(src) + '"' + dims(src) + ' alt="" loading="lazy" decoding="async"></span>';
  }
  function picture(w, i, opts) { return w.image ? photo(w, opts) : sheet(w, i, opts); }

  function dots(w) {
    return '<span class="dots" aria-hidden="true">' + w.inks.map(function (n) {
      return '<i style="background:' + hex(n) + '"></i>';
    }).join('') + '</span>';
  }

  // Sold out is set by hand in works.js (status: "sold-out"); there are no stock counts.
  function isSold(w) { return w.status === 'sold-out'; }
  // Preorder (Nov 29, Jon): for sale before the run is printed. Set by hand in works.js (status: "preorder").
  function isPre(w) { return w.status === 'preorder'; }
  function statusLabel(w) {
    if (isSold(w)) return '<span class="status">Sold out</span>';
    if (isPre(w)) return '<span class="status">Preorder</span>';
    return '';
  }

  /* ---------- Quick look ---------- */
  var dialog = null;
  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'quick';
    dialog.setAttribute('aria-labelledby', 'ql-title');
    document.body.appendChild(dialog);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();           // click on the backdrop
      if (e.target.closest('[data-close]')) dialog.close();
    });
    dialog.addEventListener('close', function () {
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    });
    return dialog;
  }

  // Formats (Nov 28, Jon approved): one page per artwork, with a picker when it comes in more
  // than one format (Print, Postcard, Framed). Each format has its own Stripe Payment Link.
  //   w.buy / w.price / w.size   the work's own format (its type: Print or Postcard)
  //   w.framed / w.buyFramed     framed, pickup in Brooklyn
  //   w.alsoAs                   more formats, e.g. [{ label: 'Postcard', size: '4 × 6 in', price: '$8', buy: '' }]
  function formatsOf(w) {
    var out = [{ label: w.type, size: w.size, price: w.price, buy: w.buy, ship: true }];
    (w.alsoAs || []).forEach(function (f) { out.push({ label: f.label, size: f.size, price: f.price, buy: f.buy, ship: true }); });
    out.forEach(function (f) { f.freeShip = f.label === 'Postcard'; });   // postcard links charge no shipping
    if (w.framed) out.push({ label: 'Framed', size: 'Pickup in Brooklyn', price: w.framed, buy: w.buyFramed, ship: false });
    out.forEach(function (f) { f.pre = isPre(w); });
    return out;
  }
  function hasPostcard(w) { return formatsOf(w).some(function (f) { return f.label === 'Postcard'; }); }
  function pricesText(w) {
    var f = formatsOf(w);
    if (f.length === 1) return esc(f[0].price);
    return f.map(function (x) { return esc(x.label) + ' ' + esc(x.price); }).join(' · ');
  }
  function buyNote(f) {
    if (!f.buy) return f.pre ? 'Not printed yet. Preorders open soon.' : 'Checkout opens soon.';
    return (f.pre ? 'Not printed yet. Ships after our next print run. ' : '') + (!f.ship ? 'Pickup in Brooklyn.' : f.freeShip ? 'Free US shipping.' : '$8 flat shipping in the US.') + ' Checkout by Stripe.';
  }
  // Buy now + Add to cart (Jon, Dec 19): Buy now is the solid button and goes straight to Stripe
  // (the item's own Payment Link, as before). Add to cart is the outlined one under it.
  function buyButton(f) {
    if (!f.buy) return '<div class="buy-acts" data-buy><span class="btn" aria-disabled="true">' + (f.pre ? 'Preorder' : 'Buy now') + ' · ' + esc(f.price) + '</span></div>';
    return '<div class="buy-acts" data-buy>' +
      '<a class="btn" href="' + esc(f.buy) + '" rel="noopener">' + (f.pre ? 'Preorder now' : 'Buy now') + ' · ' + esc(f.price) + '</a>' +
      (cartOn() && f.ship ? addButton(f.buy) : '') +
    '</div>';
  }
  // What the buy box offers: the work's formats, then the set it belongs to (if any),
  // so a postcard's page can sell the card or the whole set from one picker.
  function setOf(w) { return (window.BPC_SETS || []).filter(function (x) { return x.items.indexOf(w.no) !== -1; })[0]; }
  function optionsOf(w) {
    var out = formatsOf(w), set = setOf(w);
    if (set) out.push({ label: set.title, size: 'All ' + set.items.length + ', one of each', price: set.price, buy: set.buy, ship: true, freeShip: set.shipping !== 'flat' });
    return out;
  }
  function buyButtons(w, sold, soldNote) {
    if (sold) return '<span class="btn" aria-disabled="true">Sold out</span>' + (soldNote ? '<span class="mono mute">' + esc(soldNote) + '</span>' : '');
    var fs = optionsOf(w);
    var picker = fs.length > 1
      ? '<fieldset class="fmt"><legend class="mono mute">Format</legend>' + fs.map(function (f, k) {
          return '<label class="fmt-opt"><input type="radio" name="fmt-' + slug(w.no) + '" value="' + k + '"' + (k === 0 ? ' checked' : '') + '>' +
            '<span><strong>' + esc(f.label) + '</strong> <span class="mute">' + esc(f.size) + '</span></span><span class="fmt-p">' + esc(f.price) + '</span></label>';
        }).join('') + '</fieldset>'
      : '';
    return '<div class="fmt-box" data-fmt-box="' + WORKS.indexOf(w) + '">' + picker + buyButton(fs[0]) +
      '<span class="mono mute" data-buy-note>' + buyNote(fs[0]) + '</span>' +
    '</div>';
  }
  document.addEventListener('change', function (e) {
    var r = e.target.closest('.fmt input[type="radio"]');
    if (!r) return;
    var box = r.closest('[data-fmt-box]');
    var f = optionsOf(WORKS[Number(box.getAttribute('data-fmt-box'))])[Number(r.value)];
    box.querySelector('[data-buy]').outerHTML = buyButton(f);
    box.querySelector('[data-buy-note]').textContent = buyNote(f);
  });

  /* ---------- Cart (Jon, Dec 19) ----------
     Add to cart keeps a list in this browser (localStorage). Check out sends the list of Payment Links
     and quantities to a small Cloudflare Worker (worker/cart.js), which looks up the real prices in
     Stripe and opens one Stripe Checkout for everything. Until BPC_CART_API in works.js is set,
     Add to cart and the cart stay hidden and the site works as before (Buy now only).
     Following NN/g and Baymard: a count in the header, a cart panel that stays open until closed
     (it shows what was just added), "Add another" once something is in the cart, never a disabled button. */
  var CART_KEY = 'bpc-cart';
  function cartApi() { return window.BPC_CART_API || ''; }
  function cartOn() { return !!cartApi(); }
  function cents(price) { var m = String(price).match(/[\d.]+/); return m ? Math.round(parseFloat(m[0]) * 100) : 0; }
  function money(c) { return '$' + (c % 100 ? (c / 100).toFixed(2) : String(c / 100)); }
  // Everything that can go in the cart, by its Payment Link: shipped formats of every work, and the sets.
  // Framed prints are pickup only, so they stay Buy now only.
  var cartIndexCache = null;
  function cartIndex() {
    if (cartIndexCache) return cartIndexCache;
    var idx = {};
    WORKS.forEach(function (w) {
      formatsOf(w).forEach(function (f) {
        if (!f.buy || !f.ship || isSold(w)) return;
        idx[f.buy] = { title: w.title, sub: [w.colorway, f.label].filter(Boolean).join(' · '),
          price: cents(f.price), img: w.image ? sized(w.image, 480) : '', href: pageUrl(w), flat: !f.freeShip, pre: f.pre };
      });
    });
    (window.BPC_SETS || []).forEach(function (set) {
      if (!set.buy) return;
      var first = WORKS.filter(function (w) { return w.no === set.items[0]; })[0];
      idx[set.buy] = { title: set.title, sub: set.items.length + ' ' + (set.unit || 'postcards'), price: cents(set.price),
        img: first && first.image ? sized(first.image, 480) : '', href: 'index.html#' + set.id, flat: set.shipping === 'flat' };
    });
    return (cartIndexCache = idx);
  }
  // The cart keeps only links and quantities; names and prices come from works.js each time,
  // so a price change or a sold-out print can't linger in someone's cart.
  function cartLoad() {
    var c; try { c = JSON.parse(store(CART_KEY) || '[]'); } catch (e) { c = []; }
    var idx = cartIndex();
    var out = [], at = {};
    (Array.isArray(c) ? c : []).forEach(function (it) {
      if (!it || !idx[it.link] || !(it.qty > 0)) return;
      if (at[it.link]) at[it.link].qty = Math.min(10, at[it.link].qty + Math.floor(it.qty));
      else out.push(at[it.link] = { link: it.link, qty: Math.min(10, Math.floor(it.qty)) });
    });
    return out;
  }
  function cartSave(c) { store(CART_KEY, JSON.stringify(c)); cartRefresh(); }
  function cartCount(c) { return (c || cartLoad()).reduce(function (n, it) { return n + it.qty; }, 0); }
  function inCart(link) { var it = cartLoad().filter(function (x) { return x.link === link; })[0]; return it ? it.qty : 0; }
  function cartAdd(link) {
    var c = cartLoad(), it = c.filter(function (x) { return x.link === link; })[0];
    if (it) it.qty = Math.min(10, it.qty + 1); else c.push({ link: link, qty: 1 });
    cartSave(c);
    var i = cartIndex()[link];
    countEvent('add-to-cart', 'Add to cart: ' + (i ? i.title + (i.sub ? ', ' + i.sub : '') : link));
  }
  function addButton(link) {
    var n = inCart(link);
    return '<button type="button" class="btn btn-line" data-add="' + esc(link) + '">' + (n ? 'Add another' : 'Add to cart') + '</button>' +
      (n ? '<span class="in-cart">' + n + ' in your cart · <button type="button" class="linkish" data-open-cart>View cart</button></span>' : '');
  }
  function setButtons(set) {
    if (!set.buy) return '<span class="btn" aria-disabled="true">Buy the set · ' + esc(set.price) + '</span>';
    return '<div class="buy-acts"><a class="btn" href="' + esc(set.buy) + '" rel="noopener">Buy the set now · ' + esc(set.price) + '</a>' +
      (cartOn() ? addButton(set.buy) : '') + '</div>';
  }
  // Redraw every Add to cart button on the page and the count in the header.
  function cartRefresh() {
    document.querySelectorAll('[data-add]').forEach(function (b) {
      var box = b.parentNode, note = box.querySelector('.in-cart');
      if (note) note.remove();
      b.insertAdjacentHTML('afterend', addButton(b.getAttribute('data-add')));
      b.remove();
    });
    var n = cartCount();
    document.querySelectorAll('[data-cart-btn]').forEach(function (b) {
      b.hidden = !n;
      b.innerHTML = 'Cart <span class="cart-n">' + n + '</span>';
      b.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items'));
    });
    if (cartPanel && cartPanel.open) cartDraw();
  }

  var cartPanel = null, cartJustAdded = '';
  function cartDraw() {
    var c = cartLoad(), idx = cartIndex();
    var sub = c.reduce(function (t, it) { return t + idx[it.link].price * it.qty; }, 0);
    var flat = c.some(function (it) { return idx[it.link].flat; });
    var ship = flat ? 800 : 0;
    var added = cartJustAdded && idx[cartJustAdded];
    cartPanel.innerHTML =
      '<div class="cart-in">' +
        '<div class="cart-top"><h2 class="display" id="cart-title" tabindex="-1" autofocus>Cart</h2>' +
        '<button type="button" class="close" data-close>Close</button></div>' +
        (added ? '<p class="cart-added" role="status">Added ' + esc(added.title) + '.</p>' : '') +
        (!c.length ? '<p class="cart-empty">Your cart is empty.</p><a class="link-under" href="index.html">Shop</a>' :
        '<ul class="cart-list">' + c.map(function (it) {
          var i = idx[it.link];
          return '<li class="cart-item">' +
            '<a class="cart-pic" href="' + esc(i.href) + '">' + (i.img ? '<img src="' + esc(i.img) + '" alt="">' : '') + '</a>' +
            '<div class="cart-txt"><a class="cart-name" href="' + esc(i.href) + '">' + esc(i.title) + '</a>' +
              (i.sub ? '<span class="mute">' + esc(i.sub) + '</span>' : '') +
              (i.pre ? '<span class="mute">Preorder, ships after our next print run</span>' : '') +
              '<div class="qty" role="group" aria-label="Quantity of ' + esc(i.title) + '">' +
                '<button type="button" data-qty="-1" data-link="' + esc(it.link) + '" aria-label="One fewer">−</button>' +
                '<span aria-live="polite">' + it.qty + '</span>' +
                '<button type="button" data-qty="1" data-link="' + esc(it.link) + '" aria-label="One more"' + (it.qty >= 10 ? ' disabled' : '') + '>+</button>' +
              '</div>' +
              '<button type="button" class="linkish cart-rm" data-rm="' + esc(it.link) + '">Remove</button>' +
            '</div>' +
            '<span class="cart-p">' + money(i.price * it.qty) + '</span>' +
          '</li>';
        }).join('') + '</ul>' +
        '<dl class="cart-sum">' +
          '<dt>Subtotal</dt><dd>' + money(sub) + '</dd>' +
          '<dt>Shipping</dt><dd>' + (ship ? money(ship) + ' flat, US' : 'Free, US') + '</dd>' +
          '<dt class="cart-total">Total</dt><dd class="cart-total">' + money(sub + ship) + '</dd>' +
        '</dl>' +
        '<button type="button" class="btn cart-go" data-checkout>Check out · ' + money(sub + ship) + '</button>' +
        '<p class="cart-note mute" data-cart-msg>Checkout by Stripe. One shipping charge for the whole order.</p>' +
        '<button type="button" class="linkish cart-keep" data-close>Keep shopping</button>') +
      '</div>';
  }
  function cartOpen(added) {
    if (!cartPanel) {
      cartPanel = document.createElement('dialog');
      cartPanel.className = 'cart';
      cartPanel.setAttribute('aria-labelledby', 'cart-title');
      document.body.appendChild(cartPanel);
      cartPanel.addEventListener('click', function (e) {
        if (e.target === cartPanel || e.target.closest('[data-close]')) { cartPanel.close(); return; }
        var q = e.target.closest('[data-qty]'), rm = e.target.closest('[data-rm]');
        if (q || rm) {
          var link = (q || rm).getAttribute(q ? 'data-link' : 'data-rm'), c = cartLoad();
          c = c.map(function (it) { if (it.link === link) it.qty = rm ? 0 : Math.min(10, it.qty + Number(q.getAttribute('data-qty'))); return it; })
               .filter(function (it) { return it.qty > 0; });
          cartJustAdded = '';
          cartSave(c);
        }
        if (e.target.closest('[data-checkout]')) cartCheckout(e.target.closest('[data-checkout]'));
      });
    }
    cartJustAdded = added || '';
    cartDraw();
    if (dialog && dialog.open) dialog.close();
    if (!cartPanel.open) cartPanel.showModal();
  }
  function cartCheckout(btn) {
    var c = cartLoad(), msg = cartPanel.querySelector('[data-cart-msg]');
    if (!c.length) return;
    btn.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.textContent = 'Opening checkout…';
    countEvent('cart-checkout', 'Cart checkout: ' + cartCount(c) + ' items');
    fetch(cartApi().replace(/\/$/, '') + '/checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: c, back: location.href.split('#')[0] })
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j.url) { location.href = res.j.url; return; }
        throw new Error(res.j && res.j.error || 'failed');
      })
      .catch(function (err) {
        btn.disabled = false; btn.removeAttribute('aria-busy');
        btn.textContent = 'Check out';
        msg.textContent = (err && err.message && err.message !== 'failed' && err.message.indexOf('fetch') === -1 ? err.message + ' ' : '') +
          'Checkout didn\'t open. Try again, or use Buy now on each print.';
        msg.classList.add('cart-err');
      });
  }
  document.addEventListener('click', function (e) {
    var add = e.target.closest && e.target.closest('[data-add]');
    if (add) { cartAdd(add.getAttribute('data-add')); cartOpen(add.getAttribute('data-add')); return; }
    if (e.target.closest && e.target.closest('[data-open-cart], [data-cart-btn]')) cartOpen();
  });
  // The header count: after the page names on computers, left of the menu icon on phones. Hidden while empty.
  function cartHeader() {
    if (!cartOn()) return;
    var bar = document.querySelector('.site-header .bar'), brand = bar && bar.querySelector('.brand');
    if (!brand) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'cart-btn'; b.setAttribute('data-cart-btn', ''); b.hidden = true;
    brand.insertAdjacentElement('afterend', b);
    var q = new URLSearchParams(location.search);
    if (q.get('paid') === 'cart') store(CART_KEY, '[]');           // back from a paid cart checkout
    cartRefresh();
    if (q.get('cart') === 'open' && cartCount()) cartOpen();       // back from Stripe without paying
    window.addEventListener('storage', function (e) { if (e.key === CART_KEY) cartRefresh(); });  // other tabs
  }

  function openQuick(idx) {
    var w = WORKS[idx];
    if (!w) return;
    var d = ensureDialog();
    var sold = isSold(w);
    var buy = buyButtons(w, sold, '');
    var size = esc(w.size) + (w.pages ? ' · ' + esc(w.pages) : '');
    d.innerHTML =
      '<div class="ql">' +
        '<div class="pic' + (w.image ? ' has-photo' : '') + '">' + picture(w, idx, { noDetail: true, full: true }) + '</div>' +
        '<div class="body">' +
          '<div class="top"><span class="mono mute">' + esc(w.no) + ' · ' + esc(w.type) + '</span>' +
          '<button type="button" class="close" data-close>Close</button></div>' +
          '<h2 class="display" id="ql-title">' + esc(w.title) + (w.colorway ? ' <span class="by">' + esc(w.colorway) + '</span>' : '') + '</h2>' +
          '<p>' + esc(w.about) + '</p>' +
          '<dl>' +
            '<dt>Inks</dt><dd>' + (w.inks.length ? w.inks.map(function (n) {
              return '<span class="ink"><i style="background:' + hex(n) + '" aria-hidden="true"></i>' + esc(n) + '</span>';
            }).join('') : '[Inks]') + '</dd>' +
            '<dt>Size</dt><dd>' + size + '</dd>' +
            '<dt>Paper</dt><dd>' + esc(w.paper) + '</dd>' +
            (w.edition === '?' ? '<dt>Year</dt><dd>' + esc(w.year) + '</dd>' : '<dt>Edition</dt><dd>' + editionText(w) + ' · ' + esc(w.year) + '</dd>') +
            (optionsOf(w).length > 1 ? '' : '<dt>Price</dt><dd>' + pricesText(w) + '</dd>') +
          '</dl>' +
          '<div class="buy">' + buy + '<a class="more" href="' + pageUrl(w) + '">See the full page</a></div>' +
        '</div>' +
      '</div>';
    if (!d.open) d.showModal();
    history.replaceState(null, '', '#' + slug(w.no));
    countEvent('quick-look-' + pageName(w), 'Quick look: ' + w.title + (w.colorway ? ', ' + w.colorway : ''));
  }

  function bindQuick(root) {
    root.addEventListener('click', function (e) {
      var el = e.target.closest('[data-work]');
      if (el) openQuick(Number(el.getAttribute('data-work')));
      var st = e.target.closest('[data-set]');
      if (st) openSet(st.getAttribute('data-set'));
    });
  }

  // Quick look for a set (computer shop, Dec 18): its cards, what is in it, one buy button.
  function openSet(id) {
    var set = (window.BPC_SETS || []).filter(function (x) { return x.id === id; })[0];
    if (!set) return;
    var items = set.items.map(function (no) { return WORKS.filter(function (w) { return w.no === no; })[0]; }).filter(Boolean);
    var d = ensureDialog();
    d.innerHTML =
      '<div class="ql">' +
        '<div class="pic set-pic"><span class="set-mosaic" style="--n:' + Math.min(3, items.length) + '">' + items.map(function (w) {
          return '<img src="' + esc(sized(w.image, 480)) + '" alt="' + esc(w.title) + '">';
        }).join('') + '</span></div>' +
        '<div class="body">' +
          '<div class="top"><span class="mono mute">Set · ' + items.length + ' ' + esc(set.unit || 'postcards') + '</span>' +
          '<button type="button" class="close" data-close>Close</button></div>' +
          '<h2 class="display" id="ql-title">' + esc(set.title) + '</h2>' +
          '<p>' + esc(set.about) + '</p>' +
          '<dl><dt>In it</dt><dd class="set-in-list">' + items.map(function (w) {
            return '<a href="' + pageUrl(w) + '">' + esc(w.title) + '</a>';
          }).join(', ') + '</dd><dt>Price</dt><dd>' + esc(set.price) + '</dd></dl>' +
          '<div class="buy">' + setButtons(set) +
          '<span class="mono mute">' + (set.shipping === 'flat' ? '$8 flat shipping in the US.' : 'Free US shipping.') + (set.buy ? ' Checkout by Stripe.' : ' Checkout opens soon.') + '</span></div>' +
        '</div>' +
      '</div>';
    if (!d.open) d.showModal();
    history.replaceState(null, '', '#' + set.id);
  }

  function openFromHash() {
    var h = location.hash.slice(1);
    if (!h || /-print$/.test(h)) return;
    for (var i = 0; i < WORKS.length; i++) if (slug(WORKS[i].no) === h) { openQuick(i); return; }
  }

  // The mat follows the real format, so size reads at a glance.
  function format(w) {
    var s = String(w.size).toUpperCase();
    if (/A2|A1/.test(s)) return 'large';
    if (/A4/.test(s)) return 'landscape';
    if (/A5|A6/.test(s)) return 'small';
    return 'tall';
  }

  // Long side of the paper over 17 in (the largest sheet), for drawing prints to scale.
  function scaleOf(w) {
    var m = String(w.size).match(/([\d.]+)\s*[×x]\s*([\d.]+)\s*in/);
    if (!m) return 1;
    // Softened so a postcard still reads as a picture: 4 × 6 in draws at about 0.55, 11 × 17 at 1.
    var r = Math.min(1, Math.max(+m[1], +m[2]) / 17);
    return (.3 + .7 * r).toFixed(2);
  }

  /* ---------- Shop (Dec 17 redesign, Jon picked list layout 1) ----------
     One list of titles in three groups: Prints, Postcards, Sets. Works that share a title
     (the Tree colorways) fold into one row that opens to show each colorway.
     Small thumbnails sit to the right of each title, all at the same scale (Jon: not to the left).
     Above the list, the best prints edge to edge, one at a time (see lead below). */
  function inchesOf(w) {
    var m = String(w.size).match(/([\d.]+)\s*[×x]\s*([\d.]+)/);
    return m ? [+m[1], +m[2]] : [8, 10];
  }
  // A thumbnail the height of a capital letter, in the print's own shape (Jon, Dec 17: "word size").
  // Sized in em, so it follows the title. Landscape ones get a little more height so they don't look tiny.
  function thumb(w) {
    var d = inchesOf(w), k = d[1] >= d[0] ? .76 : .76 * 1.25 * d[1] / d[0];
    return '<span class="th" style="--th:' + k.toFixed(3) + 'em;--tw:' + (k * d[0] / d[1]).toFixed(3) + 'em">' +
      (w.image ? '<img src="' + esc(sized(w.image, 480)) + '" alt="" loading="lazy" decoding="async">' : '') + '</span>';
  }
  // The title with its thumbnails after the last word, kept together so they wrap as one.
  function titled(title, ws, cls) {
    var words = String(title).split(' '), last = words.pop();
    return '<span class="' + cls + '">' + (words.length ? esc(words.join(' ')) + ' ' : '') +
      '<span class="nw">' + esc(last) + '<span class="ths">' + ws.map(thumb).join('') + '</span></span></span>';
  }
  function availability(w) { return isSold(w) ? 'Sold out' : 'Available'; }

  // The opening (Jon, Dec 18): the best prints edge to edge, cropped tall, one at a time; swipe for the next.
  // Which prints, in order: BPC_LEAD in works.js.
  function lead(root, ws) {
    var box = root.querySelector('[data-lead]');
    if (!box || !ws.length) return;
    box.innerHTML =
      '<div class="lead-track" data-track tabindex="0" aria-label="Featured prints, swipe or use the arrow keys">' + ws.map(function (w, k) {
        return '<a class="lead-slide" href="' + pageUrl(w) + '">' +
          '<img src="' + esc(w.image) + '" alt="' + esc(w.title + (w.colorway ? ', ' + w.colorway : '')) + '"' + (k ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async">' +
          '<span class="lead-cap">' + esc(w.title) + ' · ' + (isSold(w) ? 'Sold out' : esc(w.price)) + '</span>' +
          '<span class="lead-no mono">' + (k + 1) + '/' + ws.length + '</span></a>';
      }).join('') + '</div>' +
      '<button type="button" class="lead-step prev" data-step="-1" aria-label="Previous print">←</button>' +
      '<button type="button" class="lead-step next" data-step="1" aria-label="Next print">→</button>';
    var track = box.querySelector('[data-track]');
    function step(d) {
      var w = track.querySelector('.lead-slide').getBoundingClientRect().width;
      var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollBy({ left: d * w, behavior: still ? 'auto' : 'smooth' });
    }
    box.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () { step(Number(b.getAttribute('data-step'))); });
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
  }

  function shop(root) {
    var list = root.querySelector('[data-list]');
    if (!list) return;
    // By number, BPC–001 first, as on computers (Jon, Dec 18). Sold out goes last.
    var all = WORKS.map(function (w, i) { return i; }).sort(function (a, b) {
      return String(WORKS[a].no).localeCompare(String(WORKS[b].no), undefined, { numeric: true });
    });
    var order = all.filter(function (i) { return !isSold(WORKS[i]); }).concat(all.filter(function (i) { return isSold(WORKS[i]); }));

    // Fold works that share a title into one entry, at the place of the first.
    var entries = [], seen = {};
    order.forEach(function (i) {
      var w = WORKS[i];
      if (seen[w.title]) { seen[w.title].push(w); return; }
      seen[w.title] = [w];
      entries.push(seen[w.title]);
    });

    function row(ws) {
      var w = ws[0];
      if (ws.length === 1) {
        return '<a class="row' + (isSold(w) ? ' is-sold' : '') + '" href="' + pageUrl(w) + '">' + titled(w.title, ws, 'row-title') +
          (isSold(w) ? '<span class="row-sub mono">Sold out</span>' : '') + '</a>';
      }
      var left = ws.filter(function (x) { return !isSold(x); }).length;
      var mixed = ws.some(function (x) { return x.type !== w.type; });
      return '<details class="fold">' +
        '<summary class="row">' + titled(w.title, ws, 'row-title') +
          '<span class="row-sub mono"><span class="sr">' + ws.length + ' versions</span><span aria-hidden="true">×' + ws.length + '</span>' + (left ? '' : ' · Sold out') + '</span></summary>' +
        '<div class="fold-in">' + ws.map(function (x) {
          return '<a class="sub' + (isSold(x) ? ' is-sold' : '') + '" href="' + pageUrl(x) + '">' +
            '<span class="sub-title">' + dots(x) + esc(x.colorway || x.type) + (mixed && x.colorway ? ' · ' + esc(x.type) : '') + '</span>' +
            '<span class="row-sub mono">' + esc(x.price) + ' · ' + availability(x) + '</span></a>';
        }).join('') + '</div></details>';
    }
    var sets = (window.BPC_SETS || []).map(function (set) {
      var items = set.items.map(function (no) { return WORKS.filter(function (w) { return w.no === no; })[0]; }).filter(Boolean);
      return '<details class="fold" id="m-' + esc(set.id) + '">' +
        '<summary class="row">' + titled(set.title, items, 'row-title') +
          '<span class="row-sub mono">' + items.length + ' ' + esc(set.unit || 'postcards') + '</span></summary>' +
        '<div class="fold-in set-in"><p>' + esc(set.about) + '</p>' +
          setButtons(set) +
          '<span class="mono mute">' + (set.shipping === 'flat' ? '$8 flat shipping in the US.' : 'Free US shipping.') + ' Checkout by Stripe.</span>' +
        '</div></details>';
    });

    // One list, prints and postcards together (Jon, Dec 18: sizes vary), the sets at the end.
    list.innerHTML = '<section class="grp grp-all" aria-label="All prints">' + entries.map(row).join('') + sets.join('') + '</section>';

    // The opening: BPC_LEAD in works.js, or the first four in shop order.
    var leadNos = window.BPC_LEAD || [];
    var leadWs = leadNos.length
      ? leadNos.map(function (no) { return WORKS.filter(function (w) { return w.no === no; })[0]; }).filter(function (w) { return w && w.image; })
      : order.map(function (i) { return WORKS[i]; }).filter(function (w) { return w.image && w.type !== 'Postcard'; }).slice(0, 4);
    lead(root, leadWs);

    // A link to a set (#postcard-set) opens it.
    var h = location.hash.slice(1), el = h && document.getElementById('m-' + h);
    if (el && el.tagName === 'DETAILS') el.open = true;
  }

  /* ---------- Shop on wide screens (Jon, Dec 18: keep the live site's left index on the computer) ----------
     Fixed index of every work on the left, the prints scrolling on the right, quick look on click.
     Phones get the opening and title list above instead; CSS shows one or the other. */
  function shopSplit(root) {
    var index = root.querySelector('[data-index]');
    var prints = root.querySelector('[data-prints]');
    // By number, BPC–001 first (Jon, Dec 18: one clear order). Sold-out works move to the end.
    var all = WORKS.map(function (w, i) { return i; }).sort(function (a, b) {
      return String(WORKS[a].no).localeCompare(String(WORKS[b].no), undefined, { numeric: true });
    });
    var order = all.filter(function (i) { return !isSold(WORKS[i]); })
      .concat(all.filter(function (i) { return isSold(WORKS[i]); }));

    // Works that share a title (colorways, a postcard and its print) fold into one index row (Jon, Dec 18),
    // and their squares sit together in the grid.
    var groups = [], byTitle = {}, rowOf = {};
    order.forEach(function (i) {
      var t = WORKS[i].title;
      if (!byTitle[t]) { byTitle[t] = []; groups.push(byTitle[t]); }
      byTitle[t].push(i);
    });
    order = [].concat.apply([], groups);
    groups.forEach(function (g) { g.forEach(function (i) { rowOf[i] = String(g[0]); }); });

    index.insertAdjacentHTML('beforeend', groups.map(function (g) {
      var w = WORKS[g[0]], sold = g.every(function (i) { return isSold(WORKS[i]); });
      var label;
      if (g.length > 1) {
        var cents = g.filter(function (i) { return !isSold(WORKS[i]); }).map(function (i) { return Number(String(WORKS[i].price).replace(/[^\d.]/g, '')); });
        var lo = Math.min.apply(null, cents), hi = Math.max.apply(null, cents);
        label = sold ? 'Sold out' : (lo === hi ? '$' + lo : '$' + lo + '–' + hi);
      } else {
        label = sold ? 'Sold out' : esc(w.price) + (isPre(w) ? ' · Preorder' : '');
      }
      return '<a class="index-row' + (sold ? ' is-sold' : '') + '" href="#' + slug(w.no) + '-print" data-jump="' + g[0] + '">' +
        '<span class="no">' + esc(w.no) + '</span>' +
        '<span class="t"><span class="tt">' + esc(w.title) + '</span>' +
          (g.length > 1 ? '<span class="vers" title="' + g.length + ' versions"><span class="sr">, ' + g.length + ' versions</span><span aria-hidden="true">×' + g.length + '</span></span>'
            // Design polish 3 (Nov 28): a single colorway shows as ink dots so every row stays one line.
            : (w.colorway ? '<span class="sr">, ' + esc(w.colorway) + '</span><span class="dots" aria-hidden="true" title="' + esc(w.colorway) + '">' + (w.inks || []).map(function (n) { return '<i style="background:' + hex(n) + '"></i>'; }).join('') + '</span>' : '')) +
        '</span>' +
        '<span class="p">' + label + '</span></a>';
    }).join(''));

    prints.innerHTML = order.map(function (i) {
      var w = WORKS[i], sold = isSold(w);
      return '<button type="button" class="plate ' + (w.image ? 'has-photo' : 'fmt-' + format(w)) + (sold ? ' is-sold' : '') + '" style="--s:' + scaleOf(w) + '" id="' + slug(w.no) + '-print" data-work="' + i + '" aria-label="' + esc(w.no + ', ' + w.title + (w.colorway ? ', ' + w.colorway : '') + (sold ? ', sold out' : ', ' + w.price)) + '">' +
        picture(w, i) +
        '<span class="cap"><span>' + esc(w.no) + ' · ' + esc(w.title) + (!sold && hasPostcard(w) && w.type !== 'Postcard' ? ' · Also as a postcard' : '') + '</span>' +
        // Design polish 5 (Nov 28, Jon: clean and simple): the shop caption carries size and price;
        // the inks live on the print's own page.
        '<span><span class="nw">' + esc(w.size) + '</span> · ' + (sold ? 'Sold out' : esc(w.price) + (isPre(w) ? ' · Preorder' : '')) + '</span></span>' +
      '</button>';
    }).join('');

    // The first print is the first thing anyone sees: load it right away (Nov 28).
    var first = prints.querySelector('.plate img');
    if (first) { first.loading = 'eager'; first.setAttribute('fetchpriority', 'high'); }

    // Sets (Nov 28): one product made of several works, sold on one Stripe link.
    (window.BPC_SETS || []).forEach(function (set) {
      var items = set.items.map(function (no) { return WORKS.filter(function (w) { return w.no === no; })[0]; }).filter(Boolean);
      // One square like every print (Jon, Dec 18): the set's cards side by side, quick look on click.
      prints.insertAdjacentHTML('beforeend',
        '<button type="button" class="plate set-tile" id="' + esc(set.id) + '" data-set="' + esc(set.id) + '" aria-label="' + esc(set.title + ', ' + items.length + ' ' + (set.unit || 'postcards') + ', ' + set.price) + '">' +
          '<span class="set-mosaic" style="--n:' + Math.min(3, items.length) + '">' + items.map(function (w) {
            return '<img src="' + esc(sized(w.image, 480)) + '" alt="" loading="lazy" decoding="async">';
          }).join('') + '</span>' +
          '<span class="cap"><span>Set · ' + esc(set.title) + '</span></span>' +
        '</button>');
      index.insertAdjacentHTML('beforeend',
        '<a class="index-row" href="#' + esc(set.id) + '" data-row="' + esc(set.id) + '"><span class="no">Set</span><span class="t">' + esc(set.title) + '</span><span class="p">' + esc(set.price) + '</span></a>');
    });

    // Index rows scroll the right column to their print instead of jumping the page.
    index.addEventListener('click', function (e) {
      var a = e.target.closest('[data-jump]');
      if (!a) return;
      e.preventDefault();
      var el = document.getElementById(slug(WORKS[a.getAttribute('data-jump')].no) + '-print');
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (el) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); el.focus({ preventScroll: true }); }
    });

    // The index row for a square: one row per title, one per set.
    var rows = {};
    index.querySelectorAll('[data-jump]').forEach(function (r) { rows[r.getAttribute('data-jump')] = r; });
    index.querySelectorAll('[data-row]').forEach(function (r) { rows[r.getAttribute('data-row')] = r; });
    function rowFor(el) {
      var k = el.getAttribute('data-work');
      return k !== null ? rows[rowOf[k]] : rows[el.getAttribute('data-set')];
    }
    // Hovering a square underlines its row (Jon, Dec 18: no titles on the squares).
    prints.addEventListener('mouseover', function (e) {
      var p = e.target.closest('.plate'), r = p && rowFor(p);
      index.querySelectorAll('.is-hover').forEach(function (x) { if (x !== r) x.classList.remove('is-hover'); });
      if (r) r.classList.add('is-hover');
    });
    prints.addEventListener('mouseleave', function () {
      index.querySelectorAll('.is-hover').forEach(function (x) { x.classList.remove('is-hover'); });
    });

    // Mark the index row for the print in view.
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          Object.keys(rows).forEach(function (k) { rows[k].classList.remove('is-current'); rows[k].removeAttribute('aria-current'); });
          var r = rowFor(en.target);
          if (r) { r.classList.add('is-current'); r.setAttribute('aria-current', 'true'); }
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      prints.querySelectorAll('.plate').forEach(function (p) { io.observe(p); });
    }

    bindQuick(prints);
  }

  /* ---------- Catalog ---------- */
  function catalogue(root) {
    var out = root.querySelector('[data-catalogue]');
    var count = root.querySelector('[data-count]');
    var toggles = root.querySelectorAll('[data-view]');
    var view = store('bpc-view') === 'grid' ? 'grid' : 'list';
    if (count) count.textContent = WORKS.length + (WORKS.length === 1 ? ' work' : ' works');

    function draw() {
      toggles.forEach(function (t) { t.setAttribute('aria-pressed', String(t.getAttribute('data-view') === view)); });
      if (view === 'list') {
        out.innerHTML =
          '<div class="cat-scroll"><div class="cat-list">' +
            '<div class="cat-row head" aria-hidden="true"><span>No.</span><span></span><span>Title</span><span>Inks</span><span>Format</span><span class="num">Year</span></div>' +
            WORKS.map(function (w, i) {
              return '<a class="cat-row" href="' + pageUrl(w) + '">' +
                '<span class="mono mute">' + esc(w.no) + '</span>' +
                '<span class="thumb">' + sheet(w, i, { noDetail: true }) + '</span>' +
                '<span class="display t">' + esc(w.title) + (w.colorway ? ' <span class="mute" style="font-weight:400">' + esc(w.colorway) + '</span>' : '') + (isSold(w) ? ' <span class="status">Sold out</span>' : '') + '</span>' +
                '<span class="ci">' + (w.inks.length ? esc(w.inks.join(', ')) : '<span class="mute">[Inks]</span>') + '</span>' +
                '<span class="cf">' + esc(w.type) + '</span>' +
                '<span class="num cy">' + esc(w.year) + '</span>' +
              '</a>';
            }).join('') +
          '</div></div>';
      } else {
        /* Full-bleed squares, two across on phones, four on computers (Jon, Dec 18). */
        out.innerHTML = '<div class="cat-grid">' + WORKS.map(function (w, i) {
          var name = w.title + (w.colorway ? ', ' + w.colorway : '');
          var pic = w.image
            ? '<img src="' + esc(sized(w.image, 480)) + '" srcset="' + esc(sized(w.image, 480)) + ' 480w, ' + esc(sized(w.image, 1200)) + ' 1200w" sizes="(max-width: 860px) 50vw, 25vw" alt="" loading="lazy" decoding="async">'
            : '<span class="mat">' + picture(w, i) + '</span>';
          // The title sits under the square, in black, so it reads on light prints too (Jon, Dec 18).
          return '<a class="tile' + (isSold(w) ? ' is-sold' : '') + '" href="' + pageUrl(w) + '" aria-label="' + esc(name + (isSold(w) ? ', sold out' : '')) + '">' +
            '<span class="tile-pic">' + pic + '</span>' +
            '<span class="tile-cap" aria-hidden="true">' + esc(w.title) + (isSold(w) ? ' · Sold out' : '') + '</span></a>';
        }).join('') + '</div>';
      }
    }
    toggles.forEach(function (t) {
      t.addEventListener('click', function () { view = t.getAttribute('data-view'); store('bpc-view', view); draw(); });
    });
    draw();
  }

  /* ---------- Ink picker (Riso printing page) ---------- */
  function inkPicker(root) {
    var chips = root.querySelector('[data-chips]');
    var s1 = root.querySelector('[data-op1]');
    var s2 = root.querySelector('[data-op2]');
    var cap = root.querySelector('[data-op-caption]');
    var names = (window.BPC_DRUMS || Object.keys(INKS)).filter(function (n) { return INKS[n]; });
    var picked = [0, 1];                       // first ink down, then the ink printed over it

    function draw() {
      chips.innerHTML = names.map(function (n, i) {
        return '<button type="button" class="chip" aria-pressed="' + (picked.indexOf(i) !== -1) + '" data-i="' + i + '">' +
          '<span class="dot" style="background:' + INKS[n] + '" aria-hidden="true"></span>' +
          '<span>' + esc(n) + '</span>' +
          '<span class="sr">, </span><span class="pass mono">' + (picked[0] === i ? '1st pass' : picked[1] === i ? '2nd pass' : '') + '</span></button>';
      }).join('');
      s1.style.background = INKS[names[picked[0]]];
      s2.style.background = INKS[names[picked[1]]];
      cap.textContent = names[picked[1]] + ' over ' + names[picked[0]];
    }
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b) return;
      var i = Number(b.getAttribute('data-i'));
      if (picked.indexOf(i) !== -1) return;
      picked = [picked[1], i];
      draw();
      var again = chips.querySelector('[data-i="' + i + '"]');
      if (again) again.focus();
    });
    draw();
  }


  /* ---------- One print's page (print.html?no=bpc-002) ---------- */
  // Each print has its own page at prints/<name>.html (made by tools/build.py from print.html),
  // so a shared link shows that print's picture and title. <name> is the scan's file name.
  function pageName(w) { var m = String(w.image || '').match(/([^/]+)\.[a-z]+$/i); return m ? m[1] : slug(w.no); }
  function pageUrl(w) { return 'prints/' + pageName(w) + '.html'; }

  function printPage(root) {
    var want = (new URLSearchParams(location.search).get('no') || root.getAttribute('data-no') || '').toLowerCase();
    var idx = -1;
    for (var i = 0; i < WORKS.length; i++) if (slug(WORKS[i].no) === want) idx = i;
    if (idx === -1) {
      document.title = 'Not found · Backyard Press Club';
      root.classList.remove('print-page');
      root.innerHTML = '<section class="intro" style="margin-bottom:0"><div class="head"><h1 class="display">No print here</h1></div>' +
        '<div class="side"><p>There\'s no print at this address.</p><div class="links">' +
        '<a class="link-under" href="index.html">Go to the shop</a><a class="link-under" href="catalog.html">See the catalog</a></div></div></section>';
      return;
    }
    var w = WORKS[idx], sold = isSold(w);
    var fullTitle = w.title + (w.colorway ? ', ' + w.colorway : '');
    document.title = fullTitle + ' · Backyard Press Club';

    var hasLayers = !!(w.layers && w.layers.length && w.layers.length === w.inks.length);
    var views = [{ key: 'print', label: 'Print' }];
    if (w.photo) views.push({ key: 'photo', label: 'Photo' });
    if (hasLayers) views.push({ key: 'layers', label: 'Layers' }, { key: 'byink', label: 'Ink by ink' });

    var ways = WORKS.map(function (x, j) { return j; }).filter(function (j) { return WORKS[j].title === w.title && WORKS[j].colorway; });
    var prev = WORKS[idx - 1], next = WORKS[idx + 1];

    var buy = buyButtons(w, sold, '');

    var inkList = w.inks.length ? w.inks.map(function (n) {
      return '<span class="ink"><i style="background:' + hex(n) + '" aria-hidden="true"></i>' + esc(n) + '</span>';
    }).join('') : '[Inks]';

    // True relative size: the long side over 17 in (the largest sheet), softened only a little
    // so a 4 × 6 in postcard still reads as a picture. 11 × 17 fills the mat.
    var m = String(w.size).match(/([\d.]+)\s*[×x]\s*([\d.]+)\s*in/);
    var real = m ? Math.min(1, Math.max(+m[1], +m[2]) / 17) : 1;
    var fill = (.22 + .78 * real).toFixed(3);

    // Layers: the paper at the bottom, one clear sheet per ink above it in printing order.
    // The inks come down one pass at a time and end on the finished print (see inkStack below).
    var PAPER_TONE = '#f1eee6';   // Speckletone, lightened so it reads as paper rather than cream
    var layersView = '', byInk = '';
    if (hasLayers) {
      layersView =
        '<div class="il-stage" data-il-stage>' +
          '<div class="il-stack" aria-hidden="true">' +
            '<span class="il-sheet il-paper" style="background:' + PAPER_TONE + '"></span>' +
            w.layers.map(function (src) { return '<span class="il-sheet il-ink"><img src="' + esc(src) + '" alt="" loading="lazy" draggable="false"></span>'; }).join('') +
          '</div>' +
          '<img class="il-print" src="' + esc(w.image) + '" alt="" loading="lazy" draggable="false">' +
          '<svg class="il-lines" aria-hidden="true">' + w.inks.concat('').map(function () { return '<polyline/><circle r="2"/>'; }).join('') + '</svg>' +
          '<span class="il-hint mute" data-il-hint>Drag to turn</span>' +
        '</div>' +
        '<ol class="il-names" aria-label="Inks, in printing order">' +
          '<li class="il-name il-name-paper"><button type="button" data-pass="0"><span class="n">Paper</span><span class="t">' + esc(String(w.paper).split(',')[0]) + '</span></button></li>' +
          w.inks.map(function (n, k) {
            return '<li class="il-name" style="--c:' + hex(n) + '"><button type="button" data-pass="' + (k + 1) + '" aria-pressed="false"><span class="n">Pass ' + (k + 1) + '</span><span class="t">' + esc(n) + '</span></button></li>';
          }).join('') +
        '</ol>' +
        '<div class="il-controls">' +
          '<button type="button" class="btn btn-line il-next" data-il-next></button>' +
          '<button type="button" class="link-under il-back" data-il-back>Back</button>' +
          (w.layersFrom === 'scan' ? '<span class="il-est mute">Split from the scan. No separation file survives.</span>' : '') +
          '<span class="sr" aria-live="polite" data-il-say></span>' +
        '</div>';
      // Ink by ink: each separation flat on its own sheet, then the finished print.
      byInk = '<div class="byink" style="--cols:' + Array(w.inks.length + 1).join('minmax(0, 1fr) auto ') + 'minmax(0, 1fr)">' + w.inks.map(function (n, k) {
        return (k ? '<span class="op" aria-hidden="true">+</span>' : '') +
          '<figure><span class="bi-sheet" style="background:' + PAPER_TONE + '"><img src="' + esc(w.layers[k]) + '" alt="' + esc(n + ' layer') + '" loading="lazy"></span>' +
          '<figcaption><span class="mono mute">' + (k + 1) + '</span> ' + esc(n) + '</figcaption></figure>';
      }).join('') +
        '<span class="op" aria-hidden="true">=</span>' +
        '<figure><span class="bi-sheet"><img src="' + esc(w.image) + '" alt="" loading="lazy"></span><figcaption>The print</figcaption></figure>' +
      '</div>';
    }

    // More photos of the print: small pictures under the big one, press one to see it.
    var shotList = w.photo ? [w.photo].concat(w.photos || []) : [];
    var shots = shotList.length > 1 ? '<div class="pp-shots" role="group" aria-label="Photos">' + shotList.map(function (src, k) {
      return '<button type="button" data-shot="' + esc(src) + '" aria-pressed="' + (k === 0) + '" aria-label="Photo ' + (k + 1) + ' of ' + shotList.length + '"><img src="' + esc(src) + '" alt="" loading="lazy"></button>';
    }).join('') + '</div>' : '';

    function titleOf(x) { return x.colorway ? '<span class="t">' + esc(x.title) + ', </span><span class="mute">' + esc(x.colorway) + '</span>' : esc(x.title); }

    root.innerHTML =
      '<div class="pp">' +
        '<div class="pp-fig">' +
          '<div class="pp-stage" data-stage data-on="print" style="--fill:' + fill + '">' +
            '<div class="pp-view" data-v="print"><span class="pp-img"><img src="' + esc(w.image) + '" alt="' + esc(fullTitle + ', scan of the print') + '"></span></div>' +
            (w.photo ? '<div class="pp-view" data-v="photo" hidden><span class="pp-img"><img data-shot-img src="' + esc(w.photo) + '" alt="' + esc(w.title + ', photographed') + '" loading="lazy"></span>' + shots + '</div>' : '') +
            (layersView ? '<div class="pp-view" data-v="layers" hidden>' + layersView + '</div>' : '') +
            (byInk ? '<div class="pp-view" data-v="byink" hidden>' + byInk + '</div>' : '') +
            '<span class="pp-scale mono mute" data-scale>' + esc(w.size) + ' · shown to scale</span>' +
          '</div>' +
          (views.length > 1 ? '<div class="pp-under">' +
            '<div class="tabs" role="group" aria-label="View">' + views.map(function (v, k) {
              return '<button type="button" class="tab" data-view="' + v.key + '" aria-pressed="' + (k === 0) + '">' + v.label + '</button>';
            }).join('') + '</div>' +
          '</div>' : '') +
        '</div>' +
        '<div class="pp-text">' +
          '<p class="kicker mono mute"><a href="catalog.html">Catalog</a><span aria-hidden="true"> / </span><span aria-current="page">' + esc(w.no) + '</span> · ' + esc(w.type) + ' · ' + esc(w.year) + '</p>' +
          '<h1 class="display">' + esc(w.title) + '</h1>' +
          (w.colorway ? '<div class="ways"><p class="by">' + esc(w.colorway) + '</p>' + (ways.length > 1 ? '<nav class="way-list" aria-label="Colorways">' + ways.map(function (j) {
            var x = WORKS[j];
            return '<a class="way' + (isSold(x) ? ' is-sold' : '') + '" href="' + pageUrl(x) + '"' + (j === idx ? ' aria-current="page"' : '') + ' title="' + esc(x.colorway) + '" aria-label="' + esc(x.colorway) + '">' +
              x.inks.map(function (n) { return '<i style="background:' + hex(n) + '"></i>'; }).join('') + '</a>';
          }).join('') + '</nav>' : '') + '</div>' : '') +
          '<p class="about">' + esc(w.about) + '</p>' +
          '<dl class="facts">' +
            '<dt>Inks</dt><dd class="inklist">' + inkList + '</dd>' +
            '<dt>Size</dt><dd>' + esc(w.size) + (w.pages ? ' · ' + esc(w.pages) : '') + '</dd>' +
            '<dt>Paper</dt><dd>' + esc(w.paper) + '</dd>' +
            (w.edition === '?' ? '' : '<dt>Edition</dt><dd>' + editionText(w) + '</dd>') +
            (w.frame ? '<dt>Frame</dt><dd>' + (w.frameOutside ? esc(w.frameOutside) + ' outside, <span style="white-space:nowrap">fits ' + esc(w.frame) + '</span>' : 'Fits ' + esc(w.frame)) + '</dd>' : '') +
          '</dl>' +
          '<div class="pp-buy">' + buy + '</div>' +
        '</div>' +
      '</div>' +
      '<nav class="pp-pager" aria-label="More prints">' +
        (prev ? '<a href="' + pageUrl(prev) + '"><span class="mono mute">Previous · ' + esc(prev.no) + '</span><span class="display">' + titleOf(prev) + '</span></a>' : '<span></span>') +
        (next ? '<a class="nx" href="' + pageUrl(next) + '"><span class="mono mute">Next · ' + esc(next.no) + '</span><span class="display">' + titleOf(next) + '</span></a>' : '<span></span>') +
      '</nav>';

    // ----- Views -----
    var stage = root.querySelector('[data-stage]');
    // Phones get the tabs above the picture and the Layers slider; wider screens keep the tabs below it and the
    // stack with its names. The page swaps them if the screen crosses the line, as when a big phone turns.
    var under = root.querySelector('.pp-under'), layers = root.querySelector('.pp-view[data-v="layers"]');
    var phone = window.matchMedia ? matchMedia('screen and (max-width: 860px)') : { matches: false };   // screen: a sheet of paper is this narrow too
    var wideParts = layers ? [].slice.call(layers.childNodes) : [], wide = layers ? inkStack(layers, w) : null, slim = null;
    function inks(open) {
      if (!layers) return;
      if (slim && !(open && phone.matches)) slim.stop();
      if (!open || phone.matches) wide.stop();
      if (!open) return;
      if (phone.matches && !slim) slim = inkSlider(w);
      var parts = phone.matches ? [slim.el] : wideParts;
      if (layers.firstChild !== parts[0]) {
        while (layers.firstChild) layers.removeChild(layers.firstChild);
        parts.forEach(function (x) { layers.appendChild(x); });
      }
      (phone.matches ? slim : wide).start();
    }
    function placeTabs() { if (under) stage.parentNode.insertBefore(under, phone.matches ? stage : null); }
    placeTabs();
    if (phone.addEventListener) phone.addEventListener('change', function () { placeTabs(); inks(stage.getAttribute('data-on') === 'layers'); });
    function show(v) {
      root.querySelectorAll('[data-view]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-view') === v)); });
      root.querySelectorAll('.pp-view').forEach(function (x) { x.hidden = x.getAttribute('data-v') !== v; });
      stage.setAttribute('data-on', v);
      inks(v === 'layers');
    }
    root.querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-view')); });
    });
    root.querySelectorAll('[data-shot]').forEach(function (b, k) {
      b.addEventListener('click', function () {
        var big = root.querySelector('[data-shot-img]');
        big.src = b.getAttribute('data-shot');
        big.alt = w.title + (k ? ', photographed close up' : ', photographed');
        root.querySelectorAll('[data-shot]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
    // Left and right arrow keys step to the previous or next print (not while typing or choosing a format).
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      var to = e.key === 'ArrowLeft' ? prev : e.key === 'ArrowRight' ? next : null;
      if (to) location.href = pageUrl(to);
    });
  }

  /* ---------- Ink layers (print pages only) ---------- */
  // The paper with its inks held above it on clear sheets. Each press of the button brings the next ink
  // down, pass 1 first; after the last one the print turns to face you and becomes the scan.
  // Every sheet is a flat picture with a 2D matrix (turn, tilt, lift) rather than a CSS 3D transform:
  // the inks then multiply the same way in every browser, and the label lines can be worked out exactly.
  function inkStack(view, w) {
    var stage = view.querySelector('[data-il-stage]'), stackEl = view.querySelector('.il-stack');
    var sheets = [].slice.call(view.querySelectorAll('.il-sheet')), scan = view.querySelector('.il-print');
    var names = [].slice.call(view.querySelectorAll('.il-name'));
    var svg = view.querySelector('.il-lines'), lines = svg.querySelectorAll('polyline'), dots = svg.querySelectorAll('circle');
    var nextBtn = view.querySelector('[data-il-next]'), backBtn = view.querySelector('[data-il-back]');
    var hint = view.querySelector('[data-il-hint]'), say = view.querySelector('[data-il-say]');
    var still = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var n = w.inks.length, px = (window.BPC_IMAGE_SIZES || {})[w.image] || [2, 3];
    var ar = px[0] / px[1], SW = Math.max(1, ar), SH = Math.max(1, 1 / ar);   // sheet sides; the short one is 1

    // The view from above. A landscape print turns a little less, so it reads nearly upright.
    var TURN = (ar > 1 ? -35 : -45) * Math.PI / 180;
    var NAME_GAP = 34;           // least distance between two names beside the stack
    var on = false, pass = 0, raf = 0, timer = 0, run = 0;
    var turn = 0, tip = 0;       // what dragging adds to the view
    var box = null, now = null;  // box: measured sizes; now: the view as drawn

    // Layers and scan are the same picture, but a few layer files are cropped wider than the sheet: fill
    // the sheet and trim the rest. Tram's scan is the whole frame made taller, so those layers stretch to it.
    sheets.slice(1).forEach(function (el) {
      var im = el.firstChild, fit = function () {
        if (im.naturalWidth) im.style.objectFit = Math.abs(Math.log(im.naturalWidth / im.naturalHeight / ar)) > .3 ? 'fill' : 'cover';
      };
      im.complete ? fit() : im.addEventListener('load', fit, { once: true });
      // A few scans are framed differently from their layers: place the picture so it meets the scan.
      var m = w.layersFit;
      if (m) im.style.transform = 'translate(' + m[4] * 100 + '%,' + m[5] * 100 + '%) matrix(' + m.slice(0, 4).join(',') + ',0,0)';
    });

    function measure() {
      var W = stage.clientWidth;
      if (!W || !stage.clientHeight) return false;
      var beside = W >= 560;     // room for the names next to the stack
      view.classList.toggle('is-beside', beside);
      var H = stage.clientHeight;   // read after the names have moved: the stage grows when their row goes
      if (!beside) {             // back to the row (a window made narrower): drop the placing done beside
        names.forEach(function (l) { l.style.transform = ''; });
        names[0].parentNode.style.opacity = '';
      }
      var nameW = beside ? Math.ceil(Math.max.apply(null, names.map(function (l) { return l.offsetWidth; }))) : 0;
      var lead = beside ? 40 : 0;
      var c = Math.abs(Math.cos(TURN)), sn = Math.abs(Math.sin(TURN));
      var across = SW * c + SH * sn, deep = SW * sn + SH * c, chord = Math.min(SW / sn, SH / c);
      box = { W: W, H: H, beside: beside, nameW: nameW, lead: lead, deep: deep, chord: chord, across: across };
      box.u = Math.min((W - nameW - lead - 4) / across, H * .62);
      // With every ink up, never let the tilt get so flat that the pictures stop reading.
      var least = .3 * (deep + .6 * chord * (n - .6));
      box.u = Math.min(box.u, (H - 16) / least);
      var used = box.u * across + lead + nameW;
      box.x = (W - used) / 2 + box.u * across / 2;
      box.nameX = (W + used) / 2 - nameW;
      sheets.forEach(function (el) { el.style.width = box.u * SW + 'px'; el.style.height = box.u * SH + 'px'; });
      var k = Math.min(W / SW, H / SH);
      box.face = k;
      scan.style.width = k * SW + 'px'; scan.style.height = k * SH + 'px';
      return true;
    }

    // Where everything belongs with p inks down. The sheets still up spread over the height that is left,
    // so each pass opens the view a little more.
    function target(p, facing) {
      if (facing) return { u: box.face, tilt: 1, face: 1, x: box.W / 2, y: box.H / 2, z: sheets.map(function () { return 0; }), up: sheets.map(function () { return 0; }), names: 0 };
      var u = box.u, room = box.H - 16, left = n - p;
      var steps = left - (p ? 0 : .6);           // bare paper needs less room above it than a printed sheet
      if (left === 0) steps = 0;
      var tilt = Math.min(.56, room / (u * (box.deep + .92 * box.chord * steps))), gap = .92 * box.chord * u * tilt;
      // Height to spare: open the gaps until each sheet is just clear of the one above.
      if (steps) gap = Math.max(gap, Math.min(1.04 * box.chord * u * tilt, (room - u * box.deep * tilt) / steps));
      if (tilt < .36) {                          // too flat to read: keep the tilt, close the gaps instead
        tilt = Math.max(.3, Math.min(.36, room / (u * (box.deep + .6 * box.chord * steps))));
        gap = steps ? Math.min(gap / tilt * .36, (room - u * box.deep * tilt) / steps) : 0;
      }
      return {
        u: u, tilt: tilt, face: 0, x: box.x, y: box.H / 2 + gap * steps / 2,
        z: sheets.map(function (_, k) { return k > p ? gap * (k - p - (p ? 0 : .6)) : 0; }),
        up: sheets.map(function (_, k) { return k > p ? 1 : 0; }),
        names: 1
      };
    }

    function draw() {
      if (!now) return;
      var free = 1 - now.face, a = (TURN + turn) * free, c = Math.cos(a), sn = Math.sin(a);
      // Tipping the stack up shows more of each sheet and less of the space between them.
      var tilt = now.tilt, lift = 1, k = now.u / box.u;
      if (tip && free) {
        tilt = Math.max(.2, Math.min(.85, now.tilt + tip * free));
        lift = Math.sqrt((1 - tilt * tilt) / (1 - Math.min(.98, now.tilt * now.tilt)));
      }
      // Turned or tipped, the stack still stays inside its stage: close the gaps, then move it back in.
      var y = now.y, high = Math.max.apply(null, now.z);
      var half = now.u * (Math.abs(sn) * SW + Math.abs(c) * SH) / 2, room = box.H - 16;
      if (free) {
        tilt = mix(tilt, Math.min(tilt, room / 2 / half), free);
        if (high) lift = mix(lift, Math.min(lift, Math.max(0, room - 2 * half * tilt) / high), free);
        y = mix(y, Math.max(8 + half * tilt + high * lift, Math.min(box.H - 8 - half * tilt, y)), free);
      }
      var w0 = box.u * SW, h0 = box.u * SH;
      sheets.forEach(function (el, i) {
        el.style.transform = 'matrix(' + [c * k, sn * tilt * k, -sn * k, c * tilt * k, now.x - w0 / 2, y - now.z[i] * lift - h0 / 2].map(function (v) { return v.toFixed(4); }).join(',') + ')';
        el.style.setProperty('--up', now.up[i].toFixed(3));
      });
      if (!box.beside) return;
      // Each line leaves its own sheet at the corner nearest the names.
      var cx = 0, cy = 0, far = -Infinity;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
        var x = q[0] * SW / 2 * now.u, y = q[1] * SH / 2 * now.u, X = x * c - y * sn;
        if (X > far + .01) { far = X; cx = X; cy = (x * sn + y * c) * tilt; }
      });
      // Names sit level with their sheets; where sheets lie together the names keep their distance.
      var want = now.z.map(function (z) { return y - z * lift + cy; }), at = want.slice(), i;
      for (i = 1; i <= n; i++) at[i] = Math.min(at[i], at[i - 1] - NAME_GAP);
      var over = Math.max(0, NAME_GAP / 2 - at[n]);
      for (i = n; over > 0 && i >= 0; i--) { at[i] = Math.max(at[i], NAME_GAP / 2 + (n - i) * NAME_GAP); }
      names.forEach(function (l, j) {
        l.style.transform = 'translate(' + box.nameX.toFixed(1) + 'px,' + at[j].toFixed(1) + 'px) translateY(-50%)';
        var x0 = now.x + cx, x1 = box.nameX - 10;
        lines[j].setAttribute('points', [x0, want[j], Math.max(x0, x1 - 14), at[j], x1, at[j]].map(function (v) { return v.toFixed(1); }).join(' '));
        dots[j].setAttribute('cx', x0.toFixed(1)); dots[j].setAttribute('cy', want[j].toFixed(1));
      });
      var o = now.names.toFixed(3);
      svg.style.opacity = o;
      names[0].parentNode.style.opacity = o;
    }

    function mix(a, b, t) { return a + (b - a) * t; }
    function go(to, ms, then) {
      cancelAnimationFrame(raf);
      var from = now, t0 = 0;
      if (still || !from || !ms) { now = to; draw(); if (then) then(); return; }
      var step = function (t) {
        if (!t0) t0 = t;
        var q = Math.min(1, (t - t0) / ms), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
        var v = {};
        for (var key in to) v[key] = Array.isArray(to[key]) ? to[key].map(function (b, i) { return mix(from[key][i], b, e); }) : mix(from[key], to[key], e);
        now = v; draw();
        if (q < 1) raf = requestAnimationFrame(step); else if (then) then();
      };
      raf = requestAnimationFrame(step);
    }

    function label() {
      nextBtn.textContent = pass < n ? 'Print ' + w.inks[pass] : 'Lift the inks';
      backBtn.hidden = pass === 0;
      hint.hidden = pass === n || hint.getAttribute('data-done') === '1';
      names.forEach(function (l, i) {
        l.classList.toggle('is-down', i <= pass);
        if (i) l.firstChild.setAttribute('aria-pressed', String(i <= pass));
      });
      view.setAttribute('data-pass', pass);
    }
    function setPass(p, quiet) {
      var was = pass, my = ++run;
      clearTimeout(timer);
      pass = Math.max(0, Math.min(n, p));
      view.classList.remove('is-print');
      focus(-1);
      label();
      if (!quiet) say.textContent = pass === n ? 'All ' + n + ' inks down. The finished print.' : pass ? w.inks[pass - 1] + ' down, ' + pass + ' of ' + n + '.' : 'All inks up.';
      if (pass === n) {
        // The last ink lands, then the print turns to face you and the scan takes over.
        go(target(n), was === n ? 0 : 750, function () {
          if (my !== run) return;
          timer = setTimeout(function () {
            go(target(n, true), 900, function () { if (my !== run) return;
              turn = tip = 0;
              // The names beside the stack go away now; do not leave the keyboard on one of them.
              if (box.beside && names[0].parentNode.contains(document.activeElement)) nextBtn.focus({ preventScroll: true });
              view.classList.add('is-print');
             });
          }, still ? 0 : 180);
        });
      } else go(target(pass), was === n ? 1000 : 750);
    }

    // Pointing at a name shows that ink on its own. The names move when a pass lands, so one can slide
    // under a mouse that is standing still: that is not pointing.
    var mouse = { x: -99, y: -99 }, clicked = { x: -99, y: -99 };
    function pointed(e) {
      return (e.clientX !== mouse.x || e.clientY !== mouse.y) && Math.hypot(e.clientX - clicked.x, e.clientY - clicked.y) > 12;
    }
    window.addEventListener('pointermove', function (e) { if (on) mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
    function focus(i) {
      stackEl.classList.toggle('has-focus', i > 0);
      sheets.forEach(function (el, k) { el.classList.toggle('is-focus', k === i); });
      names.forEach(function (l, k) { l.classList.toggle('is-focus', k === i); });
    }

    nextBtn.addEventListener('click', function () { setPass(pass < n ? pass + 1 : 0); });
    backBtn.addEventListener('click', function () {
      setPass(pass - 1);
      if (backBtn.hidden) nextBtn.focus();
    });
    names.forEach(function (l, i) {
      // A name prints up to that ink; pressing one that is down lifts it off again.
      l.firstChild.addEventListener('click', function (e) { if (e.detail) clicked = { x: e.clientX, y: e.clientY }; setPass(i && i <= pass ? i - 1 : i); });
      l.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && i && pass < n && pointed(e)) focus(i); });
      l.addEventListener('pointerleave', function () { focus(-1); });
    });

    // Drag to turn. Sideways only for a finger, so an up or down swipe still scrolls the page
    // (touch-action: pan-y in the CSS hands those to the browser).
    var drag = null;
    stage.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) { drag = null; stage.classList.remove('is-turning'); return; }   // a second finger: pinch, not turn
      if (pass === n || e.button) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, turn: turn, tip: tip, mouse: e.pointerType === 'mouse', moved: false };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id || !now) return;
      if (drag.mouse && !(e.buttons & 1)) { drop(e); return; }          // let go outside the stage
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        if (!drag.mouse && Math.abs(dx) <= Math.abs(dy)) return;        // a finger going up or down is scrolling
        drag.moved = true;
        stage.setPointerCapture(e.pointerId);
        stage.classList.add('is-turning');
        hint.setAttribute('data-done', '1'); hint.hidden = true;
      }
      turn = drag.turn - dx * .009;
      if (drag.mouse) tip = Math.max(.24 - now.tilt, Math.min(.8 - now.tilt, drag.tip + dy * .002));
      draw();
    });
    var drop = function (e) { if (drag && e.pointerId === drag.id) { drag = null; stage.classList.remove('is-turning'); } };
    stage.addEventListener('pointerup', drop);
    stage.addEventListener('pointercancel', drop);

    var refit = function () {
      if (!on || !measure()) return;
      cancelAnimationFrame(raf); clearTimeout(timer); run++;
      now = target(pass, pass === n);
      view.classList.toggle('is-print', pass === n);
      draw();
    };
    var lastW = 0, lastH = 0;
    window.addEventListener('resize', function () {
      if (stage.clientWidth === lastW && stage.clientHeight === lastH) return;
      lastW = stage.clientWidth; lastH = stage.clientHeight;
      refit();
    });
    // The names change width when the web font arrives.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (on && pass < n) refit(); });

    label();
    return {
      // Open as the whole print lying flat, then lift the inks apart.
      start: function () {
        on = true; turn = tip = 0; pass = 0; run++;
        clearTimeout(timer); cancelAnimationFrame(raf);
        view.classList.remove('is-print');
        focus(-1); label();
        if (!measure()) return;
        lastW = stage.clientWidth; lastH = stage.clientHeight;
        now = still ? target(0) : target(n);
        draw();
        if (!still) timer = setTimeout(function () { go(target(0), 1000); }, 250);
      },
      stop: function () { on = false; run++; clearTimeout(timer); cancelAnimationFrame(raf); }
    };
  }

  /* ---------- Ink layers on phones (print pages only) ---------- */
  // One slider for the whole view: a rounded dash per ink, in printing order, and a handle that slides over
  // them. At the left the inks are apart; each step to the right lands the next one, and the last step is the
  // finished print. A name under a dash hides or shows that ink. Built the first time the Layers tab opens,
  // so the layer pictures load only then.
  function inkSlider(w) {
    var n = w.inks.length, px = (window.BPC_IMAGE_SIZES || {})[w.image] || [2, 3], ar = px[0] / px[1], k;
    var still = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    // What this visitor has done before: nothing, 'seen' (the demo has played) or 'used' (they have tapped a name).
    // The demo plays once ever and shows the sliding. The line of help stays on every print until they have
    // tapped a name, which nothing else shows.
    var KEY = 'bpc-layers', past = store(KEY) || '', tip = n > 1 && past !== 'used', demo = n > 1 && !past;
    function remember(v) { if (past === 'used' || past === v) return; past = v; store(KEY, v); }
    var el = document.createElement('div');
    el.className = 'ly';
    el.innerHTML = '<div class="ly-stage"><div class="ly-stack"></div></div>' +
      '<div class="ly-slide"><span class="ly-track" aria-hidden="true">' + w.inks.map(function (nm) { return '<i style="--c:' + hex(nm) + '"></i>'; }).join('') + '</span>' +
        '<input class="ly-range" type="range" min="1" max="' + n + '" step="1" value="' + n + '" aria-label="Inks printed"' + (tip ? ' aria-describedby="ly-tip"' : '') + '>' +
        '<span class="ly-handle" aria-hidden="true"></span></div>' +
      '<div class="ly-inks" role="group" aria-label="Inks, in printing order">' + w.inks.map(function (nm) {
        return '<button type="button" class="ly-ink" aria-pressed="true"><span>' + esc(nm) + '</span></button>';
      }).join('') + '</div>' +
      (tip ? '<p class="ly-note" id="ly-tip">Slide to stack. Tap a name to hide or show it.</p>' : '') +
      (w.layersFrom === 'scan' ? '<p class="ly-note">Split from the scan. No separation file survives.</p>' : '') +
      '<span class="sr" role="status" aria-live="polite"></span>';
    var stage = el.querySelector('.ly-stage'), stack = el.querySelector('.ly-stack'), slide = el.querySelector('.ly-slide'),
        dashes = [].slice.call(el.querySelectorAll('.ly-track i')), range = el.querySelector('.ly-range'), handle = el.querySelector('.ly-handle'),
        say = el.querySelector('.sr'), btns = [].slice.call(el.querySelectorAll('.ly-ink'));
    // One ink on a clear sheet, lined up with the scan the same way as in inkStack.
    function sheet(k) {
      var s = document.createElement('span'), im = new Image(), m = w.layersFit;
      s.className = 'ly-sheet'; im.alt = ''; im.draggable = false; s.appendChild(im);
      im.addEventListener('load', function () { im.style.objectFit = Math.abs(Math.log(im.naturalWidth / im.naturalHeight / ar)) > .3 ? 'fill' : 'cover'; });
      if (m) im.style.transform = 'translate(' + m[4] * 100 + '%,' + m[5] * 100 + '%) matrix(' + m.slice(0, 4).join(',') + ',0,0)';
      im.src = w.layers[k];
      return s;
    }
    var scan = new Image();
    scan.className = 'ly-scan'; scan.alt = ''; scan.draggable = false; scan.src = w.image;
    // The sheets come apart inside the frame the finished print fills, so nothing below it moves. Four wide sheets get a tenth more.
    stage.style.aspectRatio = ar >= 1 && n > 3 ? ar / 1.1 : ar;
    /* The pile is one sheet of paper with its inks in place; each ink still up is a sheet of its own. A landing sheet tucks in
       at the edge of the pile, and its ink wipes onto the print in register as far as the sheet has gone in, so two sheets
       never show through each other out of place. */
    function sheetOf(cls, kids) { var s = document.createElement('span'); s.className = cls; kids.forEach(function (c) { s.appendChild(c); }); stack.appendChild(s); return s; }
    var inks = w.inks.map(function (_, k) { return sheet(k); }), arts = w.inks.map(function (_, k) { return sheet(k); });
    var ups = arts.map(function (a) { return sheetOf('ly-up', [a]); }), pile = sheetOf('ly-pile', inks.concat(scan));   // the pile lies over the edge tucked under it

    var LAND = .84, TUCK = 3, GAP = 6, ready = false, open = false, seen = false, opening = false, p = n, on = [], lev = [], keys = null, stops = null, lastW = 0, lastH = 0, raf = 0, fade = 0, timer = 0;
    for (k = 0; k < n; k++) on[k] = lev[k] = 1;
    function cut(side, f) { f = (f * 100).toFixed(3) + '%'; return 'inset(' + (side === 'bottom' ? '0 0 ' + f + ' 0' : '0 0 0 ' + f) + ')'; }
    // The part of a landing sheet still outside, plus a strip under the pile that stops where the pile's own slanted edge does.
    function tucked(f, m) {
      var wide = ar >= 1, o = 1 - f, t = Math.max(0, f - TUCK / (wide ? m[3] * keys.h : m[0] * keys.w)),
          z = wide ? -m[2] * o * keys.h / (m[0] * keys.w) : 1 + m[1] * o * keys.w / (m[3] * keys.h);
      return 'polygon(' + (wide ? [[0, 0], [1, 0], [1, 1 - t], [z, 1 - t], [z, o], [0, o]] : [[t, 0], [1, 0], [1, 1], [f, 1], [f, z], [t, z]]).map(function (c) {
        return (c[0] * 100).toFixed(3) + '% ' + (c[1] * 100).toFixed(3) + '%';
      }).join(',') + ')';
    }
    function mix(a, b, t) { return a + (b - a) * t; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function soft(q) { return q * q * (3 - 2 * q); }
    function out(q) { return 1 - Math.pow(1 - q, 3); }

    function measure() {
      var r = stage.getBoundingClientRect(), W = r.width, H = r.height; if (!W) return false;
      lastW = stage.clientWidth; lastH = stage.clientHeight;
      var pw = Math.min(W, H * ar), dpr = window.devicePixelRatio || 1;
      function snap(x) { return Math.round((r.left + x) * dpr) / dpr - r.left; }   // on whole pixels, so the finished print is as sharp as in the Print tab
      var mid = snap((W - pw) / 2), box = { W: W, H: H, w: snap((W + pw) / 2) - mid, h: pw / ar, n: n, ar: ar };
      [pile, scan].concat(ups, inks, arts).forEach(function (el) { el.style.width = box.w + 'px'; el.style.height = box.h + 'px'; });
      keys = []; keys.w = box.w; keys.h = box.h;
      for (var i = 1; i <= n; i++) keys[i] = i === n ? { pile: [1, 0, 0, 1, mid, 0], up: [], step: 0 } : layout(i, box);
      var step = (W + GAP) / n; stops = [0];                   // the handle stops at the middle of each ink's dash
      for (i = 1; i <= n; i++) stops[i] = step * (i - .5) - GAP / 2;
      return true;
    }
    function place(el, m) { el.style.transform = 'matrix(' + m.map(function (e) { return e.toFixed(4); }).join(',') + ')'; }
    function between(a, b, q) { return a.map(function (e, j) { return mix(e, b[j], q); }); }
    function render(v) {
      p = clamp(v, 1, n);
      if (!keys) return;
      if (opening) range.value = Math.round(p);                // so arrow keys start from what shows
      var at = ready ? p : n, ink = ready ? lev : lev.map(function () { return 1; });   // the finished print until the layers are in
      var i = Math.min(n - 1, Math.floor(at)), q = at - i;
      if (n === 1) { i = 1; q = 0; }
      if (i === n - 1) q = clamp(q / LAND, 0, 1);              // the last sheet lands a little early, then the scan takes over
      var A = keys[i], B = keys[i + 1] || A, wide = ar >= 1, m = between(A.pile, B.pile, q);
      place(pile, m);
      pile.style.setProperty('--s', (i === n - 1 ? clamp(q * 4 - 3, 0, 1) : 0).toFixed(3));
      var size = (wide ? m[3] * keys.h : m[0] * keys.w), inn = clamp(1 - A.step * (1 - q) / size, 0, 1);   // how much of the landing sheet is in
      // While a sheet tucks in, the pile's paper stops a hair short of its ink there, so no pale line shows at the join.
      pile.style.padding = inn > 0 && inn < 1 ? (wide ? '1px 0 0' : '0 1px 0 0') : '';
      for (var k = 0; k < n; k++) {
        var on1 = k < i ? 1 : k === i ? inn : 0;
        inks[k].style.visibility = on1 ? '' : 'hidden'; inks[k].firstChild.style.opacity = arts[k].firstChild.style.opacity = ink[k];
        inks[k].style.clipPath = on1 < 1 ? cut(wide ? 'bottom' : 'left', 1 - on1) : '';
        ups[k].style.visibility = on1 < 1 && k ? '' : 'hidden';
        ups[k].style.clipPath = on1 > 0 ? tucked(on1, m) : '';
        if (k >= i && k) place(ups[k], between(A.up[k], k === i ? B.pile : B.up[k], q));
      }
      // The real scan takes over only when every ink is down and none is switched off.
      var least = Math.min.apply(null, ink);
      scan.style.opacity = (soft(clamp((at - n + 1 - LAND) / (1 - LAND), 0, 1)) * soft(clamp(least * 2 - 1, 0, 1))).toFixed(3);
      btns.forEach(function (b, k) { dashes[k].style.setProperty('--l', lev[k].toFixed(3)); b.classList.toggle('is-on', on[k] > 0); });
      handle.style.transform = 'translateX(' + xAt(p).toFixed(2) + 'px)';
    }
    function xAt(v) { var i = Math.min(n - 1, Math.floor(v)); return n === 1 ? stops[1] : mix(stops[i], stops[i + 1], v - i); }
    function pAt(x) { for (var i = 1; i < n - 1 && x > stops[i + 1]; i++); return clamp(i + (x - stops[i]) / (stops[i + 1] - stops[i]), 1, n); }

    function words(at) {
      var r = Math.round(at), all = n === 2 ? 'Both inks' : 'All ' + n + ' inks', off = w.inks.filter(function (_, k) { return !on[k]; });
      return (r < n ? r + ' of ' + n + ', ' + w.inks.slice(0, r).join(', ') : all + (off.length ? ' together' : ', the finished print')) + (off.length ? '. ' + off.join(', ') + ' off' : '');
    }
    function settled(quiet) { range.value = Math.round(p); range.setAttribute('aria-valuetext', words(p)); say.textContent = quiet ? '' : words(p); }
    function halt() { cancelAnimationFrame(raf); clearTimeout(timer); raf = 0; opening = false; held(false); }
    function held(v) { slide.classList.toggle('is-held', v); }
    function glide(to, ms, ease, quiet, then) {
      halt(); var from = p, t0 = 0;
      if (still || !ms || from === to) { render(to); settled(quiet); if (then) then(); return; }
      raf = requestAnimationFrame(function step(t) {
        t0 = t0 || t; var q = Math.min(1, (t - t0) / ms);
        render(mix(from, to, q < 1 ? ease(q) : 1));
        if (q < 1) raf = requestAnimationFrame(step); else if (then) { raf = 0; then(); } else { halt(); settled(quiet); }
      });
    }
    // The opening: a list of [where, how long, rest afterwards]. The handle looks held throughout, as if a thumb were on it.
    function play(steps) {
      var s = steps[0], rest = steps.slice(1);
      glide(s[0], s[1], soft, true, function () {
        if (rest.length) timer = setTimeout(function () { play(rest); }, s[2]);
        else timer = setTimeout(function () { halt(); settled(true); }, s[2]);
      });
      opening = true; held(true);
    }
    function settle(to) { glide(to, 220 + 300 * Math.min(1.5, Math.abs(to - p)), out); }
    function flip(k) {                                         // runs beside the slider's own movement, never instead of it
      remember('used'); on[k] = on[k] ? 0 : 1; btns[k].setAttribute('aria-pressed', String(!!on[k]));
      range.setAttribute('aria-valuetext', words(raf ? +range.value : p)); say.textContent = '';   // the button itself announces its new state
      cancelAnimationFrame(fade);
      var from = lev.slice(), t0 = 0;
      if (still) { lev = on.slice(); render(p); return; }
      fade = requestAnimationFrame(function step(t) {
        t0 = t0 || t; var q = Math.min(1, (t - t0) / 260);
        lev = from.map(function (a, j) { return mix(a, on[j], q < 1 ? out(q) : 1); });
        render(p); if (q < 1) fade = requestAnimationFrame(step);
      });
    }

    /* The thumb: sideways slides, up and down scrolls the page, a tap on an ink switches it.
       A tap or a page scroll lets the opening finish; only a slide takes over from it. */
    var d = null;
    function down(e) {
      if (!e.isPrimary) { drop(null); return; }
      if (e.button || !stops || n < 2) return;
      var own = e.currentTarget === slide, was = opening, busy = own && was || !was && (raf > 0 || p !== Math.round(p)); if (own || !was) halt();
      if (own) held(true);
      if (own && e.pointerType === 'mouse') { slide.setPointerCapture(e.pointerId); setTimeout(function () { range.focus({ preventScroll: true }); }, 0); }
      d = { id: e.pointerId, el: e.currentTarget, x: e.clientX, y: e.clientY, busy: busy, was: own && was, t: e.timeStamp, lx: e.clientX, v: 0 };
    }
    function move(e) {
      if (!d || e.pointerId !== d.id) return;
      if (e.pointerType === 'mouse' && !e.buttons) { drop(null); return; }
      var dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.locked) {
        if (Math.abs(dx) < 5 || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
        halt(); held(true); d.locked = true; d.x = e.clientX; d.at = xAt(p); try { d.el.setPointerCapture(d.id); } catch (_) {}
        return;
      }
      var dt = e.timeStamp - d.t;
      if (dt > 0) { d.v = mix(d.v, (e.clientX - d.lx) / dt, .5); d.t = e.timeStamp; d.lx = e.clientX; }
      var x = d.at + dx, c = clamp(x, stops[1], stops[n]);
      if (c !== x && d.el === stage) d.x += x - c;             // past the end on the picture, turning back answers at once; the handle itself waits for the thumb
      render(pAt(c));
    }
    function drop(e) {
      if (!d || (e && e.pointerId !== d.id)) return;
      var g = d; d = null; if (!opening) held(false);
      if (g.locked) settle(Math.round(clamp(p + clamp((e && e.type === 'pointerup' && e.timeStamp - g.t < 80 ? g.v : 0) * .55, -.49, .49), 1, n)));
      else if (e && e.type === 'pointerup' && g.el === slide) glide(Math.round(pAt(e.clientX - slide.getBoundingClientRect().left)), 420, soft);   // a tap on the track goes there
      else if (g.was) { glide(1, 700, soft, true); opening = true; }               // the page was scrolled from the slider: finish opening
      else if (g.busy) settle(Math.round(p));
    }
    [stage, slide].forEach(function (el) {
      el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
      el.addEventListener('touchmove', function (e) { if (d && d.locked && e.cancelable) e.preventDefault(); }, { passive: false });
    });
    slide.addEventListener('click', function () {});           // marks the slider as tappable, or phones give touches near its lower edge to the names
    btns.forEach(function (b, k) { b.addEventListener('click', function () { flip(k); }); });
    el.querySelector('.ly-inks').addEventListener('touchstart', function () {}, { passive: true });   // lets iOS show the pressed state
    range.addEventListener('input', function () { range.setAttribute('aria-valuetext', words(+range.value)); glide(+range.value, 420, out, true); });
    addEventListener('resize', function () { if (open && (stage.clientWidth !== lastW || stage.clientHeight !== lastH) && measure()) render(p); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (open && measure()) render(p); });

    // The layers can take a while on a slow connection. Until all of them are here the picture stays the finished
    // print, whatever is tapped; if one never comes, it stays that way.
    var loaded = Promise.all(inks.concat(arts).map(function (s) { return s.firstChild; }).concat(scan).map(function (im) { return im.decode().catch(function () {}); })).then(function () {
      ready = inks.every(function (s) { return s.firstChild.naturalWidth; });
      if (open) render(p);
    });

    settled(true);
    return {
      el: el,
      // Opens as the finished print, just as the Print tab left it, then comes apart by itself. The first time ever it is
      // slower and also goes one ink back and forth, so it is plain that the handle moves the sheets, both ways.
      start: function () {
        if (open && keys) return;                              // the Layers tab tapped again
        open = true; halt(); if (!measure()) return;
        if (seen || still) { if (!seen) p = 1; seen = true; render(p); settled(true); return; }
        seen = opening = true; render(n);
        loaded.then(function () {
          if (!ready) { opening = false; return; }
          if (!opening) return;
          held(true);
          clearTimeout(timer);
          timer = setTimeout(function () {
            if (demo) { demo = false; remember('seen'); play([[1, 1500, 500], [2, 900, 350], [1, 800, 250]]); } else play([[1, 1100, 0]]);
          }, demo ? 700 : 450);
        });
      },
      stop: function () { open = false; d = null; if (opening && p === n) seen = false;   // left before it came apart: it does so next time
        p = opening ? 1 : Math.round(p); halt(); }
    };

    /* Where the sheets lie with i inks down: they share the stage evenly and never cover each other, so they turn to face you
       as they join. Wide prints lift apart upward, tall ones stand and part sideways. */
    function layout(i, b) {
      var GAP = 7, LEAN = .2, wide = b.ar >= 1, L = wide ? b.H : b.W, S = wide ? b.h : b.w, c = b.n - i + 1, up = [], k, m, sk, s,
          size = Math.min(S * .72, (L - GAP * (c - 1)) / c), t = size / S, step = Math.min(size + GAP * 3, (L - size) / (c - 1)), base = (L - size - step * (c - 1)) / 2;
      if (wide) {
        sk = b.w * LEAN * (1 - t); s = Math.min(1, (b.W - sk) / b.w);
        m = function (q) { return [s, 0, -sk / b.h, t, (b.W - b.w * s - sk) / 2 + sk, L - base - size - q * step]; };
      } else {
        sk = b.h * LEAN * (1 - t); s = Math.min(1, (b.H - sk) / b.h);
        m = function (q) { return [t, -sk / b.w, 0, s, base + q * step, (b.H - b.h * s - sk) / 2 + sk]; };
      }
      for (k = i; k < b.n; k++) up[k] = m(k - i + 1);
      return { pile: m(0), up: up, step: step };
    }
  }

  /* ---------- Email signup (free Mailchimp audience; address in works.js) ---------- */
  function signup() {
    var url = window.BPC_SIGNUP_FORM || '';
    // Mailchimp's hidden bot trap: a field named b_<u>_<id> that people leave empty.
    var u = (url.match(/[?&]u=([^&]+)/) || [])[1], lid = (url.match(/[?&]id=([^&]+)/) || [])[1];
    var trap = u && lid ? 'b_' + u + '_' + lid : '';
    var html = function (cls) {
      return '<form class="signup ' + cls + '"' + (url ? ' action="' + esc(url) + '" method="post"' : '') + '>' +
        '<label for="su-' + cls + '">Get an email when we have new prints.</label>' +
        '<span class="su-row"><input id="su-' + cls + '" type="email" name="EMAIL" required placeholder="you@example.com" autocomplete="email"' + (url ? '' : ' disabled') + '>' +
        '<button type="submit" class="btn"' + (url ? '' : ' disabled') + '>Sign up</button></span>' +
        (trap ? '<span aria-hidden="true" style="position:absolute;left:-5000px"><input type="text" name="' + esc(trap) + '" tabindex="-1" value=""></span>' : '') +
        (url ? '' : '<span class="mono mute">[Signup coming soon]</span>') +
      '</form>';
    };
    var foot = document.querySelector('.site-footer .bar');
    if (foot) foot.insertAdjacentHTML('beforebegin', html('foot'));
    var side = document.querySelector('.side-foot');
    if (side) side.insertAdjacentHTML('beforebegin', html('side'));
    if (!url) return;
    // Mailchimp (Nov 29, replacing Kit). Its endpoints allow no cross-site reads, so post the
    // form into a hidden frame and keep the visitor on the page. The browser checks the address
    // format first (type="email"); Mailchimp handles the rest.
    var n = 0;
    document.querySelectorAll('form.signup').forEach(function (f) {
      var name = 'su-frame-' + (++n);
      var frame = document.createElement('iframe');
      frame.name = name; frame.title = 'Signup'; frame.hidden = true; frame.tabIndex = -1;
      f.appendChild(frame);
      f.target = name;
      f.addEventListener('submit', function () {
        var btn = f.querySelector('button');
        var note = f.querySelector('.su-note') || f.appendChild(document.createElement('span'));
        note.className = 'su-note mono';
        note.setAttribute('role', 'status');
        btn.disabled = true;
        note.textContent = 'Sending…';
        frame.addEventListener('load', function () {
          f.querySelector('.su-row').remove();
          note.textContent = 'Thanks. You\'re on the list.';
        }, { once: true });
      });
    });
  }

  // Images fade in once loaded (design polish 2, Nov 28).
  function fadeImages(root) {
    root.querySelectorAll('main img').forEach(function (im) {
      if (im.complete && im.naturalWidth) return;
      im.classList.add('ld', 'ld-in');
      var done = function () { im.classList.remove('ld'); };
      im.addEventListener('load', done, { once: true });
      im.addEventListener('error', done, { once: true });
    });
  }

  /* ---------- Visitor stats (GoatCounter: free, no cookies, no banner; code in works.js) ---------- */
  // Counts page views, plus two events: opening a print's quick look, and clicking a Buy button.
  function stats() {
    var code = window.BPC_GOATCOUNTER || '';
    if (!code) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://' + code + '.goatcounter.com/count');
    s.onload = function () { waiting.splice(0).forEach(function (ev) { countEvent(ev[0], ev[1]); }); };
    document.head.appendChild(s);
  }
  var waiting = [];
  function countEvent(path, title) {
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path, title: title, event: true });
    else if (window.BPC_GOATCOUNTER) waiting.push([path, title]);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="buy.stripe.com"]');
    if (!a) return;
    var box = a.closest('[data-fmt-box]'), set = a.closest('.set-plate');
    var w = box ? WORKS[Number(box.getAttribute('data-fmt-box'))] : null;
    var picked = box && box.querySelector('.fmt input:checked');
    var f = w ? optionsOf(w)[picked ? Number(picked.value) : 0] : null;
    if (w) countEvent('buy-' + pageName(w) + (f ? '-' + slug(f.label) : ''), 'Buy: ' + w.title + (w.colorway ? ', ' + w.colorway : '') + (f ? ' (' + f.label + ')' : ''));
    else if (set) countEvent('buy-' + set.id, 'Buy: ' + (set.getAttribute('aria-label') || set.id));
  });

  // An old or mistyped print address (prints/<name>.html with no page yet) goes to the
  // print's page by number instead of the 404 page.
  function rescueMissing() {
    var m = location.pathname.match(/\/prints\/([^/]+)\.html$/);
    if (!m) return false;
    for (var i = 0; i < WORKS.length; i++) {
      if (pageName(WORKS[i]) === m[1]) { location.replace('print.html?no=' + slug(WORKS[i].no)); return true; }
    }
    return false;
  }

  /* Computer menu: slides up while you scroll down, back when you scroll up (Jon, Dec 18). */
  function hideOnScroll() {
    var root = document.documentElement, last = window.scrollY;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      root.classList.toggle('scroll-down', y > last && y > 120 && !root.classList.contains('menu-lock'));
      last = y;
    }, { passive: true });
  }

  /* Phones: the page names fold behind a Menu button in the upper right (Jon, Dec 18). */
  function phoneMenu() {
    var header = document.querySelector('.site-header'), bar = header && header.querySelector('.bar'),
        nav = bar && bar.querySelector('.nav');
    if (!nav) return;
    nav.id = nav.id || 'main-nav';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'menu-btn';
    btn.setAttribute('aria-controls', nav.id); btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Menu');
    btn.innerHTML = '<span class="menu-icon" aria-hidden="true"><i></i><i></i></span>';
    bar.insertBefore(btn, nav);
    var pm = document.createElement('div');
    pm.className = 'pmenu'; pm.id = 'phone-menu';
    var links = document.createElement('nav');
    links.className = 'pm-links'; links.setAttribute('aria-label', 'Main');
    nav.querySelectorAll('a').forEach(function (a) { links.appendChild(a.cloneNode(true)); });
    pm.appendChild(links);
    var foot = document.createElement('div');
    foot.className = 'pm-foot';
    foot.innerHTML = '<span>Signed and numbered. Ships from Brooklyn.</span><a href="https://www.instagram.com/backyardpress.club/">Instagram</a>';
    pm.appendChild(foot);
    document.body.appendChild(pm);
    btn.setAttribute('aria-controls', 'phone-menu');
    pm.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    function set(open) {
      document.documentElement.style.setProperty('--hh', Math.round(header.getBoundingClientRect().bottom) + 'px');
      header.classList.toggle('menu-open', open);
      document.documentElement.classList.toggle('menu-lock', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    }
    btn.addEventListener('click', function () { set(!header.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    cartHeader();
    phoneMenu();
    hideOnScroll();
    var page = document.body.getAttribute('data-page');
    if (page === 'missing' && rescueMissing()) return;
    stats();
    signup();
    if (page === 'shop') {
      var home = document.querySelector('[data-home]'), split = document.querySelector('[data-split]');
      if (home) shop(home);
      if (split) shopSplit(split);
    }
    if (page === 'catalog') catalogue(document);
    if (page === 'printing') inkPicker(document);
    if (page === 'print') printPage(document.querySelector('[data-print]'));
    if (page === 'shop' || page === 'catalog') {
      openFromHash();
      window.addEventListener('hashchange', openFromHash);
    }
    fadeImages(document);
    var y = document.querySelector('[data-year]');
    if (y) y.textContent = new Date().getFullYear();
  });
})();
