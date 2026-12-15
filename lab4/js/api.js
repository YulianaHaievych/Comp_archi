(function (window) {
  'use strict';

  const BASE_URL = 'https://jsonplaceholder.typicode.com';

  /**
   * Універсальний fetch-клієнт: перевірка res.ok, таймаут через AbortController.
   */
  async function fetchJson(path, options = {}) {
    const { timeout = 10000, ...fetchOptions } = options;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(BASE_URL + path, { ...fetchOptions, signal: controller.signal });
      if (!response.ok) {
        throw new Error(`HTTP помилка! Статус: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Перевищено час очікування запиту (таймаут)');
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  /** Створює елемент; текст задається через textContent (захист від XSS). */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setStatus(box, text, type) {
    box.textContent = text;
    box.className = `status-box ${type}`;
  }

  function hideStatus(box) {
    box.textContent = '';
    box.className = 'status-box hidden';
  }

  window.App = { BASE_URL, fetchJson, el, setStatus, hideStatus };
})(window);
