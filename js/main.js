/* Dream Village Honey — page behaviour (v0.2).
   Static page first; all motion is progressive enhancement and switches off under
   prefers-reduced-motion or the prototype's "reduced motion" switch. */
(function () {
  'use strict';
  var cfg = (window.DVH && window.DVH.config) || { product: {} };
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('dvh:' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('dvh:' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (store.get('calm')) root.classList.add('calm');
  if (store.get('hideNotes')) root.classList.add('hide-notes');
  /* v1.0: a visitor whose phone asks for less motion still gets a calm page, but can choose the full experience with one tap */
  function motionOn() {
    root.classList.add('motion-ok');
    $$('link[rel="stylesheet"]').forEach(function (k) { try { Array.prototype.forEach.call(k.sheet.cssRules, function (q) { if (q.media && /prefers-reduced-motion/.test(q.media.mediaText)) q.media.mediaText = 'not all'; }); } catch (e) {} });
  }
  if (mq.matches && store.get('motion')) motionOn();
  var calm = function () { return (mq.matches && !root.classList.contains('motion-ok')) || root.classList.contains('calm'); };
  /* v1.0: phones and tablets. The pinned scenes keep the height of the screen without the address bar, so nothing jumps when that bar slides away */
  var touchMq = window.matchMedia('(hover: none) and (pointer: coarse)');
  if (touchMq.matches) root.classList.add('is-touch');
  function pinH(sec) { var st = sec.firstElementChild; return (st && st.offsetHeight) || window.innerHeight; }
  var small = function () { return window.innerWidth < 768; };

  /* toast */
  var toastEl = $('[data-toast]'), toastT;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('is-visible'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 3200); }

  /* header: full logo over the hero, compact bar afterwards, hides on scroll down */
  var header = $('.site-header'), hero = $('.hero'), menuBtn = $('.menu-btn'), menu = $('#mobile-menu'), lastY = window.scrollY;
  /* v0.6d: the header stays transparent everywhere, logo as in the hero. Logo and menu each
     check what lies under them: cream gets forest-green type, photos and green get white. */
  var logoEl = $('.logo'), navEl = $('.header-actions'); var hidden = false;
  function toneAt(x, y) {
    var els = document.elementsFromPoint(x, y);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (header.contains(el)) continue;
      if (el.closest('.cart, .cart-scrim')) return null;
      var sec = el.closest('main > section, .site-footer');
      if (!sec) continue;
      var lightSec = sec.classList.contains('honey') || sec.classList.contains('flavour');
      if (!lightSec) return 'dark';
      return (el.tagName === 'IMG' || el.closest('.panel, .honey-visual')) && !el.classList.contains('flight-bee') ? 'dark' : 'light';
    }
    return 'dark';
  }
  function updateHeader() {
    var open = menuBtn.getAttribute('aria-expanded') === 'true';
    header.classList.remove('is-compact', 'is-hidden');
    header.classList.toggle('menu-open', open);
    if (open) { header.setAttribute('data-logo', 'dark'); header.setAttribute('data-nav', 'dark'); return; }
    var lr = logoEl.getBoundingClientRect(), nr = navEl.getBoundingClientRect();
    var lt = toneAt(lr.left + lr.width / 2, lr.top + lr.height * 0.6), nt = toneAt(nr.left - 40, nr.top + nr.height / 2);
    if (lt) header.setAttribute('data-logo', lt);
    if (nt) header.setAttribute('data-nav', nt);
    /* v0.9: on phones and tablets the transparent header slides away while you scroll down (so it never sits on top of
       the text) and comes back as soon as you scroll up */
    var y = window.scrollY;
    if (window.innerWidth <= 900 && !header.contains(document.activeElement)) {
      if (y > hero.offsetHeight * 0.6 && y > lastY + 6) hidden = true;
      else if (y < lastY - 6 || y < hero.offsetHeight * 0.6) hidden = false;
    } else hidden = false;
    header.classList.toggle('is-hidden', hidden);
    if (Math.abs(y - lastY) > 6 || !hidden) lastY = y;
  }
  header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });
  function setMenu(open) { menuBtn.setAttribute('aria-expanded', String(open)); menu.hidden = !open; updateHeader(); if (open) $('a', menu).focus(); }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* reveal */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }) : null;
  $$('.reveal, .purpose, .forest, .harvest').forEach(function (el) { if (io) io.observe(el); else el.classList.add('is-in'); });

  /* hero: slow push-in on scroll, bee hovering near the pour */
  var heroImg = $('.hero-media img'), heroBee = $('.hero-bee');
  function heroScroll() {
    if (calm()) { heroImg.style.transform = ''; return; }
    var y = window.scrollY, h = hero.offsetHeight; if (y > h) return;
    heroImg.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0) scale(' + (1.02 + y / h * 0.06).toFixed(4) + ')';
  }
  function tickHeroBee(t) {
    if (calm() || small()) { heroBee.style.transform = ''; return; }
    if (window.scrollY > hero.offsetHeight) return;
    var s = t * 0.001;
    var x = Math.sin(s * 0.55) * 26 + Math.sin(s * 1.7) * 6;
    var y = Math.sin(s * 0.8 + 1) * 16 + Math.sin(s * 2.3) * 4 - window.scrollY * 0.12;
    var r = Math.cos(s * 0.55) * 5 + Math.sin(s * 1.3) * 2;
    heroBee.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + r.toFixed(1) + 'deg)';
  }

  /* v0.6: zoom chain. A stack of 4K photographs; each one is pushed into towards
     its focal point and hands over to the next, so scrolling feels like one long
     camera move. Every photo is laid out K times its size and scaled down, so it
     stays sharp all the way in, and each new photo starts sharp again. */
  function Chain(rootEl, K, Z, ov, mode) {
    var layers = Array.prototype.map.call(rootEl.children, function (el) {
      var f = (el.getAttribute('data-f') || '.5,.5').split(',');
      return { el: el, img: el.querySelector('img'), fx: +f[0], fy: +f[1], step: +(el.getAttribute('data-step') || 0), idx: Array.prototype.indexOf.call(rootEl.children, el) };
    });
    var W = 0, H = 0, vw = 0, vh = 0, A = +(rootEl.getAttribute('data-a') || 3840 / 2161), N = layers.length, L = 1 / N, moving = false;
    var K0 = K;
    function layout() {
      vw = window.innerWidth; vh = (!calm() && rootEl.offsetHeight) || window.innerHeight;
      W = Math.max(vw, vh * A); H = W / A;
      /* v1.0: never lay a photo out larger than its own pixels: on a phone that made layers of 10,000 px wide, which stutter */
      K = touchMq.matches ? clamp(3840 / (W * (window.devicePixelRatio || 1)), 1, K0) : K0;
      var port = vw / vh < 0.8;
      layers.forEach(function (l) {
        /* v1.0: a standing phone shows about a quarter of a photo's width: data-fp says which part matters there */
        var fp = l.el.getAttribute('data-fp'), f0 = (l.el.getAttribute('data-f') || '.5,.5').split(',');
        l.fx = port && fp ? +fp : +f0[0];
        /* v0.9: a wide ('breed') photo keeps its own shape, so it is not cropped back to 16:9 */
        var a = +(l.img.getAttribute('data-wide-a') || 0) || A;
        l.W = Math.max(vw, vh * a); l.H = l.W / a;
        l.img.style.width = (l.W * K).toFixed(1) + 'px'; l.img.style.height = (l.H * K).toFixed(1) + 'px';
      });
    }
    function set(p) {
      var top = 0; moving = false;
      layers.forEach(function (l, i) {
        var s0 = i === 0 ? 0 : (i - ov) * L, span = i === N - 1 ? 1 - s0 : (i === 0 ? L : L * (1 + ov));
        var z = clamp((p - s0) / span, 0, 1), k = 1 + (Z - 1) * (vw / vh < 0.8 ? 0.45 : 1) * Math.pow(Math.min(1, (+(l.img.getAttribute('data-wide-a') || 0) || A) / (vw / vh)), 2) * z, e = z * z * (3 - 2 * z);
        var op = i === 0 ? 1 : (mode === 'dissolve' ? smooth((i - 0.86) * L, (i + 0.08) * L, p) : smooth(s0, i * L, p));
        var hidden = op <= 0 || (i < N - 1 && p >= (i + 1 + (mode === 'dissolve' ? 0.1 : 0)) * L);
        if (mode === 'dissolve' && i > 0 && op > 0.03 && op < 0.97) moving = true;
        l.el.style.visibility = hidden ? 'hidden' : 'visible';
        if (hidden) return;
        if (op > (mode === 'dissolve' ? 0.9 : 0.5)) top = i;
        var LW = l.W || W, LH = l.H || H, hx = vw / (LW * k) / 2, hy = vh / (LH * k) / 2;
        var cx = clamp(l.fx, hx, 1 - hx), cy = clamp(l.fy, hy, 1 - hy);   /* v0.8z: always frame on the focal point, so wide screens keep the subject in view */
        var shift = 0;
        if (mode === 'wipe' && i > 0) {
          /* v0.6k: the next shot slides in from the right behind a soft edge, like the camera panning on */
          var w = op * op * (3 - 2 * op), a0 = 100 - w * 140;
          l.el.style.opacity = 1;
          var m = w >= 0.999 ? 'none' : 'linear-gradient(90deg,rgba(0,0,0,0) ' + a0.toFixed(2) + '%,#000 ' + (a0 + 40).toFixed(2) + '%)';
          l.el.style.webkitMaskImage = m; l.el.style.maskImage = m;
          shift = (1 - w) * vw * 0.12;
        } else l.el.style.opacity = op.toFixed(3);
        l.img.style.transform = 'translate3d(' + (vw / 2 - cx * LW * k + shift).toFixed(1) + 'px,' + (vh / 2 - cy * LH * k).toFixed(1) + 'px,0) scale(' + (k / K).toFixed(4) + ')';
      });
      ahead(top);
      return layers[top];
    }
    /* v0.6e nested mode: one continuous camera zoom. Each photo is treated as the
       centre of the one before (R times closer), so all layers grow together and
       the next one fades in at the size it would have inside the previous one. */
    function setNested(p, R, tail) {
      var g = Math.pow(R, p * (N - 1 + tail)), top = 0;
      layers.forEach(function (l, i) {
        var k = g / Math.pow(R, i);
        var op = i === 0 ? 1 : smooth(1, 1.6, k);
        var kn = g / Math.pow(R, i + 1);
        var hidden = op <= 0 || (i < N - 1 && kn >= 1.6);
        l.el.style.visibility = hidden ? 'hidden' : 'visible';
        if (hidden) return;
        if (op > 0.5) top = i;
        k = Math.max(k, 1);
        if (i > 0) {
          var ir = op * op * (3 - 2 * op), Rr = ir * Math.hypot(vw, vh) * 0.62, F = Math.max(120, vw * 0.18);
          var mk = ir >= 0.999 ? 'none' : 'radial-gradient(circle at 50% 50%,#000 ' + Math.max(0, Rr - F).toFixed(0) + 'px,rgba(0,0,0,0) ' + (Rr + 1).toFixed(0) + 'px)';
          l.el.style.webkitMaskImage = mk; l.el.style.maskImage = mk; l.el.style.opacity = 1;
        } else l.el.style.opacity = 1;
        var hx = vw / (W * k) / 2, hy = vh / (H * k) / 2;
        var cx = clamp(l.fx, hx, 1 - hx), cy = clamp(l.fy, hy, 1 - hy);
        l.img.style.transform = 'translate3d(' + (vw / 2 - cx * W * k).toFixed(2) + 'px,' + (vh / 2 - cy * H * k).toFixed(2) + 'px,0) scale(' + (k / K).toFixed(5) + ')';
      });
      return layers[top];
    }
    /* v0.7f path mode: one continuous camera zoom through photos that were shot as
       exact zooms of each other. data-z="w,cx,cy" says where a layer sits inside the
       one before it (width as a fraction, centre). The camera moves smoothly through
       those rectangles; each next photo opens in an iris once it covers the screen. */
    var rects = null;
    function buildRects() {
      rects = [{ w: 1, x: 0.5, y: 0.5 }];
      layers.forEach(function (l, i) {
        if (!i) return;
        var z = (l.el.getAttribute('data-z') || '0.5,0.5,0.5').split(',').map(Number), pr = rects[i - 1];
        rects.push({ w: pr.w * z[0], x: pr.x + (z[1] - 0.5) * pr.w, y: pr.y + (z[2] - 0.5) * pr.w });
      });
    }
    function setPath(p, tail) {
      if (!rects) buildRects();
      var last = rects[N - 1], U = -Math.log(last.w) + tail, u = p * U, g = Math.exp(u), top = 0; moving = false;
      /* camera centre: between the centres of the two layers we are zooming between */
      var cx = 0.5, cy = 0.5;
      for (var i = 0; i < N; i++) {
        var a = -Math.log(rects[i].w), b = i < N - 1 ? -Math.log(rects[i + 1].w) : Infinity;
        if (u <= b || i === N - 1) {
          var t = i < N - 1 ? smooth(a, b, u) : 1, nx = i < N - 1 ? rects[i + 1] : rects[i];
          cx = rects[i].x + (nx.x - rects[i].x) * t; cy = rects[i].y + (nx.y - rects[i].y) * t; break;
        }
      }
      /* keep the view inside layer 0 */
      var hx = vw / (W * g) / 2, hy = vh / (H * g) / 2;
      cx = clamp(cx, hx, 1 - hx); cy = clamp(cy, hy, 1 - hy);
      var ox = vw / 2 - cx * W * g, oy = vh / 2 - cy * H * g;
      cam = { ox: ox, oy: oy, g: g };
      layers.forEach(function (l, i) {
        var R = rects[i], k = g * R.w;
        var op = i === 0 ? 1 : (i === 1 ? smooth(0.7, 0.9, k) : smooth(1, 1.3, k));   /* v0.8v: photo 2 melts in earlier, so it can stop almost whole */
        var hidden = op <= 0 || (i < N - 1 && g * rects[i + 1].w >= (i === 0 ? 1.15 : 1.3));
        l.el.style.visibility = hidden ? 'hidden' : 'visible';
        if (hidden) return;
        if (op > 0.5) top = i;
        if (i > 0 && op > 0.02 && op < 0.98) moving = true;
        if (i > 0) {
          /* v0.7k: exact zooms melt into each other through a soft round iris; only the forest opens in a cell */
          var ir = op * op * (3 - 2 * op), Rr = ir * Math.hypot(vw, vh) * 0.62, F = Math.max(160, vw * 0.22);
          var mk = ir >= 0.999 ? 'none' : 'radial-gradient(circle at 50% 50%,#000 ' + Math.max(0, Rr - F).toFixed(0) + 'px,rgba(0,0,0,0) ' + (Rr + 1).toFixed(0) + 'px)';
          l.el.style.clipPath = 'none';
          if (i === 1) {
            /* v0.8w: photo 2 can stop a little smaller than the screen; its edges melt softly into photo 1 (an exact zoom-out) */
            var x1 = ox + (R.x - R.w / 2) * W * g, y1 = oy + (R.y - R.w / 2) * H * g, ms = (W * k).toFixed(0) + 'px ' + (H * k).toFixed(0) + 'px', mp = x1.toFixed(0) + 'px ' + y1.toFixed(0) + 'px';
            var imgs = ['linear-gradient(to bottom,transparent,#000 9%,#000 91%,transparent)', 'linear-gradient(to right,transparent,#000 6%,#000 94%,transparent)'], sz = [ms, ms], ps = [mp, mp];
            if (mk !== 'none') { imgs.push(mk); sz.push('100% 100%'); ps.push('0 0'); }
            var mi = imgs.join(','), mz = sz.join(','), mpp = ps.join(',');
            l.el.style.webkitMaskImage = mi; l.el.style.maskImage = mi; l.el.style.webkitMaskSize = mz; l.el.style.maskSize = mz; l.el.style.webkitMaskPosition = mpp; l.el.style.maskPosition = mpp;
            l.el.style.webkitMaskRepeat = 'no-repeat'; l.el.style.maskRepeat = 'no-repeat'; l.el.style.maskComposite = 'intersect'; l.el.style.webkitMaskComposite = 'source-in';
          } else { l.el.style.webkitMaskImage = mk; l.el.style.maskImage = mk; }
        }
        l.el.style.opacity = 1;
        var x = ox + (R.x - R.w / 2) * W * g, y = oy + (R.y - R.w / 2) * H * g;
        l.img.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + (k / K).toFixed(5) + ')';
      });
      ahead(top);
      return layers[top];
    }
    /* v0.9: photos are fetched once the section comes near (not at page load, so the hero loads first), and only the
       shot on screen and the next two are decoded ahead, so phones never hold all the 4K photos in memory at once */
    var near = false, warmed = {};
    function warm(i) { var l = layers[i]; if (!l || warmed[i]) return; warmed[i] = 1; l.img.loading = 'eager'; if (l.img.decode) l.img.decode().catch(function () {}); }
    function ahead(i) { if (near) for (var j = i; j <= i + 2; j++) warm(j); }
    /* v0.9: re-read the chain's aspect and zoom rectangles (the wide photos change both) */
    function refresh() { A = +(rootEl.getAttribute('data-a') || 3840 / 2161); rects = null; }
    function preload() {
      if (near) return;
      if (!('IntersectionObserver' in window)) { near = true; ahead(0); return; }
      var ob = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { near = true; ob.disconnect(); ahead(0); } }, { rootMargin: '150% 0px 150% 0px' });
      ob.observe(rootEl);
    }
    function reset() { layers.forEach(function (l) { l.el.style.clipPath = ''; l.el.style.webkitMaskImage = ''; l.el.style.maskImage = ''; l.el.style.visibility = ''; l.el.style.opacity = ''; l.img.style.transform = ''; l.img.style.width = ''; l.img.style.height = ''; }); }
    /* scroll positions (0..1 of the path) where each photo has fully settled: the page stops land there, never halfway */
    function pathStops(tail) {
      if (!rects) buildRects();
      var U = -Math.log(rects[N - 1].w) + tail;
      return rects.map(function (R, i) { return i === 0 ? 0 : Math.min(1, (Math.log(i === 1 ? 0.9 : 1.32) - Math.log(R.w)) / U); });   /* v0.8v: photo 2 stops almost whole, so the space above the bee stays in view */
    }
    var cam = { ox: 0, oy: 0, g: 1 };
    /* v0.7t: screen position of a layer's centre (where the camera dives in), for the logo bee */
    function spot(i) { if (!rects) buildRects(); var R = rects[Math.min(i, N - 1)]; return { x: cam.ox + R.x * W * cam.g, y: cam.oy + R.y * H * cam.g, g: cam.g }; }
    return { refresh: refresh, ahead: ahead, spot: spot, pathStops: pathStops, layout: layout, set: set, setNested: setNested, setPath: setPath, preload: preload, reset: reset, n: N, moving: function () { return moving; } };
  }

  /* v0.9: slots for the wide ('breed', 21:9) versions of the photos. On screens wider than 2:1 an image with
     data-wide="NN" uses DVH.config.wide[NN] when that file is filled in (js/config.js); otherwise nothing changes.
     The comb dive is left out on purpose: its photos must nest exactly, so they are wired in only after a check. */
  var WIDE = (cfg && cfg.wide) || {};
  var DIVE_KEYS = ['02', '03', '04', '05', '06'];
  function applyWide() {
    var on = window.innerWidth / window.innerHeight > 2;
    /* the comb dive only switches when all five wide photos exist, and then its zoom geometry is converted:
       each wide photo is the original with the same amount added left and right, so a layer's centre x moves
       to (off + x) / e while its width and height fractions stay the same */
    var diveOn = on && DIVE_KEYS.every(function (k) { return WIDE[k]; });
    var dc = $('.dive-chain');
    if (dc) {
      var A0 = 3344 / 1882, Aw = diveOn ? WIDE['02'].a : A0, e = Aw / A0, off = (e - 1) / 2;
      if (diveOn) dc.setAttribute('data-a', Aw); else dc.removeAttribute('data-a');
      $$('.zlayer', dc).forEach(function (l) {
        if (!l.hasAttribute('data-z0')) l.setAttribute('data-z0', l.getAttribute('data-z') || '');
        var z0 = l.getAttribute('data-z0'); if (!z0) return;
        var z = z0.split(',').map(Number);
        l.setAttribute('data-z', diveOn ? [z[0], ((off + z[1]) / e).toFixed(4), z[2]].join(',') : z0);
      });
    }
    $$('img[data-wide]').forEach(function (im) {
      var key = im.getAttribute('data-wide'), f = WIDE[key];
      if (!f) return;
      var onHere = DIVE_KEYS.indexOf(key) >= 0 ? diveOn : on;
      if (!im.hasAttribute('data-src0')) { im.setAttribute('data-src0', im.getAttribute('src')); im.setAttribute('data-srcset0', im.getAttribute('srcset') || ''); }
      var want = onHere ? f.src : im.getAttribute('data-src0');
      if (im.getAttribute('src') === want) return;
      if (onHere) { im.removeAttribute('srcset'); im.src = f.src; im.setAttribute('data-wide-a', f.a || (21 / 9)); }
      else { im.setAttribute('srcset', im.getAttribute('data-srcset0')); im.src = im.getAttribute('data-src0'); im.removeAttribute('data-wide-a'); }
    });
  }
  applyWide();

  /* honeycomb dive: five photographs, from the whole comb into one cell, then a
     hexagonal window opens onto the forest chapter */
  var dive = $('.dive'), diveChain = Chain($('.dive-chain'), 2.8, 2.2, 0.38), dark = $('.dive-dark'), forestLayer = $('.dive-forest'), hint = $('.dive-hint') || document.createElement('i');   /* v0.9: there is no hint any more; a stand-in keeps reduced motion from crashing */
  var pinned = false, lastP = -1;
  function setupDive() {
    pinned = !calm();
    dive.classList.toggle('no-pin', !pinned);
    if (!pinned) { diveChain.reset(); dark.style.opacity = ''; forestLayer.style.removeProperty('--hex'); forestLayer.style.removeProperty('--reveal'); hint.style.opacity = ''; }
    else { diveChain.refresh(); diveChain.layout(); diveChain.preload(); lastP = -1; onDive(); }
    setupJourney();
  }
  var dCaps = $$('.dive-caps li'), dCap = 0, dBee = $('.dive-bee');
  /* v0.7q: the bee leaves the logo and flies into the comb ahead of the camera, getting smaller as we zoom, until it disappears into a cell */
  function diveBee(p) {
    if (!dBee) return;
    /* v0.7t: the bee leaves the logo, flies a curve and lands on the comb exactly where the camera dives in.
       Once landed it stays fixed to the comb (it moves and grows with the zoom) and slips into the cell, fading softly. */
    var st = diveChain.pathStops(0.45), end = Math.max(0.12, st[1] * 0.8 * 1.15), b = clamp(p / end, 0, 1);
    var lgb = $('.site-header .logo-bee');
    if (b <= 0 || b >= 1) { dBee.style.opacity = '0'; if (lgb) lgb.style.opacity = ''; return; }
    var vw = window.innerWidth, vh = window.innerHeight, lb = lgb ? lgb.getBoundingClientRect() : { left: 60, top: 30, width: 30, height: 20 };
    var T = diveChain.spot(1), LAND = 0.62;
    if (!diveBee.g0 || b < LAND) diveBee.g0 = T.g;
    var x, y, size, rot, op;
    if (b < LAND) {
      var f = b / LAND, e = f * f * (3 - 2 * f), m = 1 - e;
      var x0 = lb.left + lb.width / 2, y0 = lb.top + lb.height / 2, x1 = vw * 0.66, y1 = vh * 0.12;
      x = m * m * x0 + 2 * m * e * x1 + e * e * T.x; y = m * m * y0 + 2 * m * e * y1 + e * e * T.y;
      var dx = 2 * m * (x1 - x0) + 2 * e * (T.x - x1), dy = 2 * m * (y1 - y0) + 2 * e * (T.y - y1);
      rot = Math.atan2(dy, dx) * 180 / Math.PI * 0.35 * (1 - sm(0.8, 1, f));
      size = 0.5 + 0.7 * Math.sin(Math.PI * Math.min(1, f * 1.5) / 2) - 0.45 * sm(0.55, 1, f);   /* grows as it comes closer, then smaller as it reaches the comb */
      op = sm(0, 0.08, f);
    } else {
      var q = (b - LAND) / (1 - LAND), zoom = Math.pow(T.g / diveBee.g0, 0.85);
      x = T.x; y = T.y + q * 6;
      rot = 0; size = 0.75 * zoom * (1 - 0.35 * sm(0, 1, q));   /* fixed to the comb, sinking into the cell */
      op = 1 - sm(0.15, 0.85, q);
    }
    dBee.style.opacity = op.toFixed(3);
    dBee.style.filter = b < LAND ? '' : 'brightness(' + (1 - 0.35 * sm(0, 1, (b - LAND) / (1 - LAND))).toFixed(3) + ')';
    dBee.style.transform = 'translate3d(' + (x - dBee.offsetWidth / 2).toFixed(1) + 'px,' + (y - dBee.offsetHeight / 2).toFixed(1) + 'px,0) rotate(' + rot.toFixed(1) + 'deg) scale(' + size.toFixed(3) + ')';
    if (lgb) lgb.style.opacity = b > 0.02 && b < 0.9 ? '0.3' : '';
  }
  function onDive() {
    onJourney();
    if (!pinned) return;
    var r = dive.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) return;
    var p = clamp(-r.top / (r.height - pinH(dive)), 0, 1);
    document.documentElement.classList.toggle('over-dive', r.top <= 10 && r.bottom > vh * 0.5 && p < 0.8);
    diveSound(p);   /* v0.8e: also when the page arrives at the dive and p has not changed yet */
    if (Math.abs(p - lastP) < 0.0005) return; lastP = p;
    var vw = window.innerWidth;
    var dTop = diveChain.setPath(clamp(p / 0.8, 0, 1), 0.45);
    /* v0.7q: one line per photo, shown once the photo has settled; gone when the forest opens */
    var cap = p > 0.79 ? -1 : (diveChain.moving() ? -2 : dTop.idx);
    if (cap !== -2 && cap !== dCap) { dCap = cap; dCaps.forEach(function (li, i) { li.classList.toggle('is-on', i === cap); }); }
    diveBee(p);
    diveSound(p);
    dark.style.opacity = (smooth(0.8, 0.95, p) * 0.85).toFixed(3);
    
    var hex = smooth(0.79, 1, p) * Math.hypot(vw, pinH(dive)) * 0.62 / 0.866;
    forestLayer.style.setProperty('--hex', hex.toFixed(1) + 'px');
    forestLayer.style.setProperty('--reveal', smooth(0.9, 1, p).toFixed(3));
  }

  /* built by hand: the bee's journey, ten 4K shots from timber to comb */
  var jSec = $('.journey6'), jChain = Chain($('.j6-chain'), 1.5, 1.3, 0.5, 'dissolve'), jSteps = $$('.journey6 .h3-steps li'), jPinned = false, jLast = -1, jStep = -1, jCount = $('.j6-count b');
  /* v0.7q: one sound switch for the whole page (both buttons stay in sync). Off until the visitor turns it on.
     Narration: the bee journey (j01-j12) and the comb dive (d01-d05) speak one line per step once the shot settles.
     Ambience: a soft hive hum under the comb dive turns into forest sound when the forest opens. */
  var nBtns = $$('.j6-sound'), nOn = true, nLocked = true, nAudio = null, nLast = '', nClips = {}, amb = null;
  function clip(name) { if (!nClips[name]) { var au = new Audio(); au.preload = clipsLoaded ? 'auto' : 'none'; au.src = 'assets/audio/' + name + '.mp3'; au.addEventListener('error', function () { au.dead = true; }); nClips[name] = au; } return nClips[name]; }
  var nVoice = true;
  var fLead = document.querySelector('#forest .forest-lead');
  /* v0.8c: load every voice line up front (about 1.5 MB together), so a line starts the moment its text appears */
  var allClips = ['d01','d02','d03','d04','d05','f01','f02','f03','v01','v02','v03','v04'];
  for (var ci = 1; ci <= 12; ci++) allClips.push('j' + (ci < 10 ? '0' : '') + ci);
  var clipsLoaded = false;
  function preloadVoices() { if (clipsLoaded) return; clipsLoaded = true; allClips.forEach(function (n) { var c = clip(n); c.preload = 'auto'; try { c.load(); } catch (e) {} }); ambience(); }
  function speak(name) {
    if (!nOn || name === nLast) return; nLast = name;
    if (!nVoice) return;   /* v0.8b: nature sound without the narrator */
    if (nAudio) { var old = nAudio; var f = setInterval(function () { old.volume = Math.max(0, old.volume - 0.08); if (old.volume <= 0.01) { old.pause(); clearInterval(f); } }, 30); }
    var a = clip(name); if (a.dead) { nAudio = null; return; }
    a.muted = false;
    a.currentTime = 0; a.volume = 0.65; nAudio = a;
    setTimeout(function () { if (nAudio === a && nOn) a.play().then(soundOk, soundBlocked); }, 60);
  }
  function narrate(step) { speak('j' + (step < 9 ? '0' : '') + (step + 1)); }
  function stopVoice() { if (nAudio) nAudio.pause(); nAudio = null; nLast = ''; }
  function ambience() {
    if (amb) return amb;
    amb = { hive: looper('amb-hive'), forest: looper('amb-forest') };
    return amb;
  }
  /* v0.7r: gapless loop. Two players of the same file hand over with a 1.5 s crossfade before the end,
     so the hum and the forest never click or drop out where the file restarts. */
  function looper(name) {
    var X = 1.5, els = [0, 1].map(function () { var au = new Audio(); au.preload = 'none'; au.src = 'assets/audio/' + name + '.mp3'; au.volume = 0; return au; });
    var L = { els: els, volume: 0, paused: true, dead: false, cur: 0, t0: 0 };
    els.forEach(function (au) { au.addEventListener('error', function () { L.dead = true; }); });
    function mix() {
      var a = els[L.cur], b = els[1 - L.cur], w = 1;
      if (!b.paused) { w = clamp((performance.now() - L.t0) / (X * 1000), 0, 1); if (w >= 1) b.pause(); }
      a.volume = clamp(L.volume * Math.sqrt(w), 0, 1); b.volume = b.paused ? 0 : clamp(L.volume * Math.sqrt(1 - w), 0, 1);
    }
    function tick() {
      if (L.paused) return;
      var a = els[L.cur];
      if (a.duration && a.currentTime > a.duration - X - 0.1 && performance.now() - L.t0 > X * 1000 + 200) {
        L.cur = 1 - L.cur; L.t0 = performance.now(); var n = els[L.cur]; n.currentTime = 0; n.volume = 0; n.play().catch(function () {});
      }
      mix(); requestAnimationFrame(tick);
    }
    L.play = function () { if (!L.paused) return Promise.resolve(); L.paused = false; var a = els[L.cur]; var pr = a.play() || Promise.resolve(); requestAnimationFrame(tick); return pr.catch(function (e) { L.paused = true; throw e; }); };
    L.pause = function () { L.paused = true; els.forEach(function (au) { au.pause(); }); };
    L.set = function (v) { L.volume = v; mix(); };
    return L;
  }
  function setAmb(a, g) { if (a.dead) return; g = clamp(g, 0, 1) * 0.35 * (nAudio && !nAudio.paused ? 0.6 : 1); a.set(g); if (g > 0.003 && a.paused && nOn) a.play().then(soundOk, soundBlocked); else if (g <= 0.003 && !a.paused) a.pause(); }
  /* v0.7z/v0.8a: the dream line and the first forest paragraph light up word group by word group with the voice;
     "dream" turns gold as it is spoken. The second forest paragraph is voiced (f03) but not highlighted. */
  var fSays = Array.prototype.slice.call(document.querySelectorAll('.say')), fSec2 = document.getElementById('forest');
  function forestRead() {
    var a = nAudio, m = a && nOn && !a.paused && a.src.match(/\/(f0[12])\.mp3/), t = a ? a.currentTime + 0.12 : 0;
    var on = m ? m[1] : '';
    fSays.forEach(function (sp) {
      var mine = sp.getAttribute('data-a') === on, sec = sp.closest('section');
      if (sec) sec.classList.toggle('is-reading', !!on && !!sec.querySelector('.say[data-a="' + on + '"]'));
      if (!mine) return;
      var lit = +sp.getAttribute('data-t') <= t;
      sp.classList.toggle('lit', lit);
      if (lit && sp.classList.contains('dream-word')) sp.classList.add('said');
    });
  }
  var fWas = false;
  (function fLoop() { var on = !!(nAudio && !nAudio.paused); if (on || fWas) forestRead(); fWas = on; requestAnimationFrame(fLoop); })();   /* v0.9: idle when no voice plays */
  clip('f02').addEventListener('ended', function () {
    var fr = fSec2.getBoundingClientRect(), vh = window.innerHeight;
    if (nOn && fr.top < vh * 0.5 && fr.bottom > vh * 0.5) { nLast = ''; speak('f03'); }
  });
  function dCapIdx() { for (var i = 0; i < dCaps.length; i++) if (dCaps[i].classList.contains('is-on')) return i; return -1; }
  function diveSound(p) {
    if (!nOn) return;
    var A = ambience(), r = dive.getBoundingClientRect(), vh = window.innerHeight;
    var inDive = r.top < vh * 0.5 && r.bottom > vh * 0.5;
    /* v0.8e: while the comb scrolls up into view the forest sound melts into the hive hum, so it is there the moment the comb fills the screen */
    var near = r.bottom > 0 ? clamp(1 - r.top / vh, 0, 1) : 0, hive = sm(0, 1, near) * (1 - sm(0.76, 0.95, p));
    if (r.bottom < vh * 0.5) hive = 0;
    setAmb(A.hive, hive);
    setAmb(A.forest, 1 - hive);   /* v0.8a: the forest plays through the whole site; only inside the comb dive the hive hum takes over */
    if (r.top <= vh * 0.08 && r.bottom > vh * 0.5 && pinned && p <= 0.79 && !diveChain.moving()) { var c = dCapIdx(); if (c >= 0) speak('d0' + (c + 1)); }
    /* v0.7x: the forest is narrated too: the dream line once the forest has opened, then the story when its text is on screen */
    if (pinned ? inDive && p >= 0.93 : inView(document.getElementById('dream-title'), 0.8, 0.1)) speak('f01');
    var fl = fLead.getBoundingClientRect(); if (fl.top < vh * 0.82 && fl.bottom > 0 && nLast !== 'f03') speak('f02');   /* v0.8c: as soon as the text is on screen */
  }
  /* v0.7y: sound is ON by default; visitors turn it off with the button. Browsers only allow sound after the first
     click, tap or key press on the page (scrolling with a mouse wheel does not count), so until then the buttons
     invite a tap, and the first interaction anywhere starts the sound for the part that is on screen. */
  function soundOk() { if (!nLocked) return; nLocked = false; nBtns.forEach(function (b2) { b2.classList.remove('needs-tap'); }); syncBtns(); }
  function soundBlocked(e) { if (e && e.name === 'NotAllowedError') { nLocked = true; nLast = ''; nBtns.forEach(function (b2) { b2.classList.add('needs-tap'); b2.querySelector('.j6-sound-t').textContent = 'Tap for sound'; }); } }
  function syncBtns() {
    if (typeof syncVoice === 'function' && vBtns) syncVoice();
    nBtns.forEach(function (b2) {
      b2.setAttribute('aria-pressed', nOn ? 'true' : 'false');
      b2.setAttribute('aria-label', nOn ? 'Turn sound off' : 'Turn sound on'); b2.title = nOn ? 'Sound off' : 'Sound on';
      b2.querySelector('.j6-sound-t').textContent = nOn ? 'Sound off' : 'Sound on';
    });
  }
  /* v0.8p: after the jar the narrator reads the rest: purpose title (v01), the vision (v02) and what we will report (v03)
     one after another while the purpose section is on screen, then the closing line (v04) at "Taste the forest." */
  var pSec = document.getElementById('purpose'), fTitle = document.getElementById('final-title'), PCHAIN = ['v01', 'v02', 'v03'];
  function inView(el, a, b) { if (!el) return false; var r = el.getBoundingClientRect(), vh = window.innerHeight; return r.top < vh * a && r.bottom > vh * b; }
  function voiceCheck() {
    if (!nOn || nLocked) return;
    if (inView(pSec, 0.45, 0.55) && PCHAIN.indexOf(nLast) < 0) speak('v01');
    if (inView(fTitle, 0.8, 0.1)) speak('v04');
  }
  PCHAIN.forEach(function (n, i) {
    if (i === PCHAIN.length - 1) return;
    clip(n).addEventListener('ended', function () { if (nOn && nLast === n && inView(pSec, 0.6, 0.4)) speak(PCHAIN[i + 1]); });
  });
  /* v1.0: iPhones want every sound started once from a tap; do that silently for all lines, so later lines may start by themselves */
  var primed = false;
  function primeAudio() {
    if (primed) return; primed = true;
    var t = new Audio(); t.volume = 0.5; if (t.volume === 0.5) return;   /* only iOS ignores the volume */
    var all = allClips.map(clip).concat(amb.hive.els, amb.forest.els);
    all.forEach(function (a) { a.muted = true; var q = a.play(); if (q) q.then(function () { if (a.muted) { a.pause(); a.currentTime = 0; a.muted = false; } }, function () { a.muted = false; }); });
  }
  function soundHere() {
    if (!nOn) return;
    setTimeout(voiceCheck, 50);
    preloadVoices();
    nLast = '';
    var dr = dive.getBoundingClientRect();
    primeAudio();
    diveSound(dr.top < innerHeight && dr.bottom > 0 ? (lastP < 0 ? 0 : lastP) : 1);
    jLast = -1; onJourney();
  }
  function unlock(ev) {
    if (!nLocked || !nOn) return;
    if (ev && ev.target && ev.target.closest && ev.target.closest('.j6-sound')) return;
    nLocked = false; nBtns.forEach(function (b2) { b2.classList.remove('needs-tap'); }); syncBtns(); soundHere();
  }
  /* v0.8b: two switches side by side: Sound (everything) and Voice (only the narrator).
     Sound on + Voice on = forest, bees and narrator; Sound on + Voice off = only forest and bees; Sound off = silence. */
  var vBtns = [];
  nBtns.forEach(function (btn) {
    var ctl = document.createElement('div'); ctl.className = 'j6-ctl' + (btn.classList.contains('dive-sound') ? ' dive-ctl' : '');
    btn.parentNode.insertBefore(ctl, btn); ctl.appendChild(btn);
    var v = document.createElement('button'); v.type = 'button'; v.className = 'j6-voice';
    v.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zm-7 9a7 7 0 0 0 14 0M12 19v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span class="j6-voice-t"></span>';
    ctl.appendChild(v); vBtns.push(v);
    v.addEventListener('click', function () {
      nVoice = !nVoice; syncVoice();
      if (!nVoice) stopVoice(); else if (nOn) { if (nLocked) { nLocked = false; nBtns.forEach(function (b2) { b2.classList.remove('needs-tap'); }); syncBtns(); } soundHere(); }
    });
  });
  function syncVoice() {
    vBtns.forEach(function (v) {
      v.setAttribute('aria-pressed', nVoice ? 'true' : 'false');
      v.setAttribute('aria-label', nVoice ? 'Turn the narrator off' : 'Turn the narrator on'); v.title = nVoice ? 'Voice off' : 'Voice on';
      v.querySelector('.j6-voice-t').textContent = nVoice ? 'Voice off' : 'Voice on';
      v.parentNode.classList.toggle('sound-off', !nOn);
    });
  }
  syncVoice();
  /* v1.0: with a finger, browsers only count a finished tap (not the first touch, not a swipe) */
  ['pointerdown', 'keydown', 'touchend', 'click'].forEach(function (t) { window.addEventListener(t, function (ev) {
    if (t === 'pointerdown' && ev.pointerType !== 'mouse') return;
    if (t === 'touchend' && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    unlock(ev);
  }, { capture: true, passive: true }); });
  syncBtns();
  nBtns.forEach(function (b2) { b2.classList.add('needs-tap'); b2.querySelector('.j6-sound-t').textContent = 'Tap for sound'; });
  nBtns.forEach(function (btn) { btn.addEventListener('click', function () {
    if (nLocked && nOn) { nLocked = false; nBtns.forEach(function (b2) { b2.classList.remove('needs-tap'); }); syncBtns(); soundHere(); return; }
    nOn = !nOn;
    nBtns.forEach(function (b2) {
      b2.setAttribute('aria-pressed', nOn ? 'true' : 'false');
      b2.setAttribute('aria-label', nOn ? 'Turn sound off' : 'Turn sound on');
      b2.querySelector('.j6-sound-t').textContent = nOn ? 'Sound off' : 'Sound on';
    });
    if (nOn) {
      nLast = '';
      soundHere();
    } else { stopVoice(); if (amb) { amb.hive.pause(); amb.forest.pause(); } }
    syncVoice();
  }); });
  /* stop the voice when the journey leaves the screen */
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && nAudio && /\/j\d/.test(nAudio.src)) stopVoice(); }); }).observe(jSec);
  function setupJourney() {
    jPinned = !calm();
    jSec.classList.toggle('no-pin', !jPinned);
    if (!jPinned) { jChain.reset(); jSteps.forEach(function (li) { li.classList.add('is-on'); }); }
    else { jChain.layout(); jChain.preload(); jLast = -1; jStep = -1; onJourney(); }
  }
  function onJourney() {
    if (!jPinned) return;
    var r = jSec.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) return;
    var p = clamp(-r.top / (r.height - pinH(jSec)), 0, 1);
    /* v0.7x: speak only once the journey fills the screen (it used to start while the forest was still in view) */
    if (r.top <= vh * 0.04 && r.bottom >= vh * 0.96 && jStep >= 0 && !jChain.moving()) narrate(jStep);
    if (Math.abs(p - jLast) < 0.0004) return; jLast = p;
    var top = jChain.set(clamp(p / 0.97, 0, 1));
    jSec.classList.toggle('is-moving', jChain.moving());
    if (top.step !== jStep && !jChain.moving()) { if (r.top <= vh * 0.04) narrate(top.step);   /* the caption changes only once the new shot has settled */ var prev = jStep; jSteps.forEach(function (li, i) { li.classList.toggle('was', i < top.step); li.classList.toggle('is-on', i === top.step); }); jStep = top.step; jSec.classList.toggle('is-intro', jStep === 0); }
  }

  /* v0.5: the bee flies freely over the taste heading on the cream, where it reads best */
  var fBee = $('.flight-bee'), fSec = $('.flavour'), fHead = $('.flavour .section-head'), fShow = false, fPrevX = 0, fFlip = 1;
  function onFlight() {
    fShow = !calm();
    fBee.style.display = fShow ? 'block' : 'none';
  }
  var beeLand = null, emergeT0 = -1, emerged = false, logoBee = $('.site-header .logo-bee');
  /* v0.9g: phones and tablets scroll freely, without page stops: there the bee and the drop start as soon as the
     taste heading is comfortably on screen */
  function headSeen(vh) { var b = (fHead.querySelector('h2') || fHead).getBoundingClientRect(); return b.top > vh * 0.12 && b.top < vh * 0.72; }
  function tickFlight(t) {
    if (!fShow) return;
    var r = fSec.getBoundingClientRect(), vh = window.innerHeight;
    if (r.top > vh * 0.95 || r.bottom < vh * 0.05) { emerged = false; emergeT0 = -1; if (logoBee) logoBee.style.opacity = ''; }
    if (r.bottom < 0 || r.top > vh) return;
    if (!emerged && (Math.abs(r.top) < vh * 0.06 || (!paging() && headSeen(vh)))) { emerged = true; emergeT0 = t; }
    var h = fHead.getBoundingClientRect(), w = r.width;
    var h2 = fHead.querySelector('h2') || fHead, h2r = h2.getBoundingClientRect(), ht = h2r.top;   /* v0.6m: it flies just above the big heading */
    /* v0.8d: the flight starts above "One place." and drifts calmly along the heading and back (one slow sweep is about 25 s),
       timed from the moment it leaves the logo, so it no longer darts off to wherever an absolute clock had it */
    var tf = emergeT0 < 0 ? 0 : t - emergeT0, ax = h2r.left - r.left + h2r.width * 0.16, cxh = h2r.left - r.left + h2r.width * 0.5;
    var x = ax + (cxh - ax) * (1 - Math.cos(tf * 0.00025)) + 16 * Math.sin(tf * 0.0019);
    var y = (ht - r.top) - 54 + 12 * Math.sin(t * 0.00062 + 1.1) + 4 * Math.sin(t * 0.0037);
    var dx = x - fPrevX; fPrevX = x;
    if (Math.abs(dx) > 0.15) fFlip = dx > 0 ? -1 : 1;  /* the pose faces left; mirror when flying right */
    var rot = Math.max(-14, Math.min(14, dx * 3)) * -fFlip;
    /* v0.6j: the bee comes out of the logo: it leaves the gold line bee, grows into a real bee and joins its flight */
    var sc = 1, k = emergeT0 < 0 ? 0 : clamp((t - emergeT0) / 3200, 0, 1), em = k < 1 && emergeT0 >= 0;
    if (!emerged) { fBee.style.opacity = '0'; return; }
    if (em || k === 1) {
      var kk = clamp((k - 0.12) / 0.88, 0, 1), ek = kk * kk * (3 - 2 * kk), lb = logoBee.getBoundingClientRect();
      var lx = lb.left + lb.width / 2 - r.left, ly = lb.top + lb.height / 2 - r.top - 16;
      x = lx + (x - lx) * ek; y = ly + (y - ly) * ek; sc = 0.38 + 0.62 * ek;
      fBee.style.opacity = Math.min(1, k * 4).toFixed(2);
      fBee.style.filter = k < 1 ? 'sepia(' + (1 - ek).toFixed(2) + ') saturate(' + (1 + 1.5 * (1 - ek)).toFixed(2) + ') drop-shadow(0 10px 10px rgba(0,0,0,' + (0.25 * ek).toFixed(2) + '))' : '';
      logoBee.style.opacity = (k < 1 ? 0.25 + 0.75 * Math.max(0, (k - 0.55) / 0.45) : 1).toFixed(2);
      if (k < 0.15) rot = 0;
    }
    if (beeLand && !em && t > beeLand.t) {            /* v0.7: after the honey, the bee lands on the n for a taste, then flies on */
      var q = t - beeLand.t, AP = 1400, SIT = 2600, DE = 1300;
      if (q > AP + SIT + DE) beeLand = null;
      else {
        var cr = document.createRange(); cr.setStart(beeLand.node, beeLand.i); cr.setEnd(beeLand.node, beeLand.i + 1);
        var nb = cr.getBoundingClientRect(), bh = fBee.offsetHeight || 60;
        var tx = nb.left + nb.width * 0.5 - r.left, ty = nb.top + nb.height * 0.36 - r.top - bh * 0.86;
        var wgt = q < AP ? sm(0, AP, q) : (q < AP + SIT ? 1 : 1 - sm(AP + SIT, AP + SIT + DE, q));
        if (q >= AP && q < AP + SIT) { ty += Math.sin((q - AP) * 0.006) * 1.2; rot = 0; }
        else rot = rot * (1 - wgt);
        x = x + (tx - x) * wgt; y = y + (ty - y) * wgt;
      }
    }
    fBee.style.transform = 'translate3d(' + (x - 36).toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scaleX(' + fFlip + ') rotate(' + rot.toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
  }

  /* one scroll = one step: section starts, plus steps inside the two camera moves (v0.4, desktop) */
  var pageMq = window.matchMedia('(min-width: 901px) and (pointer: fine)');
  var paging = function () { return pageMq.matches && !calm(); };
  var stops = [], slow = [];
  function buildStops() {
    var vh = window.innerHeight, maxY = document.documentElement.scrollHeight - vh, list = [];
    var secs = $$('main > section').concat([$('.site-footer')]); slow = [];
    secs.forEach(function (sec) {
      var top = sec.getBoundingClientRect().top + window.scrollY, h = sec.offsetHeight, run = h - vh;
      if (sec === dive || sec === jSec) run = h - pinH(sec);
      if (sec.classList.contains('dive') && pinned) { diveChain.pathStops(0.45).map(function (q) { return q * 0.8; }).concat([1]).forEach(function (f) { list.push(top + run * f); }); slow.push([top + run * 0.6, top + run + 2, 3400]); }
      else if (sec.classList.contains('journey6') && jPinned) { for (var fi = 0; fi < jChain.n; fi++) list.push(top + run * (fi === 0 ? 0 : Math.min(1, (fi + 0.12) / jChain.n * 0.97))); slow.push([top - 2, top + run + 2, 2300]); }
      else if (sec.classList.contains('honey')) { var wh = sec.querySelector('.wave-carry').getBoundingClientRect().height; list.push(top + wh + wh * 0.55 + 30 - 20); }
      else { list.push(top); for (var y = top + vh * 0.9; y < top + h - vh * 0.6; y += vh * 0.9) list.push(y); }
    });
    list.push(maxY);
    stops = list.map(function (y) { return Math.round(clamp(y, 0, maxY)); }).sort(function (a, b) { return a - b; })
      .filter(function (y, i, a) { return i === 0 || y - a[i - 1] > 40; });
  }
  var anim = null, wheelLock = 0, wheelAcc = 0, lastWheel = 0;
  function goTo(y) {
    var from = window.scrollY, d = y - from, t0 = performance.now(), dur = Math.min(1500, 750 + Math.abs(d) * 0.35), soft = false;
    slow.forEach(function (r) { if (Math.min(from, y) >= r[0] - 4 && Math.max(from, y) <= r[1] + 4) { dur = r[2]; soft = true; } });
    if (Math.abs(d) < 2) return;
    anim = true;
    (function step(t) {
      var k = clamp((t - t0) / dur, 0, 1), e = soft ? 0.5 - 0.5 * Math.cos(Math.PI * k) : (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
      window.scrollTo(0, from + d * e);
      if (k < 1) requestAnimationFrame(step); else { anim = null; wheelLock = performance.now() + 120; }
    })(t0);
  }

  /* v0.6j: the honey drop in the P2 photo falls into the taste section on the scroll down,
     then spreads out on the cream */
  var dropBusy = false;
  /* the real drop from the P2 photograph lets go. The drip from the photo itself is redrawn row by row
     on a canvas: it sags, its neck thins to a thread, the thread snaps, the round drop falls with gravity
     and the thread springs back into a new drop. Where it lands, honey spreads over the taste heading. */
  var DRIP = { full: [1235, 1837, 230, 370], patch: [1217, 1877, 260, 345] }, DCX = 107, NECK = 150, ROWS = 370, R0 = 64;
  var dripImgs = {};
  ['full', 'fullwarm', 'patch', 'drop'].forEach(function (k) { var i = new Image(); i.src = 'assets/img/drip-' + k + '.webp'; i.className = 'drip-el'; i.alt = ''; i.setAttribute('aria-hidden', 'true'); dripImgs[k] = i; });
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function sm(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  var DROP_STRETCH = 1500, DROP_SCROLL_AT = 1300;
  /* v0.7d: "One place." drawn as real honey. The letters are rendered to a canvas, a distance field gives
     each stroke a rounded thickness, and that thickness is shaded like the photographed drop: dark amber at
     the edges, warmer and lighter where the honey is thick, a caustic glow low in each stroke, white glints on top. */
  function honeyText(coat, span) {
    var old = coat.querySelector('canvas'); if (old) old.remove();
    var cs = getComputedStyle(span), hb = coat.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(span);
    var tr = rg.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), pad = 14;
    var W = Math.ceil((tr.width + pad * 2) * dpr), H = Math.ceil((tr.height + pad * 2) * dpr);
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'honey-canvas';
    cv.style.left = (tr.left - hb.left - pad) + 'px'; cv.style.top = (tr.top - hb.top - pad) + 'px';
    cv.style.width = (W / dpr) + 'px'; cv.style.height = (H / dpr) + 'px';
    var c = cv.getContext('2d');
    c.scale(dpr, dpr); c.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    if (cs.letterSpacing && cs.letterSpacing !== 'normal' && 'letterSpacing' in c) c.letterSpacing = cs.letterSpacing;
    var m = c.measureText(span.textContent), asc = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8;
    c.fillStyle = '#000'; c.strokeStyle = '#000'; c.lineWidth = 1.6; c.lineJoin = 'round';
    c.fillText(span.textContent, pad, pad + asc); c.strokeText(span.textContent, pad, pad + asc);   /* honey sits a little thicker than the letter */
    c.setTransform(1, 0, 0, 1, 0, 0);
    var img = c.getImageData(0, 0, W, H), A = img.data, N = W * H, D = new Float32Array(N), BIG = 1e6, i, x, y;
    for (i = 0; i < N; i++) D[i] = A[i * 4 + 3] > 127 ? BIG : 0;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; if (!D[i]) continue;   /* chamfer distance to the outside */
      var v = D[i]; if (x > 0) v = Math.min(v, D[i - 1] + 1); if (y > 0) { v = Math.min(v, D[i - W] + 1); if (x > 0) v = Math.min(v, D[i - W - 1] + 1.414); if (x < W - 1) v = Math.min(v, D[i - W + 1] + 1.414); } D[i] = v; }
    for (y = H - 1; y >= 0; y--) for (x = W - 1; x >= 0; x--) { i = y * W + x; if (!D[i]) continue;
      var u = D[i]; if (x < W - 1) u = Math.min(u, D[i + 1] + 1); if (y < H - 1) { u = Math.min(u, D[i + W] + 1); if (x < W - 1) u = Math.min(u, D[i + W + 1] + 1.414); if (x > 0) u = Math.min(u, D[i + W - 1] + 1.414); } D[i] = u; }
    var R = 4.2 * dpr, Hh = new Float32Array(N);
    for (i = 0; i < N; i++) { var t = Math.min(D[i] / R, 1); Hh[i] = D[i] ? Math.sqrt(1 - (1 - t) * (1 - t)) : 0; }
    for (var pass = 0; pass < 2; pass++) {               /* smooth the bead so the glints run smoothly */
      var T = new Float32Array(N);
      for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) { i = y * W + x; if (!D[i]) continue;
        T[i] = (Hh[i] * 4 + Hh[i - 1] + Hh[i + 1] + Hh[i - W] + Hh[i + W]) / 8; }
      Hh = T;
    }
    var lx = -0.45, ly = -0.75, lz = 0.5, ln = Math.hypot(lx, ly, lz); lx /= ln; ly /= ln; lz /= ln;
    for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
      i = y * W + x; var a = A[i * 4 + 3]; if (!a) continue;
      var h = Hh[i], gx = (Hh[i + 1] - Hh[i - 1]) * 2.2, gy = (Hh[i + W] - Hh[i - W]) * 2.2;
      var nx = -gx, ny = -gy, nz = 1, nn = Math.hypot(nx, ny, nz); nx /= nn; ny /= nn; nz /= nn;
      var dif = Math.max(0, nx * lx + ny * ly + nz * lz);
      var rz = 2 * dif * nz - lz, spec = Math.pow(Math.max(0, rz), 40) * (0.5 + 0.7 * h) + Math.pow(Math.max(0, rz), 8) * 0.08 * h;   /* glint, viewer straight on */
      /* v0.7k: colours sampled from the photographed drop: lighter warm rim, deep amber body,
         a golden glow low in the stroke, white glints */
      var caus = Math.min(1, Math.max(0, ny) * h * 2.2 + 0.18 * h), e = 1 - h;
      var r = 146 + 34 * e, g = 93 + 20 * e, b = 12 + 16 * e;
      r += (205 - r) * caus; g += (136 - g) * caus; b += (30 - b) * caus;
      var sh = 0.9 + 0.15 * dif; r *= sh; g *= sh; b *= sh;
      r += 235 * spec; g += 228 * spec; b += 205 * spec;
      A[i * 4] = Math.min(255, r); A[i * 4 + 1] = Math.min(255, g); A[i * 4 + 2] = Math.min(255, b);
    }
    c.putImageData(img, 0, 0);
    coat.appendChild(cv);
  }
  function honeyCoat(head, ix, iy) {                  /* honey spreads over "One place." from where the drop hit; the rest stays green */
    var coat = head.querySelector('.honey-coat');
    if (!coat) {
      var txt = head.textContent, cut = txt.indexOf('. ') + 1 || txt.length;
      coat = document.createElement('span'); coat.className = 'honey-coat'; coat.setAttribute('aria-hidden', 'true');
      var on = document.createElement('span'); on.className = 'c-on'; on.textContent = txt.slice(0, cut);
      var off = document.createElement('span'); off.className = 'c-off'; off.textContent = txt.slice(cut);
      coat.appendChild(on); coat.appendChild(off); head.appendChild(coat);
    }
    honeyText(coat, coat.querySelector('.c-on'));
    head.querySelectorAll('.coat-drip').forEach(function (d) { d.remove(); });
    var hr = head.getBoundingClientRect(), x = ix - hr.left, y = iy - hr.top, t0 = performance.now();
    var ob = coat.querySelector('.c-on').getBoundingClientRect(), L0 = ob.left - hr.left, L1 = ob.right - hr.left;
    var R = Math.max(x - L0, L1 - x) + 50;
    coat.style.setProperty('--cx', x.toFixed(0) + 'px'); coat.style.setProperty('--cy', y.toFixed(0) + 'px');
    /* two drips of the real drop hang from the bottom of the letters and slowly grow, the way the drop on the comb grows back */
    var fs = parseFloat(getComputedStyle(head).fontSize), base = ob.bottom - hr.top - ob.height * 0.27, dw = Math.max(14, fs * 0.36);
    var tn = coat.querySelector('.c-on').firstChild, word = tn.textContent, spots = [];
    ['O', 'c'].forEach(function (ch) {                /* hang from the bottom of a round letter and a stem, never from a gap */
      var at = word.indexOf(ch); if (at < 0) return;
      var cr = document.createRange(); cr.setStart(tn, at); cr.setEnd(tn, at + 1); var b = cr.getBoundingClientRect();
      spots.push([b.left + b.width / 2 - hr.left, b.bottom - hr.top - b.height * 0.25]);
    });
    var drips = spots.map(function (sp, i) {
      var v = sp[0], d = new Image(); d.src = 'assets/img/drip-fullwarm.webp'; d.alt = ''; d.className = 'coat-drip'; d.setAttribute('aria-hidden', 'true');
      var w = dw * (i === 0 ? 1 : 0.75), hh = w * 370 / 230;
      d.style.width = w.toFixed(1) + 'px'; d.style.height = hh.toFixed(1) + 'px';
      d.style.left = (v - w * 107 / 230).toFixed(1) + 'px'; d.style.top = (sp[1] - hh * 0.2).toFixed(1) + 'px';
      d.style.transitionDuration = (i === 0 ? 4.2 : 5.4) + 's';
      head.appendChild(d); return { el: d, at: Math.abs(v - x) / R };
    });
    var nAt = word.indexOf('n'); if (nAt >= 0) beeLand = { t: t0 + 2000, node: tn, i: nAt };
    (function step(t) {
      var k = clamp((t - t0) / 1500, 0, 1), r = R * (1 - Math.pow(1 - k, 3));
      coat.style.setProperty('--r', r.toFixed(0) + 'px');
      drips.forEach(function (d) { if (!d.on && r / R > d.at + 0.1) { d.on = true; setTimeout(function () { d.el.classList.add('is-on'); }, 250); } });
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  /* v0.8h: at the honey page stop the logo sits exactly inside one honeycomb cell. The photo is scaled a little and moved
     (never leaving a gap), choosing the cell that needs the least zoom; the wave mask is counter-moved so the cream
     wave edge stays exactly where it was, and the falling drip still reads its position from the photo itself. */
  var COMB_CELLS = [[200, 210], [405, 440], [120, 440], [300, 690], [475, 210], [560, 690]].map(function (c) { return [c[0] * 1.5008, c[1] * 1.5008]; });
  /* v0.8y: on wide, low screens the portrait honey photo is cropped hard; slide the crop down so the drip at the
     bottom of the comb (y 2207 of 2400) always stays in view */
  function honeyFY(W, H) {
    var sc = Math.max(W / 1921, H / 2400), dh = 2400 * sc;
    if (dh - H < 2) return 0.4;
    return clamp((2207 * sc - 0.9 * H) / (dh - H), 0.4, 1);
  }
  function combCell() {
    var img = $('.honey-visual img'), fig = $('.honey-visual'), sec = $('#honey'), logo = $('.site-header .logo');
    if (!img || !fig || !logo) return;
    var off = window.innerWidth < 900 || calm();
    img.classList.toggle('celled', !off);
    if (off) { var fb = fig.getBoundingClientRect(); img.style.objectPosition = '50% ' + (honeyFY(fb.width, img.offsetHeight) * 100).toFixed(1) + '%'; return; }
    var vh = window.innerHeight, fr = fig.getBoundingClientRect(), W = fr.width, H = img.offsetHeight;
    var wh = sec.querySelector('.wave-carry').getBoundingClientRect().height;
    var secTop = sec.getBoundingClientRect().top + window.scrollY, stopY = secTop + wh + wh * 0.55 + 30 - 20;
    var boxTop = fr.top + window.scrollY - stopY, boxLeft = fr.left;           /* the photo box, as it sits at the page stop */
    var lr = logo.getBoundingClientRect(), Lx = lr.left + lr.width / 2 - boxLeft, Ly = lr.top + lr.height / 2 - boxTop;
    var nw = 1921, nh = 2400, sc = Math.max(W / nw, H / nh), dw = nw * sc, dh = nh * sc, px = (W - dw) * 0.5, fy = honeyFY(W, H), py = (H - dh) * fy;
    img.style.objectPosition = '50% ' + (fy * 100).toFixed(1) + '%';
    var best = null;
    COMB_CELLS.forEach(function (c) {
      var lx = px + c[0] * sc, ly = py + c[1] * sc;
      var need = Math.max(1, Lx / lx, (W - Lx) / (W - lx), Ly / ly, (H - Ly) / (H - ly));
      if (!best || need < best.s) best = { s: need, lx: lx, ly: ly };
    });
    var S = Math.min(window.innerWidth / window.innerHeight > 2 ? 1.3 : 1.6, best.s * 1.01), tx = Lx - S * best.lx, ty = Ly - S * best.ly;
    tx = clamp(tx, W * (1 - S), 0); ty = clamp(ty, H * (1 - S), 0);
    var st = img.style;
    st.setProperty('--ct', 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + S.toFixed(4) + ')');
    var pg = wh * 0.55 + 30;   /* same as --pgap in the CSS: the cream band under the hero */
    st.setProperty('--cmp', (-tx / S).toFixed(1) + 'px ' + ((pg - ty) / S).toFixed(1) + 'px, 0 ' + ((wh + pg - 1 - ty) / S).toFixed(1) + 'px');
    st.setProperty('--cms', (2 * W / S).toFixed(1) + 'px ' + (wh / S).toFixed(1) + 'px, 100% 100%');
  }
  window.addEventListener('load', combCell); window.addEventListener('resize', function () { setTimeout(combCell, 200); }); setTimeout(combCell, 300);
  function honeyDrop(free) {
    if (dropBusy || calm()) return false;
    var img = $('.honey-visual img'), head = $('.flavour .section-head h2'); if (!img || !head) return false;
    var r = img.getBoundingClientRect(), nw = 1921, nh = 2400;
    var sc = Math.max(r.width / nw, r.height / nh), dw = nw * sc, dh = nh * sc;
    var ox = r.left + window.scrollX + (r.width - dw) * 0.5, oy = r.top + window.scrollY + (r.height - dh) * honeyFY(r.width, r.height);
    var tipY = oy + 2107 * sc - window.scrollY;
    if (tipY > window.innerHeight + 40 || (!free && tipY < -40)) return false;
    var full = dripImgs.full, warmI = dripImgs.fullwarm, patch = dripImgs.patch;
    if (!full.complete || !warmI.complete || !patch.complete) return false;
    dropBusy = true;
    var sx0 = ox + DRIP.full[0] * sc, sy0 = oy + DRIP.full[1] * sc, SW = 230 * sc, photoBot = r.bottom + window.scrollY;
    [['patch', patch], ['full', full]].forEach(function (q) {
      var d = DRIP[q[0]], i = q[1];
      i.style.width = (d[2] * sc) + 'px'; i.style.height = (d[3] * sc) + 'px';
      i.style.left = (ox + d[0] * sc) + 'px'; i.style.top = (oy + d[1] * sc) + 'px';
      i.style.transform = 'none'; i.style.opacity = q[0] === 'patch' ? 1 : 0;
      document.body.appendChild(i);
    });
    var hr = head.getBoundingClientRect(), hitY = hr.top + window.scrollY + hr.height * 0.34;   /* the drop meets the letters about cap height */
    var dropX = sx0 + DCX * sc;
    var dpr = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    var cl = sx0 - SW, cw = SW * 3, ch = hitY - sy0 + 120 * sc;
    cv.className = 'drip-el'; cv.setAttribute('aria-hidden', 'true');
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    cv.style.left = cl + 'px'; cv.style.top = sy0 + 'px'; cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    document.body.appendChild(cv);
    var X = SW, LMAX = 2.0;
    function row(src, r0, y, wf, h) { ctx.drawImage(src, 0, r0, 230, 1, X + (DCX - DCX * wf) * sc, y, 230 * wf * sc, h); }
    function domeW(d) { return d < R0 ? Math.sqrt(Math.max(0, 1 - Math.pow((R0 - d) / R0, 2))) : 1; }
    /* the hanging drip: neck rows stretched by L and pinched by thin; the lower part keeps its shape and its top rounds into a drop */
    function hanging(L, thin, E) {
      for (var rr = 0; rr < NECK; rr++) {
        var wf = 1 - thin * 0.93 * Math.pow(sm(0.28, 1, rr / NECK), 0.85);
        row(full, rr, rr * L * sc, wf, L * sc + 0.8);
      }
      for (var q = NECK; q < ROWS; q++) {
        var d = q - NECK, wb = 1 - thin * (1 - Math.max(Math.pow(domeW(d), 1 + 2 * thin), 0.05));   /* the top of the drop draws out to a point */
        row(full, q, (NECK * L + d * E) * sc, wb, E * sc + 0.8);
      }
    }
    function neckOnly(L, alpha) {
      ctx.globalAlpha = alpha;
      for (var rr = 0; rr < NECK; rr++) row(full, rr, rr * L * sc, 1 - 0.93 * Math.pow(sm(0.28, 1, rr / NECK), 0.85), L * sc + 0.8);
      ctx.globalAlpha = 1;
    }
    function drop(yTop, E, Wk, alpha, originBottom, tip) { /* the free drop: the photo's lower drip with a round top */
      var hgt = (ROWS - NECK) * E * sc; if (originBottom) yTop = yTop + (ROWS - NECK) * sc - hgt;
      var warm = sm(photoBot - sy0 - 60, photoBot - sy0 + 80, yTop + hgt / 2);
      for (var q = NECK; q < ROWS; q++) {
        var d = q - NECK, wf = Math.max(Math.pow(domeW(d), 1 + 2 * (tip || 0)), 0.05) * Wk, y = yTop + d * E * sc;
        if (warm < 1) { ctx.globalAlpha = alpha * (1 - warm); row(full, q, y, wf, E * sc + 0.8); }
        if (warm > 0) { ctx.globalAlpha = alpha * warm; row(warmI, q, y, wf, E * sc + 0.8); }
      }
      ctx.globalAlpha = 1;
    }
    function regrowStep(q) {                            /* what stays on the comb slowly grows into a new drop */
      var w = clamp(q / 3400, 0, 1); w = w * w * (3 - 2 * w);
      full.style.opacity = 1;
      full.style.transform = 'scale(' + (0.88 + 0.12 * w) + ',' + (0.2 + 0.8 * w) + ')';
    }
    var t0 = performance.now() - (tipY < 0 ? DROP_STRETCH : 0), T1 = DROP_STRETCH,   /* comb already scrolled away: skip the sag, the drop falls into view */
        SNAP = 320, hit = -1, coated = false, fallY0 = NECK * LMAX * sc;
    var dist = hitY - sy0 - (ROWS - NECK) * sc - fallY0, G = 2 * Math.max(dist, 50) / (620 * 620);
    (function step(t) {
      var e = t - t0, busy = true;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch);
      if (e < T1) {                                     /* it sags under its own weight, slowly, the neck thins to a thread */
        var k = e / T1, L = 1 + (LMAX - 1) * Math.pow(k, 1.7), thin = Math.pow(sm(0.25, 1, k), 1.8);
        hanging(L, thin, 1 + 0.08 * k);
        return requestAnimationFrame(step);
      }
      var f = e - T1;
      if (f < SNAP) {                                   /* the thread springs back up and rounds off */
        var n = f / SNAP, back = 1 - Math.pow(1 - n, 3);
        neckOnly(LMAX - (LMAX - 0.45) * back, 1);
      } else regrowStep(f - SNAP);
      if (hit < 0) {
        var y = fallY0 + 0.5 * G * f * f;               /* free fall; the drop wobbles and pulls round */
        var wob = Math.exp(-f / 220) * Math.cos(f / 38);
        var E = 1.08 + 0.09 * wob - 0.1 * sm(0, 260, f), Wk = 1 / Math.sqrt(E / 1.0);
        if (y + (ROWS - NECK) * E * sc >= hitY - sy0) hit = f;
        else { drop(y, E + 0.14 - 0.06 * sm(0, 500, f), Wk, 1, false, 1 - 0.45 * sm(0, 600, f));   /* v0.7k: stays a teardrop as it falls */ return requestAnimationFrame(step); }   /* the pointed top pulls in, the drop rounds */
      }
      var lf = f - hit, top = hitY - sy0 - (ROWS - NECK) * sc;
      if (!coated) { coated = true; honeyCoat(head, dropX - window.scrollX, hitY - window.scrollY); }
      if (lf < 160) {                                   /* it meets the letters and runs into the coat */
        var sq = sm(0, 160, lf);
        drop(top, 0.98 - 0.55 * sq, 1 + 0.25 * sq, 1 - sq, true);
      } else if (f - SNAP > 3400) busy = false;
      if (busy) return requestAnimationFrame(step);
      cv.remove(); full.remove(); patch.remove();
      dropBusy = false;
    })(t0);
    return true;
  }
  var touchDropped = false, touchY = window.scrollY;
  function touchDrop() {                              /* v0.9g: free scrolling: one drop each time you scroll down into the taste section */
    var y = window.scrollY, down = y > touchY, vh = window.innerHeight; touchY = y;
    if (paging() || calm()) return;
    var r = fSec.getBoundingClientRect();
    if (r.top > vh || r.bottom < 0) { touchDropped = false; return; }
    if (down && !touchDropped && headSeen(vh) && honeyDrop(true)) touchDropped = true;
  }
  function stepPage(dir) {
    if (!stops.length) buildStops();
    var y = window.scrollY, target = null;
    if (dir > 0) { for (var i = 0; i < stops.length; i++) if (stops[i] > y + 8) { target = stops[i]; break; } }
    else { for (var j = stops.length - 1; j >= 0; j--) if (stops[j] < y - 8) { target = stops[j]; break; } }
    if (target !== null) {
      var fl = $('.flavour'), ft = fl.getBoundingClientRect().top + y;
      if (dir > 0 && y < ft - 8 && target >= ft - 8 && y > ft - window.innerHeight * 1.6 && honeyDrop()) {
        anim = true; setTimeout(function () { goTo(target); }, DROP_SCROLL_AT); return;   /* let the drop stretch on the photo first */
      }
      goTo(target);
    }
  }
  /* v0.9b: menu links land exactly on a page stop, never half in the section before.
     Our Story = the first comb photo, settled; The Forest = the forest opened in the comb ("Before there was honey");
     Our Honey = the honey stop (logo in the comb cell). Also used when arriving from the shop with index.html#hash. */
  function anchorY(hash) {
    var id = (hash || '').replace(/^#/, ''); if (!id) return null;
    if (id === 'top') return 0;
    var el = document.getElementById(id); if (!el) return null;
    var vh = window.innerHeight, maxY = document.documentElement.scrollHeight - vh;
    var sec = el.closest('main > section') || el, top = sec.getBoundingClientRect().top + window.scrollY, run = sec.offsetHeight - vh, y = top;
    if (id === 'honey') { var wc = sec.querySelector('.wave-carry'), wh = wc ? wc.getBoundingClientRect().height : 0; y = top + wh + wh * 0.55 + 30 - 20; }
    else if (id === 'forest' && pinned) { y = dive.getBoundingClientRect().top + window.scrollY + dive.offsetHeight - pinH(dive); }
    else if (id === 'forest') { y = dive.querySelector('.dive-forest').getBoundingClientRect().top + window.scrollY; }
    return Math.round(clamp(y, 0, maxY));
  }
  function jumpTo(hash, smoothOK) {
    var y = anchorY(hash); if (y === null) return false;
    var d = Math.abs(y - window.scrollY);
    if (smoothOK && !calm() && d < window.innerHeight * 1.6) goTo(y);
    else {
      /* far away: a quick fade instead of racing through the comb dive and the journey */
      var m = document.getElementById('main');
      if (calm() || !m) window.scrollTo(0, y);
      else {
        m.style.transition = 'opacity .22s ease'; m.style.opacity = '0';
        setTimeout(function () { window.scrollTo(0, y); requestAnimationFrame(function () { m.style.opacity = ''; setTimeout(function () { m.style.transition = ''; }, 300); }); }, 230);
      }
    }
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var h = a.getAttribute('href'), m = h.match(/^(?:index\.html)?(#[\w-]+)$/); if (!m) return;
    if (!document.getElementById(m[1].slice(1)) && m[1] !== '#top') return;
    e.preventDefault();
    if (menuBtn.getAttribute('aria-expanded') === 'true') setMenu(false);
    if (jumpTo(m[1], true) && history.replaceState) history.replaceState(null, '', m[1]);
  });
  /* arriving with a #hash (e.g. from the shop): settle on the stop once the layout is final */
  if (location.hash && location.hash.length > 1) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    var arrive = function () { var y = anchorY(location.hash); if (y !== null) window.scrollTo(0, y); };
    window.addEventListener('load', function () { arrive(); setTimeout(arrive, 400); });
  }
  function blocked(e) {
    return !cartEl.hidden || menuBtn.getAttribute('aria-expanded') === 'true' || (e.target.closest && e.target.closest('input, textarea, select, .cart, #proto-body, [contenteditable]'));
  }
  window.addEventListener('wheel', function (e) {
    if (!paging() || blocked(e) || e.ctrlKey) return;
    e.preventDefault();
    var now = performance.now(), quiet = now - lastWheel > 180; lastWheel = now;
    if (anim || now < wheelLock) { wheelLock = Math.max(wheelLock, now + 160); return; }  /* swallow trackpad inertia */
    if (quiet) wheelAcc = 0;
    wheelAcc += e.deltaY;
    if (Math.abs(wheelAcc) > 30) { stepPage(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; }
  }, { passive: false });
  document.addEventListener('keydown', function (e) {
    if (!paging() || blocked(e) || e.altKey || e.metaKey || e.ctrlKey) return;
    var k = e.key, dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0;
    if (!dir || (e.target.closest && e.target.closest('a, button')) && k === ' ') return;
    e.preventDefault(); if (!anim) stepPage(dir);
  });

  /* v1.0: phones and tablets get the same steps as the laptop inside the two camera journeys: one swipe is one photo, with
     its own line and voice, and the camera moves at the same calm pace. Everywhere else the page scrolls freely. */
  var tStart = null, tQueue = 0, tDown = false, tIdle, tRun = 0, tDir = 1, tLastY = window.scrollY, tSec = null;
  function touchSteps() { return touchMq.matches && !calm() && !paging(); }
  function pinnedNow() {
    var hit = null;
    [dive, jSec].forEach(function (sec) { var b = sec.getBoundingClientRect(); if (b.top <= 2 && b.bottom >= pinH(sec) - 2) hit = sec; });
    return hit;
  }
  function secStops(sec) {
    var top = sec.getBoundingClientRect().top + window.scrollY, run = sec.offsetHeight - pinH(sec);
    var f = sec === dive ? diveChain.pathStops(0.45).map(function (q) { return q * 0.8; }).concat([1])
      : Array.apply(null, Array(jChain.n)).map(function (_, i) { return i === 0 ? 0 : (i === jChain.n - 1 ? 1 : Math.min(1, (i + 0.12) / jChain.n * 0.97)); });   /* the last photo ends where the section ends, so the next swipe leaves it */
    return f.map(function (q) { return Math.round(top + run * q); });
  }
  function nextStop(sec, dir) {
    var y = window.scrollY, st = secStops(sec), i;
    if (dir > 0) { for (i = 0; i < st.length; i++) if (st[i] > y + 8) return st[i]; }
    else for (i = st.length - 1; i >= 0; i--) if (st[i] < y - 8) return st[i];
    return null;
  }
  function glide(y, dur) {
    var from = window.scrollY, d = y - from, t0 = performance.now(), id = ++tRun;
    if (Math.abs(d) < 2) return;
    anim = true; root.classList.add('stepping');
    (function step(t) {
      if (id !== tRun) return;
      var k = clamp((t - t0) / dur, 0, 1);
      window.scrollTo(0, from + d * (0.5 - 0.5 * Math.cos(Math.PI * k)));
      if (k < 1) return requestAnimationFrame(step);
      anim = null; var q = tQueue; tQueue = 0;
      if (q && !tDown) touchStep(q);
    })(t0);
  }
  function touchStep(dir) {
    var sec = pinnedNow(); if (!sec) return;
    if (anim) { tQueue = dir; return; }
    var y = nextStop(sec, dir); if (y !== null) glide(y, sec === dive ? 2400 : 1900);
  }
  function settle() {                                 /* arrived with a loose swing: finish on the nearest whole photo */
    if (!touchSteps() || anim || tDown || !cartEl.hidden) return;
    var sec = pinnedNow(), fresh = sec !== tSec; tSec = sec; root.classList.toggle('stepping', !!sec); if (!sec) return;
    var y = window.scrollY, st = secStops(sec), near = st.reduce(function (a, b) { return Math.abs(b - y) < Math.abs(a - y) ? b : a; });
    if (Math.abs(near - y) <= 4) return;
    glide(fresh ? st[tDir > 0 ? 0 : st.length - 1] : near, 900);   /* coming in from above always starts at the first photo, from below at the last */
  }
  window.addEventListener('scroll', function () { var y = window.scrollY; if (Math.abs(y - tLastY) > 2) { tDir = y > tLastY ? 1 : -1; tLastY = y; } clearTimeout(tIdle); tIdle = setTimeout(settle, 160); }, { passive: true });
  [dive, jSec].forEach(function (sec) {
    sec.addEventListener('touchstart', function (e) {
      tDown = true;
      tStart = touchSteps() && e.touches.length === 1 && pinnedNow() === sec && !blocked(e) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, own: null } : null;
    }, { passive: true });
    sec.addEventListener('touchmove', function (e) {
      if (!tStart || e.touches.length > 1) { tStart = null; return; }
      var dx = e.touches[0].clientX - tStart.x, dy = tStart.y - e.touches[0].clientY;
      if (tStart.own === null) {
        if (Math.abs(dy) < 3 && Math.abs(dx) < 3) return;
        /* past the first or last photo the page simply scrolls on */
        tStart.own = e.cancelable && Math.abs(dy) >= Math.abs(dx) && (!!anim || nextStop(sec, dy > 0 ? 1 : -1) !== null);
      }
      if (!tStart.own) return;
      if (e.cancelable) e.preventDefault();
      tStart.dy = dy;
    }, { passive: false });
    ['touchend', 'touchcancel'].forEach(function (n) { sec.addEventListener(n, function (e) {
      if (e.touches.length) return;
      tDown = false; var q = tStart; tStart = null;
      if (q && q.own && Math.abs(q.dy || 0) > 24) touchStep(q.dy > 0 ? 1 : -1);
      clearTimeout(tIdle); tIdle = setTimeout(settle, 160);
    }, { passive: true }); });
  });

  /* v1.0: on a phone the small sound icon was easy to miss. One clear button until the sound is on; if the phone asks for
     less motion, the same tap also turns the moving camera on. */
  var tapBtn = document.createElement('button');
  tapBtn.type = 'button'; tapBtn.className = 'tap-sound';
  function tapLabel() {
    var still = mq.matches && calm();
    tapBtn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + (still ? 'Tap for sound and motion' : 'Tap for sound') + '</span>';
  }
  function tapShow() { tapBtn.hidden = !touchMq.matches || !((nLocked && nOn) || (mq.matches && calm())); }
  tapLabel(); tapShow(); document.body.appendChild(tapBtn);
  tapBtn.addEventListener('click', function () {
    if (mq.matches && calm()) {
      store.set('motion', true); store.set('calm', false); root.classList.remove('calm'); motionOn();
      var keep = hero.getBoundingClientRect().bottom > 0 ? null : pinnedNearest();
      setupDive(); onFlight(); heroScroll(); buildStops(); combCell();
      if (keep) window.scrollTo(0, keep.getBoundingClientRect().top + window.scrollY);
    }
    if (!nOn) nBtns[0].click();
    tapShow();
  });
  function pinnedNearest() { return $$('main > section').filter(function (x) { var b = x.getBoundingClientRect(); return b.top < window.innerHeight * 0.5 && b.bottom > window.innerHeight * 0.5; })[0] || null; }
  setInterval(tapShow, 400);

  /* demo cart */
  var product = cfg.product || {}, cart = store.get('cart') || [];
  var cartEl = $('#cart'), scrim = $('[data-cart-scrim]'), body = $('[data-cart-body]'), lastFocus;
  function money(n) { if (n == null || !product.currency) return null; try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency: product.currency }).format(n); } catch (e) { return null; } }
  if (product.size) $('[data-product="size"]').textContent = product.size;
  if (money(product.price)) $('[data-product="price"]').textContent = money(product.price);
  function save() { store.set('cart', cart); }
  /* v0.9: the bag shares the shop's catalogue (js/catalog.js): names, sizes, prices and photos come from there */
  var cat = (window.DVH && window.DVH.catalog) || null, HOME_ID = 'forest-honey-250';
  function info(id) { return cat && cat.line ? cat.line(id) : null; }
  function fmt(n) { return cat && cat.money ? cat.money(n) : money(n); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  (function honeyPrice() {
    var el = $('[data-home-price]'), it = info(HOME_ID); if (!el || !it || it.price == null) return;
    el.innerHTML = '<span class="hp-size">' + esc(it.size) + '</span><span class="hp-price">' + esc(fmt(it.price)) + '</span>' + (cat.samplePrices ? '<span class="hp-sample">Sample price</span>' : '');
    el.hidden = false;
  })();
  var totalEl = $('[data-cart-total]');
  function render() {
    var n = cart.reduce(function (s, l) { return s + l.qty; }, 0), sum = 0, priced = true;
    $$('[data-cart-count]').forEach(function (el) { el.textContent = n; });
    if (!cart.length) { body.innerHTML = '<p class="cart-empty">Your bag is empty.</p>'; if (totalEl) totalEl.hidden = true; return; }
    body.innerHTML = cart.map(function (l, i) {
      var it = info(l.id) || {};
      if (it.price != null) sum += it.price * l.qty; else priced = false;
      var th = it.thumb ? ' style="background-image:url(&quot;' + esc(it.thumb) + '&quot;)"' : '';
      return '<div class="cart-line"><div class="cart-thumb" aria-hidden="true"' + th + '></div><div><h3>' + esc(it.name || product.name || 'Forest honey') + '</h3><p>' +
        esc(it.size || product.size || 'Size to be confirmed') + ' · ' + esc(it.price != null ? fmt(it.price) : (money(product.price) || 'Price to be confirmed')) + '</p><button class="cart-remove" type="button" data-remove="' + i + '">Remove</button></div>' +
        '<div class="qty" role="group" aria-label="Quantity"><button type="button" data-line="' + i + '" data-d="-1" aria-label="Decrease">−</button><input type="number" min="1" max="12" value="' + l.qty + '" aria-label="Quantity" data-line-input="' + i + '"><button type="button" data-line="' + i + '" data-d="1" aria-label="Increase">+</button></div></div>';
    }).join('');
    if (totalEl) { totalEl.hidden = !priced; if (priced) totalEl.querySelector('b').textContent = fmt(sum); }
  }
  body.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-remove')) cart.splice(+b.getAttribute('data-remove'), 1);
    else if (b.hasAttribute('data-line')) { var l = cart[+b.getAttribute('data-line')]; l.qty = clamp(l.qty + +b.getAttribute('data-d'), 1, 12); }
    else return;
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
    if (e.key !== 'Tab') return; var f = $$('button:not([disabled]), input', cartEl); if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!cartEl.hidden) closeCart(); else if (menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });
  var qty = $('#qty');
  $$('[data-qty]').forEach(function (b) { b.addEventListener('click', function () { qty.value = clamp((parseInt(qty.value, 10) || 1) + +b.getAttribute('data-qty'), 1, 12); }); });
  $('[data-buy]').addEventListener('submit', function (e) {
    e.preventDefault(); var q = clamp(parseInt(qty.value, 10) || 1, 1, 12);
    cart = cart.map(function (l) { var it = info(l.id); if (it && it.id) l.id = it.id; return l; });   /* old ids map onto the shop's */
    var ln = cart.filter(function (l) { return l.id === HOME_ID; })[0];
    if (ln) ln.qty = clamp(ln.qty + q, 1, 12); else cart.push({ id: HOME_ID, qty: q });
    save(); render(); toast('Added to your bag.');
  });
  render();
  $$('[data-pending]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); toast('This page is coming soon.'); }); });

  /* prototype panel */
  var pT = $('.proto-toggle'), pB = $('#proto-body');
  pT.addEventListener('click', function () { var o = pT.getAttribute('aria-expanded') !== 'true'; pT.setAttribute('aria-expanded', String(o)); pB.hidden = !o; });
  var notes = $('input[name="notes"]'); notes.checked = !root.classList.contains('hide-notes');
  notes.addEventListener('change', function () { root.classList.toggle('hide-notes', !notes.checked); store.set('hideNotes', !notes.checked); });
  var calmBox = $('input[name="calm"]'); calmBox.checked = root.classList.contains('calm');
  calmBox.addEventListener('change', function () {
    root.classList.toggle('calm', calmBox.checked); store.set('calm', calmBox.checked);
    setupDive(); onFlight(); heroScroll(); buildStops();
  });
  if (mq.addEventListener) mq.addEventListener('change', setupDive);

  /* loop */
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; updateHeader(); heroScroll(); onDive(); onFlight(); touchDrop(); if (nOn) { var dr = dive.getBoundingClientRect(); if (!pinned || !(dr.top < innerHeight && dr.bottom > 0)) diveSound(1); } voiceCheck(); });
  }, { passive: true });
  var rT; var rW = window.innerWidth; window.addEventListener('resize', function () { if (touchMq.matches && window.innerWidth === rW) { clearTimeout(rT); rT = setTimeout(buildStops, 150); return; }   /* only the address bar moved */ rW = window.innerWidth; clearTimeout(rT); rT = setTimeout(function () { applyWide(); setupDive(); onFlight(); buildStops(); }, 150); });
  function loop(t) { tickHeroBee(t); tickFlight(t); requestAnimationFrame(loop); }
  updateHeader(); setupDive(); onFlight(); requestAnimationFrame(loop);
  /* v0.6h: once the page has loaded, fetch and decode every photo in the background,
     so no transition waits for an image */
  /* v0.9: the warm-up waits until the browser is idle, leaves the two camera journeys to their own loader (which
     fetches them as they come near), skips visitors who asked to save data, and on phones only fetches (no decode),
     so memory stays low */
  window.addEventListener('load', function () {
    var cn = navigator.connection || {}; if (cn.saveData || /(^|-)2g$/.test(cn.effectiveType || '')) return;
    var touch = window.matchMedia('(pointer: coarse)').matches;
    var imgs = $$('main img').filter(function (im) { return !im.closest('.zchain'); }), i = 0;
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 200); };
    function next() {
      if (i >= imgs.length) return;
      var im = imgs[i++]; im.loading = 'eager';
      var d = (!touch && im.decode) ? im.decode() : Promise.resolve();
      d.catch(function () {}).then(function () { idle(next); });
    }
    setTimeout(function () { idle(next); }, 1200);
  });
  window.addEventListener('load', buildStops); setTimeout(buildStops, 1200);
  /* v0.9: voices and ambience (about 7 MB) load only after the first tap or click, when sound can actually play */
})();
