/** Варіант 12: Соціальна стрічка (пости, лайки, нові публікації, фільтр за тегами). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  function reducer(state, action) {
    switch (action.type) {
      case 'ADD_POST': return { ...state, posts: [action.post, ...state.posts] };
      case 'TOGGLE_LIKE':
        return { ...state, posts: state.posts.map((p) => (p.id === action.id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p)) };
      case 'DELETE': return { ...state, posts: state.posts.filter((p) => p.id !== action.id) };
      default: return state;
    }
  }

  const parseTags = (raw) => [...new Set(raw.split(/[,\s#]+/).map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 5);

  class FeedView extends Component {
    constructor(props) { super(props, { author: '', text: '', tags: '', error: '' }); }
    onMount() { this.subscribe(this.props.ctx.store); }

    submit(e) {
      e.preventDefault();
      const { author, text, tags } = this.state;
      if (author.trim().length < 2) return this.setState({ error: 'Вкажіть ім’я (від 2 символів).' });
      if (text.trim().length < 3 || text.length > 280) return this.setState({ error: 'Текст допису: від 3 до 280 символів.' });
      this.state = { ...this.state, text: '', tags: '', error: '' };
      this.props.ctx.store.dispatch({
        type: 'ADD_POST', post: { id: ui.uid(), author: author.trim(), text: text.trim(), tags: parseTags(tags), likes: 0, liked: false, date: new Date().toLocaleString('uk-UA') },
      });
      return undefined;
    }

    render() {
      const { ctx, tag } = this.props;
      const { posts } = ctx.store.getState();
      const allTags = [...new Set(posts.flatMap((p) => p.tags))].sort();
      const shown = tag ? posts.filter((p) => p.tags.includes(tag)) : posts;

      return ui.page(tag ? `Стрічка: #${tag}` : 'Стрічка новин',
        h('form', { class: 'form', onsubmit: (e) => this.submit(e) },
          h('input', { name: 'author', placeholder: 'Ваше ім’я', maxlength: 40, value: this.state.author, oninput: (e) => { this.state.author = e.target.value; } }),
          h('textarea', { name: 'text', rows: 3, placeholder: 'Що нового?', maxlength: 280, value: this.state.text, oninput: (e) => { this.state.text = e.target.value; } }),
          h('input', { name: 'tags', placeholder: 'Теги через кому: js, spa', value: this.state.tags, oninput: (e) => { this.state.tags = e.target.value; } }),
          this.state.error && h('p', { class: 'error' }, this.state.error),
          h('button', { type: 'submit' }, 'Опублікувати')),
        h('div', { class: 'row' },
          ctx.link('/', 'Усі', 'tag' + (tag ? '' : ' active')),
          allTags.map((t) => ctx.link(`/tag/${encodeURIComponent(t)}`, `#${t}`, 'tag' + (t === tag ? ' active' : '')))),
        shown.length ? shown.map((p) => h('article', { class: 'post' },
          h('strong', {}, p.author), h('span', { class: 'muted' }, ` • ${p.date}`),
          h('p', {}, p.text),
          h('div', { class: 'row' },
            p.tags.map((t) => ctx.link(`/tag/${encodeURIComponent(t)}`, `#${t}`, 'tag')),
            h('button', { class: 'ghost icon' + (p.liked ? ' active' : ''), onclick: () => ctx.store.dispatch({ type: 'TOGGLE_LIKE', id: p.id }) }, `${p.liked ? '♥' : '♡'} ${p.likes}`),
            h('button', { class: 'danger icon', onclick: () => ctx.store.dispatch({ type: 'DELETE', id: p.id }) }, 'Видалити'))))
          : ui.empty('Дописів не знайдено'));
    }
  }

  SPA.apps['12'] = {
    title: '12. Соціальна стрічка',
    description: 'Пости, лайки, нові публікації та фільтрація за тегами (маршрут /tag/:tag).',
    nav: [['/', 'Стрічка']],
    createStore: () => createStore(reducer, {
      posts: [
        { id: 'p1', author: 'Олена', text: 'Щойно зробила свій перший SPA-роутер на History API!', tags: ['js', 'spa'], likes: 3, liked: false, date: '10.12.2026' },
        { id: 'p2', author: 'Максим', text: 'Store з редюсерами робить стан передбачуваним.', tags: ['store', 'js'], likes: 5, liked: false, date: '11.12.2026' },
        { id: 'p3', author: 'Ірина', text: 'Vite стартує майже миттєво — рекомендую спробувати.', tags: ['vite'], likes: 2, liked: false, date: '12.12.2026' },
      ],
    }, { key: 'lab5:feed' }),
    routes: [
      { path: '/', view: (p, ctx) => new FeedView({ ctx }) },
      { path: '/tag/:tag', view: (p, ctx) => new FeedView({ ctx, tag: p.tag }) },
    ],
  };
})();
