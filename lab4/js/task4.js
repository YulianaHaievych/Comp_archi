(function () {
  'use strict';

  const { el, fetchJson, setStatus, hideStatus } = App;

  const selectEl = document.getElementById('variant-select');
  const loadBtn = document.getElementById('variant-load');
  const controlsBox = document.getElementById('variant-controls');
  const statusBox = document.getElementById('variant-status');
  const container = document.getElementById('variant-container');
  const footerBox = document.getElementById('variant-footer');

  let disposers = [];
  let ctx = null;

  function dispose() {
    disposers.forEach((fn) => fn());
    disposers = [];
  }

  function refresh() {
    const v = ctx.variant;
    const items = v.process(ctx.data, ctx.state);

    container.textContent = '';
    const fragment = document.createDocumentFragment();
    if (ctx.loaded && items.length === 0) {
      fragment.appendChild(el('p', 'empty-note', 'Нічого не знайдено.'));
    }
    items.forEach((item) => fragment.appendChild(v.card(item, ctx)));
    container.appendChild(fragment);

    footerBox.textContent = '';
    if (ctx.loaded && v.footer) footerBox.appendChild(v.footer(ctx));
  }

  async function load() {
    setStatus(statusBox, 'Завантаження даних... Зачекайте.', 'loading');
    container.textContent = '';
    footerBox.textContent = '';
    loadBtn.disabled = true;

    try {
      ctx.data = await fetchJson(ctx.variant.path);
      ctx.loaded = true;
      hideStatus(statusBox);
      refresh();
    } catch (err) {
      setStatus(statusBox, `Не вдалося завантажити дані: ${err.message}`, 'error');
    } finally {
      loadBtn.disabled = false;
    }
  }

  function mount(id) {
    dispose();
    const variant = Variants[id];

    ctx = {
      variant,
      data: [],
      loaded: false,
      state: {},
      container,
      statusBox,
      refresh,
      on(target, type, handler) {
        target.addEventListener(type, handler);
        disposers.push(() => target.removeEventListener(type, handler));
      },
      onDispose: (fn) => disposers.push(fn),
    };

    controlsBox.textContent = '';
    controlsBox.append(...variant.controls(ctx));
    if (variant.setup) variant.setup(ctx);

    container.textContent = '';
    footerBox.textContent = '';
    hideStatus(statusBox);
    load();
  }

  Object.keys(Variants).forEach((id) => {
    const option = el('option', '', Variants[id].title);
    option.value = id;
    selectEl.appendChild(option);
  });

  const fromUrl = new URLSearchParams(window.location.search).get('variant');
  if (fromUrl && Variants[fromUrl]) selectEl.value = fromUrl;

  selectEl.addEventListener('change', () => mount(selectEl.value));
  loadBtn.addEventListener('click', load);

  mount(selectEl.value);
})();
