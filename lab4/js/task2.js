(function () {
  'use strict';

  const API_URL = 'https://jsonplaceholder.typicode.com/users';
  const logBox = document.getElementById('task2-log');
  const btnOk = document.getElementById('run-fetch-ok');
  const btnBad = document.getElementById('run-fetch-404');

  let logCleared = false;
  function log(message, data, isError) {
    (isError ? console.error : console.log)(message, data !== undefined ? data : '');
    if (!logCleared) {
      logBox.textContent = '';
      logCleared = true;
    }
    logBox.textContent += `[${new Date().toLocaleTimeString()}] ${message}\n`;
    logBox.scrollTop = logBox.scrollHeight;
  }

  // Асинхронний REST API клієнт: fetch + async/await + try...catch...finally
  async function fetchUsersList(url = API_URL) {
    try {
      log('Ініціалізація мережевого запиту...');
      const response = await fetch(url);

      // Перевірка HTTP статусу (200-299)
      if (!response.ok) {
        throw new Error(`HTTP помилка! Статус: ${response.status}`);
      }

      const users = await response.json();
      log(`Успішно отримано ${users.length} користувачів:`, users);
      return users;
    } catch (error) {
      log(`Критична помилка завантаження даних: ${error.message}`, undefined, true);
      throw error;
    } finally {
      log('Операція мережевого запиту завершена.');
    }
  }

  async function run(url, button) {
    button.disabled = true;
    try {
      await fetchUsersList(url);
    } catch (e) {
      /* помилку вже залоговано у fetchUsersList */
    } finally {
      button.disabled = false;
    }
  }

  btnOk.addEventListener('click', () => run(API_URL, btnOk));
  btnBad.addEventListener('click', () => run(`${API_URL}/9999`, btnBad)); // 404

  window.fetchUsersList = fetchUsersList;
})();
