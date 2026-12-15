/** Оболонка SPA: перемикання додатків, навігація, обробка History API. */
(function () {
  'use strict';

  const { h, Router } = SPA;

  const select = document.getElementById('app-select');
  const navBox = document.getElementById('app-nav');
  const outlet = document.getElementById('outlet');
  const description = document.getElementById('app-description');

  let current = null;

  const read = () => {
    const p = new URLSearchParams(window.location.search);
    const app = SPA.apps[p.get('app')] ? p.get('app') : '0';
    return { app, route: p.get('route') || '/' };
  };

  function writeUrl(app, route, mode) {
    const url = new URL(window.location.href);
    url.searchParams.set('app', app);
    url.searchParams.set('route', route);
    window.history[mode + 'State']({ app, route }, '', url.pathname + url.search);
  }

  function renderNav() {
    if (!current) return;
    const { app, ctx, router } = current;
    const path = router.currentPath;
    const state = ctx.store ? ctx.store.getState() : null;

    navBox.textContent = '';
    app.nav.forEach(([to, label]) => {
      const isActive = to === '/' ? path === '/' : path === to || path.startsWith(to + '/');
      const badge = app.badges && app.badges[to] && state ? app.badges[to](state) : null;
      navBox.appendChild(h('a', {
        href: router.href(to), class: isActive ? 'active' : '', 'data-link': '', 'data-to': to,
      }, label, badge ? h('span', { class: 'nav-badge' }, badge) : null));
    });
  }

  function notFound(path) {
    return h('section', { class: 'page' },
      h('h2', {}, '404 — сторінку не знайдено'),
      h('p', {}, `Маршрут «${path}» не існує.`),
      h('a', { href: current.router.href('/'), 'data-link': '', 'data-to': '/' }, '← На головну'));
  }

  function unmount() {
    if (!current) return;
    current.router.stop();
    current.teardowns.forEach((fn) => fn());
    if (current.unsubscribe) current.unsubscribe();
    current = null;
  }

  function mount(id) {
    unmount();
    const app = SPA.apps[id];
    const teardowns = [];
    const ctx = { onTeardown: (fn) => teardowns.push(fn), store: null };

    ctx.store = app.createStore ? app.createStore(ctx) : null;
    ctx.router = new Router({
      routes: app.routes, outlet, ctx, notFound: (p) => notFound(p), onChange: renderNav,
    });
    ctx.link = (path, text, cls) => h('a', {
      href: ctx.router.href(path), class: cls, 'data-link': '', 'data-to': path,
    }, text);

    current = { id, app, ctx, router: ctx.router, teardowns, unsubscribe: null };
    if (ctx.store) current.unsubscribe = ctx.store.subscribe(renderNav);

    select.value = id;
    description.textContent = app.description;
    document.title = `${app.title} — Лабораторна №5`;
    ctx.router.start();
  }

  // Клік по посиланню — клієнтська навігація без перезавантаження
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link]');
    if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    current.router.navigate(a.dataset.to);
  });

  // Кнопки «Назад» / «Вперед»
  window.addEventListener('popstate', () => {
    const { app } = read();
    if (current && app === current.id) current.router.render();
    else mount(app);
  });

  Object.keys(SPA.apps).forEach((id) => {
    const opt = h('option', { value: id }, SPA.apps[id].title);
    select.appendChild(opt);
  });

  select.addEventListener('change', () => {
    writeUrl(select.value, '/', 'push');
    mount(select.value);
  });

  const start = read();
  writeUrl(start.app, start.route, 'replace');
  mount(start.app);
})();
