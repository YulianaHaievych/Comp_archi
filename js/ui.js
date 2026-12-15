/** Спільні UI-утиліти та приклад універсального компонента списку (ListComponent). */
(function (global) {
  'use strict';

  const { h, Component } = global.SPA;

  let counter = 0;
  const uid = () => `${Date.now().toString(36)}${(counter++).toString(36)}`;
  const money = (n) => `${Math.round(n).toLocaleString('uk-UA')} ₴`;
  const today = () => new Date().toISOString().slice(0, 10);
  const page = (title, ...children) => h('section', { class: 'page' }, h('h2', {}, title), ...children);
  const empty = (text) => h('p', { class: 'empty' }, text);
  const field = (label, control) => h('label', { class: 'field' }, h('span', {}, label), control);
  const stars = (n) => '★'.repeat(Math.round(n / 2)) + '☆'.repeat(5 - Math.round(n / 2));

  /**
   * ListComponent — компонент списку.
   * PROPS (конфігурація від батька): title, items, getKey, getText, renderItem,
   *        searchable, selectable, onSelect, emptyText.
   * STATE (локальний): query — рядок пошуку, selectedKey — вибраний елемент.
   */
  class ListComponent extends Component {
    constructor(props) {
      super(
        {
          title: '', items: [], searchable: true, selectable: true, emptyText: 'Немає елементів',
          getKey: (i) => i.id, getText: (i) => String(i.title || i), renderItem: null, onSelect: null,
          ...props,
        },
        { query: '', selectedKey: null }
      );
    }

    render() {
      const { title, items, searchable, selectable, getKey, getText, renderItem, emptyText, onSelect } = this.props;
      const q = this.state.query.trim().toLowerCase();
      const shown = items.filter((i) => getText(i).toLowerCase().includes(q));

      return h('div', { class: 'list-component' },
        title && h('h3', {}, title),
        searchable && h('input', {
          type: 'search', name: 'q', placeholder: 'Пошук...', value: this.state.query,
          oninput: (e) => this.setState({ query: e.target.value }),
        }),
        h('ul', { class: 'list' },
          shown.length
            ? shown.map((item) => {
              const key = getKey(item);
              const selected = key === this.state.selectedKey;
              return h('li', {
                class: 'list-item' + (selected ? ' selected' : ''),
                onclick: selectable ? () => {
                  this.setState({ selectedKey: selected ? null : key });
                  if (onSelect) onSelect(selected ? null : item);
                } : null,
              }, renderItem ? renderItem(item) : getText(item));
            })
            : h('li', { class: 'empty' }, emptyText)),
        h('p', { class: 'muted' }, `Показано ${shown.length} з ${items.length}`)
      );
    }
  }

  global.SPA.ui = { uid, money, today, page, empty, field, stars, ListComponent };
})(window);
