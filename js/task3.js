(function () {
  'use strict';

  const nav = document.getElementById('spa-nav');
  const content = document.getElementById('spa-content');

  const routes = {
    home: {
      title: 'Головна',
      render: () => {
        const h3 = document.createElement('h3');
        h3.textContent = 'Головна сторінка';
        const p = document.createElement('p');
        p.textContent = 'Ласкаво просимо до SPA-додатку. Навігація відбувається без перезавантаження сторінки.';
        const urlInfo = document.createElement('p');
        urlInfo.className = 'spa-url-info';
        urlInfo.textContent = `Поточний URL: ${window.location.href}`;
        return [h3, p, urlInfo];
      },
    },
    profile: {
      title: 'Профіль',
      render: () => {
        const h3 = document.createElement('h3');
        h3.textContent = 'Профіль користувача';
        const p = document.createElement('p');
        p.textContent = 'Ім’я: Іван Іваненко | Email: ivan@example.com';
        const urlInfo = document.createElement('p');
        urlInfo.className = 'spa-url-info';
        urlInfo.textContent = `Поточний URL: ${window.location.href}`;
        return [h3, p, urlInfo];
      },
    },
    settings: {
      title: 'Налаштування',
      render: () => {
        const h3 = document.createElement('h3');
        h3.textContent = 'Налаштування';
        const p = document.createElement('p');
        p.textContent = 'Тут ви можете змінити параметри додатку.';
        const urlInfo = document.createElement('p');
        urlInfo.className = 'spa-url-info';
        urlInfo.textContent = `Поточний URL: ${window.location.href}`;
        return [h3, p, urlInfo];
      },
    },
  };

  function getRouteFromLocation() {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    return routes[tab] ? tab : 'home';
  }

  function buildUrl(routeKey) {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', routeKey);
    return url.toString();
  }

  function renderRoute(routeKey) {
    const validKey = routes[routeKey] ? routeKey : 'home';
    const route = routes[validKey];

    content.textContent = '';
    const fragment = document.createDocumentFragment();
    route.render().forEach((el) => fragment.appendChild(el));
    content.appendChild(fragment);

    document.title = `${route.title} — Лабораторна №3`;

    nav.querySelectorAll('a').forEach((link) => {
      link.classList.toggle('active', link.dataset.route === validKey);
    });
  }

  function navigate(routeKey) {
    const validKey = routes[routeKey] ? routeKey : 'home';
    if (getRouteFromLocation() === validKey && window.history.state?.route === validKey) {
      return;
    }

    const nextUrl = buildUrl(validKey);
    window.history.pushState({ route: validKey }, '', nextUrl);
    renderRoute(validKey);
  }

  nav.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-route]');
    if (!link) return;

    e.preventDefault();
    navigate(link.dataset.route);
  });

  window.addEventListener('popstate', (event) => {
    const routeKey = (event.state && event.state.route) || getRouteFromLocation();
    renderRoute(routeKey);
  });

  const initialRoute = getRouteFromLocation();
  window.history.replaceState({ route: initialRoute }, '', buildUrl(initialRoute));
  renderRoute(initialRoute);
})();
