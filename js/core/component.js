/**
 * Component — базовий клас компонента.
 *   props  — незмінна конфігурація, яку передає батько (зверху вниз);
 *   state  — локальний стан, змінюється лише через setState() і запускає повторний рендер.
 */
(function (global) {
  'use strict';

  class Component {
    constructor(props = {}, initialState = {}) {
      this.props = props;
      this.state = initialState;
      this.el = null;
      this.destroyed = false;
      this._cleanups = [];
      this._childMap = new Map(); // дочірні компоненти, збережені між рендерами
      this._childIndex = 0;
      this._childUsed = new Set();
    }

    // Має повернути DOM-вузол
    render() {
      throw new Error('render() має бути реалізований');
    }

    onMount() {}
    onUnmount() {}

    setState(patch) {
      if (this.destroyed) return;
      const next = typeof patch === 'function' ? patch(this.state) : patch;
      this.state = { ...this.state, ...next };
      this.update();
    }

    update() {
      if (this.destroyed || !this.el) return;

      // зберігаємо фокус і позицію курсору в полях введення
      const active = document.activeElement;
      let focus = null;
      if (active && active.name && this.el.contains(active)) {
        focus = { name: active.name, start: active.selectionStart, end: active.selectionEnd };
      }

      const next = this._renderTracked();
      this.el.replaceWith(next);
      this.el = next;

      if (focus) {
        const target = next.querySelector(`[name="${focus.name}"]`);
        if (target) {
          target.focus();
          try { target.setSelectionRange(focus.start, focus.end); } catch (e) { /* не текстове поле */ }
        }
      }
    }

    // render() + облік використаних дочірніх компонентів (невикористані знищуються)
    _renderTracked() {
      this._childIndex = 0;
      this._childUsed = new Set();
      const node = this.render();
      for (const [id, instance] of this._childMap) {
        if (!this._childUsed.has(id)) {
          instance.destroy();
          this._childMap.delete(id);
        }
      }
      return node;
    }

    mount(parent) {
      this.el = this._renderTracked();
      parent.appendChild(this.el);
      this.onMount();
      return this;
    }

    /**
     * Вкладений компонент. Екземпляр зберігається між рендерами батька (за класом і ключем),
     * тому його локальний state не скидається; оновлюються лише props.
     */
    child(ComponentClass, props, key) {
      const id = `${ComponentClass.name}:${key !== undefined ? key : this._childIndex++}`;
      let instance = this._childMap.get(id);
      const isNew = !instance || instance.constructor !== ComponentClass;

      if (isNew) {
        if (instance) instance.destroy();
        instance = new ComponentClass(props);
        this._childMap.set(id, instance);
      } else {
        instance.props = { ...instance.props, ...props };
      }
      this._childUsed.add(id);
      instance.el = instance._renderTracked();
      if (isNew) instance.onMount();
      return instance.el;
    }

    subscribe(store) {
      this._cleanups.push(store.subscribe(() => this.update()));
    }

    interval(fn, ms) {
      const id = setInterval(fn, ms);
      this._cleanups.push(() => clearInterval(id));
      return id;
    }

    timeout(fn, ms) {
      const id = setTimeout(fn, ms);
      this._cleanups.push(() => clearTimeout(id));
      return id;
    }

    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      this._childMap.forEach((c) => c.destroy());
      this._childMap.clear();
      this.onUnmount();
      this._cleanups.forEach((fn) => fn());
      this._cleanups = [];
      if (this.el) this.el.remove();
    }
  }

  global.SPA.Component = Component;
})(window);
