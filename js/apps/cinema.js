/** Варіант 9: Онлайн-кінотеатр (жанри, пагінація, рейтинг та відгуки). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  const MOVIES = [
    { id: 1, title: 'Зоряний шлях додому', genre: 'Фантастика', year: 2023, rating: 8.1, votes: 120, desc: 'Екіпаж корабля шукає шлях назад до Землі.' },
    { id: 2, title: 'Остання гра', genre: 'Трилер', year: 2022, rating: 7.4, votes: 90, desc: 'Детектив розслідує серію загадкових зникнень.' },
    { id: 3, title: 'Сміх крізь сльози', genre: 'Комедія', year: 2021, rating: 7.0, votes: 150, desc: 'Родина збирається на веселе і хаотичне весілля.' },
    { id: 4, title: 'Тіні минулого', genre: 'Драма', year: 2020, rating: 8.4, votes: 200, desc: 'Історія примирення двох братів.' },
    { id: 5, title: 'Кібердріфт', genre: 'Фантастика', year: 2024, rating: 7.8, votes: 80, desc: 'Хакер виявляє змову корпорацій у віртуальному світі.' },
    { id: 6, title: 'Нічний патруль', genre: 'Трилер', year: 2019, rating: 6.9, votes: 110, desc: 'Поліцейські одної ночі переслідують злочинця.' },
    { id: 7, title: 'Кава на двох', genre: 'Комедія', year: 2023, rating: 6.5, votes: 70, desc: 'Дві кав’ярні-конкурентки опиняються по сусідству.' },
    { id: 8, title: 'Вічність у погляді', genre: 'Драма', year: 2018, rating: 8.8, votes: 300, desc: 'Любовна історія, що триває десятиліття.' },
    { id: 9, title: 'Темний ліс', genre: 'Жахи', year: 2022, rating: 6.2, votes: 95, desc: 'Туристи губляться у лісі, де не діють компаси.' },
    { id: 10, title: 'Привид у будинку', genre: 'Жахи', year: 2021, rating: 6.0, votes: 60, desc: 'Нові мешканці чують дивні звуки вночі.' },
    { id: 11, title: 'Пригоди Мурка', genre: 'Анімація', year: 2024, rating: 7.9, votes: 140, desc: 'Кіт-мандрівник рятує рідне місто.' },
    { id: 12, title: 'Країна лісових друзів', genre: 'Анімація', year: 2020, rating: 7.3, votes: 85, desc: 'Звірята готуються до великого свята.' },
    { id: 13, title: 'Орбіта', genre: 'Фантастика', year: 2025, rating: 8.0, votes: 65, desc: 'Перша місія до станції на орбіті Юпітера.' },
    { id: 14, title: 'Квиток в один бік', genre: 'Драма', year: 2017, rating: 7.6, votes: 130, desc: 'Чоловік їде в невідоме місто, щоб почати життя заново.' },
  ];
  const GENRES = ['Усі', ...new Set(MOVIES.map((m) => m.genre))];
  const PER_PAGE = 6;
  const byId = (id) => MOVIES.find((m) => m.id === Number(id));

  function reducer(state, action) {
    if (action.type === 'ADD_REVIEW') return { ...state, reviews: [...state.reviews, action.review] };
    return state;
  }

  // Середній рейтинг = базовий рейтинг із врахуванням оцінок користувачів
  function avgRating(movie, reviews) {
    const mine = reviews.filter((r) => r.movieId === movie.id);
    const total = movie.rating * movie.votes + mine.reduce((a, r) => a + r.rating, 0);
    return total / (movie.votes + mine.length);
  }

  class CatalogView extends Component {
    constructor(props) { super(props, { genre: 'Усі', page: 1 }); }
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const { reviews } = ctx.store.getState();
      const list = MOVIES.filter((m) => this.state.genre === 'Усі' || m.genre === this.state.genre);
      const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
      const page = Math.min(this.state.page, pages);
      const slice = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

      return ui.page('Каталог фільмів',
        h('div', { class: 'row' }, GENRES.map((g) => h('button', { class: 'ghost' + (g === this.state.genre ? ' active' : ''), onclick: () => this.setState({ genre: g, page: 1 }) }, g))),
        h('div', { class: 'grid' }, slice.map((m) => h('div', { class: 'card' },
          h('span', { class: 'tag' }, `${m.genre} • ${m.year}`),
          h('h3', {}, ctx.link(`/movie/${m.id}`, m.title)),
          h('p', { class: 'muted' }, m.desc),
          h('strong', {}, `${ui.stars(avgRating(m, reviews))} ${avgRating(m, reviews).toFixed(1)}`)))),
        h('div', { class: 'pager' },
          h('button', { disabled: page <= 1, onclick: () => this.setState({ page: page - 1 }) }, '← Назад'),
          h('span', {}, `Сторінка ${page} з ${pages}`),
          h('button', { disabled: page >= pages, onclick: () => this.setState({ page: page + 1 }) }, 'Вперед →')));
    }
  }

  class MovieView extends Component {
    constructor(props) { super(props, { rating: 8, text: '', author: '', error: '' }); }
    onMount() { this.subscribe(this.props.ctx.store); }

    submit(e) {
      e.preventDefault();
      const { author, text, rating } = this.state;
      if (author.trim().length < 2 || text.trim().length < 5) {
        return this.setState({ error: 'Вкажіть ім’я (від 2 символів) та відгук (від 5 символів).' });
      }
      this.state = { ...this.state, text: '', error: '' };
      this.props.ctx.store.dispatch({ type: 'ADD_REVIEW', review: { id: ui.uid(), movieId: Number(this.props.id), author: author.trim(), text: text.trim(), rating: Number(rating) } });
      return undefined;
    }

    render() {
      const { ctx, id } = this.props;
      const movie = byId(id);
      if (!movie) return ui.page('Фільм не знайдено', ctx.link('/', '← До каталогу'));
      const { reviews } = ctx.store.getState();
      const mine = reviews.filter((r) => r.movieId === movie.id);
      const avg = avgRating(movie, reviews);

      return ui.page(movie.title,
        h('span', { class: 'tag' }, `${movie.genre} • ${movie.year}`), h('p', {}, movie.desc),
        h('p', {}, h('strong', {}, `Рейтинг: ${ui.stars(avg)} ${avg.toFixed(1)}`), h('span', { class: 'muted' }, ` (${movie.votes + mine.length} оцінок)`)),
        h('h3', {}, `Відгуки (${mine.length})`),
        mine.length ? mine.map((r) => h('div', { class: 'comment' }, h('strong', {}, r.author), ` — ${r.rating}/10`, h('p', {}, r.text))) : ui.empty('Відгуків ще немає'),
        h('form', { class: 'form', onsubmit: (e) => this.submit(e) },
          h('input', { name: 'author', placeholder: 'Ваше ім’я', maxlength: 40, value: this.state.author, oninput: (e) => { this.state.author = e.target.value; } }),
          ui.field('Оцінка', h('select', { name: 'rating', value: String(this.state.rating), onchange: (e) => { this.state.rating = e.target.value; } },
            Array.from({ length: 10 }, (_, i) => h('option', { value: String(10 - i) }, String(10 - i))))),
          h('textarea', { name: 'text', rows: 3, placeholder: 'Ваш відгук', maxlength: 400, value: this.state.text, oninput: (e) => { this.state.text = e.target.value; } }),
          this.state.error && h('p', { class: 'error' }, this.state.error),
          h('button', { type: 'submit' }, 'Залишити відгук')),
        ctx.link('/', '← До каталогу'));
    }
  }

  SPA.apps['9'] = {
    title: '9. Онлайн-кінотеатр',
    description: 'Фільми за жанрами, пагінація, рейтинг та відгуки глядачів.',
    nav: [['/', 'Каталог']],
    createStore: () => createStore(reducer, { reviews: [] }, { key: 'lab5:cinema' }),
    routes: [
      { path: '/', view: (p, ctx) => new CatalogView({ ctx }) },
      { path: '/movie/:id', view: (p, ctx) => new MovieView({ ctx, id: p.id }) },
    ],
  };
})();
