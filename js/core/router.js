/**
 * Router — Client-Side Routing на основі HTML5 History API.
 * Маршрут зберігається в параметрі ?route=/шлях, тому працює на будь-якому статичному сервері.
 *   navigate()  -> history.pushState()  (без перезавантаження)
 *   Назад/Вперед -> подія popstate (обробляється в main.js, далі викликається render())
 */
(function (global) {
  'use strict';

  const { Component } = global.SPA;

  function compile(path) {
    const keys = [];
    const pattern = path.replace(/:([A-Za-z]+)/g, (_, key) => {
      keys.push(key);
      return '([^/]+)';
    });
    return { regex: new RegExp(`^${pattern}$`), keys };
  }

  class Router {
    constructor({ routes, outlet, ctx, onChange, notFound }) {
      this.routes = routes.map((r) => ({ ...r, ...compile(r.path) }));
      this.outlet = outlet;
      this.ctx = ctx;
      this.onChange = onChange || (() => {});
      this.notFound = notFound;
      this.current = null;
    }

    get currentPath() {
      return new URLSearchParams(window.location.search).get('route') || '/';
    }

    href(path) {
      const url = new URL(window.location.href);
      url.searchParams.set('route', path);
      return url.pathname + url.search;
    }

    navigate(path, { replace = false } = {}) {
      if (path === this.currentPath && !replace) return;
      window.history[replace ? 'replaceState' : 'pushState']({ route: path }, '', this.href(path));
      this.render();
    }

    start() {
      this.render();
    }

    stop() {
      this._unmountCurrent();
    }

    _unmountCurrent() {
      if (this.current) this.current.destroy();
      this.current = null;
      this.outlet.textContent = '';
    }

    render() {
      this._unmountCurrent();
      const path = this.currentPath;

      let matched = null;
      for (const route of this.routes) {
        const m = route.regex.exec(path);
        if (m) {
          const params = {};
          route.keys.forEach((key, i) => { params[key] = decodeURIComponent(m[i + 1]); });
          matched = { route, params };
          break;
        }
      }

      if (!matched) {
        this.outlet.appendChild(this.notFound(path));
      } else {
        const view = matched.route.view(matched.params, this.ctx);
        if (view instanceof Component) {
          view.mount(this.outlet);
          this.current = view;
        } else if (view) {
          this.outlet.appendChild(view);
        }
      }
      this.onChange(path);
    }
  }

  global.SPA.Router = Router;
})(window);
