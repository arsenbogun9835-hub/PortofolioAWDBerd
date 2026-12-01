/* Портфоліо Арсенія Богуна: мова, анімації, демо-картки, діалоги. Без бібліотек. */
(() => {
  'use strict';

  const html = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motionOK = () => html.classList.contains('motion');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const EXPO = 'cubic-bezier(.16,1,.3,1)';
  const OUT = 'cubic-bezier(.22,1,.36,1)';
  const IN = 'cubic-bezier(.32,0,.67,0)';
  const INOUT = 'cubic-bezier(.65,0,.35,1)';
  const PROJECTS = window.PROJECTS || [];
  const I18N = window.I18N || { en: {}, ui: { uk: {}, en: {} }, meta: {} };

  /* ---------- Language state ---------- */
  let lang = 'uk';
  const ukText = {};
  const ukLabel = {};
  $$('[data-i18n]').forEach(el => { const k = el.dataset.i18n; if (!(k in ukText)) ukText[k] = el.textContent.trim(); });
  $$('[data-i18n-label]').forEach(el => { const k = el.dataset.i18nLabel; if (!(k in ukLabel)) ukLabel[k] = el.getAttribute('aria-label'); });
  const t = k => (lang === 'en' ? (I18N.en[k] ?? I18N.ui.en[k]) : (ukText[k] ?? I18N.ui.uk[k])) ?? '';
  const savedLang = () => { try { return localStorage.getItem('lang'); } catch (e) { return null; } };
  const storeLang = l => { try { localStorage.setItem('lang', l); } catch (e) { /* storage unavailable */ } };

  /* ---------- Element refs ---------- */
  const hdr = $('#hdr');
  const casesBox = $('#cases');
  const dlg = $('#dlg');
  const panel = dlg && $('.dlg__panel', dlg);
  const scrim = dlg && $('.dlg__scrim', dlg);
  const scroller = dlg && $('.frame__scroll', dlg);
  const menu = $('#menu');
  const menuPanel = menu && $('.menu__panel', menu);
  const menuBtn = $('.hdr .menu-btn');
  const live = $('#live');

  /* ---------- Split headings into masked lines ---------- */
  function unsplit(el) {
    if (el.dataset.text != null) { el.textContent = el.dataset.text; delete el.dataset.text; }
    el.classList.remove('is-split');
  }
  function splitLines(el) {
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    el.textContent = '';
    const words = text.split(' ').map((w, i) => {
      if (i) el.append(' ');
      const s = document.createElement('span');
      s.textContent = w;
      el.append(s);
      return s;
    });
    const lines = [];
    let top = null;
    for (const w of words) {
      const y = w.offsetTop;
      if (top === null || Math.abs(y - top) > 3) { lines.push([]); top = y; }
      lines[lines.length - 1].push(w.textContent);
    }
    el.textContent = '';
    lines.forEach((ws, i) => {
      const line = document.createElement('span');
      line.className = 'line';
      const inner = document.createElement('span');
      inner.className = 'line__in';
      inner.style.setProperty('--i', i);
      inner.textContent = ws.join(' ');
      line.append(inner);
      el.append(line);
    });
    el.dataset.text = text;
    el.classList.add('is-split');
    const last = el.querySelector('.line:last-child .line__in');
    if (last) last.addEventListener('animationend', () => unsplit(el), { once: true });
  }

  /* ---------- Demo cases ---------- */
  const caseTpl = document.createElement('template');
  caseTpl.innerHTML =
    '<article class="case">' +
      '<div class="case__canvas">' +
        '<div class="case__desk" data-reveal="frame"><div class="frame frame--desk">' +
          '<div class="frame__bar" aria-hidden="true"><i></i><i></i><i></i><b></b></div>' +
          '<div class="frame__screen"><img width="1200" height="750" loading="lazy" decoding="async" alt=""></div>' +
        '</div></div>' +
        '<div class="case__phone" data-reveal="phone"><div class="frame frame--phone">' +
          '<div class="frame__screen"><img width="540" height="1169" loading="lazy" decoding="async" alt=""></div>' +
        '</div></div>' +
      '</div>' +
      '<div class="case__info" data-reveal="info">' +
        '<h3 class="case__title"></h3><span class="tag"></span><p class="case__text"></p>' +
        '<button class="btn btn--sec case__btn" type="button" aria-haspopup="dialog"><span class="btn__label"><span></span></span></button>' +
      '</div>' +
    '</article>';

  function renderCases() {
    if (!casesBox) return;
    const frag = document.createDocumentFragment();
    for (const p of PROJECTS) {
      const node = caseTpl.content.firstElementChild.cloneNode(true);
      node.dataset.id = p.id;
      const [desk, mob] = node.querySelectorAll('img');
      desk.src = `img/demos/${p.id}-desktop.webp`;
      mob.src = `img/demos/${p.id}-mobile.webp`;
      node.querySelector('.case__btn').addEventListener('click', e => openCase(p, e.currentTarget));
      frag.append(node);
    }
    casesBox.append(frag);
    updateCases();
  }

  function updateCases() {
    if (!casesBox) return;
    for (const node of casesBox.children) {
      const p = PROJECTS.find(x => x.id === node.dataset.id);
      if (!p) continue;
      const title = p.title[lang];
      node.querySelector('.case__title').textContent = title;
      node.querySelector('.tag').textContent = t('case_tag');
      node.querySelector('.case__text').textContent = p.text[lang];
      const btn = node.querySelector('.case__btn');
      btn.querySelector('.btn__label > span').textContent = t('case_more');
      btn.setAttribute('aria-label', `${t('case_more')}: ${title}`);
      const [desk, mob] = node.querySelectorAll('img');
      desk.alt = `${title}: ${t('alt_desk')}`;
      mob.alt = `${title}: ${t('alt_mob')}`;
    }
  }

  /* ---------- Details dialog ---------- */
  let current = null;
  let opener = null;
  let fromClip = null;
  let busy = false;
  let openAnim = null;
  let closing = false;
  const FULL = 'inset(0px 0px 0px 0px round 0px)';

  function fillDialog(p) {
    const title = p.title[lang];
    $('#dlg-title').textContent = title;
    $('.dlg__format', dlg).textContent = p.format[lang];
    const ul = $('.dlg__features', dlg);
    ul.textContent = '';
    for (const f of p.features[lang]) {
      const li = document.createElement('li');
      li.textContent = f;
      ul.append(li);
    }
    const long = $('.dlg__long', dlg);
    const mob = $('.dlg__mob', dlg);
    long.alt = `${title}: ${t('alt_long')}`;
    mob.alt = `${title}: ${t('alt_mob')}`;
    long.height = p.long || 2250;
    const ls = `img/demos/${p.id}-long.webp`;
    const ms = `img/demos/${p.id}-mobile.webp`;
    if (long.getAttribute('src') !== ls) long.setAttribute('src', ls);
    if (mob.getAttribute('src') !== ms) mob.setAttribute('src', ms);
    let a = $('.dlg__open', dlg);
    if (p.url) {
      if (!a) {
        a = document.createElement('a');
        a.className = 'btn btn--primary dlg__open';
        a.target = '_blank';
        a.rel = 'noopener';
        const l = document.createElement('span');
        l.className = 'btn__label';
        l.append(document.createElement('span'));
        a.append(l);
        $('.dlg__side', dlg).append(a);
      }
      a.href = p.url;
      a.querySelector('.btn__label > span').textContent = t('case_open');
      a.hidden = false;
    } else if (a) {
      a.hidden = true;
    }
  }

  function clipFrom(r, b) {
    const m = v => Math.max(0, Math.round(v));
    return `inset(${m(r.top - b.top)}px ${m(b.right - r.right)}px ${m(b.bottom - r.bottom)}px ${m(r.left - b.left)}px round 12px)`;
  }

  function openCase(p, btn) {
    if (!dlg || busy || dlg.open) return;
    current = p;
    opener = btn;
    fillDialog(p);
    const frame = btn.closest('.case')?.querySelector('.case__desk .frame');
    const r = frame ? frame.getBoundingClientRect() : null;
    dlg.showModal();
    panel.scrollTop = 0;
    if (scroller) {
      scroller.scrollTop = 0;
      scroller.tabIndex = matchMedia('(min-width: 1024px)').matches ? 0 : -1;
    }
    fromClip = null;
    if (!motionOK() || !r || !panel.animate) return;
    busy = true;
    fromClip = clipFrom(r, panel.getBoundingClientRect());
    const a = openAnim = panel.animate({ clipPath: [fromClip, FULL] }, { duration: 560, easing: EXPO });
    scrim.animate({ opacity: [0, 1] }, { duration: 240, easing: 'linear' });
    $$('.dlg__head, .dlg__desk, .dlg__phone, .dlg__dl', panel).forEach((el, i) =>
      el.animate({ opacity: [0, 1], transform: ['translateY(16px)', 'none'] },
        { duration: 420, delay: 160 + i * 60, easing: OUT, fill: 'backwards' }));
    const done = () => { busy = false; openAnim = null; };
    a.finished.then(done, done);
  }

  async function closeCase() {
    if (!dlg || !dlg.open || closing) return;
    if (openAnim) { try { openAnim.finish(); } catch (e) { /* already done */ } }
    closing = true;
    busy = true;
    if (motionOK() && fromClip && panel.animate) {
      try {
        await Promise.all([
          panel.animate({ clipPath: [FULL, fromClip] }, { duration: 360, easing: INOUT, fill: 'forwards' }).finished,
          scrim.animate({ opacity: [1, 0] }, { duration: 360, easing: 'linear', fill: 'forwards' }).finished
        ]);
      } catch (e) { /* animation cancelled */ }
    }
    dlg.close();
    dlg.getAnimations({ subtree: true }).forEach(a => a.cancel());
    busy = false;
    closing = false;
    if (opener) opener.focus({ preventScroll: true });
  }

  if (dlg) {
    dlg.addEventListener('cancel', e => { e.preventDefault(); closeCase(); });
    $$('[data-close]', dlg).forEach(el => el.addEventListener('click', closeCase));
  }

  /* ---------- Language switch ---------- */
  function applyLang(l, save) {
    lang = l === 'en' ? 'en' : 'uk';
    html.lang = lang;
    for (const el of $$('[data-i18n]')) {
      const k = el.dataset.i18n;
      const v = lang === 'en' ? I18N.en[k] : ukText[k];
      if (v == null) continue;
      if (el.dataset.text != null) { delete el.dataset.text; el.classList.remove('is-split'); el.textContent = v; continue; }
      if (el.textContent !== v) el.textContent = v;
    }
    for (const el of $$('[data-i18n-label]')) {
      const k = el.dataset.i18nLabel;
      const v = lang === 'en' ? I18N.en[k] : ukLabel[k];
      if (v != null) el.setAttribute('aria-label', v);
    }
    const m = I18N.meta && I18N.meta[lang];
    if (m) {
      document.title = m.title;
      const d = $('meta[name="description"]');
      if (d) d.setAttribute('content', m.desc);
    }
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    updateCases();
    if (dlg && dlg.open && current) fillDialog(current);
    if (save) storeLang(lang);
  }
  $$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang, true)));

  /* ---------- Mobile menu ---------- */
  let menuBusy = false;
  function openMenu() {
    if (!menu || menu.open) return;
    menu.showModal();
    menuBtn.setAttribute('aria-expanded', 'true');
    if (!motionOK() || !menuPanel.animate) return;
    menuPanel.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] }, { duration: 560, easing: EXPO });
    $$('.menu__nav li', menu).forEach((li, i) =>
      li.animate({ opacity: [0, 1], transform: ['translateY(16px)', 'none'] },
        { duration: 420, delay: 120 + i * 50, easing: OUT, fill: 'backwards' }));
  }
  async function closeMenu() {
    if (!menu || !menu.open || menuBusy) return;
    menuBusy = true;
    if (motionOK() && menuPanel.animate) {
      try {
        await menuPanel.animate({ clipPath: ['inset(0 0 0% 0)', 'inset(0 0 100% 0)'] },
          { duration: 240, easing: IN, fill: 'forwards' }).finished;
      } catch (e) { /* animation cancelled */ }
    }
    menu.close();
    menu.getAnimations({ subtree: true }).forEach(a => a.cancel());
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBusy = false;
  }
  function goTo(hash) {
    const target = $(hash);
    if (!target) return;
    target.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'start' });
    try { history.replaceState(null, '', hash); } catch (e) { /* sandboxed frame */ }
    const h = target.querySelector('h1, h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  if (menu && menuBtn) {
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.addEventListener('click', openMenu);
    menu.addEventListener('cancel', e => { e.preventDefault(); closeMenu().then(() => menuBtn.focus()); });
    $$('[data-close]', menu).forEach(b => b.addEventListener('click', () => closeMenu().then(() => menuBtn.focus())));
    $$('.menu__nav a', menu).forEach(a => a.addEventListener('click', async e => {
      e.preventDefault();
      await closeMenu();
      goTo(a.getAttribute('href'));
    }));
    const wide = matchMedia('(min-width: 1024px)');
    const onWide = e => {
      if (e.matches && menu.open) {
        menu.close();
        menuBtn.setAttribute('aria-expanded', 'false');
        const brand = $('.brand');
        if (brand) brand.focus({ preventScroll: true });
      }
    };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
  }

  /* ---------- Reveal on scroll ---------- */
  let rio = null;
  function revealAll() {
    $$('[data-reveal], [data-split], .s[data-flip]').forEach(el => { unsplit(el); el.classList.add('is-in'); });
    const hero = $('.hero');
    if (hero) hero.classList.add('is-ready');
  }
  function setupReveal() {
    if (!motionOK() || !('IntersectionObserver' in window)) { revealAll(); return; }
    rio = new IntersectionObserver(entries => {
      let i = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target;
        rio.unobserve(el);
        if (el.hasAttribute('data-split')) splitLines(el);
        else if (el.hasAttribute('data-reveal')) el.style.setProperty('--i', Math.min(i++, 4));
        requestAnimationFrame(() => el.classList.add('is-in'));
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('[data-reveal], [data-split]:not([data-split="hero"]), .s[data-flip]').forEach(el => {
      if (el.getBoundingClientRect().bottom < 0) el.classList.add('is-in');
      else rio.observe(el);
    });
  }
  async function heroIntro() {
    const hero = $('.hero');
    const h1 = $('#hero-title');
    if (!hero || !h1) return;
    if (!motionOK()) { hero.classList.add('is-ready'); h1.classList.add('is-in'); return; }
    await Promise.race([document.fonts ? document.fonts.ready : null, wait(300)]);
    if (motionOK()) splitLines(h1);
    requestAnimationFrame(() => { hero.classList.add('is-ready'); h1.classList.add('is-in'); });
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const onReduce = e => { if (e.matches) { html.classList.remove('motion'); if (rio) rio.disconnect(); revealAll(); } };
  if (reduce.addEventListener) reduce.addEventListener('change', onReduce);

  /* ---------- Header: colour follows the section under it; nav marks the current section ---------- */
  const themed = [...$$('main > .s'), $('#ftr')].filter(Boolean);
  let hio = null;
  function buildHeaderObserver() {
    if (!hdr || !('IntersectionObserver' in window)) return;
    if (hio) hio.disconnect();
    const line = hdr.offsetHeight + 2;
    const bottom = Math.max(0, window.innerHeight - line - 1);
    hio = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const dark = e.target.classList.contains('t-dark');
        hdr.classList.toggle('t-dark', dark);
        hdr.classList.toggle('t-light', !dark);
      }
    }, { rootMargin: `-${line}px 0px -${bottom}px 0px` });
    themed.forEach(s => hio.observe(s));
  }
  const navLinks = $$('.nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    const spy = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = '#' + e.target.id;
        navLinks.forEach(a => {
          if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > .s[id]').forEach(s => spy.observe(s));
  }

  /* Scroll progress fallback for browsers without scroll-driven animations */
  const bar = $('.progress');
  if (bar && !(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) {
    let max = 1;
    let ticking = false;
    const measure = () => { max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); };
    const update = () => { ticking = false; bar.style.setProperty('--p', Math.min(1, window.scrollY / max).toFixed(4)); };
    measure();
    update();
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); update(); }).observe(document.body);
  }

  /* ---------- Copy buttons ---------- */
  function announce(msg) {
    if (!live) return;
    live.textContent = '';
    setTimeout(() => { live.textContent = msg; }, 60);
  }
  $$('.copy').forEach(b => b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      b.classList.add('is-done');
      announce(t('copied'));
      setTimeout(() => b.classList.remove('is-done'), 1800);
    } catch (e) {
      announce(t('copy_fail'));
    }
  }));

  /* ---------- Init ---------- */
  const year = $('#year');
  if (year) year.textContent = String(Math.max(2026, new Date().getFullYear()));
  renderCases();
  if (savedLang() === 'en') applyLang('en', false);
  setupReveal();
  heroIntro();
  buildHeaderObserver();
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(buildHeaderObserver, 200); });
  window.__motion = true;
})();
