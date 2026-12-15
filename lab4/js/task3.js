(function () {
  'use strict';

  const { el, fetchJson, setStatus, hideStatus } = App;

  const loadBtn = document.getElementById('loadBtn');
  const loadBadBtn = document.getElementById('loadBadBtn');
  const statusBox = document.getElementById('statusBox');
  const usersContainer = document.getElementById('usersContainer');

  function createUserCard(user) {
    const card = el('div', 'card');
    card.appendChild(el('h3', '', `${user.name} (@${user.username})`));

    [
      ['Email', user.email],
      ['Компанія', user.company.name],
      ['Місто', user.address.city],
    ].forEach(([label, value]) => {
      const p = el('p');
      p.appendChild(el('strong', '', `${label}: `));
      p.appendChild(document.createTextNode(value));
      card.appendChild(p);
    });
    return card;
  }

  async function renderUsersUI(path) {
    // LOADING
    setStatus(statusBox, 'Завантаження даних... Зачекайте.', 'loading');
    usersContainer.textContent = '';
    loadBtn.disabled = true;
    loadBadBtn.disabled = true;

    try {
      const users = await fetchJson(path);

      // SUCCESS
      hideStatus(statusBox);
      const fragment = document.createDocumentFragment();
      users.forEach((user) => fragment.appendChild(createUserCard(user)));
      usersContainer.appendChild(fragment);
    } catch (err) {
      // ERROR
      setStatus(statusBox, `Не вдалося завантажити дані: ${err.message}`, 'error');
    } finally {
      loadBtn.disabled = false;
      loadBadBtn.disabled = false;
    }
  }

  loadBtn.addEventListener('click', () => renderUsersUI('/users'));
  loadBadBtn.addEventListener('click', () => renderUsersUI('/users-not-found')); // 404 для демонстрації Error
})();
