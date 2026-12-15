/** Варіант 5: Бронювання готелів (список номерів, календар дат, підсумкова вартість). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  const ROOMS = [
    { id: 1, name: 'Стандарт', price: 1200, capacity: 2, desc: 'Затишний номер із двоспальним ліжком.' },
    { id: 2, name: 'Стандарт Twin', price: 1300, capacity: 2, desc: 'Два односпальних ліжка, балкон.' },
    { id: 3, name: 'Комфорт', price: 1900, capacity: 3, desc: 'Простора кімната, міні-бар, вид на місто.' },
    { id: 4, name: 'Сімейний', price: 2600, capacity: 4, desc: 'Дві спальні, кухонна зона.' },
    { id: 5, name: 'Люкс', price: 3800, capacity: 2, desc: 'Вітальня, джакузі, панорамні вікна.' },
    { id: 6, name: 'Президентський', price: 7500, capacity: 5, desc: 'Найкращі апартаменти готелю.' },
  ];
  const BREAKFAST = 250; // ₴ за особу за ніч
  const byId = (id) => ROOMS.find((r) => r.id === Number(id));

  const nights = (a, b) => (a && b ? Math.round((new Date(b) - new Date(a)) / 864e5) : 0);
  const price = (room, n, guests, breakfast) => n * room.price + (breakfast ? n * guests * BREAKFAST : 0);
  const isBusy = (bookings, roomId, a, b) =>
    bookings.some((x) => x.roomId === roomId && a < x.checkOut && b > x.checkIn);

  function reducer(state, action) {
    switch (action.type) {
      case 'SET': return { ...state, ...action.patch };
      case 'BOOK': return { ...state, bookings: [...state.bookings, action.booking] };
      case 'CANCEL': return { ...state, bookings: state.bookings.filter((b) => b.id !== action.id) };
      default: return state;
    }
  }

  class RoomsView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const s = ctx.store.getState();
      const n = nights(s.checkIn, s.checkOut);
      const set = (patch) => ctx.store.dispatch({ type: 'SET', patch });

      return ui.page('Номери',
        h('div', { class: 'row' },
          ui.field('Заїзд', h('input', { type: 'date', name: 'in', min: ui.today(), value: s.checkIn, onchange: (e) => set({ checkIn: e.target.value }) })),
          ui.field('Виїзд', h('input', { type: 'date', name: 'out', min: s.checkIn || ui.today(), value: s.checkOut, onchange: (e) => set({ checkOut: e.target.value }) })),
          ui.field('Гостей', h('input', { type: 'number', name: 'g', min: 1, max: 6, value: s.guests, onchange: (e) => set({ guests: Math.max(1, Number(e.target.value) || 1) }) }))),
        n > 0 ? h('p', { class: 'success' }, `Ночей: ${n}`) : h('p', { class: 'muted' }, 'Оберіть дати, щоб побачити вартість і доступність.'),
        n < 0 && h('p', { class: 'error' }, 'Дата виїзду має бути пізніше за дату заїзду.'),
        h('div', { class: 'grid' }, ROOMS.map((r) => {
          const busy = n > 0 && isBusy(s.bookings, r.id, s.checkIn, s.checkOut);
          const small = r.capacity < s.guests;
          return h('div', { class: 'card' + (busy || small ? ' room-busy' : '') },
            h('h3', {}, ctx.link(`/room/${r.id}`, r.name)),
            h('p', { class: 'muted' }, `${r.desc} До ${r.capacity} гостей.`),
            h('span', { class: 'price' }, `${ui.money(r.price)} / ніч`),
            n > 0 && h('p', {}, `Разом: ${ui.money(price(r, n, s.guests, false))}`),
            busy && h('p', { class: 'error' }, 'Зайнято на ці дати'),
            small && h('p', { class: 'error' }, 'Замала місткість'));
        })));
    }
  }

  class RoomView extends Component {
    constructor(props) { super(props, { breakfast: false, done: false }); }
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx, id } = this.props;
      const room = byId(id);
      if (!room) return ui.page('Номер не знайдено', ctx.link('/', '← До номерів'));
      const s = ctx.store.getState();
      const n = nights(s.checkIn, s.checkOut);
      const busy = n > 0 && isBusy(s.bookings, room.id, s.checkIn, s.checkOut);
      const can = n > 0 && !busy && room.capacity >= s.guests;
      const total = price(room, n, s.guests, this.state.breakfast);

      return ui.page(`Номер «${room.name}»`,
        h('p', {}, room.desc), h('p', {}, `Місткість: ${room.capacity} • Ціна: ${ui.money(room.price)} / ніч`),
        h('table', {},
          h('tr', {}, h('th', {}, 'Дати'), h('td', {}, n > 0 ? `${s.checkIn} → ${s.checkOut} (${n} ноч.)` : 'не вибрано')),
          h('tr', {}, h('th', {}, 'Гостей'), h('td', {}, String(s.guests))),
          h('tr', {}, h('th', {}, 'Проживання'), h('td', {}, ui.money(n * room.price))),
          h('tr', {}, h('th', {}, 'Сніданки'), h('td', {}, ui.money(this.state.breakfast ? n * s.guests * BREAKFAST : 0))),
          h('tr', {}, h('th', {}, 'Разом'), h('td', {}, h('strong', {}, ui.money(total))))),
        h('label', {}, h('input', { type: 'checkbox', checked: this.state.breakfast, onchange: (e) => this.setState({ breakfast: e.target.checked }) }),
          ` Додати сніданки (${ui.money(BREAKFAST)} / особа / ніч)`),
        busy && h('p', { class: 'error' }, 'Номер зайнятий на ці дати.'),
        room.capacity < s.guests && h('p', { class: 'error' }, 'Номер замалий для вказаної кількості гостей.'),
        this.state.done && h('p', { class: 'success' }, 'Бронювання створено!'),
        h('div', { class: 'row' },
          h('button', {
            disabled: !can,
            onclick: () => {
              this.state.done = true;
              ctx.store.dispatch({ type: 'BOOK', booking: { id: ui.uid(), roomId: room.id, checkIn: s.checkIn, checkOut: s.checkOut, guests: s.guests, total } });
            },
          }, 'Забронювати'),
          ctx.link('/', '← До номерів')));
    }
  }

  class BookingsView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const { bookings } = ctx.store.getState();
      return ui.page('Мої бронювання',
        bookings.length ? h('table', {},
          h('tr', {}, ['Номер', 'Заїзд', 'Виїзд', 'Гостей', 'Сума', ''].map((t) => h('th', {}, t))),
          bookings.map((b) => h('tr', {},
            h('td', {}, byId(b.roomId).name), h('td', {}, b.checkIn), h('td', {}, b.checkOut), h('td', {}, String(b.guests)),
            h('td', {}, ui.money(b.total)),
            h('td', {}, h('button', { class: 'danger icon', onclick: () => ctx.store.dispatch({ type: 'CANCEL', id: b.id }) }, 'Скасувати')))))
          : ui.empty('Бронювань ще немає'));
    }
  }

  SPA.apps['5'] = {
    title: '5. Бронювання готелів',
    description: 'Список номерів, вибір дат, перевірка доступності та розрахунок вартості.',
    nav: [['/', 'Номери'], ['/bookings', 'Бронювання']],
    badges: { '/bookings': (s) => s.bookings.length || null },
    createStore: () => createStore(reducer, { checkIn: '', checkOut: '', guests: 2, bookings: [] }, { key: 'lab5:hotels' }),
    routes: [
      { path: '/', view: (p, ctx) => new RoomsView({ ctx }) },
      { path: '/room/:id', view: (p, ctx) => new RoomView({ ctx, id: p.id }) },
      { path: '/bookings', view: (p, ctx) => new BookingsView({ ctx }) },
    ],
  };
})();
