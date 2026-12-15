/** Варіант 3: Музичний плеєр. Треки синтезуються через Web Audio API (без зовнішніх файлів). */
(function () {
  'use strict';

  const { h, Component, createStore, ui } = SPA;

  const TRACKS = [
    { id: 1, title: 'Sunrise Loop', artist: 'Synth Lab', wave: 'triangle', base: 261.63, step: 0.28, pattern: [0, 4, 7, 12, 7, 4, 0, null, 2, 5, 9, 14, 9, 5, 2, null, 4, 7, 11, 16, 11, 7, 4, 0] },
    { id: 2, title: 'Night Drive', artist: 'Neon Waves', wave: 'sawtooth', base: 196, step: 0.22, pattern: [0, 0, 7, 7, 5, 5, 3, 3, 0, 0, 7, 7, 10, 10, 8, 8, 5, 5, 3, 3, 2, 2, 0, null] },
    { id: 3, title: 'Calm Water', artist: 'Ambient Co.', wave: 'sine', base: 220, step: 0.4, pattern: [0, 3, 7, 10, 12, 10, 7, 3, 0, null, 5, 8, 12, 15, 12, 8, 5, null] },
    { id: 4, title: 'Pixel Party', artist: '8-Bit Crew', wave: 'square', base: 329.63, step: 0.16, pattern: [0, 12, 0, 12, 7, 19, 7, 19, 5, 17, 5, 17, 4, 16, 4, 16, 0, 4, 7, 12, 16, 19, 24, null] },
    { id: 5, title: 'Slow Motion', artist: 'Lo-Fi Kid', wave: 'triangle', base: 174.61, step: 0.5, pattern: [0, null, 3, null, 7, null, 5, null, 3, null, 0, null, -2, null, 0, null] },
    { id: 6, title: 'Final Boss', artist: 'Chiptune Hero', wave: 'sawtooth', base: 146.83, step: 0.14, pattern: [0, 0, 12, 0, 0, 12, 0, 0, 10, 10, 10, 8, 8, 7, 7, 3, 0, 0, 12, 0, 0, 12, 15, 14] },
  ];
  const byId = (id) => TRACKS.find((t) => t.id === id);

  const Engine = {
    ctx: null, osc: null, startAt: 0, duration: 1,
    play(track, onEnd) {
      this.stop();
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = this.ctx || new AC();
      if (this.ctx.resume) this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = track.wave;
      gain.gain.value = 0.12;
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      const t0 = this.ctx.currentTime + 0.05;
      track.pattern.forEach((n, i) => {
        osc.frequency.setValueAtTime(n === null ? 0.001 : track.base * Math.pow(2, n / 12), t0 + i * track.step);
      });
      this.duration = track.pattern.length * track.step;
      this.startAt = t0;
      osc.start(t0);
      osc.stop(t0 + this.duration);
      osc.onended = () => { if (this.osc === osc) { this.osc = null; onEnd(); } };
      this.osc = osc;
      return true;
    },
    stop() {
      if (!this.osc) return;
      const o = this.osc;
      this.osc = null;
      o.onended = null;
      try { o.stop(); } catch (e) { /* вже зупинено */ }
    },
    progress() {
      return this.osc ? Math.min(1, Math.max(0, (this.ctx.currentTime - this.startAt) / this.duration)) : 0;
    },
  };

  function reducer(state, action) {
    switch (action.type) {
      case 'PLAY': return { ...state, currentId: action.id, playing: true };
      case 'PAUSE': return { ...state, playing: false };
      case 'TOGGLE_FAV': {
        const has = state.favorites.includes(action.id);
        return { ...state, favorites: has ? state.favorites.filter((x) => x !== action.id) : [...state.favorites, action.id] };
      }
      default: return state;
    }
  }

  function playTrack(store, id) {
    const track = byId(id);
    const ok = Engine.play(track, () => {
      const next = TRACKS[(TRACKS.findIndex((t) => t.id === id) + 1) % TRACKS.length];
      playTrack(store, next.id);
    });
    if (ok) store.dispatch({ type: 'PLAY', id });
  }

  function toggle(store, id) {
    const { currentId, playing } = store.getState();
    if (currentId === id && playing) { Engine.stop(); store.dispatch({ type: 'PAUSE' }); } else playTrack(store, id);
  }

  class NowPlaying extends Component {
    constructor(props) { super(props, { p: 0 }); }
    onMount() { this.interval(() => this.setState({ p: Engine.progress() }), 250); }

    render() {
      const { store } = this.props;
      const { currentId, playing } = store.getState();
      const t = byId(currentId);
      return h('div', { class: 'now-playing' },
        t ? [h('strong', {}, `${playing ? '▶' : '⏸'} ${t.title}`), ` — ${t.artist}`,
          h('div', { class: 'progress' }, h('div', { style: { width: `${this.state.p * 100}%` } }))]
          : 'Оберіть трек для відтворення');
    }
  }

  class PlaylistView extends Component {
    onMount() { this.subscribe(this.props.ctx.store); }

    render() {
      const { ctx, onlyFavorites } = this.props;
      const store = ctx.store;
      const s = store.getState();
      const list = TRACKS.filter((t) => !onlyFavorites || s.favorites.includes(t.id));

      return ui.page(onlyFavorites ? 'Улюблені треки' : 'Плейлист',
        this.child(NowPlaying, { store }),
        list.length ? list.map((t) => h('div', { class: 'track' + (t.id === s.currentId ? ' current' : '') },
          h('button', { class: 'icon', onclick: () => toggle(store, t.id) }, t.id === s.currentId && s.playing ? '⏸' : '▶'),
          h('div', { class: 'info' }, h('strong', {}, t.title), h('div', { class: 'muted' }, t.artist)),
          h('button', { class: 'fav', title: 'Улюблене', onclick: () => store.dispatch({ type: 'TOGGLE_FAV', id: t.id }) },
            s.favorites.includes(t.id) ? '♥' : '♡')))
          : ui.empty('Ще немає улюблених треків — натисніть ♡ у плейлисті.'));
    }
  }

  SPA.apps['3'] = {
    title: '3. Музичний плеєр',
    description: 'Плейлист, відтворення (Web Audio API) та збереження улюблених треків у Store.',
    nav: [['/', 'Плейлист'], ['/favorites', 'Улюблені']],
    badges: { '/favorites': (s) => s.favorites.length || null },
    createStore(ctx) {
      ctx.onTeardown(() => Engine.stop());
      return createStore(reducer, { favorites: [], currentId: null, playing: false }, { key: 'lab5:music', pick: ['favorites'] });
    },
    routes: [
      { path: '/', view: (p, ctx) => new PlaylistView({ ctx }) },
      { path: '/favorites', view: (p, ctx) => new PlaylistView({ ctx, onlyFavorites: true }) },
    ],
  };
})();
