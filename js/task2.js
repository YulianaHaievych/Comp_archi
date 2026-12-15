(function () {
  'use strict';

  const ROWS_COUNT = 2000;

  const tbody = document.getElementById('benchmark-tbody');
  const resultDirect = document.getElementById('result-direct');
  const resultFragment = document.getElementById('result-fragment');

  const btnDirect = document.getElementById('run-direct');
  const btnFragment = document.getElementById('run-fragment');
  const btnClear = document.getElementById('clear-table');

  function generateData(count) {
    const data = [];
    for (let i = 1; i <= count; i++) {
      data.push({
        index: i,
        name: `Запис №${i}`,
        value: Math.round(Math.random() * 10000),
      });
    }
    return data;
  }

  function createRow(item) {
    const tr = document.createElement('tr');

    const tdIndex = document.createElement('td');
    tdIndex.textContent = item.index;

    const tdName = document.createElement('td');
    tdName.textContent = item.name;

    const tdValue = document.createElement('td');
    tdValue.textContent = item.value;

    tr.appendChild(tdIndex);
    tr.appendChild(tdName);
    tr.appendChild(tdValue);

    return tr;
  }

  function clearTable() {
    tbody.textContent = '';
  }

  function runDirect() {
    clearTable();
    const label = 'Варіант А (пряма вставка 2000 записів)';
    const start = performance.now();
    console.time(label);

    const data = generateData(ROWS_COUNT);
    for (let i = 0; i < data.length; i++) {
      tbody.appendChild(createRow(data[i]));
      // Читання геометричної властивості демонструє вартість кожного Reflow
      void tbody.offsetHeight;
    }

    console.timeEnd(label);
    const duration = (performance.now() - start).toFixed(2);

    resultDirect.textContent = `Варіант А (пряма вставка): ${duration} мс`;
    console.log(`[Варіант А] Пряма вставка ${ROWS_COUNT} записів: ${duration} мс`);
  }

  function runFragment() {
    clearTable();
    const label = 'Варіант Б (DocumentFragment 2000 записів)';
    const start = performance.now();
    console.time(label);

    const data = generateData(ROWS_COUNT);
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < data.length; i++) {
      fragment.appendChild(createRow(data[i]));
    }
    tbody.appendChild(fragment);
    void tbody.offsetHeight;

    console.timeEnd(label);
    const duration = (performance.now() - start).toFixed(2);

    resultFragment.textContent = `Варіант Б (DocumentFragment): ${duration} мс`;
    console.log(`[Варіант Б] DocumentFragment ${ROWS_COUNT} записів: ${duration} мс`);
  }

  btnDirect.addEventListener('click', runDirect);
  btnFragment.addEventListener('click', runFragment);
  btnClear.addEventListener('click', clearTable);
})();
