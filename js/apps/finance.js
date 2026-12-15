/** Варіант 7: Трекер фінансових витрат (категорії, діаграма розподілу, фільтр за місяцями). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  const CATEGORIES = {
    income: ['Зарплата', 'Фріланс', 'Подарунки'],
    expense: ['Продукти', 'Транспорт', 'Житло', 'Розваги', 'Здоров’я'],
  };
  const COLORS = ['#0f3460', '#e94560', '#f59e0b', '#16a34a', '#8b5cf6', '#0ea5e9', '#64748b'];
  const month = (date) => date.slice(0, 7);
  const thisMonth = ui.today().slice(0, 7);

  function reducer(state, action) {
    switch (action.type) {
      case 'ADD': return { ...state, transactions: [action.tx, ...state.transactions] };
      case 'REMOVE': return { ...state, transactions: state.transactions.filter((t) => t.id !== action.id) };
      case 'SET_MONTH': return { ...state, month: action.month };
      default: return state;
    }
  }

  const filtered = (s) => s.transactions.filter((t) => !s.month || month(t.date) === s.month);
  const sum = (list, type) => list.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);

  function monthFilter(store, s) {
    return h('div', { class: 'row' },
      ui.field('Місяць', h('input', { type: 'month', name: 'm', value: s.month, onchange: (e) => store.dispatch({ type: 'SET_MONTH', month: e.target.value }) })),
      h('button', { class: 'ghost', onclick: () => store.dispatch({ type: 'SET_MONTH', month: '' }) }, 'Усі місяці'));
  }

  function donut(expenses) {
    const byCat = {};
    expenses.forEach((t) => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
    const entries = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((a, [, v]) => a + v, 0);
    if (!total) return ui.empty('Немає витрат для діаграми');

    let offset = 25;
    const arcs = entries.map(([cat, v], i) => {
      const pct = (v / total) * 100;
      const el = h('circle', {
        cx: 21, cy: 21, r: 15.915, fill: 'none', stroke: COLORS[i % COLORS.length], 'stroke-width': 6,
        'stroke-dasharray': `${pct} ${100 - pct}`, 'stroke-dashoffset': offset,
      });
      offset -= pct;
      return el;
    });
    return h('div', { class: 'chart-wrap' },
      h('svg', { class: 'donut', viewBox: '0 0 42 42' }, arcs),
      h('ul', { class: 'legend' }, entries.map(([cat, v], i) => h('li', {},
        h('i', { style: { background: COLORS[i % COLORS.length] } }), `${cat}: ${ui.money(v)} (${Math.round((v / total) * 100)}%)`))));
  }

  class DashboardView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const s = ctx.store.getState();
      const list = filtered(s);
      const income = sum(list, 'income');
      const expense = sum(list, 'expense');
      return ui.page('Огляд',
        monthFilter(ctx.store, s),
        h('div', { class: 'grid' },
          h('div', { class: 'card' }, h('span', { class: 'muted' }, 'Доходи'), h('strong', { class: 'income' }, ui.money(income))),
          h('div', { class: 'card' }, h('span', { class: 'muted' }, 'Витрати'), h('strong', { class: 'expense' }, ui.money(expense))),
          h('div', { class: 'card' }, h('span', { class: 'muted' }, 'Баланс'), h('strong', {}, ui.money(income - expense)))),
        h('h3', { style: { marginTop: '16px' } }, 'Розподіл витрат за категоріями'),
        donut(list.filter((t) => t.type === 'expense')));
    }
  }

  class TransactionsView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const s = ctx.store.getState();
      const list = filtered(s);
      return ui.page('Операції',
        monthFilter(ctx.store, s),
        list.length ? h('table', {},
          h('tr', {}, ['Дата', 'Тип', 'Категорія', 'Сума', ''].map((t) => h('th', {}, t))),
          list.map((t) => h('tr', {},
            h('td', {}, t.date), h('td', {}, t.type === 'income' ? 'Дохід' : 'Витрата'), h('td', {}, t.category),
            h('td', { class: t.type }, `${t.type === 'income' ? '+' : '−'}${ui.money(t.amount)}`),
            h('td', {}, h('button', { class: 'danger icon', onclick: () => ctx.store.dispatch({ type: 'REMOVE', id: t.id }) }, '✕')))))
          : ui.empty('Операцій за цей період немає'));
    }
  }

  class AddView extends Component {
    constructor(props) { super(props, { type: 'expense', error: '' }); }

    render() {
      const { ctx } = this.props;
      const type = this.state.type;
      return ui.page('Додати операцію',
        h('form', {
          class: 'form',
          onsubmit: (e) => {
            e.preventDefault();
            const f = e.target;
            const amount = Number(f.elements.amount.value);
            if (!(amount > 0)) return this.setState({ error: 'Сума має бути більшою за 0.' });
            ctx.store.dispatch({ type: 'ADD', tx: { id: ui.uid(), type, category: f.elements.category.value, amount, date: f.elements.date.value } });
            ctx.router.navigate('/transactions');
            return undefined;
          },
        },
        ui.field('Тип', h('select', { name: 'type', value: type, onchange: (e) => this.setState({ type: e.target.value }) },
          h('option', { value: 'expense' }, 'Витрата'), h('option', { value: 'income' }, 'Дохід'))),
        ui.field('Категорія', h('select', { name: 'category' }, CATEGORIES[type].map((c) => h('option', { value: c }, c)))),
        ui.field('Сума, ₴', h('input', { name: 'amount', type: 'number', step: '0.01', min: '0', required: true })),
        ui.field('Дата', h('input', { name: 'date', type: 'date', value: ui.today(), required: true })),
        this.state.error && h('p', { class: 'error' }, this.state.error),
        h('button', { type: 'submit' }, 'Зберегти')));
    }
  }

  const seed = (type, category, amount, day) => ({ id: ui.uid(), type, category, amount, date: `${thisMonth}-${day}` });

  SPA.apps['7'] = {
    title: '7. Трекер витрат',
    description: 'Доходи та витрати, діаграма розподілу за категоріями, фільтр за місяцями.',
    nav: [['/', 'Огляд'], ['/transactions', 'Операції'], ['/add', 'Додати']],
    createStore: () => createStore(reducer, {
      month: thisMonth,
      transactions: [seed('income', 'Зарплата', 32000, '01'), seed('expense', 'Житло', 9000, '02'), seed('expense', 'Продукти', 4200, '05'),
        seed('expense', 'Транспорт', 1300, '07'), seed('expense', 'Розваги', 1800, '09')],
    }, { key: 'lab5:finance' }),
    routes: [
      { path: '/', view: (p, ctx) => new DashboardView({ ctx }) },
      { path: '/transactions', view: (p, ctx) => new TransactionsView({ ctx }) },
      { path: '/add', view: (p, ctx) => new AddView({ ctx }) },
    ],
  };
})();
