/**
 * Store — централізоване сховище стану (Unidirectional Data Flow):
 *   View --dispatch(action)--> Reducer --> нове State --> subscribers --> View
 * Reducer — чиста функція (state, action) => newState, стан не мутується.
 */
(function (global) {
  'use strict';

  function createStore(reducer, initialState, persist) {
    let state = initialState;

    if (persist) {
      try {
        const raw = localStorage.getItem(persist.key);
        if (raw) state = { ...initialState, ...JSON.parse(raw) };
      } catch (e) { /* localStorage недоступний */ }
    }

    const listeners = new Set();
    const history = []; // журнал дій (для демонстрації потоку даних)

    function save() {
      if (!persist) return;
      try {
        const data = persist.pick
          ? Object.fromEntries(persist.pick.map((k) => [k, state[k]]))
          : state;
        localStorage.setItem(persist.key, JSON.stringify(data));
      } catch (e) { /* ігноруємо */ }
    }

    return {
      getState: () => state,
      history,
      dispatch(action) {
        const prev = state;
        state = reducer(state, action);
        history.push(action);
        if (history.length > 20) history.shift();
        save();
        listeners.forEach((fn) => fn(state, action, prev));
        return action;
      },
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
    };
  }

  global.SPA.createStore = createStore;
})(window);
