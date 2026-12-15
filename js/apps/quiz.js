/** Варіант 11: Платформа онлайн-тестування (проходження, таймер, бали, аналіз відповідей). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  const TESTS = [
    {
      id: 1, title: 'Основи JavaScript', seconds: 90,
      questions: [
        { q: 'Яке ключове слово оголошує константу?', options: ['var', 'let', 'const', 'static'], answer: 2 },
        { q: 'Що поверне typeof null?', options: ['"null"', '"object"', '"undefined"', '"number"'], answer: 1 },
        { q: 'Яка черга має вищий пріоритет в Event Loop?', options: ['Macrotask', 'Microtask', 'Однакові', 'Залежить від браузера'], answer: 1 },
        { q: 'Який метод масиву повертає новий масив із відфільтрованих елементів?', options: ['map', 'reduce', 'filter', 'forEach'], answer: 2 },
      ],
    },
    {
      id: 2, title: 'SPA та браузер', seconds: 60,
      questions: [
        { q: 'Який метод змінює URL без перезавантаження сторінки?', options: ['location.assign', 'history.pushState', 'location.reload', 'window.open'], answer: 1 },
        { q: 'Яка подія спрацьовує при натисканні «Назад»?', options: ['hashchange', 'unload', 'popstate', 'resize'], answer: 2 },
        { q: 'Props у компоненті — це…', options: ['локальний стан', 'вхідна конфігурація від батька', 'глобальний Store', 'CSS-стилі'], answer: 1 },
        { q: 'У односпрямованому потоці даних стан змінюється через…', options: ['пряму мутацію', 'dispatch(action) і reducer', 'innerHTML', 'cookies'], answer: 1 },
      ],
    },
  ];
  const byId = (id) => TESTS.find((t) => t.id === Number(id));
  const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  function reducer(state, action) {
    if (action.type === 'ADD_RESULT') return { ...state, results: [action.result, ...state.results] };
    if (action.type === 'CLEAR') return { ...state, results: [] };
    return state;
  }

  class TestsView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const { results } = ctx.store.getState();
      return ui.page('Доступні тести', h('div', { class: 'grid' }, TESTS.map((t) => {
        const mine = results.filter((r) => r.testId === t.id);
        const best = mine.length ? Math.max(...mine.map((r) => r.score)) : null;
        return h('div', { class: 'card' }, h('h3', {}, t.title),
          h('p', { class: 'muted' }, `${t.questions.length} питань • ліміт ${fmt(t.seconds)}`),
          best !== null && h('p', {}, `Найкращий результат: ${best}/${t.questions.length}`),
          ctx.link(`/test/${t.id}`, 'Почати тест →'));
      })));
    }
  }

  // Props: { ctx, test }; State: відповіді та залишок часу
  class TestRunner extends Component {
    constructor(props) { super(props, { index: 0, answers: [], left: props.test.seconds }); }

    onMount() {
      this.interval(() => {
        if (this.state.left <= 1) this.finish(0); else this.setState({ left: this.state.left - 1 });
      }, 1000);
    }

    finish(left = this.state.left) {
      if (this.finished) return;
      this.finished = true;
      const { test, ctx } = this.props;
      const answers = test.questions.map((_, i) => (this.state.answers[i] === undefined ? null : this.state.answers[i]));
      const score = answers.filter((a, i) => a === test.questions[i].answer).length;
      const result = { id: ui.uid(), testId: test.id, answers, score, total: test.questions.length, spent: test.seconds - left, date: new Date().toLocaleString('uk-UA') };
      ctx.store.dispatch({ type: 'ADD_RESULT', result });
      ctx.router.navigate(`/results/${result.id}`);
    }

    render() {
      const { test } = this.props;
      const { index, answers, left } = this.state;
      const q = test.questions[index];
      const last = index === test.questions.length - 1;
      return ui.page(test.title,
        h('div', { class: 'row' }, h('span', { class: 'timer' }, `⏱ ${fmt(left)}`), h('span', { class: 'muted' }, `Питання ${index + 1} з ${test.questions.length}`)),
        h('h3', {}, q.q),
        q.options.map((o, i) => h('button', {
          class: 'option' + (answers[index] === i ? ' selected' : ''),
          onclick: () => { const next = [...answers]; next[index] = i; this.setState({ answers: next }); },
        }, o)),
        h('div', { class: 'row' },
          h('button', { class: 'ghost', disabled: index === 0, onclick: () => this.setState({ index: index - 1 }) }, '← Попереднє'),
          last ? h('button', { class: 'danger', onclick: () => this.finish() }, 'Завершити тест')
            : h('button', { onclick: () => this.setState({ index: index + 1 }) }, 'Наступне →')));
    }
  }

  class ResultView extends Component {
    render() {
      const { ctx, id } = this.props;
      const result = ctx.store.getState().results.find((r) => r.id === id);
      if (!result) return ui.page('Результат не знайдено', ctx.link('/results', '← До результатів'));
      const test = byId(result.testId);
      const percent = Math.round((result.score / result.total) * 100);

      return ui.page(`Результат: ${test.title}`,
        h('p', {}, h('strong', {}, `${result.score} з ${result.total} балів (${percent}%)`), ` • час: ${fmt(result.spent)}`),
        h('div', { class: 'progress' }, h('div', { style: { width: `${percent}%` } })),
        h('h3', {}, 'Аналіз відповідей'),
        test.questions.map((q, qi) => {
          const given = result.answers[qi];
          return h('div', { class: 'comment' }, h('strong', {}, `${qi + 1}. ${q.q}`),
            q.options.map((o, i) => h('div', { class: 'option ' + (i === q.answer ? 'correct' : i === given ? 'wrong' : '') },
              o, i === q.answer ? ' ✔' : '', i === given && i !== q.answer ? ' ✘ (ваша відповідь)' : '')),
            given === null && h('p', { class: 'error' }, 'Без відповіді'));
        }),
        h('div', { class: 'row' }, ctx.link('/', '← До тестів'), ctx.link(`/test/${test.id}`, 'Пройти ще раз')));
    }
  }

  class ResultsList extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const { results } = ctx.store.getState();
      return ui.page('Історія результатів',
        results.length ? [h('table', {}, h('tr', {}, ['Дата', 'Тест', 'Бали', ''].map((t) => h('th', {}, t))),
          results.map((r) => h('tr', {}, h('td', {}, r.date), h('td', {}, byId(r.testId).title), h('td', {}, `${r.score}/${r.total}`),
            h('td', {}, ctx.link(`/results/${r.id}`, 'Аналіз')))))
        , h('button', { class: 'ghost', onclick: () => ctx.store.dispatch({ type: 'CLEAR' }) }, 'Очистити')]
          : ui.empty('Результатів ще немає'));
    }
  }

  SPA.apps['11'] = {
    title: '11. Онлайн-тестування',
    description: 'Проходження тестів із таймером, підрахунок балів та аналіз відповідей.',
    nav: [['/', 'Тести'], ['/results', 'Результати']],
    createStore: () => createStore(reducer, { results: [] }, { key: 'lab5:quiz' }),
    routes: [
      { path: '/', view: (p, ctx) => new TestsView({ ctx }) },
      { path: '/test/:id', view: (p, ctx) => (byId(p.id) ? new TestRunner({ ctx, test: byId(p.id) }) : ui.page('Тест не знайдено', ctx.link('/', '← Назад'))) },
      { path: '/results', view: (p, ctx) => new ResultsList({ ctx }) },
      { path: '/results/:id', view: (p, ctx) => new ResultView({ ctx, id: p.id }) },
    ],
  };
})();
