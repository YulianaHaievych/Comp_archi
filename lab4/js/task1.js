(function () {
  'use strict';

  const output = document.getElementById('task1-output');
  const verdict = document.getElementById('task1-verdict');
  const runBtn = document.getElementById('run-eventloop');
  const EXPECTED = [1, 3, 6, 4, 5, 2];

  // Код із завдання; log — функція виводу (консоль + сторінка)
  function runEventLoopDemo(log) {
    return new Promise((resolve) => {
      log('1: Початок синхронного коду');

      setTimeout(() => {
        log('2: Macrotask (setTimeout 0ms)');
        resolve();
      }, 0);

      async function testAsync() {
        log('3: Синхронно всередині async функції');
        await Promise.resolve();
        log('4: Microtask (після await)');
      }
      testAsync();

      Promise.resolve().then(() => {
        log('5: Microtask (Promise.then)');
      });

      log('6: Кінець синхронного коду');
    });
  }

  runBtn.addEventListener('click', async () => {
    runBtn.disabled = true;
    output.textContent = '';
    verdict.textContent = '';
    verdict.className = 'verdict';

    const order = [];
    await runEventLoopDemo((message) => {
      console.log(message);
      order.push(parseInt(message, 10));
      output.appendChild(App.el('li', '', message));
    });

    const ok = order.join() === EXPECTED.join();
    verdict.textContent = `Фактичний порядок: ${order.join(' → ')} ${ok ? '✔ збігається з очікуваним' : '✘ не збігається'}`;
    verdict.classList.add(ok ? 'ok' : 'fail');
    runBtn.disabled = false;
  });
})();
