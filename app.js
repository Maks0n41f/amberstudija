/* Amber Studija: the page's own script.
   Runs before the kit's modules (system.js, motion.js, layout.js), so the lists it writes are in the
   page when the kit binds them. It does four things: writes the services, prices and team from
   i18n.js; switches the language (LT / EN / RU, remembered, ?lang=en links); picks the hero film's
   portrait cut on a phone; writes the "open now" line in the page's language. Hover, menus, the
   phone bar and the moments are the kit's. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const I18N = window.I18N, LANGS = ['lt', 'en', 'ru'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TW = { target: '_blank', rel: 'noopener' };

  let lang = 'lt';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    lang = LANGS.includes(q) ? q : (LANGS.includes(localStorage.getItem('amber-lang')) ? localStorage.getItem('amber-lang') : 'lt');
  } catch (e) {}
  const t = k => (I18N[lang] && I18N[lang][k] != null ? I18N[lang][k] : I18N.lt[k]);
  const price = (p, from) => (from ? t('from') + ' ' : '') + p + ' €';

  /* ---------- lists, written once; their words are refilled on a language change ---------- */
  const fills = [];                      // [element, () => text] pairs
  const bind = (el, fn) => { fills.push([el, fn]); return el; };
  const el = (tag, cls, attrs) => { const e = document.createElement(tag); if (cls) e.className = cls; if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  // Services: the peek list (rows) and one photograph per row
  const rows = $('#serviceRows'), photos = $('#servicePhotos');
  if (rows && photos) window.SERVICES.forEach((s, i) => {
    const li = el('li', '', { 'data-peek-to': s.key, tabindex: '0' });
    li.append(bind(el('span', 'rows__name'), () => s.t[lang]));
    li.append(bind(el('p'), () => s.d[lang]));
    li.append(bind(el('span', 'rows__value'), () => price(s.from, true)));
    rows.append(li);
    const base = 'assets/img/' + s.img.replace('.jpg', '');
    const img = el('img', 'frame__img', { 'data-peek-for': s.key, src: base + '-720.jpg', srcset: base + '-720.jpg 720w, ' + base + '.jpg 1200w',
      sizes: '(max-width: 639px) 92vw, 46vw', width: '1200', height: '750', loading: 'lazy', decoding: 'async' });
    if (i) img.hidden = true;
    fills.push([img, () => s.a[lang], 'alt']);
    photos.append(img);
  });

  // Prices: six groups of rows, each row opens that procedure on Treatwell
  const groups = $('#priceGroups');
  if (groups) window.PRICE_GROUPS.forEach(g => {
    const box = el('div', 'price-group span-4', { id: 'p-' + g.key });
    box.append(bind(el('p', 't-label'), () => t('cat.' + g.key)));
    const ul = el('ul', 'rows');
    g.rows.forEach(([name, p, from, ids]) => {
      const li = el('li');
      const a = el('a', 'rows__name', { href: window.twLink(ids), ...TW });
      li.append(bind(a, () => name[lang]));
      li.append(bind(el('span', 'rows__value'), () => price(p, from)));
      ul.append(li);
    });
    box.append(ul);
    groups.append(box);
  });

  // Team: eight tiles, four a row; the last tile is the whole team
  const r1 = $('#teamRow1'), r2 = r1;
  if (r1) {
    const tile = (img, alt, name, role, line) => {
      const a = el('a', 'tile tile--portrait span-3', { href: window.TREATWELL_URL, ...TW });
      const m = el('div', 'tile__media');
      const b = 'assets/img/' + img.replace('.jpg', '');
      const im = el('img', '', { src: b + '-640.jpg', srcset: b + '-360.jpg 360w, ' + b + '-640.jpg 640w', sizes: '(max-width: 639px) 45vw, (max-width: 1023px) 22vw, 300px',
        loading: 'lazy', decoding: 'async', width: '640', height: img === 'team-group.jpg' ? '727' : '965' });
      fills.push([im, alt, 'alt']);
      m.append(im);
      const head = el('div', 'tile__head');
      head.append(bind(el('h3'), name));
      a.append(m, head, bind(el('p', 'tile__facts'), role));
      return a;
    };
    window.TEAM.forEach((p, i) => (i < 4 ? r1 : r2).append(
      tile(p.photo, () => p.n + ', ' + p.role[lang].toLowerCase(), () => p.n, () => p.role[lang], () => p.bio[lang])));
    r2.append(tile('team-group.jpg', () => t('alt.team'), () => t('team.all'), () => t('team.allRole'), () => t('team.allLine')));
  }

  /* ---------- the language ---------- */
  function apply(next) {
    lang = next;
    document.documentElement.lang = lang;
    document.title = t('title');
    const d = $('meta[name="description"]'); if (d) d.content = t('description');
    $$('[data-i18n]').forEach(n => { const v = t(n.dataset.i18n); if (v != null) n.textContent = v; });
    $$('[data-i18n-html]').forEach(n => { const v = t(n.dataset.i18nHtml); if (v != null) n.innerHTML = v; });
    $$('[data-i18n-attr]').forEach(n => n.dataset.i18nAttr.split(';').forEach(p => {
      const [attr, key] = p.split(':'); const v = t(key); if (v != null) n.setAttribute(attr, v);
    }));
    fills.forEach(([n, fn, attr]) => { if (attr) n.setAttribute(attr, fn()); else n.textContent = fn(); });
    $$('.lang [data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    openNow();
    try { localStorage.setItem('amber-lang', lang); } catch (e) {}
  }
  $$('.lang [data-lang]').forEach(b => b.addEventListener('click', () => {
    apply(b.dataset.lang);
    // the word-highlight moment split the old statement into words: rebuild it in the new language
    location.replace(location.pathname + '?lang=' + lang + location.hash);
  }));

  /* ---------- the hero film: the portrait cut on a phone ---------- */
  const play = $('#heroPlay');
  if (play && matchMedia('(max-width: 639px)').matches && play.dataset.filmM) play.dataset.film = play.dataset.filmM;

  /* ---------- open now, in the salon's time zone (Mon–Fri 9–19, Sat 9–15) ---------- */
  function openNow() {
    const out = $('#openNow'); if (!out) return;
    const HOURS = { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 15] };
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Vilnius', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const get = k => parts.find(p => p.type === k).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const now = +get('hour') + get('minute') / 60;
    const h = HOURS[day];
    let text;
    if (h && now >= h[0] && now < h[1]) text = t('open.now').replace('{t}', h[1] + ':00');
    else if (h && now < h[0]) text = t('open.today').replace('{t}', h[0] + ':00');
    else {
      let d = (day + 1) % 7; while (!HOURS[d]) d = (d + 1) % 7;
      text = t('open.next').replace('{d}', t('open.days')[d]).replace('{t}', HOURS[d][0] + ':00');
    }
    out.textContent = text;
  }

  apply(lang);
})();
