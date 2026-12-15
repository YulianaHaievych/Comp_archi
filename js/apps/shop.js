/** Варіант 1: Інтернет-магазин гаджетів (каталог, фільтр, кошик, роутинг). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  const PRODUCTS = [
    { id: 1, name: 'Смартфон Nova X', category: 'Смартфони', price: 18999, desc: '6.7" AMOLED, 256 ГБ, камера 50 Мп.' },
    { id: 2, name: 'Смартфон Pixel Lite', category: 'Смартфони', price: 12499, desc: '6.1" OLED, 128 ГБ, чиста Android.' },
    { id: 3, name: 'Ноутбук AirBook 14', category: 'Ноутбуки', price: 41999, desc: '14" IPS, 16 ГБ RAM, SSD 512 ГБ.' },
    { id: 4, name: 'Ноутбук GameForce 16', category: 'Ноутбуки', price: 62999, desc: '16" 165 Гц, RTX, 32 ГБ RAM.' },
    { id: 5, name: 'Навушники SoundMax ANC', category: 'Аудіо', price: 4599, desc: 'Бездротові, активне шумозаглушення.' },
    { id: 6, name: 'Колонка BoomBox Mini', category: 'Аудіо', price: 1899, desc: 'Водостійка, 12 годин автономності.' },
    { id: 7, name: 'Смарт-годинник Pulse 3', category: 'Носимі', price: 5999, desc: 'GPS, пульсометр, AMOLED-екран.' },
    { id: 8, name: 'Фітнес-браслет Band 8', category: 'Носимі', price: 1499, desc: '14 днів роботи, SpO₂.' },
    { id: 9, name: 'Планшет TabPro 11', category: 'Планшети', price: 15999, desc: '11" 120 Гц, 8 ГБ RAM, стилус.' },
    { id: 10, name: 'Павербанк 20000 mAh', category: 'Аксесуари', price: 999, desc: 'Швидка зарядка 65 Вт, USB-C.' },
    { id: 11, name: 'Бездротова миша Glide', category: 'Аксесуари', price: 799, desc: 'Ергономічна, тихі кліки.' },
    { id: 12, name: 'Зарядка GaN 100 Вт', category: 'Аксесуари', price: 1299, desc: '3 порти, компактна.' },
  ];
  const CATEGORIES = ['Усі', ...new Set(PRODUCTS.map((p) => p.category))];
  const byId = (id) => PRODUCTS.find((p) => p.id === Number(id));

  function reducer(state, action) {
    const items = { ...state.items };
    switch (action.type) {
      case 'ADD': items[action.id] = (items[action.id] || 0) + 1; return { ...state, items };
      case 'SET_QTY':
        if (action.qty <= 0) delete items[action.id]; else items[action.id] = action.qty;
        return { ...state, items };
      case 'REMOVE': delete items[action.id]; return { ...state, items };
      case 'CLEAR': return { ...state, items: {} };
      default: return state;
    }
  }
  const cartCount = (s) => Object.values(s.items).reduce((a, b) => a + b, 0);

  class CatalogView extends Component {
    constructor(props) { super(props, { category: 'Усі' }); }

    render() {
      const { ctx } = this.props;
      const list = PRODUCTS.filter((p) => this.state.category === 'Усі' || p.category === this.state.category);
      return ui.page('Каталог гаджетів',
        h('div', { class: 'row' }, CATEGORIES.map((c) => h('button', {
          class: 'ghost' + (c === this.state.category ? ' active' : ''), onclick: () => this.setState({ category: c }),
        }, c))),
        h('div', { class: 'grid' }, list.map((p) => h('div', { class: 'card' },
          h('span', { class: 'tag' }, p.category),
          h('h3', {}, ctx.link(`/product/${p.id}`, p.name)),
          h('p', { class: 'muted' }, p.desc),
          h('span', { class: 'price' }, ui.money(p.price)),
          h('button', { onclick: () => ctx.store.dispatch({ type: 'ADD', id: p.id }) }, 'У кошик')))));
    }
  }

  class ProductView extends Component {
    render() {
      const { ctx, id } = this.props;
      const p = byId(id);
      if (!p) return ui.page('Товар не знайдено', ctx.link('/', '← До каталогу'));
      return ui.page(p.name,
        h('span', { class: 'tag' }, p.category), h('p', {}, p.desc),
        h('p', { class: 'price' }, ui.money(p.price)),
        h('div', { class: 'row' },
          h('button', { onclick: () => ctx.store.dispatch({ type: 'ADD', id: p.id }) }, 'У кошик'),
          ctx.link('/', '← До каталогу'), ctx.link('/cart', 'Перейти до кошика')));
    }
  }

  class CartView extends Component {
    constructor(props) { super(props, { ordered: false }); }
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const { items } = ctx.store.getState();
      const lines = Object.entries(items).map(([id, qty]) => ({ p: byId(id), qty }));
      const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0);

      if (this.state.ordered && !lines.length) {
        return ui.page('Кошик', h('p', { class: 'success' }, 'Дякуємо! Замовлення оформлено.'), ctx.link('/', '← До каталогу'));
      }
      if (!lines.length) return ui.page('Кошик', ui.empty('Кошик порожній'), ctx.link('/', '← До каталогу'));

      return ui.page('Кошик',
        h('table', {},
          h('tr', {}, ['Товар', 'Ціна', 'К-сть', 'Сума', ''].map((t) => h('th', {}, t))),
          lines.map(({ p, qty }) => h('tr', {},
            h('td', {}, ctx.link(`/product/${p.id}`, p.name)), h('td', {}, ui.money(p.price)),
            h('td', {},
              h('button', { class: 'ghost icon', onclick: () => ctx.store.dispatch({ type: 'SET_QTY', id: p.id, qty: qty - 1 }) }, '−'),
              ` ${qty} `,
              h('button', { class: 'ghost icon', onclick: () => ctx.store.dispatch({ type: 'SET_QTY', id: p.id, qty: qty + 1 }) }, '+')),
            h('td', {}, ui.money(p.price * qty)),
            h('td', {}, h('button', { class: 'danger icon', onclick: () => ctx.store.dispatch({ type: 'REMOVE', id: p.id }) }, '✕'))))),
        h('h3', {}, `Разом: ${ui.money(total)}`),
        h('div', { class: 'row' },
          h('button', { onclick: () => { this.state.ordered = true; ctx.store.dispatch({ type: 'CLEAR' }); } }, 'Оформити замовлення'),
          h('button', { class: 'ghost', onclick: () => ctx.store.dispatch({ type: 'CLEAR' }) }, 'Очистити')));
    }
  }

  SPA.apps['1'] = {
    title: '1. Інтернет-магазин гаджетів',
    description: 'Каталог, фільтрація за категоріями, сторінка товару, кошик у Store.',
    nav: [['/', 'Каталог'], ['/cart', 'Кошик']],
    badges: { '/cart': (s) => cartCount(s) || null },
    createStore: () => createStore(reducer, { items: {} }, { key: 'lab5:shop' }),
    routes: [
      { path: '/', view: (p, ctx) => new CatalogView({ ctx }) },
      { path: '/product/:id', view: (p, ctx) => new ProductView({ ctx, id: p.id }) },
      { path: '/cart', view: (p, ctx) => new CartView({ ctx }) },
    ],
  };
})();
