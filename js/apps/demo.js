/** Додаток 0: демонстрація завдань 1–3 (маршрутизатор, компонент Props/State, Store). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  // ---------- Завдання 1: маршрутизатор ----------
  class HomeView extends Component {
    render() {
      const { ctx } = this.props;
      return ui.page('Завдання 1. Client-Side Router',
        h('p', {}, 'Перемикання «сторінок» відбувається без перезавантаження: ',
          h('code', {}, 'history.pushState()'), ' змінює URL, а подія ', h('code', {}, 'popstate'),
          ' обробляє кнопки «Назад» / «Вперед».'),
        h('table', {},
          h('tr', {}, h('th', {}, 'location.href'), h('td', {}, window.location.href)),
          h('tr', {}, h('th', {}, 'Поточний маршрут'), h('td', {}, ctx.router.currentPath)),
          h('tr', {}, h('th', {}, 'history.length'), h('td', {}, String(window.history.length)))),
        h('div', { class: 'row' },
          ctx.link('/list', 'Компонент списку →'),
          ctx.link('/store', 'Store →'),
          ctx.link('/no-such-page', 'Неіснуючий маршрут (404)')),
        h('p', { class: 'muted' }, 'Маршрути з параметрами:'),
        h('div', { class: 'row' },
          ctx.link('/item/1', '/item/1'), ctx.link('/item/42', '/item/42')));
    }
  }

  class ItemView extends Component {
    render() {
      return ui.page(`Параметр маршруту: id = ${this.props.id}`,
        h('p', {}, 'Значення витягнуто з шаблону ', h('code', {}, '/item/:id'), '.'),
        this.props.ctx.link('/', '← Назад'));
    }
  }

  // ---------- Завдання 2: компонент зі Props і State ----------
  const FRAMEWORKS = [
    { id: 1, title: 'React' }, { id: 2, title: 'Vue' }, { id: 3, title: 'Angular' },
    { id: 4, title: 'Svelte' }, { id: 5, title: 'Solid' }, { id: 6, title: 'Preact' },
  ];

  class ListView extends Component {
    constructor(props) {
      super(props, { picked: null });
    }

    render() {
      const picked = this.state.picked;
      return ui.page('Завдання 2. Компонент списку (Props + State)',
        h('p', {}, 'Конфігурація (', h('code', {}, 'props'), ') передається ззовні, а пошук і вибір зберігаються у локальному ',
          h('code', {}, 'state'), ' компонента.'),
        this.child(ui.ListComponent, {
          title: 'Фреймворки', items: FRAMEWORKS,
          onSelect: (item) => this.setState({ picked: item }),
        }),
        h('p', { class: 'success' }, picked ? `Вибрано: ${picked.title}` : 'Нічого не вибрано.'),
        h('hr'),
        this.child(ui.ListComponent, {
          title: 'Той самий компонент з іншими props (без пошуку, нумерований)',
          items: FRAMEWORKS, searchable: false, selectable: false,
          renderItem: (i) => `${i.id}. ${i.title}`,
        }));
    }
  }

  // ---------- Завдання 3: Store ----------
  function todoReducer(state, action) {
    switch (action.type) {
      case 'ADD': return { ...state, tasks: [...state.tasks, { id: action.id, text: action.text, done: false }] };
      case 'TOGGLE': return { ...state, tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t)) };
      case 'REMOVE': return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };
      case 'CLEAR_DONE': return { ...state, tasks: state.tasks.filter((t) => !t.done) };
      default: return state;
    }
  }

  class StoreView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const store = this.props.ctx.store;
      const { tasks } = store.getState();
      const done = tasks.filter((t) => t.done).length;

      return ui.page('Завдання 3. Store (Unidirectional Data Flow)',
        h('p', {}, 'View → ', h('code', {}, 'dispatch(action)'), ' → Reducer → новий State → View. Список завдань живе в одному сховищі.'),
        h('form', {
          class: 'row',
          onsubmit: (e) => {
            e.preventDefault();
            const text = e.target.elements.text.value.trim();
            if (text) store.dispatch({ type: 'ADD', id: ui.uid(), text });
          },
        }, h('input', { name: 'text', placeholder: 'Нова задача...', maxlength: 100 }), h('button', { type: 'submit' }, 'Додати')),
        h('ul', { class: 'list' }, tasks.length ? tasks.map((t) => h('li', { class: 'list-item' },
          h('label', {},
            h('input', { type: 'checkbox', checked: t.done, onchange: () => store.dispatch({ type: 'TOGGLE', id: t.id }) }),
            ' ', h('span', { style: { textDecoration: t.done ? 'line-through' : 'none' } }, t.text)),
          ' ', h('button', { class: 'danger icon', onclick: () => store.dispatch({ type: 'REMOVE', id: t.id }) }, '✕')))
          : h('li', { class: 'empty' }, 'Задач немає')),
        h('p', {}, `Усього: ${tasks.length} | Виконано: ${done}`,
          ' ', h('button', { class: 'ghost', onclick: () => store.dispatch({ type: 'CLEAR_DONE' }) }, 'Прибрати виконані')),
        h('h3', {}, 'Журнал дій (dispatch)'),
        h('pre', { class: 'log' }, store.history.length ? store.history.map((a) => JSON.stringify(a)).join('\n') : '—'));
    }
  }

  SPA.apps['0'] = {
    title: 'Демо: завдання 1–3',
    description: 'Маршрутизатор на History API, компонент із Props/State та Store.',
    nav: [['/', 'Router'], ['/list', 'Компонент'], ['/store', 'Store']],
    createStore: () => createStore(todoReducer, {
      tasks: [{ id: 't1', text: 'Прочитати теорію про SPA', done: true }, { id: 't2', text: 'Виконати лабораторну', done: false }],
    }, { key: 'lab5:demo' }),
    routes: [
      { path: '/', view: (p, ctx) => new HomeView({ ctx }) },
      { path: '/item/:id', view: (p, ctx) => new ItemView({ ctx, id: p.id }) },
      { path: '/list', view: (p, ctx) => new ListView({ ctx }) },
      { path: '/store', view: (p, ctx) => new StoreView({ ctx }) },
    ],
  };
})();
