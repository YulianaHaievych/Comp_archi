/** Варіант 4: Дашборд погоди (Open-Meteo API, без ключа). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  function describe(code) {
    if (code === 0) return '☀️ Ясно';
    if (code <= 3) return '⛅ Хмарно';
    if (code <= 48) return '🌫️ Туман';
    if (code <= 57) return '🌦️ Мряка';
    if (code <= 67) return '🌧️ Дощ';
    if (code <= 77) return '❄️ Сніг';
    if (code <= 82) return '🌧️ Злива';
    return '⛈️ Гроза';
  }

  function reducer(state, action) {
    switch (action.type) {
      case 'ADD_FAV':
        return state.favorites.some((c) => c.id === action.city.id) ? state : { ...state, favorites: [...state.favorites, action.city] };
      case 'REMOVE_FAV': return { ...state, favorites: state.favorites.filter((c) => c.id !== action.id) };
      default: return state;
    }
  }

  async function getJson(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP помилка! Статус: ${res.status}`);
    return res.json();
  }

  // Віджет: props = { city, store, removable }, state = { status, data, error }
  class WeatherWidget extends Component {
    constructor(props) { super(props, { status: 'loading', data: null, error: '' }); }

    async onMount() {
      const { city } = this.props;
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}`
          + '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code';
        const json = await getJson(url);
        this.setState({ status: 'ok', data: json.current });
      } catch (e) {
        this.setState({ status: 'error', error: e.message });
      }
    }

    render() {
      const { city, store } = this.props;
      const { status, data, error } = this.state;
      const isFav = store.getState().favorites.some((c) => c.id === city.id);
      return h('div', { class: 'card' },
        h('h3', {}, `${city.name}, ${city.country}`),
        status === 'loading' && h('p', { class: 'muted' }, 'Завантаження...'),
        status === 'error' && h('p', { class: 'error' }, `Помилка: ${error}`),
        status === 'ok' && [
          h('div', { class: 'weather' }, `${Math.round(data.temperature_2m)}°C`),
          h('p', {}, describe(data.weather_code)),
          h('p', { class: 'muted' }, `Вологість: ${data.relative_humidity_2m}% • Вітер: ${data.wind_speed_10m} км/год`),
        ],
        isFav
          ? h('button', { class: 'danger', onclick: () => store.dispatch({ type: 'REMOVE_FAV', id: city.id }) }, 'Прибрати з обраного')
          : h('button', { onclick: () => store.dispatch({ type: 'ADD_FAV', city }) }, '★ В обране'));
    }
  }

  class SearchView extends Component {
    constructor(props) { super(props, { status: 'idle', results: [], error: '' }); }
    onMount() { this.subscribe(this.props.ctx.store); }

    async search(query) {
      this.setState({ status: 'loading' });
      try {
        const json = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=uk`);
        const results = (json.results || []).map((r) => ({ id: r.id, name: r.name, country: r.country || '', lat: r.latitude, lon: r.longitude }));
        this.setState({ status: 'done', results });
      } catch (e) {
        this.setState({ status: 'error', error: e.message });
      }
    }

    render() {
      const { ctx } = this.props;
      const { status, results, error } = this.state;
      return ui.page('Пошук міст',
        h('form', {
          class: 'row',
          onsubmit: (e) => { e.preventDefault(); const q = e.target.elements.q.value.trim(); if (q) this.search(q); },
        }, h('input', { name: 'q', placeholder: 'Наприклад, Київ або Lviv', required: true }), h('button', { type: 'submit' }, 'Знайти')),
        status === 'loading' && h('p', { class: 'muted' }, 'Пошук...'),
        status === 'error' && h('p', { class: 'error' }, `Не вдалося виконати пошук: ${error}`),
        status === 'done' && !results.length && ui.empty('Нічого не знайдено'),
        h('div', { class: 'grid' }, results.map((city) => this.child(WeatherWidget, { city, store: ctx.store }, city.id))));
    }
  }

  class FavoritesView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const { favorites } = ctx.store.getState();
      return ui.page('Обрані міста',
        favorites.length
          ? h('div', { class: 'grid' }, favorites.map((city) => this.child(WeatherWidget, { city, store: ctx.store }, city.id)))
          : ui.empty('Обраних міст ще немає.'));
    }
  }

  SPA.apps['4'] = {
    title: '4. Дашборд погоди',
    description: 'Пошук міст, віджети погоди, збереження обраних міст у Store (потрібен Інтернет).',
    nav: [['/', 'Пошук'], ['/favorites', 'Обрані']],
    badges: { '/favorites': (s) => s.favorites.length || null },
    createStore: () => createStore(reducer, { favorites: [] }, { key: 'lab5:weather' }),
    routes: [
      { path: '/', view: (p, ctx) => new SearchView({ ctx }) },
      { path: '/favorites', view: (p, ctx) => new FavoritesView({ ctx }) },
    ],
  };
})();
