/**
 * h(tag, props, ...children) — безпечне створення DOM-вузлів (без innerHTML).
 * Текст завжди вставляється як текстовий вузол, тому XSS неможливий.
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SVG_TAGS = new Set(['svg', 'g', 'path', 'circle', 'rect', 'line', 'text', 'polyline']);

  function h(tag, props, ...children) {
    const isSvg = SVG_TAGS.has(tag);
    const node = isSvg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
    let deferredValue;

    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue;

      if (key === 'class') node.setAttribute('class', value);
      else if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key === 'style' && typeof value === 'object') Object.assign(node.style, value);
      else if (key === 'value' && !isSvg) deferredValue = value; // після додавання <option>
      else if (!isSvg && key in node && key !== 'list') node[key] = value;
      else node.setAttribute(key, value === true ? '' : value);
    }

    const add = (child) => {
      if (child == null || child === false) return;
      if (Array.isArray(child)) child.forEach(add);
      else node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    };
    children.forEach(add);

    if (deferredValue !== undefined) node.value = deferredValue;
    return node;
  }

  global.SPA = global.SPA || { apps: {} };
  global.SPA.h = h;
})(window);
