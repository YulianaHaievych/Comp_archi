/** Варіант 2: Kanban (To Do / In Progress / Done), додавання та перетягування. */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;
  const COLUMNS = [['todo', 'To Do'], ['progress', 'In Progress'], ['done', 'Done']];

  function reducer(state, action) {
    switch (action.type) {
      case 'ADD': return { ...state, tasks: [...state.tasks, { id: action.id, title: action.title, status: 'todo' }] };
      case 'MOVE': return { ...state, tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, status: action.status } : t)) };
      case 'REMOVE': return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };
      default: return state;
    }
  }

  class BoardView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const store = this.props.ctx.store;
      const { tasks } = store.getState();
      const move = (id, dir) => {
        const keys = COLUMNS.map((c) => c[0]);
        const t = tasks.find((x) => x.id === id);
        const next = keys[keys.indexOf(t.status) + dir];
        if (next) store.dispatch({ type: 'MOVE', id, status: next });
      };

      return ui.page('Kanban-дошка',
        h('form', {
          class: 'row',
          onsubmit: (e) => {
            e.preventDefault();
            const title = e.target.elements.title.value.trim();
            if (title) store.dispatch({ type: 'ADD', id: ui.uid(), title });
          },
        }, h('input', { name: 'title', placeholder: 'Нова таска...', maxlength: 80, required: true }), h('button', { type: 'submit' }, 'Додати')),
        h('p', { class: 'muted' }, 'Перетягуйте картки між колонками або користуйтеся кнопками ◀ ▶.'),
        h('div', { class: 'board' }, COLUMNS.map(([key, label]) => h('div', {
          class: 'column',
          ondragover: (e) => { e.preventDefault(); e.currentTarget.classList.add('over'); },
          ondragleave: (e) => e.currentTarget.classList.remove('over'),
          ondrop: (e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData('text/plain');
            if (id) store.dispatch({ type: 'MOVE', id, status: key });
          },
        },
        h('h3', {}, `${label} (${tasks.filter((t) => t.status === key).length})`),
        tasks.filter((t) => t.status === key).map((t) => h('div', {
          class: 'task-card', draggable: true,
          ondragstart: (e) => e.dataTransfer.setData('text/plain', t.id),
        },
        h('button', { class: 'ghost icon', disabled: key === 'todo', onclick: () => move(t.id, -1) }, '◀'),
        h('span', {}, t.title),
        h('button', { class: 'ghost icon', disabled: key === 'done', onclick: () => move(t.id, 1) }, '▶'),
        h('button', { class: 'danger icon', onclick: () => store.dispatch({ type: 'REMOVE', id: t.id }) }, '✕')))))));
    }
  }

  class StatsView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { tasks } = this.props.ctx.store.getState();
      const total = tasks.length || 1;
      return ui.page('Статистика',
        COLUMNS.map(([key, label]) => {
          const n = tasks.filter((t) => t.status === key).length;
          return h('div', {}, h('p', {}, `${label}: ${n}`), h('div', { class: 'progress' }, h('div', { style: { width: `${(n / total) * 100}%` } })));
        }));
    }
  }

  SPA.apps['2'] = {
    title: '2. Таск-менеджер (Kanban)',
    description: 'Колонки To Do / In Progress / Done, додавання та drag-and-drop.',
    nav: [['/', 'Дошка'], ['/stats', 'Статистика']],
    createStore: () => createStore(reducer, {
      tasks: [
        { id: 'k1', title: 'Налаштувати маршрутизатор', status: 'done' },
        { id: 'k2', title: 'Створити Store', status: 'progress' },
        { id: 'k3', title: 'Написати README', status: 'todo' },
      ],
    }, { key: 'lab5:kanban' }),
    routes: [
      { path: '/', view: (p, ctx) => new BoardView({ ctx }) },
      { path: '/stats', view: (p, ctx) => new StatsView({ ctx }) },
    ],
  };
})();
