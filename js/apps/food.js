/** Варіант 10: Замовлення їжі (меню, розмір/соуси, статус виконання замовлення). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  const MENU = [
    { id: 1, name: 'Піца Маргарита', price: 180, desc: 'Томати, моцарела, базилік.' },
    { id: 2, name: 'Бургер Класичний', price: 150, desc: 'Яловичина, сир, овочі.' },
    { id: 3, name: 'Паста Карбонара', price: 170, desc: 'Бекон, пармезан, вершковий соус.' },
    { id: 4, name: 'Салат Цезар', price: 140, desc: 'Курка, пармезан, грінки.' },
    { id: 5, name: 'Вареники з картоплею', price: 110, desc: 'Зі шкварками та сметаною.' },
    { id: 6, name: 'Сет «Роли Філадельфія»', price: 260, desc: '8 шматочків із лососем.' },
  ];
  const SIZES = [['S', 0.8, 'Маленька'], ['M', 1, 'Середня'], ['L', 1.3, 'Велика']];
  const SAUCES = [['Сирний', 15], ['BBQ', 12], ['Часниковий', 12]];
  const STATUSES = ['Прийнято', 'Готується', 'Доставляється', 'Виконано'];
  const STEP_MS = 4000;

  function reducer(state, action) {
    switch (action.type) {
      case 'ADD_LINE': return { ...state, cart: [...state.cart, action.line] };
      case 'REMOVE_LINE': return { ...state, cart: state.cart.filter((l) => l.id !== action.id) };
      case 'PLACE_ORDER':
        return { ...state, cart: [], orders: [{ id: action.id, lines: state.cart, total: state.cart.reduce((a, l) => a + l.price, 0), status: 0 }, ...state.orders] };
      case 'ADVANCE': return { ...state, orders: state.orders.map((o) => (o.id === action.id && o.status < 3 ? { ...o, status: o.status + 1 } : o)) };
      default: return state;
    }
  }

  // Props: { item, store }; State: { size, sauces, added }
  class MenuItem extends Component {
    constructor(props) { super(props, { size: 'M', sauces: [], added: false }); }

    price() {
      const k = SIZES.find((s) => s[0] === this.state.size)[1];
      const extra = this.state.sauces.reduce((a, name) => a + SAUCES.find((s) => s[0] === name)[1], 0);
      return Math.round(this.props.item.price * k + extra);
    }

    render() {
      const { item, store } = this.props;
      return h('div', { class: 'card' },
        h('h3', {}, item.name), h('p', { class: 'muted' }, item.desc),
        h('div', { class: 'row' }, SIZES.map(([key, , label]) => h('button', {
          class: 'ghost icon' + (key === this.state.size ? ' active' : ''), onclick: () => this.setState({ size: key, added: false }),
        }, `${key} · ${label}`))),
        SAUCES.map(([name, cost]) => h('label', {}, h('input', {
          type: 'checkbox', checked: this.state.sauces.includes(name),
          onchange: (e) => this.setState((s) => ({ added: false, sauces: e.target.checked ? [...s.sauces, name] : s.sauces.filter((x) => x !== name) })),
        }), ` ${name} (+${cost} ₴)`)),
        h('span', { class: 'price' }, ui.money(this.price())),
        h('button', {
          onclick: () => {
            store.dispatch({ type: 'ADD_LINE', line: { id: ui.uid(), name: item.name, size: this.state.size, sauces: this.state.sauces, price: this.price() } });
            this.setState({ added: true });
          },
        }, this.state.added ? '✓ Додано' : 'Додати'));
    }
  }

  class MenuView extends Component {
    render() {
      return ui.page('Меню', h('div', { class: 'grid' }, MENU.map((item) => this.child(MenuItem, { item, store: this.props.ctx.store }, item.id))));
    }
  }

  class CartView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const { cart } = ctx.store.getState();
      const total = cart.reduce((a, l) => a + l.price, 0);
      if (!cart.length) return ui.page('Кошик', ui.empty('Кошик порожній'), ctx.link('/', '← До меню'));
      return ui.page('Кошик',
        h('table', {}, cart.map((l) => h('tr', {},
          h('td', {}, l.name), h('td', {}, l.size), h('td', {}, l.sauces.join(', ') || 'без соусу'), h('td', {}, ui.money(l.price)),
          h('td', {}, h('button', { class: 'danger icon', onclick: () => ctx.store.dispatch({ type: 'REMOVE_LINE', id: l.id }) }, '✕'))))),
        h('h3', {}, `Разом: ${ui.money(total)}`),
        h('button', {
          onclick: () => {
            const id = ui.uid();
            ctx.store.dispatch({ type: 'PLACE_ORDER', id });
            ctx.schedule(id);
            ctx.router.navigate('/orders');
          },
        }, 'Оформити замовлення'));
    }
  }

  class OrdersView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { orders } = this.props.ctx.store.getState();
      return ui.page('Мої замовлення',
        orders.length ? orders.map((o, i) => h('div', { class: 'card', style: { marginBottom: '10px' } },
          h('strong', {}, `Замовлення №${orders.length - i} • ${ui.money(o.total)}`),
          h('p', { class: 'muted' }, o.lines.map((l) => `${l.name} (${l.size})`).join(', ')),
          h('div', { class: 'steps' }, STATUSES.map((s, k) => h('span', { class: 'step' + (k < o.status || o.status === 3 ? ' done' : k === o.status ? ' now' : '') }, s)))))
          : ui.empty('Замовлень ще немає'));
    }
  }

  SPA.apps['10'] = {
    title: '10. Замовлення їжі',
    description: 'Меню, вибір розміру та соусів, автоматичне оновлення статусу замовлення.',
    nav: [['/', 'Меню'], ['/cart', 'Кошик'], ['/orders', 'Замовлення']],
    badges: { '/cart': (s) => s.cart.length || null },
    createStore(ctx) {
      const store = createStore(reducer, { cart: [], orders: [] }, { key: 'lab5:food' });
      const timers = new Set();
      // Імітація приготування: кожні 4 с статус зростає
      ctx.schedule = (id) => {
        const tick = () => {
          store.dispatch({ type: 'ADVANCE', id });
          const o = store.getState().orders.find((x) => x.id === id);
          if (o && o.status < 3) timers.add(setTimeout(tick, STEP_MS));
        };
        timers.add(setTimeout(tick, STEP_MS));
      };
      store.getState().orders.filter((o) => o.status < 3).forEach((o) => ctx.schedule(o.id));
      ctx.onTeardown(() => timers.forEach(clearTimeout));
      return store;
    },
    routes: [
      { path: '/', view: (p, ctx) => new MenuView({ ctx }) },
      { path: '/cart', view: (p, ctx) => new CartView({ ctx }) },
      { path: '/orders', view: (p, ctx) => new OrdersView({ ctx }) },
    ],
  };
})();
