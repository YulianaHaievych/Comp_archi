

(function () {
  'use strict';

-
  let tasks = [];          
  let currentFilter = 'all';
  let nextId = 1;

 
  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const list = document.getElementById('task-list');
  const stats = document.getElementById('task-stats');
  const filterBtns = document.querySelectorAll('.filter-btn');


  function createTaskElement(task) {
    // <li>
    const li = document.createElement('li');
    li.dataset.id = task.id;
    if (task.done) li.classList.add('done');


    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', 'Позначити задачу виконаною');
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.text; 

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '✕';
    deleteBtn.setAttribute('aria-label', 'Видалити задачу');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);

    return li;
  }

  function render() {
    list.textContent = ''; 

    const filtered = tasks.filter((t) => {
      if (currentFilter === 'active') return !t.done;
      if (currentFilter === 'done') return t.done;
      return true;
    });

  
    const fragment = document.createDocumentFragment();
    filtered.forEach((task) => fragment.appendChild(createTaskElement(task)));
    list.appendChild(fragment);

   
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    stats.textContent = `Усього: ${total} | Виконано: ${done} | Активних: ${total - done}`;
  }


  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    tasks.push({ id: nextId++, text: trimmed, done: false });
    render();
  }

 
  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.done = !task.done;
      render();
    }
  }


  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    render();
  }


  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask(input.value);
    input.value = '';
    input.focus();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      render();
    });
  });


  render();
})();