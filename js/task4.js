(function () {
  'use strict';

  const container = document.getElementById('container');
  const log = document.getElementById('delegation-log');
  const facts = [
    'HTML — мова розмітки',
    'CSS — мова стилів',
    'JS — мова програмування',
    'DOM — об’єктна модель документа',
    'BOM — об’єктна модель браузера',
    'Event Delegation — один обробник на батьківський елемент',
    'DocumentFragment — оптимізація вставки вузлів',
    'History API — клієнтська навігація',
    'Reflow — перерахунок макета',
    'Repaint — перемалювання пікселів',
    'textContent — безпечний доступ до тексту',
    'preventDefault — скасування стандартної поведінки',
  ];

  function renderFacts() {
    const fragment = document.createDocumentFragment();
    facts.forEach((fact, i) => {
      const div = document.createElement('div');
      div.className = 'item';
      div.dataset.index = i;
      div.dataset.title = fact;

      const badge = document.createElement('span');
      badge.className = 'item-badge';
      badge.textContent = `#${i + 1}`;

      const text = document.createElement('span');
      text.className = 'item-text';
      text.textContent = fact;

      div.appendChild(badge);
      div.appendChild(text);
      fragment.appendChild(div);
    });
    container.appendChild(fragment);
  }

  container.addEventListener('click', (event) => {
    const item = event.target.closest('.item');
    if (!item || !container.contains(item)) return;

    container.querySelectorAll('.item.selected').forEach((el) => el.classList.remove('selected'));
    item.classList.add('selected');

    const title = item.dataset.title;
    log.textContent = `Останній клік: «${title}» (індекс ${item.dataset.index})`;
    console.log('Клік по картці:', title, 'target:', event.target);
  });

  renderFacts();
})();
