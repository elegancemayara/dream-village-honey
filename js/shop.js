/* Dream Village Honey — shop + product page.
   Reads js/catalog.js. Shares the bag with the homepage (localStorage "dvh:cart", lines {id, qty}). */
(function () {
  'use strict';
  var C = window.DVH && window.DVH.catalog;
  if (!C) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
  var calm = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('dvh:' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('dvh:' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var sampleTag = C.samplePrices ? '<span class="price-tag">Sample price</span>' : '';
  function fromPrice(p) {
    var min = Math.min.apply(null, p.variants.map(function (v) { return v.price; }));
    return (p.variants.length > 1 ? 'From ' : '') + C.money(min);
  }
  function picture(img, sizes, alt, focus, opts) {
    opts = opts || {};
    return '<img src="' + C.src(img, sizes, 1600) + '" srcset="' + C.srcset(img, sizes) + '" sizes="' + (opts.sizes || '(max-width: 900px) 100vw, 58vw') + '" alt="' + esc(alt || '') + '"' +
      (focus ? ' style="object-position:' + focus + '"' : '') + (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }

  /* ---------- toast ---------- */
  var toastEl = $('[data-toast]'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('is-visible');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2600);
  }

  /* ---------- bag ---------- */
  var cart = (store.get('cart') || []).filter(function (l) { return l && C.line(l.id); });
  cart.forEach(function (l) { l.id = C.line(l.id).id; });
  var holdHeader = 0;
  var cartEl = $('#cart'), scrim = $('[data-cart-scrim]'), body = $('[data-cart-body]'), lastFocus;
  function save() { store.set('cart', cart); }
  function render() {
    var n = cart.reduce(function (s, l) { return s + l.qty; }, 0);
    $$('[data-cart-count]').forEach(function (el) { el.textContent = n; });
    var tot = $('[data-cart-total]');
    if (!cart.length) { body.innerHTML = '<p class="cart-empty">Your bag is empty.</p>'; if (tot) tot.hidden = true; return; }
    var sum = 0;
    body.innerHTML = cart.map(function (l, i) {
      var d = C.line(l.id); sum += d.price * l.qty;
      return '<div class="cart-line"><a class="cart-thumb" href="product.html?p=' + d.product + '" style="background-image:url(' + d.thumb + ')" aria-hidden="true" tabindex="-1"></a><div><h3>' + esc(d.name) + '</h3><p>' +
        esc(d.size) + ' · ' + C.money(d.price) + '</p><button class="cart-remove" type="button" data-remove="' + i + '">Remove</button></div>' +
        '<div class="qty" role="group" aria-label="Quantity"><button type="button" data-line="' + i + '" data-d="-1" aria-label="One less">−</button><input type="number" value="' + l.qty + '" min="1" max="12" aria-label="Quantity" data-line-input="' + i + '"><button type="button" data-line="' + i + '" data-d="1" aria-label="One more">+</button></div></div>';
    }).join('');
    if (tot) { tot.hidden = false; $('[data-cart-sum]').textContent = C.money(sum); }
  }
  function add(id, qty) {
    var l = cart.find(function (x) { return x.id === id; });
    if (l) l.qty = clamp(l.qty + qty, 1, 12); else cart.push({ id: id, qty: qty });
    save(); render();
    var d = C.line(id); toast(qty + ' × ' + d.name + ', ' + d.size + ' added to your bag');
    header.classList.remove('is-hidden'); holdHeader = Date.now() + 1500;
    var bag = $('.bag-btn'); if (bag && !calm()) { bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); }
  }
  body.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-remove')) cart.splice(+b.getAttribute('data-remove'), 1);
    else if (b.hasAttribute('data-line')) { var l = cart[+b.getAttribute('data-line')]; l.qty = clamp(l.qty + +b.getAttribute('data-d'), 1, 12); }
    save(); render();
  });
  body.addEventListener('change', function (e) { var i = e.target.getAttribute('data-line-input'); if (i == null) return; cart[+i].qty = clamp(parseInt(e.target.value, 10) || 1, 1, 12); save(); render(); });
  function openCart() {
    lastFocus = document.activeElement; scrim.hidden = false; cartEl.hidden = false;
    requestAnimationFrame(function () { scrim.classList.add('is-open'); cartEl.classList.add('is-open'); });
    document.body.style.overflow = 'hidden'; setTimeout(function () { $('[data-close-cart]').focus(); }, 60);
  }
  function closeCart() {
    scrim.classList.remove('is-open'); cartEl.classList.remove('is-open'); document.body.style.overflow = '';
    setTimeout(function () { scrim.hidden = true; cartEl.hidden = true; }, calm() ? 0 : 450);
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', openCart); });
  $('[data-close-cart]').addEventListener('click', closeCart); scrim.addEventListener('click', closeCart);
  cartEl.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return; var f = $$('button:not([disabled]), input, a', cartEl); if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  window.addEventListener('storage', function (e) { if (e.key === 'dvh:cart') { cart = (store.get('cart') || []).filter(function (l) { return C.line(l.id); }); render(); } });

  /* ---------- mobile menu ---------- */
  var header = $('.site-header'), menuBtn = $('.menu-btn'), menu = $('#mobile-menu');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open); menu.hidden = !open; header.classList.toggle('menu-open', open);
    if (open) { header.setAttribute('data-logo', 'dark'); header.setAttribute('data-nav', 'dark'); } else tone();
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!cartEl.hidden) closeCart(); else if (menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });
  $$('[data-pending]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); toast('This page follows soon.'); }); });

  /* ---------- header type colour follows what is underneath ---------- */
  function toneAt(x, y) {
    var els = document.elementsFromPoint(x, y);
    for (var i = 0; i < els.length; i++) {
      if (header.contains(els[i])) continue;
      var t = els[i].closest('[data-tone]'); if (t) return t.getAttribute('data-tone');
    }
    return 'light';
  }
  var toneQ = false;
  function tone() {
    toneQ = false;
    if (header.classList.contains('menu-open')) return;
    /* measure where the header sits when shown, also while it is slid away */
    var off = header.getBoundingClientRect().top;
    var logo = $('.logo', header).getBoundingClientRect(), bag = $('.bag-btn', header).getBoundingClientRect();
    header.setAttribute('data-logo', toneAt(logo.left + logo.width / 2, logo.top - off + logo.height / 2));
    header.setAttribute('data-nav', toneAt(bag.left - 8, bag.top - off + bag.height / 2));
  }
  function qTone() { if (!toneQ) { toneQ = true; requestAnimationFrame(tone); } }
  /* the header steps aside while you scroll down through the products, and comes back when you scroll up */
  var lastY = scrollY;
  addEventListener('scroll', function () {
    var y = scrollY, d = y - lastY; if (Math.abs(d) < 6) return;
    if (Date.now() < holdHeader) { lastY = y; return; }
    header.classList.toggle('is-hidden', d > 0 && y > 140 && menuBtn.getAttribute('aria-expanded') !== 'true');
    lastY = y;
  }, { passive: true });
  addEventListener('scroll', qTone, { passive: true }); addEventListener('resize', qTone);

  /* ---------- reveal ---------- */
  function reveals() {
    var els = $$('.reveal:not(.is-in)');
    if (!('IntersectionObserver' in window) || calm()) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- buy form (size chips, qty, add) ---------- */
  function buyForm(form, p, onSize) {
    var fs = $('[data-sizes]', form), input = $('[data-qty-input]', form);
    fs.insertAdjacentHTML('beforeend', p.variants.map(function (v, i) {
      return '<label class="size-chip"><input type="radio" name="size-' + p.id + '" value="' + v.id + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(v.size) + '</span></label>';
    }).join(''));
    if (p.variants.length < 2) fs.classList.add('is-single');
    fs.addEventListener('change', function () { onSize && onSize(current()); });
    function current() { var r = $('input:checked', fs); return p.variants.find(function (v) { return v.id === r.value; }); }
    form.addEventListener('click', function (e) {
      var b = e.target.closest('[data-qty]'); if (!b || !input) return;
      input.value = clamp((parseInt(input.value, 10) || 1) + +b.getAttribute('data-qty'), 1, 12);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      add(current().id, input ? clamp(parseInt(input.value, 10) || 1, 1, 12) : 1);
      if (input) input.value = 1;
    });
    return current;
  }
  /* shop rows: a quiet version, sizes as words, one button (quantity lives on the product page) */
  function rowBuyHTML(p) {
    return '<form class="row-buy" data-buy-form>' +
      '<fieldset class="sizes sizes-line" data-sizes><legend class="sr-only">Size</legend></fieldset>' +
      '<div class="row-actions"><button class="btn-pill" type="submit">Add to bag</button>' +
      '<a class="prow-more" href="product.html?p=' + p.id + '">Discover ' + esc(p.short) + ' <span aria-hidden="true">→</span></a></div></form>';
  }
  function buyFormHTML(p) {
    return '<form class="pdp-buy" data-buy-form><fieldset class="sizes" data-sizes><legend>Size</legend></fieldset><div class="buy">' +
      '<div class="qty" role="group" aria-label="Quantity"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button>' +
      '<input type="number" value="1" min="1" max="12" inputmode="numeric" aria-label="Quantity" data-qty-input>' +
      '<button type="button" data-qty="1" aria-label="Increase quantity">+</button></div>' +
      '<button class="btn-pill btn-wide" type="submit">Add to bag</button></div></form>';
  }

  /* ---------- shop page ---------- */
  var range = $('[data-shop-range]');
  if (range) {
    var groups = C.groups || [{ id: 'all', title: 'Our honey', line: '' }];
    var rowHTML = function (p, k, n, flip, t, first, groupTitle) {
      return '<section class="prow prow-' + t + (flip ? ' is-flip' : '') + '" data-tone="' + (t === 'forest' ? 'dark' : 'light') + '" aria-labelledby="p-' + p.id + '">' +
        '<a class="prow-media" href="product.html?p=' + p.id + '" data-tone="dark" tabindex="-1" aria-hidden="true">' + picture(p.img, p.sizes, '', p.focus, { sizes: '(max-width: 900px) 100vw, 56vw', eager: first }) + '</a>' +
        '<div class="prow-copy reveal"><span class="prow-big" aria-hidden="true">' + String(k + 1).padStart(2, '0') + '</span>' +
        '<p class="prow-no">' + esc(groupTitle) + ' <i>' + String(k + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0') + '</i></p>' +
        '<h2 id="p-' + p.id + '"><a href="product.html?p=' + p.id + '">' + esc(p.name) + '</a></h2>' +
        '<p class="prow-tagline">' + esc(p.tagline) + '</p>' +
        '<div class="price-row"><span class="price" data-price>' + C.money(p.variants[0].price) + '</span>' +
        (p.variants.length < 2 ? '<span class="price-size">' + esc(p.variants[0].size) + '</span>' : '') + sampleTag + '</div>' +
        rowBuyHTML(p) + '</div></section>';
    };
    /* one cream heading per collection, then its products, alternating forest green and sand */
    var html = '', order = [], flipI = 0;
    groups.forEach(function (g) {
      var ps = C.products.filter(function (p) { return (p.group || 'all') === g.id; });
      if (!ps.length) return;
      ps.forEach(function (p, k) {
        var row = rowHTML(p, k, ps.length, flipI++ % 2 === 1, k % 2 === 0 ? 'forest' : 'beige', order.length === 0, g.title);
        /* the first photo of every collection opens with the same curve as the hero */
        html += k === 0 ? row.replace('<section class="prow ', '<section id="' + g.id + '" class="prow is-lead ') : row;
        order.push(p);
      });
    });
    range.innerHTML = html;
    $$('.prow', range).forEach(function (row, i) {
      var p = order[i], price = $('[data-price]', row);
      buyForm($('[data-buy-form]', row), p, function (v) { price.textContent = C.money(v.price); });
    });
    /* slow drift in the photos while scrolling, for depth (off with reduced motion) */
    var medias = $$('.prow-media img', range), driftQ = false;
    function drift() {
      driftQ = false; var vh = innerHeight;
      medias.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var t = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        img.style.transform = 'translate3d(0,' + (t * 4).toFixed(2) + '%,0) scale(1.1)';
      });
    }
    if (!calm()) { addEventListener('scroll', function () { if (!driftQ) { driftQ = true; requestAnimationFrame(drift); } }, { passive: true }); addEventListener('resize', drift); drift(); }
    var gnav = $('[data-group-nav]');
    if (gnav && groups.length > 1) {
      gnav.innerHTML = groups.map(function (g) { return '<a href="#' + g.id + '">' + esc(g.title) + '</a>'; }).join('');
      gnav.hidden = false;
    }
  }

  /* ---------- product page ---------- */
  var pdp = $('.pdp');
  if (pdp) {
    var id = new URLSearchParams(location.search).get('p');
    var p = C.product(id) || C.products[0];
    document.title = p.name + ' — Dream Village Honey';
    var md = $('meta[name="description"]'); if (md) md.setAttribute('content', p.tagline + ' ' + p.text);
    $$('[data-p]').forEach(function (el) { el.textContent = p[el.getAttribute('data-p')]; });
    if (C.samplePrices) $('[data-sample]').hidden = false;
    /* food info for honey and gifts, care info for the soap */
    var kind = p.group === 'care' ? 'care' : 'food';
    $$('details[data-for]').forEach(function (d) { d.hidden = d.getAttribute('data-for') !== kind; });
    $$('[data-note]').forEach(function (n) { n.hidden = n.getAttribute('data-note') !== kind; });
    var price = $('[data-price]');
    function showPrice(v) { price.textContent = C.money(v.price); }
    var cur = buyForm($('[data-buy-form]'), p, showPrice); showPrice(cur());
    $('[data-specs]').innerHTML = p.specs.map(function (s) { return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('');

    /* gallery: full-height photos, swipe / arrows / dots, crossfade */
    var slides = $('[data-slides]'), g = p.gallery, at = 0;
    slides.innerHTML = g.map(function (s, i) {
      return '<figure class="pdp-slide' + (i === 0 ? ' is-on' : '') + '"' + (i ? ' aria-hidden="true"' : '') + '>' + picture(s.img, s.sizes, s.alt, s.focus, { eager: i === 0 }) + '</figure>';
    }).join('');
    if (g.length > 1) {
      var nav = $('[data-slide-nav]'), dots = $('[data-dots]'); nav.hidden = false;
      dots.innerHTML = g.map(function (s, i) { return '<button type="button" aria-label="Photo ' + (i + 1) + ' of ' + g.length + '"' + (i === 0 ? ' aria-current="true"' : '') + '></button>'; }).join('');
      var go = function (n) {
        at = (n + g.length) % g.length;
        $$('.pdp-slide', slides).forEach(function (f, i) { f.classList.toggle('is-on', i === at); f.toggleAttribute('aria-hidden', i !== at); });
        $$('button', dots).forEach(function (b, i) { if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      };
      nav.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-slide')) go(at + +b.getAttribute('data-slide')); else go($$('button', dots).indexOf(b));
      });
      var sx = null;
      slides.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
      slides.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(at + (dx < 0 ? 1 : -1)); sx = null; });
    }

    /* the rest of the range, as large photo tiles */
    $('[data-more]').innerHTML = C.products.filter(function (q) { return q.id !== p.id; }).map(function (q) {
      return '<a class="more-tile" href="product.html?p=' + q.id + '" data-tone="dark">' + picture(q.img, q.sizes, '', q.focus, { sizes: '(max-width: 760px) 100vw, 50vw' }) +
        '<span class="more-copy"><b>' + esc(q.name) + '</b><span>' + fromPrice(q) + (C.samplePrices ? ' <i class="price-tag">Sample price</i>' : '') + '</span><span class="more-go">Discover <span aria-hidden="true">→</span></span></span></a>';
    }).join('');
  }

  /* ---------- shop page: one wheel tick or key = one screen (desktop), like the homepage ---------- */
  if (range && !calm() && matchMedia('(min-width: 901px) and (pointer: fine)').matches) {
    var stops = [], busy = false, wheelAcc = 0, wheelT;
    var calcStops = function () {
      var y = scrollY, list = [0];
      /* the first photo starts with the wave cut; its own screen begins where the cut ends */
      var cut = $('.shop-hero .wave'), cutH = cut ? cut.getBoundingClientRect().height : 0;
      $$('.prow').forEach(function (r, i) { list.push(Math.round(r.getBoundingClientRect().top + y + (i === 0 ? cutH : 0))); });
      var fin = $('.shop-final'); if (fin) list.push(Math.round(fin.getBoundingClientRect().top + y));
      list.push(document.documentElement.scrollHeight - innerHeight);
      stops = list.filter(function (v, i, a) { return i === 0 || v - a[i - 1] > 40; });
    };
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var glide = function (to) {
      var from = scrollY, d = to - from, t0 = performance.now(), dur = Math.min(1100, 650 + Math.abs(d) * .25);
      busy = true;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur);
        scrollTo(0, from + d * ease(k));
        if (k < 1) requestAnimationFrame(step); else settle();
      })(t0);
    };
    /* stay locked until the trackpad's momentum has died down, so one swipe = one screen */
    var quietT, lastWheel = 0;
    var settle = function () {
      clearTimeout(quietT);
      var wait = Math.max(0, 220 - (performance.now() - lastWheel));
      quietT = setTimeout(function () { if (performance.now() - lastWheel < 200) settle(); else busy = false; }, wait + 40);
    };
    var page = function (dir) {
      calcStops();
      var y = scrollY, target = null;
      if (dir > 0) { for (var i = 0; i < stops.length; i++) if (stops[i] > y + 4) { target = stops[i]; break; } }
      else { for (var j = stops.length - 1; j >= 0; j--) if (stops[j] < y - 4) { target = stops[j]; break; } }
      if (target != null) glide(target);
    };
    var blockedEl = function (e) { return !cartEl.hidden || menuBtn.getAttribute('aria-expanded') === 'true' || (e.target.closest && e.target.closest('input, textarea, select, .cart'));} ;
    addEventListener('wheel', function (e) {
      if (blockedEl(e) || e.ctrlKey) return;
      e.preventDefault();
      lastWheel = performance.now();
      if (busy) return;
      wheelAcc += e.deltaY; clearTimeout(wheelT); wheelT = setTimeout(function () { wheelAcc = 0; }, 160);
      if (Math.abs(wheelAcc) >= 30) { page(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; }
    }, { passive: false });
    addEventListener('keydown', function (e) {
      if (blockedEl(e)) return;
      var k = e.key, dir = (k === 'PageDown' || k === 'ArrowDown' || (k === ' ' && !e.shiftKey)) ? 1 : (k === 'PageUp' || k === 'ArrowUp' || (k === ' ' && e.shiftKey)) ? -1 : 0;
      if (!dir) return; e.preventDefault(); if (!busy) page(dir);
    });
    /* in-page links (Honey / Care / Gifts) glide to their row */
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a) return;
      var t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
      e.preventDefault(); glide(Math.round(t.getBoundingClientRect().top + scrollY));
    });
  }

  /* ---------- the promises ride the hero's wave: their text is set on the curve itself ----------
     The list stays in the page (for readers and phones); on wider screens an SVG copy draws each
     title and line along a curve parallel to the hero's edge, so the three read as one flowing strip. */
  var NS = 'http://www.w3.org/2000/svg';
  var waveFit = function () {
    var band = $('.shop-promise'), list = $('.promise-list'), wave = $('.shop-hero .wave');
    if (!band || !list || !wave) return;
    document.documentElement.style.setProperty('--promise-h', band.offsetHeight + 'px');
    var old = $('.promise-curve'); if (old) old.parentNode.removeChild(old);
    list.classList.remove('is-curved');
    var lis = $$('.promise-list li');
    if (innerWidth <= 760 || !lis.length) return;
    var bb = band.getBoundingClientRect(), wb = wave.getBoundingClientRect();
    var W = wb.width, sy = wb.height / 120, H = bb.bottom - wb.top;
    var gap = parseFloat(getComputedStyle(band).paddingTop) || 30;
    var tEl = lis[0].querySelector('b'), dEl = lis[0].querySelector('span'), iEl = lis[0].querySelector('.promise-ic');
    var tSize = parseFloat(getComputedStyle(tEl).fontSize), dSize = parseFloat(getComputedStyle(dEl).fontSize);
    var icon = iEl ? iEl.getBoundingClientRect().width : 38;
    var b1 = gap + tSize * .82, b2 = b1 + dSize * 1.75;
    var X = function (x) { return (x * W / 1440).toFixed(1); };
    var curve = function (off) {
      var Y = function (y) { return (y * sy + off).toFixed(1); };
      return 'M' + X(-60) + ' ' + Y(58) + 'L0 ' + Y(70) + 'C' + X(260) + ' ' + Y(104) + ' ' + X(520) + ' ' + Y(112) + ' ' + X(760) + ' ' + Y(92) +
        'C' + X(1000) + ' ' + Y(72) + ' ' + X(1200) + ' ' + Y(34) + ' ' + X(1440) + ' ' + Y(26) + 'L' + X(1500) + ' ' + Y(23);
    };
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'promise-curve'); svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.style.top = (wb.top - bb.top) + 'px'; svg.style.left = (wb.left - bb.left) + 'px';
    var mk = function (tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; };
    var defs = mk('defs', {});
    var pT = mk('path', { id: 'pc-t', d: curve(b1) }, defs), pD = mk('path', { id: 'pc-d', d: curve(b2) }, defs);
    var pD2 = mk('path', { id: 'pc-d2', d: curve(b2 + dSize * 1.45) }, defs);
    var pI = mk('path', { d: curve((b1 - tSize * .7 + b2) / 2 - 2) }, defs);
    band.appendChild(svg);
    /* distance along a path to where it reaches x (the curve only moves right) */
    var lenAt = function (path, x) {
      var lo = 0, hi = path.getTotalLength();
      for (var i = 0; i < 24; i++) { var mid = (lo + hi) / 2; if (path.getPointAtLength(mid).x < x) lo = mid; else hi = mid; }
      return lo;
    };
    var probe = mk('text', { 'class': 'pc-d', 'font-size': dSize, opacity: 0 });
    var wide = function (str) { probe.textContent = str; return probe.getComputedTextLength(); };
    lis.forEach(function (li, n) {
      var t = li.querySelector('b'), d = li.querySelector('span'), ic = li.querySelector('.promise-ic');
      var tx = t.getBoundingClientRect().left - wb.left;
      var next = lis[n + 1] ? lis[n + 1].getBoundingClientRect().left - wb.left : W - 24;
      var room = next - tx - 28;
      var tt = mk('text', { 'class': 'pc-t', 'font-size': tSize });
      mk('textPath', { href: '#pc-t', startOffset: lenAt(pT, tx).toFixed(1) }, tt).textContent = t.textContent;
      /* the line under the title: break it in two where it would run into the next promise */
      var words = d.textContent.split(' '), l1 = d.textContent, l2 = '';
      if (wide(l1) > room) {
        for (var k = words.length - 1; k > 0; k--) { l1 = words.slice(0, k).join(' '); if (wide(l1) <= room) break; }
        l2 = words.slice(k).join(' ');
      }
      var dt = mk('text', { 'class': 'pc-d', 'font-size': dSize });
      mk('textPath', { href: '#pc-d', startOffset: lenAt(pD, tx).toFixed(1) }, dt).textContent = l1;
      if (l2) {
        var dt2 = mk('text', { 'class': 'pc-d', 'font-size': dSize });
        mk('textPath', { href: '#pc-d2', startOffset: lenAt(pD2, tx).toFixed(1) }, dt2).textContent = l2;
      }
      if (ic) {
        var r = ic.getBoundingClientRect(), cx = r.left + r.width / 2 - wb.left, l = lenAt(pI, cx);
        var p0 = pI.getPointAtLength(Math.max(0, l - 2)), p1 = pI.getPointAtLength(l + 2), pc = pI.getPointAtLength(l);
        var ang = Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI;
        var g = mk('g', { 'class': 'pc-i', transform: 'translate(' + pc.x.toFixed(1) + ' ' + pc.y.toFixed(1) + ') rotate(' + ang.toFixed(2) + ') translate(' + (-icon / 2) + ' ' + (-icon / 2) + ') scale(' + (icon / 32).toFixed(3) + ')' });
        g.appendChild(ic.firstElementChild.cloneNode(true));
      }
    });
    svg.removeChild(probe);
    list.classList.add('is-curved');
  };

  render(); reveals(); tone(); waveFit();
  addEventListener('resize', waveFit);
  addEventListener('load', function () { waveFit(); tone(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(waveFit);
})();
