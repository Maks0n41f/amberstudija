/* Amber Studija: language switch and the lists written from i18n.js */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const LANGS = ['lt', 'en', 'ru'];
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lang = new URLSearchParams(location.search).get('lang') || store.get('amber-lang') || 'lt';
  if (!LANGS.includes(lang)) lang = 'lt';
  let cat = 'hair';

  const t = k => I18N[lang][k] ?? I18N.lt[k] ?? k;
  const eur = n => (lang === 'en' ? '€' + n : n + ' €');
  const from = n => t('from') + ' ' + eur(n);
  const CATS = ['hair', 'color', 'nails', 'pedi', 'face', 'makeup'];
  const PIC2 = ['assets/video/salon/styling.jpg', 'assets/video/salon/color.jpg', 'assets/video/salon/nails.jpg', null, 'assets/video/salon/facial.jpg', 'assets/video/salon/makeup.jpg'];
  const small = f => 'assets/img/' + f.replace('.jpg', '-s.webp');

  function text() {
    document.documentElement.lang = lang;
    document.title = t('title');
    $('meta[name="description"]').content = t('description');
    $$('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
    $$('[data-i18n-html]').forEach(e => { e.innerHTML = t(e.dataset.i18nHtml); });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }

  function strip() {
    const words = CATS.map(c => `<span>${t('cat.' + c)}</span>`).join('');
    $('#strip').innerHTML = words.repeat(4);
  }

  let svc = 0;
  function services() {
    $('#dirs').innerHTML = SERVICES.map((s, i) => `
      <article class="svc${i === svc ? ' is-on' : ''}">
        <h3><button type="button" aria-expanded="${i === svc}" aria-controls="svc-${i}"><span>${s.t[lang]}</span><b>${from(s.from)}</b></button></h3>
        <div class="svc__b" id="svc-${i}"><div class="svc__in">
          <p>${s.d[lang]}</p>
          <a class="btn btn--wine" href="${twLink(SERVICE_TW[i])}" target="_blank" rel="noopener" aria-label="${t('pick')}: ${s.t[lang]}">${t('pick')}</a>
          <div class="svc__ph"><img src="assets/img/${s.img.replace('.jpg', '-m.webp')}" alt="" loading="lazy" width="1200" height="750">${PIC2[i] ? `<span><img src="${PIC2[i]}" alt="" loading="lazy" width="960" height="540"></span>` : ''}</div>
        </div></div>
      </article>`).join('');
  }
  $('#dirs').addEventListener('click', e => {
    const b = e.target.closest('h3 button'); if (!b) return;
    const all = $$('.svc'); svc = all.indexOf(b.closest('.svc'));
    all.forEach((x, i) => { x.classList.toggle('is-on', i === svc); $('h3 button', x).setAttribute('aria-expanded', String(i === svc)); });
  });

  function prices() {
    $('#priceTabs').innerHTML = CATS.map(c => `<button type="button" role="tab" id="tab-${c}" aria-controls="priceList" aria-selected="${c === cat}" tabindex="${c === cat ? 0 : -1}" data-cat="${c}">${t('cat.' + c)}</button>`).join('');
    $('#priceList').setAttribute('aria-labelledby', 'tab-' + cat);
    $('#priceList').innerHTML = PRICES[cat].map(([name, dur, p, f], i) => `
      <a class="price" href="${twLink(PRICE_TW[cat][i])}" target="_blank" rel="noopener">
        <span class="price__n">${name[lang]}</span><span class="price__v">${f ? from(p) : eur(p)}</span>
        <span class="price__d">${dur.replace('min', lang === 'ru' ? 'мин' : 'min').replace(' h', { lt: ' val.', en: ' h', ru: ' ч' }[lang])}</span>
      </a>`).join('');
  }
  function setCat(c, focus) { cat = c; prices(); if (focus) $('#tab-' + c).focus(); }

  const track = $('#teamTrack'), swipe = matchMedia('(max-width: 1023px)');
  let who = swipe.matches ? 0 : 1;
  function team() {
    track.innerHTML = TEAM.map((m, i) => `
      <button type="button" class="mem" data-i="${i}" style="--f:${m.f || .5}">
        <span class="mem__ph">${m.photo ? `<img src="assets/img/${m.photo.replace('.jpg', '-m.webp')}" alt="" loading="lazy" width="800" height="1206" draggable="false">` : `<i aria-hidden="true">${m.n[0]}</i>`}</span>
        <span class="mem__n">${m.n}</span> <span class="mem__r">${m.role[lang]}</span>
      </button>`).join('');
    pick(who);
  }
  function pick(i) {
    who = i;
    [...track.children].forEach((el, k) => { el.classList.toggle('is-on', k === i); el.setAttribute('aria-pressed', k === i); });
    $('#teamPrev').disabled = i === 0; $('#teamNext').disabled = i === TEAM.length - 1;
  }
  const step = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
  const go = i => swipe.matches ? track.scrollTo({ left: i * step(), behavior: calm ? 'auto' : 'smooth' }) : pick(i);
  const over = e => { const b = e.target.closest('.mem'); if (b) go(+b.dataset.i); };
  track.addEventListener('click', over);
  track.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && !swipe.matches) over(e); });
  track.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) over(e); });
  track.addEventListener('scroll', () => requestAnimationFrame(() => {
    const i = Math.min(TEAM.length - 1, Math.round(track.scrollLeft / step())); if (swipe.matches && i !== who) pick(i);
  }), { passive: true });
  $('#teamPrev').addEventListener('click', () => go(Math.max(0, who - 1))); $('#teamNext').addEventListener('click', () => go(Math.min(TEAM.length - 1, who + 1)));
  swipe.addEventListener('change', () => { if (swipe.matches) track.scrollLeft = who * step(); });

  // Google sets cookies, so its map loads only when asked for
  $('#mapLive').addEventListener('click', () => {
    $('#mapBox').innerHTML = `<iframe title="Amber Studija, Google Maps" tabindex="0" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Amber+Studija+J.+Janonio+g.+4+Klaip%C4%97da&z=17&hl=${lang}&output=embed"></iframe>`;
    $('#mapBox iframe').focus();
  });

  function faq() {
    $('#faqList').innerHTML = FAQ[lang].map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg></summary><p>${a}</p></details>`).join('');
  }

  function openNow() {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Vilnius' }));
    const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    const open = (d >= 1 && d <= 5 && m >= 540 && m < 1140) || (d === 6 && m >= 540 && m < 900);
    $$('.js-open').forEach(el => { el.textContent = t(open ? 'open.now' : 'open.closed'); el.classList.toggle('is-open', open); });
  }

  function render() { text(); strip(); services(); prices(); team(); faq(); openNow(); }

  $$('.lang button').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang; store.set('amber-lang', lang);
    const u = new URL(location); u.searchParams.set('lang', lang); history.replaceState(null, '', u);
    render();
  }));
  $('#priceTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setCat(b.dataset.cat, true); });
  $('#priceTabs').addEventListener('keydown', e => {
    const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return;
    e.preventDefault(); setCat(CATS[(CATS.indexOf(cat) + s + CATS.length) % CATS.length], true);
  });

  const burger = $('#burger');
  const menu = on => { document.body.classList.toggle('menu-open', on); burger.setAttribute('aria-expanded', String(on)); };
  burger.addEventListener('click', () => menu(!document.body.classList.contains('menu-open')));
  $$('#nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { menu(false); burger.focus(); } });
  matchMedia('(min-width: 1181px)').addEventListener('change', e => { if (e.matches) menu(false); });

  // the menu marks the section being read; nothing is marked while the hero is on screen
  const links = $$('#nav a'), secs = links.map(l => $(l.getAttribute('href')));
  const onScroll = () => {
    $('.header').classList.toggle('is-scrolled', scrollY > 10);
    document.body.classList.toggle('show-mbar', $('.hero .sq').getBoundingClientRect().bottom < 0);
    let cur = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    if (scrollY > 10 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = links.length - 1;
    links.forEach((l, i) => { l.classList.toggle('on', i === cur); if (i === cur) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
  };
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });

  // the hair film loads and plays only while it is on screen
  const film = $('#film');
  if (!calm && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!film.src) film.src = film.dataset.src; film.play().catch(() => {}); } else film.pause();
  }, { threshold: .25 }).observe(film);

  $('#year').textContent = new Date().getFullYear();
  render(); onScroll();
})();
