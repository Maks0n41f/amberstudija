(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const LANGS = ['lt', 'en', 'ru'];
  const twLang = { lt: '', en: '', ru: '' }; // treatwell.lt has no verified per-language URL

  let lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('amber-lang') || 'lt';
  if (!LANGS.includes(lang)) lang = 'lt';
  let priceCat = 'hair';

  const t = k => (I18N[lang] && I18N[lang][k]) ?? I18N.lt[k] ?? k;
  const eur = n => (lang === 'en' ? '€' + n : n + ' €');

  const ICONS = {
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3 14.5a1.5 1.5 0 0 1 2.4-1.8L8 15"/>',
    foot: '<path d="M8 21c-2 0-3-2-3-4 0-3 2-4 2-7s1-5 3-5 3 2 3 4-1 3-1 5 1 3 1 4-2 3-5 3z"/><circle cx="16" cy="5" r="1.2"/><circle cx="18.5" cy="7.5" r="1"/><circle cx="19.5" cy="10.5" r=".9"/>',
    face: '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 15a4 4 0 0 0 7 0"/>',
    brush: '<path d="M18 3l3 3-9 9-3-3zM9 12l-4 4c-1 1-1 3-3 4 3 1 6 0 7-1l3-4"/>'
  };

  /* ---------- Rendering ---------- */
  function applyText() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    $$('.js-book').forEach(a => { a.href = TREATWELL_URL + twLang[lang]; });
  }

  function renderServices() {
    $('#serviceCards').innerHTML = SERVICES.map((s, i) => `
      <a class="card reveal" href="${twLink(SERVICE_TW[i])}" target="_blank" rel="noopener" style="--d:${i * 70}ms">
        <div class="card__img"><img src="assets/img/${s.img}" alt="" loading="lazy"></div>
        <div class="card__body">
          <svg class="card__icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.icon]}</svg>
          <h3>${s.t[lang]}</h3>
          <p>${s.d[lang]}</p>
          <div class="card__foot"><span>${t('services.from')} <strong>${eur(s.from)}</strong></span><span class="card__go">${t('services.book')} →</span></div>
        </div>
      </a>`).join('');
  }

  function renderPrices() {
    const cats = ['hair', 'color', 'nails', 'pedi', 'face', 'makeup'];
    $('#priceTabs').innerHTML = cats.map(c =>
      `<button role="tab" aria-selected="${c === priceCat}" data-cat="${c}">${t('cat.' + c)}</button>`).join('');
    $('#priceList').innerHTML = PRICES[priceCat].map(([name, dur, p, from], i) => `
      <a class="price" href="${twLink(PRICE_TW[priceCat][i])}" target="_blank" rel="noopener" title="${t('services.book')}: ${name[lang]}">
        <span class="price__name">${name[lang]}</span>
        <span class="price__dots"></span>
        <span class="price__dur">${dur.replace('min', lang === 'ru' ? 'мин' : 'min').replace(' h', lang === 'ru' ? ' ч' : lang === 'lt' ? ' val' : ' h')}</span>
        <span class="price__val">${from ? t('services.from') + ' ' : ''}${eur(p)}</span>
        <span class="price__go" aria-hidden="true">→</span>
      </a>`).join('');
  }

  function renderTeam() {
    const track = $('#teamTrack');
    track.innerHTML = TEAM.map((m, i) => `
      <article class="member" style="--d:${Math.min(i, 3) * 80}ms">
        <div class="member__photo">
          ${m.photo
            ? `<img src="assets/img/${m.photo}" alt="${m.n} – ${m.role[lang]}" loading="lazy" draggable="false">`
            : `<span class="member__mono">${m.n[0]}</span>`}
          ${m.r ? `<span class="member__rating">★ 5,0 <small>· ${m.r}</small></span>` : ''}
        </div>
        <div class="member__info">
          <span class="member__role">${m.role[lang]}</span>
          <h3 class="member__name">${m.n}</h3>
          <p class="member__bio">${m.bio[lang]}</p>
          ${m.tags ? `<ul class="member__tags">${m.tags[lang].map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
          <a class="member__book" href="${TREATWELL_URL}" target="_blank" rel="noopener">${t('team.book')} <span>→</span></a>
        </div>
      </article>`).join('');
    updateTeamUI();
  }

  /* ---------- Team slider: scroll-snap + buttons + drag + keyboard ---------- */
  const track = $('#teamTrack');
  const step = () => { const c = track.querySelector('.member'); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 24) : 300; };
  function updateTeamUI() {
    const max = track.scrollWidth - track.clientWidth;
    const p = max > 0 ? track.scrollLeft / max : 0;
    const idx = Math.round(track.scrollLeft / step()) + 1;
    $('#teamBar').style.width = (Math.max(p, .02) * 100).toFixed(1) + '%';
    $('#teamCount').textContent = String(Math.min(idx, TEAM.length)).padStart(2, '0') + ' / ' + String(TEAM.length).padStart(2, '0');
    $('#teamPrev').disabled = track.scrollLeft < 4;
    $('#teamNext').disabled = track.scrollLeft > max - 4;
  }
  $('#teamPrev').addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('#teamNext').addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', () => requestAnimationFrame(updateTeamUI), { passive: true });
  addEventListener('resize', updateTeamUI);
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: step(), behavior: 'smooth' }); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -step(), behavior: 'smooth' }); }
  });
  // mouse drag (touch already swipes natively)
  let drag = null;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.target.closest('a')) return;
    drag = { x: e.clientX, left: track.scrollLeft, moved: false };
    track.classList.add('is-dragging'); track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true;
    track.scrollLeft = drag.left - dx;
  });
  const endDrag = () => {
    if (!drag) return; drag = null; track.classList.remove('is-dragging');
    const s = step(); track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: 'smooth' });
  };
  track.addEventListener('pointerup', endDrag); track.addEventListener('pointercancel', endDrag);

  /* ---------- Hero: play the wash → finish film, stop on the final frame ----------
     Plays from the start every time the site is opened (muted, so browsers allow
     autoplay) and freezes on the last frame. "Reduce motion": final frame only. */
  const heroVid = $('#heroVideo');
  if (heroVid) {
    const m = matchMedia('(max-width: 760px)').matches, ds = heroVid.dataset;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { localStorage.removeItem('amber-hero-seen'); } catch (e) {}  // flag from the old play-once version
    if (reduce) {
      heroVid.poster = m ? ds.endM : ds.end;                     // final look only
    } else {
      heroVid.poster = m ? ds.startM : ds.start;
      heroVid.src = m ? ds.srcM : ds.src;
      heroVid.addEventListener('ended', () => heroVid.pause());  // stays on the last frame
      const showEnd = () => { heroVid.poster = m ? ds.endM : ds.end; heroVid.removeAttribute('src'); heroVid.load(); };
      const start = () => heroVid.play().catch(err => {
        if (err.name === 'NotAllowedError') showEnd();             // autoplay blocked (e.g. data saver)
      });
      // opened in a background tab: wait until the visitor actually looks at it
      if (document.hidden) document.addEventListener('visibilitychange', function once() {
        if (!document.hidden) { document.removeEventListener('visibilitychange', once); start(); }
      });
      else start();
    }
  }
  /* ---------- Salon reel: play clips only while on screen ---------- */
  const reelVids = $$('.reel video');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reelVids.forEach(v => v.removeAttribute('src'));            // posters only
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }), { threshold: .35 });
    reelVids.forEach(v => io.observe(v));
  }

  /* ---------- Mouse-following background gradient (services + team) ---------- */
  if (matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    [['#services', 15, 4], ['#team', 80, 10]].forEach(([sel, hx, hy]) => {
      const sec = $(sel); if (!sec) return;
      let tx = hx, ty = hy, cx = hx, cy = hy, raf = 0;
      const loop = () => {
        cx += (tx - cx) * .08; cy += (ty - cy) * .08;          // ease toward the cursor
        sec.style.setProperty('--mx', cx.toFixed(2) + '%');
        sec.style.setProperty('--my', cy.toFixed(2) + '%');
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .05 ? requestAnimationFrame(loop) : 0;
      };
      sec.addEventListener('pointermove', e => {
        const r = sec.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      sec.addEventListener('pointerleave', () => { tx = hx; ty = hy; if (!raf) raf = requestAnimationFrame(loop); });
    });
  }

  function renderReviews() {
    $('#quotes').innerHTML = REVIEWS.map((r, i) => `
      <figure class="quote reveal" style="--d:${(i % 3) * 80}ms">
        <span class="stars">★★★★★</span>
        <blockquote>“${r.q[lang]}”</blockquote>
        <figcaption>${r.who}<span>${r.src}</span></figcaption>
      </figure>`).join('');
  }

  function openNow() {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Vilnius' }));
    const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    const open = (d >= 1 && d <= 5 && m >= 540 && m < 1140) || (d === 6 && m >= 540 && m < 900);
    const el = $('#openNow');
    el.textContent = t(open ? 'open.now' : 'open.closed');
    el.classList.toggle('is-open', open);
  }

  function render() {
    applyText(); renderServices(); renderPrices(); renderTeam(); renderReviews(); openNow();
    observeReveals();
  }

  /* ---------- Interactions ---------- */
  $$('.lang button').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang;
    localStorage.setItem('amber-lang', lang);
    const u = new URL(location); u.searchParams.set('lang', lang); history.replaceState(null, '', u);
    render();
  }));

  $('#priceTabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    priceCat = b.dataset.cat; renderPrices();
  });

  const burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  // header style on scroll
  const header = $('.header');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', scrollY > 40);
    document.body.classList.toggle('show-mbar', scrollY > innerHeight * 0.7);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // click-to-load map (no third-party cookies until the user asks)
  $('#loadMap').addEventListener('click', () => {
    $('#map').innerHTML = '<iframe title="Amber Studija" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Amber+studija,+J.+Janonio+g.+4-2,+Klaip%C4%97da&z=16&output=embed"></iframe>';
  });

  // promo video: play when visible
  const vid = $('#promo'), sbtn = $('#soundBtn');
  if (vid) {
    const vo = new IntersectionObserver(([e]) => { e.isIntersecting ? vid.play().catch(() => {}) : vid.pause(); }, { threshold: .4 });
    vo.observe(vid);
    const SPEAKER = '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" class="fill"/>';
    const ICON_MUTED = `<svg viewBox="0 0 24 24" aria-hidden="true">${SPEAKER}<path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>`;
    const ICON_ON = `<svg viewBox="0 0 24 24" aria-hidden="true">${SPEAKER}<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>`;
    const setIcon = () => {
      sbtn.innerHTML = vid.muted ? ICON_MUTED : ICON_ON;
      sbtn.classList.toggle('is-on', !vid.muted);
      sbtn.setAttribute('aria-label', vid.muted ? 'Unmute' : 'Mute');
    };
    vid.addEventListener('play', () => { sbtn.classList.add('is-corner'); setIcon(); });
    vid.addEventListener('error', () => vid.closest('.film__phone').classList.add('no-video'));
    sbtn.addEventListener('click', () => {
      if (vid.paused) { vid.play(); return; }
      vid.muted = !vid.muted; if (!vid.muted) vid.currentTime = 0; setIcon();
    });
  }

  // reveal on scroll
  let io;
  function observeReveals() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(el => el.classList.add('in')); return; }
    io ??= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal:not(.in)').forEach(el => io.observe(el));
  }

  $('#year').textContent = new Date().getFullYear();
  render();
})();
