/** Варіант 8: Фітнес-щоденник (каталог вправ, таймер підходів, статистика). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  const EXERCISES = [
    { id: 1, name: 'Віджимання', muscle: 'Груди', desc: 'Класичні віджимання від підлоги.' },
    { id: 2, name: 'Присідання', muscle: 'Ноги', desc: 'Присідання з власною вагою.' },
    { id: 3, name: 'Планка', muscle: 'Кор', desc: 'Утримування положення на передпліччях.' },
    { id: 4, name: 'Підтягування', muscle: 'Спина', desc: 'Підтягування широким хватом.' },
    { id: 5, name: 'Випади', muscle: 'Ноги', desc: 'Випади вперед по черзі.' },
    { id: 6, name: 'Скручування', muscle: 'Кор', desc: 'Скручування для преса.' },
    { id: 7, name: 'Жим гантелей', muscle: 'Груди', desc: 'Жим гантелей лежачи.' },
    { id: 8, name: 'Берпі', muscle: 'Все тіло', desc: 'Комплексна кардіо-вправа.' },
  ];
  const byId = (id) => EXERCISES.find((e) => e.id === Number(id));
  const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  function reducer(state, action) {
    if (action.type === 'LOG') return { ...state, log: [action.entry, ...state.log] };
    if (action.type === 'CLEAR') return { ...state, log: [] };
    return state;
  }

  class CatalogView extends Component {
    constructor(props) { super(props, { muscle: 'Усі' }); }

    render() {
      const { ctx } = this.props;
      const muscles = ['Усі', ...new Set(EXERCISES.map((e) => e.muscle))];
      return ui.page('Каталог вправ',
        h('div', { class: 'row' }, muscles.map((m) => h('button', { class: 'ghost' + (m === this.state.muscle ? ' active' : ''), onclick: () => this.setState({ muscle: m }) }, m))),
        h('div', { class: 'grid' }, EXERCISES.filter((e) => this.state.muscle === 'Усі' || e.muscle === this.state.muscle).map((e) => h('div', { class: 'card' },
          h('span', { class: 'tag' }, e.muscle), h('h3', {}, e.name), h('p', { class: 'muted' }, e.desc),
          ctx.link(`/workout/${e.id}`, 'Почати тренування →')))));
    }
  }

  // props: { ctx, exerciseId }; state: підходи, секундомір
  class WorkoutView extends Component {
    constructor(props) {
      super(props, { sets: 3, done: 0, sec: 0, total: 0, running: false, finished: false });
    }

    onMount() {
      this.interval(() => {
        if (this.state.running) this.setState((s) => ({ sec: s.sec + 1, total: s.total + 1 }));
      }, 1000);
    }

    finishSet() {
      const done = this.state.done + 1;
      if (done >= this.state.sets) {
        this.props.ctx.store.dispatch({
          type: 'LOG', entry: { id: ui.uid(), exerciseId: this.props.exerciseId, sets: this.state.sets, seconds: this.state.total, date: ui.today() },
        });
        this.setState({ done, running: false, finished: true });
      } else {
        this.setState({ done, sec: 0, running: false });
      }
    }

    render() {
      const { ctx, exerciseId } = this.props;
      const ex = byId(exerciseId);
      if (!ex) return ui.page('Вправу не знайдено', ctx.link('/', '← До каталогу'));
      const { sets, done, sec, running, finished } = this.state;

      return ui.page(`Тренування: ${ex.name}`,
        h('p', { class: 'muted' }, ex.desc),
        !done && !running && !this.state.total && h('div', { class: 'row' },
          ui.field('Кількість підходів', h('input', { type: 'number', name: 'sets', min: 1, max: 10, value: sets, onchange: (e) => this.setState({ sets: Math.min(10, Math.max(1, Number(e.target.value) || 1)) }) }))),
        h('div', { class: 'steps' }, Array.from({ length: sets }, (_, i) => h('span', { class: 'step' + (i < done ? ' done' : i === done ? ' now' : '') }, `Підхід ${i + 1}`))),
        finished
          ? h('div', {}, h('p', { class: 'success' }, `Тренування завершено! Загальний час: ${fmt(this.state.total)}`), ctx.link('/stats', 'Переглянути статистику →'))
          : h('div', {},
            h('div', { class: 'timer' }, fmt(sec)),
            h('div', { class: 'row' },
              h('button', { onclick: () => this.setState({ running: !running }) }, running ? 'Пауза' : sec ? 'Продовжити' : 'Старт'),
              h('button', { class: 'danger', disabled: !sec, onclick: () => this.finishSet() }, 'Завершити підхід'))),
        ctx.link('/', '← До каталогу'));
    }
  }

  class StatsView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const { log } = ctx.store.getState();
      const totalSets = log.reduce((a, l) => a + l.sets, 0);
      const totalSec = log.reduce((a, l) => a + l.seconds, 0);
      const counts = {};
      log.forEach((l) => { counts[l.exerciseId] = (counts[l.exerciseId] || 0) + 1; });
      const max = Math.max(1, ...Object.values(counts));

      return ui.page('Статистика',
        h('div', { class: 'grid' },
          h('div', { class: 'card' }, h('span', { class: 'muted' }, 'Тренувань'), h('strong', {}, String(log.length))),
          h('div', { class: 'card' }, h('span', { class: 'muted' }, 'Підходів'), h('strong', {}, String(totalSets))),
          h('div', { class: 'card' }, h('span', { class: 'muted' }, 'Загальний час'), h('strong', {}, fmt(totalSec)))),
        log.length ? [
          h('h3', { style: { marginTop: '14px' } }, 'За вправами'),
          Object.entries(counts).map(([id, n]) => h('div', {}, h('p', {}, `${byId(id).name}: ${n}`), h('div', { class: 'bar', style: { width: `${(n / max) * 100}%` } }))),
          h('h3', { style: { marginTop: '14px' } }, 'Історія'),
          h('table', {}, h('tr', {}, ['Дата', 'Вправа', 'Підходів', 'Час'].map((t) => h('th', {}, t))),
            log.map((l) => h('tr', {}, h('td', {}, l.date), h('td', {}, byId(l.exerciseId).name), h('td', {}, String(l.sets)), h('td', {}, fmt(l.seconds))))),
          h('button', { class: 'ghost', onclick: () => ctx.store.dispatch({ type: 'CLEAR' }) }, 'Очистити історію'),
        ] : ui.empty('Виконаних тренувань ще немає'));
    }
  }

  SPA.apps['8'] = {
    title: '8. Фітнес-щоденник',
    description: 'Каталог вправ, таймер підходів і статистика виконаних тренувань.',
    nav: [['/', 'Вправи'], ['/stats', 'Статистика']],
    badges: { '/stats': (s) => s.log.length || null },
    createStore: () => createStore(reducer, { log: [] }, { key: 'lab5:fitness' }),
    routes: [
      { path: '/', view: (p, ctx) => new CatalogView({ ctx }) },
      { path: '/workout/:id', view: (p, ctx) => new WorkoutView({ ctx, exerciseId: p.id }) },
      { path: '/stats', view: (p, ctx) => new StatsView({ ctx }) },
    ],
  };
})();
