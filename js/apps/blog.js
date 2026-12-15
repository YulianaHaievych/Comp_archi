/** Варіант 6: Блог із коментарями (список, детальна сторінка, форма коментарів). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  const POSTS = [
    { id: 1, title: 'Що таке SPA і навіщо воно потрібне', date: '2026-10-02', excerpt: 'Односторінкові додатки завантажують один HTML і оновлюють вміст динамічно.', body: 'SPA не перезавантажує сторінку при переході між розділами. Це дає швидший відгук інтерфейсу, але вимагає клієнтського роутингу та продуманого управління станом.' },
    { id: 2, title: 'History API на практиці', date: '2026-10-15', excerpt: 'pushState, replaceState та popstate — основа клієнтського роутера.', body: 'Метод pushState змінює URL без запиту до сервера, а подія popstate дозволяє відреагувати на кнопки «Назад» і «Вперед».' },
    { id: 3, title: 'Props і State: у чому різниця', date: '2026-11-03', excerpt: 'Props передаються зверху вниз, State належить самому компоненту.', body: 'Props — це конфігурація компонента, яку він не змінює. State — внутрішні дані, зміна яких запускає повторний рендер.' },
    { id: 4, title: 'Односпрямований потік даних', date: '2026-11-20', excerpt: 'Чому Store робить додаток передбачуваним.', body: 'Дія (action) → редюсер → новий стан → оновлення інтерфейсу. Такий цикл спрощує налагодження і відстеження змін.' },
  ];
  const byId = (id) => POSTS.find((p) => p.id === Number(id));

  function reducer(state, action) {
    if (action.type === 'ADD_COMMENT') {
      const list = state.comments[action.postId] || [];
      return { ...state, comments: { ...state.comments, [action.postId]: [...list, action.comment] } };
    }
    return state;
  }

  class PostsView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx } = this.props;
      const { comments } = ctx.store.getState();
      return ui.page('Статті', POSTS.map((p) => h('article', { class: 'post' },
        h('h3', {}, ctx.link(`/post/${p.id}`, p.title)),
        h('p', { class: 'muted' }, `${p.date} • коментарів: ${(comments[p.id] || []).length}`),
        h('p', {}, p.excerpt))));
    }
  }

  class PostView extends Component {
    constructor(props) { super(props, { author: '', text: '', error: '' }); }
    onMount() { this.subscribe(this.props.ctx.store); }

    submit(e) {
      e.preventDefault();
      const author = this.state.author.trim();
      const text = this.state.text.trim();
      if (author.length < 2) return this.setState({ error: 'Ім’я має містити щонайменше 2 символи.' });
      if (text.length < 5) return this.setState({ error: 'Коментар має містити щонайменше 5 символів.' });
      this.state = { ...this.state, text: '', error: '' }; // очищаємо до dispatch, бо він запускає рендер
      this.props.ctx.store.dispatch({
        type: 'ADD_COMMENT', postId: this.props.id,
        comment: { id: ui.uid(), author, text, date: new Date().toLocaleString('uk-UA') },
      });
      return undefined;
    }

    render() {
      const { ctx, id } = this.props;
      const post = byId(id);
      if (!post) return ui.page('Статтю не знайдено', ctx.link('/', '← До списку'));
      const list = ctx.store.getState().comments[post.id] || [];

      return ui.page(post.title,
        h('p', { class: 'muted' }, post.date), h('p', {}, post.body),
        h('h3', {}, `Коментарі (${list.length})`),
        list.length ? list.map((c) => h('div', { class: 'comment' }, h('strong', {}, c.author), h('span', { class: 'muted' }, ` • ${c.date}`), h('p', {}, c.text)))
          : ui.empty('Коментарів ще немає. Будьте першим!'),
        h('form', { class: 'form', onsubmit: (e) => this.submit(e) },
          h('input', { name: 'author', placeholder: 'Ваше ім’я', maxlength: 40, value: this.state.author, oninput: (e) => { this.state.author = e.target.value; } }),
          h('textarea', { name: 'text', rows: 3, placeholder: 'Ваш коментар', maxlength: 500, value: this.state.text, oninput: (e) => { this.state.text = e.target.value; } }),
          this.state.error && h('p', { class: 'error' }, this.state.error),
          h('button', { type: 'submit' }, 'Додати коментар')),
        ctx.link('/', '← До списку статей'));
    }
  }

  SPA.apps['6'] = {
    title: '6. Блог з коментарями',
    description: 'Список статей, детальний перегляд, форма коментарів із валідацією.',
    nav: [['/', 'Статті']],
    createStore: () => createStore(reducer, { comments: {} }, { key: 'lab5:blog' }),
    routes: [
      { path: '/', view: (p, ctx) => new PostsView({ ctx }) },
      { path: '/post/:id', view: (p, ctx) => new PostView({ ctx, id: p.id }) },
    ],
  };
})();
