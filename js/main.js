/* ==========================================================
   Varun S — Portfolio interactions
   GSAP + ScrollTrigger + Lenis
   ========================================================== */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var yearEl = $('.js-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  var loader = $('.loader');

  /* ---------- Fallback: libraries missing or reduced motion ---------- */
  if (!hasGsap || reduceMotion) {
    document.documentElement.classList.add('no-anim');
    if (loader) loader.remove();
    initMenu(null);
    initLightbox(null);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // until the loader is done
  }

  function scrollToTarget(target) {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    else (typeof target === 'number' ? window.scrollTo({ top: target, behavior: 'smooth' }) : target.scrollIntoView({ behavior: 'smooth' }));
  }

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = $(id);
      if (!t) return;
      e.preventDefault();
      document.body.classList.remove('menu-open');
      scrollToTarget(id === '#home' ? 0 : t);
    });
  });

  /* ---------- Text splitting ---------- */
  function splitChars(el) {
    var text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    text.split('').forEach(function (ch) {
      var wrap = document.createElement('span');
      wrap.className = 'char-wrap';
      wrap.setAttribute('aria-hidden', 'true');
      var c = document.createElement('span');
      c.className = 'char';
      c.innerHTML = ch === ' ' ? '&nbsp;' : ch;
      wrap.appendChild(c);
      el.appendChild(wrap);
    });
    return $$('.char', el);
  }
  function splitWords(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) { return '<span class="word">' + w + '</span>'; }).join(' ');
    return $$('.word', el);
  }

  $$('.split').forEach(function (el) { el._chars = splitChars(el); });

  /* ---------- Hero intro + loader ---------- */
  var heroChars = $$('.hero .split .char');
  var heroSerif = $('.hero__line--2 .serif');
  gsap.set(heroChars, { yPercent: 115 });
  gsap.set(heroSerif, { opacity: 0, y: 30 });
  gsap.set('.hero .reveal-up', { opacity: 0, y: 24 });
  gsap.set('.shape', { scale: 0 });

  var countEl = $('.js-count');
  var counter = { v: 0 };
  var intro = gsap.timeline({ delay: 0.15 });
  intro
    .to(counter, {
      v: 100, duration: 1.6, ease: 'power2.inOut',
      onUpdate: function () { countEl.textContent = Math.round(counter.v); }
    })
    .to('.loader__inner', { opacity: 0, y: -30, duration: 0.4, ease: 'power2.in' })
    .to('.loader__panel--yellow', { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, '-=0.1')
    .to('.loader__panel--red', { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, '-=0.62')
    .add(function () { if (loader) loader.remove(); if (lenis) lenis.start(); })
    .to(heroChars, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.035 }, '-=0.45')
    .to(heroSerif, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' }, '-=0.9')
    .to('.hero .reveal-up', { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, '-=0.8')
    .to('.shape', { scale: 1, duration: 1.2, ease: 'elastic.out(1, 0.55)', stagger: 0.07 }, '-=1');

  /* ---------- Hero: mouse parallax on floating shapes ---------- */
  if (finePointer) {
    var shapeMovers = $$('.shape').map(function (s) {
      var d = parseFloat(s.dataset.depth) || 1;
      return { d: d, x: gsap.quickTo(s, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(s, 'y', { duration: 1.2, ease: 'power3' }) };
    });
    var titleX = gsap.quickTo('.hero__title', 'x', { duration: 1.4, ease: 'power3' });
    window.addEventListener('mousemove', function (e) {
      var nx = e.clientX / window.innerWidth - 0.5;
      var ny = e.clientY / window.innerHeight - 0.5;
      shapeMovers.forEach(function (m) { m.x(nx * 60 * m.d); m.y(ny * 60 * m.d); });
      titleX(nx * -18);
    });
  }

  // Hero drifts away as you scroll
  gsap.to('.hero__title', { yPercent: 35, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__shapes', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- Marquee bands react to scroll ---------- */
  gsap.fromTo('.band--yellow', { xPercent: 4 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: '.bands', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.band--red', { xPercent: -6 }, { xPercent: 4, ease: 'none', scrollTrigger: { trigger: '.bands', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- Section titles: char reveals ---------- */
  $$('.split').forEach(function (el) {
    if (el.closest('.hero')) return;
    gsap.from(el._chars, {
      yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.025,
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });
  $$('.big-title .serif, .contact__title .serif').forEach(function (el) {
    gsap.from(el, { opacity: 0, y: 40, rotate: -4, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* ---------- Generic reveals ---------- */
  var SIDE = '.xp__row, .edu__card, .skill-row, .cert';
  var reveals = $$('.reveal-up').filter(function (el) { return !el.closest('.hero') && !el.matches(SIDE); });
  gsap.set(reveals, { opacity: 0, y: 40 });
  ScrollTrigger.batch(reveals, {
    start: 'top 90%',
    onEnter: function (batch) { gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, overwrite: true }); }
  });

  $$('.section__label').forEach(function (el) {
    gsap.from(el, { opacity: 0, x: -30, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  /* ---------- About ---------- */
  gsap.fromTo('.about__photo-inner', { clipPath: 'inset(100% 0% 0% 0% round 20px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.4, ease: 'expo.inOut',
    scrollTrigger: { trigger: '.about__photo', start: 'top 80%' }
  });
  gsap.fromTo('.about__photo-inner img', { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about__photo', start: 'top bottom', end: 'bottom top', scrub: true } });

  var lead = $('.scrub-words');
  if (lead) {
    var words = splitWords(lead);
    gsap.to(words, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: lead, start: 'top 80%', end: 'bottom 45%', scrub: true }
    });
  }

  $$('.stat__num').forEach(function (el) {
    var target = parseFloat(el.dataset.count);
    var dec = parseInt(el.dataset.decimals || '0', 10);
    var suffix = el.dataset.suffix || '';
    var o = { v: 0 };
    gsap.to(o, {
      v: target, duration: 2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: function () { el.textContent = o.v.toFixed(dec) + suffix; }
    });
  });

  /* ---------- Skills chips pop ---------- */
  $$('.skill-row').forEach(function (row) {
    gsap.from($$('.chips span', row), {
      opacity: 0, y: 20, scale: 0.85, duration: 0.6, ease: 'back.out(2)', stagger: 0.04,
      scrollTrigger: { trigger: row, start: 'top 88%' }
    });
  });

  /* ---------- Responsive animations ---------- */
  var mm = gsap.matchMedia();

  mm.add('(min-width: 901px)', function () {
    // Project cards stack: each card shrinks & dims as the next slides over it
    var cards = $$('.stack .card');
    cards.forEach(function (card, i) {
      // Each card swings in from alternating sides and straightens as it docks
      var dir = i % 2 ? 1 : -1;
      gsap.fromTo(card,
        { xPercent: dir * 45, rotation: dir * 7, yPercent: 10 },
        { xPercent: 0, rotation: 0, yPercent: 0, ease: 'power2.out',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 120px', scrub: 1 } });
      if (i === cards.length - 1) return;
      gsap.to(card, {
        scale: 0.9, opacity: 0.35, ease: 'none',
        scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 110px', scrub: true }
      });
    });

    // Horizontal gallery
    var track = $('.gallery__track');
    var getDist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    gsap.to(track, {
      x: function () { return -getDist(); },
      ease: 'none',
      scrollTrigger: {
        trigger: '.gallery', start: 'top top', end: function () { return '+=' + getDist(); },
        pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1
      }
    });
  });

  // Gallery cards rise in
  gsap.from('.event', { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.gallery', start: 'top 75%' } });

  /* ---------- Sideways scroll motion (scrubbed to the scrollbar) ---------- */
  var sideDist = function () { return Math.min(window.innerWidth * 0.22, 320); };

  // Rows & cards sweep in from alternating sides with a tilt, then settle straight
  function sweepIn(els, opts) {
    opts = opts || {};
    els.forEach(function (el, i) {
      var dir = (opts.dir !== undefined ? opts.dir(i) : (i % 2 ? 1 : -1));
      gsap.fromTo(el,
        { x: function () { return dir * sideDist() * (opts.amount || 1); }, rotation: dir * (opts.tilt || 3), opacity: 0 },
        { x: 0, rotation: 0, opacity: 1, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top bottom', end: opts.end || 'top 62%', scrub: 1, invalidateOnRefresh: true } });
    });
  }
  sweepIn($$('.xp__row'), { tilt: 2 });
  sweepIn($$('.edu__card'), { tilt: 5 });
  sweepIn($$('.skill-row'), { tilt: 1.5, amount: 0.8 });
  sweepIn($$('.win'), { tilt: 1.5, amount: 0.7, end: 'top 75%' });
  sweepIn($$('.cert'), { dir: function (i) { return i - 1; }, tilt: 8, amount: 0.9 }); // left, straight up, right
  gsap.from($$('.cert')[1], { y: 120, ease: 'power2.out', scrollTrigger: { trigger: '.certs__grid', start: 'top bottom', end: 'top 62%', scrub: 1 } });

  // Big headings: the two lines drift apart in opposite directions while scrolling
  // (words sharing a line move together so they never collide)
  $$('.big-title, .contact__title').forEach(function (t) {
    if (!$('br', t)) return; // single-line titles stay put
    var parts = $$('.split', t);
    var line2 = [$('.serif', t), parts[1]].filter(Boolean);
    var tl = gsap.timeline({ scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
    if (parts[0]) tl.fromTo(parts[0], { x: 60 }, { x: -60, ease: 'none' }, 0);
    if (line2.length) tl.fromTo(line2, { x: -60 }, { x: 60, ease: 'none' }, 0);
  });

  // Stats + tags wobble in sideways
  gsap.from('.stat', { x: function (i) { return (i % 2 ? 1 : -1) * 60; }, opacity: 0, rotation: function (i) { return i % 2 ? 4 : -4; }, ease: 'power2.out', stagger: 0.1, scrollTrigger: { trigger: '.stats', start: 'top bottom', end: 'top 70%', scrub: 1 } });

  // Contact links
  gsap.from('.contact__mail', { opacity: 0, y: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.contact__mail', start: 'top 92%' } });
  gsap.from('.contact__grid a', { opacity: 0, y: 30, duration: 0.8, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.contact__grid', start: 'top 95%' } });

  /* ---------- Nav: hide on scroll down, active links ---------- */
  var nav = $('.nav');
  var lastY = 0;
  function onScroll(y) {
    nav.classList.toggle('is-scrolled', y > 40);
    var menuOpen = document.body.classList.contains('menu-open');
    nav.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 400);
    lastY = y;
  }
  if (lenis) lenis.on('scroll', function (l) { onScroll(l.scroll); });
  else window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });

  $$('.nav__links a').forEach(function (a) {
    var sec = $(a.getAttribute('href'));
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: function (self) { a.classList.toggle('is-active', self.isActive); }
    });
  });

  initMenu(lenis);
  initLightbox(lenis);

  /* ---------- Cursor, magnetic, previews (desktop only) ---------- */
  if (finePointer) {
    var cursor = $('.cursor');
    var label = $('.cursor__label');
    var dotX = gsap.quickTo('.cursor__dot', 'x', { duration: 0.1 });
    var dotY = gsap.quickTo('.cursor__dot', 'y', { duration: 0.1 });
    var ringX = gsap.quickTo('.cursor__ring', 'x', { duration: 0.45, ease: 'power3' });
    var ringY = gsap.quickTo('.cursor__ring', 'y', { duration: 0.45, ease: 'power3' });
    gsap.set(['.cursor__dot', '.cursor__ring'], { xPercent: -50, yPercent: -50, x: -100, y: -100 });

    var preview = $('.preview');
    var previewImg = $('.preview img');
    var pvX = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' });
    var pvY = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' });
    var pvR = gsap.quickTo(preview, 'rotation', { duration: 0.6, ease: 'power3' });
    gsap.set(preview, { xPercent: -50, yPercent: -50 });
    var prevMouseX = 0;

    window.addEventListener('mousemove', function (e) {
      dotX(e.clientX); dotY(e.clientY);
      ringX(e.clientX); ringY(e.clientY);
      pvX(e.clientX); pvY(e.clientY);
      pvR(gsap.utils.clamp(-14, 14, (e.clientX - prevMouseX) * 0.6));
      prevMouseX = e.clientX;
    });

    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor], .event');
      if (t) {
        label.textContent = t.dataset.cursor || 'Open';
        cursor.classList.add('is-view'); cursor.classList.remove('is-hover');
        return;
      }
      cursor.classList.remove('is-view');
      cursor.classList.toggle('is-hover', !!e.target.closest('a, button, .chips span'));
    });
    document.addEventListener('mouseleave', function () { gsap.to('.cursor', { opacity: 0, duration: 0.3 }); });
    document.addEventListener('mouseenter', function () { gsap.to('.cursor', { opacity: 1, duration: 0.3 }); });

    // Magnetic buttons
    $$('[data-magnetic]').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      var my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.35);
        my((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener('mouseleave', function () { mx(0); my(0); });
    });

    // Achievement hover image
    $$('.win').forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        previewImg.src = row.dataset.img;
        gsap.to(preview, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
      });
      row.addEventListener('mouseleave', function () {
        gsap.to(preview, { opacity: 0, scale: 0.6, duration: 0.4, ease: 'expo.out' });
      });
    });
  }

  // Recalculate once images load (affects pinned gallery length)
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });

  /* ======================================================== */

  function initMenu(lenisRef) {
    var burger = $('.nav__burger');
    var menu = $('.menu');
    if (!burger) return;
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
      menu.setAttribute('aria-hidden', !open);
      if (lenisRef) open ? lenisRef.stop() : lenisRef.start();
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
        menu.setAttribute('aria-hidden', 'true');
        if (lenisRef) lenisRef.start();
      });
    });
  }

  function initLightbox(lenisRef) {
    var lb = $('.lightbox');
    var img = $('img', lb);
    var title = $('.lb-title', lb);
    var count = $('.lb-count', lb);
    var photos = [], idx = 0, lastFocus = null;

    function show(i) {
      idx = (i + photos.length) % photos.length;
      img.src = photos[idx];
      img.alt = title.textContent + ' photo ' + (idx + 1);
      count.textContent = (idx + 1) + ' / ' + photos.length;
      var single = photos.length < 2;
      $('.lightbox__prev', lb).style.visibility = single ? 'hidden' : '';
      $('.lightbox__next', lb).style.visibility = single ? 'hidden' : '';
      if (window.gsap) gsap.fromTo(img, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
    }
    function open(btn) {
      photos = btn.dataset.photos.split('|');
      title.textContent = btn.dataset.title;
      lastFocus = btn;
      lb.hidden = false;
      if (lenisRef) lenisRef.stop();
      document.body.style.overflow = 'hidden';
      show(0);
      $('.lightbox__close', lb).focus();
    }
    function close() {
      lb.hidden = true;
      if (lenisRef) lenisRef.start();
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    $$('.event').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
    $('.lightbox__close', lb).addEventListener('click', close);
    $('.lightbox__prev', lb).addEventListener('click', function () { show(idx - 1); });
    $('.lightbox__next', lb).addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
  }
})();
