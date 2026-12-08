/* PL/SQL-Labor: page shell (topbar, rail, drawer, theme, progress). Browser only.
   Needs assets/js/core/chapters.js and assets/js/core/progress.js loaded before. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let storage = null;
  try { storage = window.localStorage; } catch { storage = null; }
  const progress = new Progress(storage);
  let chapter = null;

  /* ---------- theme: two-state toggle (system <-> opposite), see dark-mode-toggle guide ---------- */
  const THEME_KEY = 'plsql-lab:theme';
  const meta = () => $('meta[name="color-scheme"]');
  const systemScheme = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  function storedScheme() { try { const v = storage?.getItem(THEME_KEY); return v === 'light' || v === 'dark' ? v : null; } catch { return null; } }
  function applyScheme(v) { const m = meta(); if (m) m.content = v || 'light dark'; }
  function toggleScheme() {
    const rendered = storedScheme() || systemScheme();
    const target = rendered === 'dark' ? 'light' : 'dark';
    const keep = target !== systemScheme();
    try { if (keep) storage?.setItem(THEME_KEY, target); else storage?.removeItem(THEME_KEY); } catch { /* not persisted */ }
    applyScheme(keep ? target : null);
  }
  window.addEventListener('storage', (e) => { if (e.key === THEME_KEY) applyScheme(storedScheme()); });

  const ICON_SUN = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/></svg>';
  const ICON_MOON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1z"/></svg>';
  const ICON_RAIL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><line x1="6" y1="2.5" x2="6" y2="13.5"/><rect class="pane" x="2.2" y="3.2" width="3.2" height="9.6" fill="currentColor" stroke="none"/></svg>';
  const ICON_MENU = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><path d="M2.5 4h11M2.5 8h11M2.5 12h11"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';

  /* ---------- topbar ---------- */
  function topbar() {
    const i = chapter ? CHAPTERS.indexOf(chapter) : -1;
    const prev = i > 0 ? CHAPTERS.slice(0, i).reverse().find((c) => c.status === 'ready') || null : null;
    const next = i >= 0 ? CHAPTERS.slice(i + 1).find((c) => c.status === 'ready') || null : null;
    const h = document.createElement('header');
    h.className = 'topbar';
    h.innerHTML = `<div class="topbar-in">
      ${chapter ? `<button class="icon-btn" id="railToggle" type="button" aria-controls="rail" aria-expanded="true" aria-label="Kapitelliste ausblenden" title="Kapitelliste ausblenden">${ICON_RAIL}</button>` : ''}
      ${chapter ? `<button class="icon-btn" id="drawerOpen" type="button" aria-label="Kapitelliste öffnen" aria-expanded="false" aria-controls="drawer">${ICON_MENU}</button>` : ''}
      <a class="home" href="index.html"><img src="assets/img/logo.svg" alt=""><span>PL/SQL-Labor</span></a>
      <span class="where">${chapter ? `${chapter.id} · ${esc(chapter.short)}` : 'DBI · 4xHIF'}</span>
      <span class="spacer"></span>
      ${chapter ? `<nav class="chapnav" aria-label="Vorheriges und nächstes Kapitel">
        ${prev ? `<a href="${prev.file}" title="${esc(prev.title)}">‹ ${prev.id}</a>` : ''}
        ${next ? `<a href="${next.file}" title="${esc(next.title)}">${next.id} ›</a>` : ''}</nav>` : ''}
      <button class="icon-btn theme-btn" type="button">
        <span class="to-dark">${ICON_MOON}<span class="visually-hidden">Dunkle Darstellung einschalten</span></span>
        <span class="to-light">${ICON_SUN}<span class="visually-hidden">Helle Darstellung einschalten</span></span>
      </button>
    </div>`;
    $('.theme-btn', h).addEventListener('click', toggleScheme);
    return h;
  }

  /* ---------- rail content (used in the desktop sidebar and in the mobile drawer) ---------- */
  function sections() { return $$('main > section[data-nav]'); }
  function railHtml() {
    const secs = sections();
    const list = CHAPTERS.map((c) => {
      const cur = chapter && c.id === chapter.id;
      const link = c.status === 'ready'
        ? `<a href="${c.file}" class="${cur ? 'current' : ''}" ${cur ? 'aria-current="page"' : ''}><b>${c.id}</b>${esc(c.short)}</a>`
        : `<a class="soon" aria-disabled="true"><b>${c.id}</b>${esc(c.short)} · demnächst</a>`;
      const sub = cur && secs.length
        ? `<nav class="nav-secs" aria-label="Abschnitte">${secs.map((s) => `<a href="#${s.id}" data-sec="${s.id}">${esc(s.dataset.nav)}</a>`).join('')}</nav>`
        : '';
      return link + sub;
    }).join('');
    const prog = chapter
      ? `<div class="progress"><span data-done>0</span> von ${chapter.total} erledigt<div class="bar"><i data-bar></i></div></div>`
      : '';
    return `<div class="nav-label">Kapitel</div><nav class="nav-list" aria-label="Kapitel">${list}</nav>${prog}
      <div class="nav-list"><a href="index.html"><b>←</b>Startseite</a></div>`;
  }

  function renderProgress() {
    if (!chapter) return;
    const p = progress.get(chapter.id);
    $$('[data-done]').forEach((el) => { el.textContent = p.done.length; });
    $$('[data-bar]').forEach((el) => { el.style.width = (chapter.total ? Math.min(100, (p.done.length / chapter.total) * 100) : 0) + '%'; });
    $$('.nav-secs a').forEach((a) => {
      const items = $$(`#${CSS.escape(a.dataset.sec)} [data-item]`).map((el) => el.dataset.item);
      a.classList.toggle('done', items.length > 0 && items.every((id) => p.done.includes(id)));
    });
  }

  /* ---------- desktop: hide/show the sidebar, remembered in localStorage ---------- */
  const RAIL_KEY = 'plsql-lab:rail';
  function railToggle() {
    const btn = $('#railToggle');
    const root = document.documentElement;
    const sync = () => {
      const hidden = root.classList.contains('rail-hidden');
      const label = hidden ? 'Kapitelliste einblenden' : 'Kapitelliste ausblenden';
      btn.setAttribute('aria-expanded', String(!hidden));
      btn.setAttribute('aria-label', label);
      btn.title = label;
    };
    try { if (storage?.getItem(RAIL_KEY) === 'hidden') root.classList.add('rail-hidden'); } catch { /* ignore */ }
    btn.addEventListener('click', () => {
      const hidden = root.classList.toggle('rail-hidden');
      try { if (hidden) storage?.setItem(RAIL_KEY, 'hidden'); else storage?.removeItem(RAIL_KEY); } catch { /* not persisted */ }
      sync();
    });
    sync();
  }

  /* ---------- drawer (mobile), modal <dialog> with scroll-snap swipe ---------- */
  function drawer() {
    const d = document.createElement('dialog');
    d.className = 'Drawer'; d.id = 'drawer'; d.setAttribute('aria-label', 'Kapitelliste');
    d.innerHTML = `<div class="Drawer-scroller"><div class="Drawer-sheet">
      <div class="Drawer-head"><span>PL/SQL-Labor</span><button class="icon-btn" type="button" id="drawerClose" aria-label="Kapitelliste schließen" autofocus>${ICON_CLOSE}</button></div>
      <div class="rail-content">${railHtml()}</div></div></div>`;
    document.body.appendChild(d);
    const openBtn = $('#drawerOpen'), scroller = $('.Drawer-scroller', d), sheet = $('.Drawer-sheet', d);
    const open = () => { d.showModal(); scroller.scrollTo({ left: 0, behavior: reduceMotion() ? 'instant' : 'auto' }); };
    const close = () => scroller.scrollTo({ left: scroller.offsetWidth, behavior: reduceMotion() ? 'instant' : 'auto' });
    const visibleThreshold = 1 / window.innerWidth;
    new IntersectionObserver((entries) => {
      const e = entries.at(-1);
      if (e.intersectionRatio < visibleThreshold && d.open) { d.close(); openBtn.setAttribute('aria-expanded', 'false'); }
      if (e.intersectionRatio === 1) openBtn.setAttribute('aria-expanded', 'true');
    }, { root: d, threshold: [visibleThreshold, 1] }).observe(sheet);
    openBtn.addEventListener('click', open);
    $('#drawerClose', d).addEventListener('click', close);
    d.addEventListener('click', (e) => { if (!sheet.contains(e.target)) close(); else if (e.target.closest('a[href]')) close(); });
    d.addEventListener('cancel', (e) => { if (e.cancelable) { e.preventDefault(); close(); } });
    matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches && d.open) d.close(); });
  }

  /* ---------- scrollspy: CSS scroll-target-group where supported, IntersectionObserver otherwise ---------- */
  function scrollspy() {
    const links = $$('.nav-secs a');
    if (!links.length) return;
    const setCurrent = (id) => links.forEach((a) => a.setAttribute('aria-current', String(a.dataset.sec === id)));
    if (CSS.supports('scroll-target-group: auto')) {
      const sync = () => { const cur = $('.shell .nav-secs a:target-current'); setCurrent(cur ? cur.dataset.sec : null); };
      sync();
      // scrollend is not fired for every programmatic jump: debounce scroll as well
      let t;
      document.addEventListener('scrollend', sync);
      document.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(sync, 150); }, { passive: true });
      return;
    }
    document.documentElement.classList.add('spy-fallback');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setCurrent(e.target.id); });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections().forEach((s) => obs.observe(s));
  }

  function footer() {
    const f = document.createElement('footer');
    f.className = 'sitefoot';
    const i = chapter ? CHAPTERS.indexOf(chapter) : -1;
    const next = i >= 0 ? CHAPTERS.slice(i + 1).find((c) => c.status === 'ready') : null;
    f.innerHTML = `<span>PL/SQL-Labor · DBI · HTL Spengergasse</span><a href="impressum.html">Impressum &amp; Datenschutz</a>`;
    if (next) {
      const n = document.createElement('nav');
      n.className = 'nextnav'; n.setAttribute('aria-label', 'Nächstes Kapitel');
      n.innerHTML = `<a class="nextchap" href="${next.file}"><small>Weiter mit Kapitel ${next.id}</small><b>${esc(next.title)} ›</b></a>`;
      $('main').appendChild(n);
    }
    ($('.shell') || $('main') || document.body).after(f); // contentinfo landmark outside <main>
  }

  /**
   * Builds the page shell.
   * @param {{chapterId?: string}} [opts]
   */
  function initPage(opts = {}) {
    chapter = opts.chapterId ? CHAPTERS.find((c) => c.id === opts.chapterId) : null;
    const skip = $('.skip-link');
    if (skip) skip.after(topbar()); else document.body.prepend(topbar()); // skip link stays the first tab stop
    sections().forEach((s) => s.setAttribute('tabindex', '-1'));
    const rail = $('#rail');
    if (rail && chapter) {
      rail.innerHTML = railHtml();
      railToggle();
      drawer();
      scrollspy();
    }
    footer();
    renderProgress();
  }

  function mark(itemId) {
    if (!chapter) return;
    progress.markDone(chapter.id, itemId);
    renderProgress();
    document.dispatchEvent(new CustomEvent('plsql-lab:progress', { detail: { chapterId: chapter.id, itemId } }));
  }
  function markSolutionShown(itemId) { if (chapter) progress.markSolutionShown(chapter.id, itemId); }
  function isDone(itemId) { return !!chapter && progress.get(chapter.id).done.includes(itemId); }

  window.PlsqlLab = { CHAPTERS, $, $$, esc, reduceMotion, progress, storage, initPage, mark, markSolutionShown, isDone, refresh: renderProgress, get chapterId() { return chapter?.id ?? null; } };
})();
