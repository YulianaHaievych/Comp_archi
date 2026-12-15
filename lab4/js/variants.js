/**
 * Індивідуальні варіанти 1–12 (JSONPlaceholder).
 * Опис варіанта: { title, path, controls(ctx), process(data, state), card(item), footer?(ctx) }
 *  - ctx.state    — стан елементів керування
 *  - ctx.refresh  — перемалювати список
 *  - ctx.data     — завантажені дані
 */
(function (window) {
  'use strict';

  const { el, fetchJson, setStatus } = App;

  function card(title, rows, className) {
    const c = el('div', 'card' + (className ? ' ' + className : ''));
    c.appendChild(el('h3', '', title));
    rows.forEach(([label, value]) => {
      const p = el('p');
      if (label) p.appendChild(el('strong', '', `${label}: `));
      p.appendChild(document.createTextNode(String(value)));
      c.appendChild(p);
    });
    return c;
  }

  function labeled(text, control) {
    const label = el('label');
    label.appendChild(document.createTextNode(text));
    label.appendChild(control);
    return label;
  }

  function textInput(placeholder, onInput) {
    const input = el('input');
    input.type = 'text';
    input.placeholder = placeholder;
    input.addEventListener('input', () => onInput(input.value));
    return input;
  }

  function select(options, onChange) {
    const s = el('select');
    options.forEach(([value, text]) => {
      const o = el('option', '', text);
      o.value = value;
      s.appendChild(o);
    });
    s.addEventListener('change', () => onChange(s.value));
    return s;
  }

  const norm = (s) => String(s).trim().toLowerCase();

  // Фото: картинка з запасним варіантом (via.placeholder.com у JSONPlaceholder нестабільний)
  function photoImage(src, alt) {
    const img = el('img');
    img.src = src;
    img.alt = alt;
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      img.replaceWith(el('div', 'photo-fallback', 'Зображення недоступне'));
    });
    return img;
  }

  const postCard = (p) => card(p.title, [['userId', p.userId], ['', p.body]]);
  const commentCard = (c) => card(c.name, [['Email', c.email], ['', c.body]]);
  const albumCard = (a) => card(a.title, [['Album ID', a.id], ['userId', a.userId]]);
  const todoCard = (t) => {
    const c = card(t.title, [['userId', t.userId]], t.completed ? 'done' : 'pending');
    c.appendChild(el('span', `badge ${t.completed ? 'done' : 'pending'}`, t.completed ? 'Completed' : 'Pending'));
    return c;
  };

  const variants = {
    1: {
      title: '1. /posts — пошук за заголовком',
      path: '/posts',
      controls(ctx) {
        ctx.state.q = '';
        return [textInput('Пошук за заголовком...', (v) => { ctx.state.q = v; ctx.refresh(); })];
      },
      process: (data, s) => data.filter((p) => norm(p.title).includes(norm(s.q))),
      card: postCard,
    },

    2: {
      title: '2. /comments — фільтр за email',
      path: '/comments',
      controls(ctx) {
        ctx.state.email = '';
        return [textInput('Email користувача...', (v) => { ctx.state.email = v; ctx.refresh(); })];
      },
      process: (data, s) => data.filter((c) => norm(c.email).includes(norm(s.email))),
      card: commentCard,
    },

    3: {
      title: '3. /albums — сортування A-Z / Z-A',
      path: '/albums',
      controls(ctx) {
        ctx.state.order = 'asc';
        return [labeled('Сортування: ', select(
          [['asc', 'A → Z'], ['desc', 'Z → A']],
          (v) => { ctx.state.order = v; ctx.refresh(); }
        ))];
      },
      process: (data, s) => {
        const sorted = [...data].sort((a, b) => a.title.localeCompare(b.title));
        return s.order === 'desc' ? sorted.reverse() : sorted;
      },
      card: albumCard,
    },

    4: {
      title: '4. /photos — галерея з мініатюрами',
      path: '/photos?_limit=100',
      controls: () => [],
      process: (data) => data,
      card(p) {
        const c = el('div', 'card photo');
        c.appendChild(photoImage(p.thumbnailUrl, p.title));
        c.appendChild(el('p', '', p.title));
        return c;
      },
    },

    5: {
      title: '5. /todos — фільтр Completed / Pending',
      path: '/todos',
      controls(ctx) {
        ctx.state.status = 'all';
        return [labeled('Стан: ', select(
          [['all', 'Усі'], ['completed', 'Completed'], ['pending', 'Pending']],
          (v) => { ctx.state.status = v; ctx.refresh(); }
        ))];
      },
      process: (data, s) => data.filter((t) =>
        s.status === 'all' || (s.status === 'completed' ? t.completed : !t.completed)),
      card: todoCard,
    },

    6: {
      title: '6. /users — пошук за містом або компанією',
      path: '/users',
      controls(ctx) {
        ctx.state.q = '';
        return [textInput('Місто або назва компанії...', (v) => { ctx.state.q = v; ctx.refresh(); })];
      },
      process: (data, s) => data.filter((u) =>
        norm(u.address.city).includes(norm(s.q)) || norm(u.company.name).includes(norm(s.q))),
      card: (u) => card(`${u.name} (@${u.username})`, [
        ['Email', u.email], ['Компанія', u.company.name], ['Місто', u.address.city],
      ]),
    },

    7: {
      title: '7. /posts — пагінація (по 5)',
      path: '/posts',
      controls(ctx) {
        ctx.state.page = 1;
        ctx.state.totalPages = 1;
        return [];
      },
      process(data, s) {
        const PAGE_SIZE = 5;
        s.totalPages = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
        s.page = Math.min(Math.max(1, s.page), s.totalPages);
        return data.slice((s.page - 1) * PAGE_SIZE, s.page * PAGE_SIZE);
      },
      card: postCard,
      footer(ctx) {
        const s = ctx.state;
        const prev = el('button', '', '← Назад');
        const next = el('button', '', 'Вперед →');
        prev.type = next.type = 'button';
        prev.disabled = s.page <= 1;
        next.disabled = s.page >= s.totalPages;
        prev.addEventListener('click', () => { s.page--; ctx.refresh(); });
        next.addEventListener('click', () => { s.page++; ctx.refresh(); });
        const info = el('span', '', `Сторінка ${s.page} з ${s.totalPages}`);
        const box = el('div');
        box.style.cssText = 'display:flex;gap:12px;align-items:center';
        box.append(prev, info, next);
        return box;
      },
    },

    8: {
      title: '8. /todos — підрахунок виконаних / невиконаних',
      path: '/todos',
      controls: () => [],
      process: (data) => data,
      card: todoCard,
      footer(ctx) {
        const done = ctx.data.filter((t) => t.completed).length;
        const total = ctx.data.length;
        return el('span', '', `Усього: ${total} | Виконано: ${done} | Невиконано: ${total - done}`);
      },
    },

    9: {
      title: '9. /comments — валідація довжини, виділення довгих',
      path: '/comments',
      controls(ctx) {
        ctx.state.limit = 120;
        const input = el('input');
        input.type = 'number';
        input.value = ctx.state.limit;
        const error = el('span', 'field-error');
        input.addEventListener('input', () => {
          const n = Number(input.value);
          if (!Number.isInteger(n) || n < 1 || n > 1000) {
            error.textContent = 'Введіть ціле число від 1 до 1000';
            return;
          }
          error.textContent = '';
          ctx.state.limit = n;
          ctx.refresh();
        });
        return [labeled('Довгий коментар, якщо символів більше ніж: ', input), error];
      },
      process: (data) => data,
      card(c, ctx) {
        const isLong = c.body.length > ctx.state.limit;
        return card(c.name, [['Email', c.email], ['Довжина', `${c.body.length} симв.`], ['', c.body]], isLong ? 'long' : '');
      },
      footer(ctx) {
        const longCount = ctx.data.filter((c) => c.body.length > ctx.state.limit).length;
        return el('span', '', `Довгих коментарів: ${longCount} з ${ctx.data.length}`);
      },
    },

    10: {
      title: '10. /albums — альбоми користувача за userId',
      path: '/albums',
      controls(ctx) {
        ctx.state.userId = '1';
        const opts = Array.from({ length: 10 }, (_, i) => [String(i + 1), `Користувач ${i + 1}`]);
        const s = select(opts, (v) => { ctx.state.userId = v; ctx.refresh(); });
        return [labeled('userId: ', s)];
      },
      process: (data, s) => data.filter((a) => String(a.userId) === s.userId),
      card: albumCard,
    },

    11: {
      title: '11. /photos — модальне вікно з повнорозмірним фото',
      path: '/photos?_limit=100',
      controls: () => [],
      process: (data) => data,
      card(p) {
        const c = el('div', 'card photo');
        c.dataset.id = p.id;
        c.appendChild(photoImage(p.thumbnailUrl, p.title));
        c.appendChild(el('p', '', p.title));
        return c;
      },
      setup(ctx) {
        const modal = el('div', 'modal hidden');
        const body = el('div', 'modal-body');
        const holder = el('div');
        const caption = el('p');
        const close = el('button', '', 'Закрити');
        close.type = 'button';
        body.append(holder, caption, close);
        modal.appendChild(body);
        document.body.appendChild(modal);
        ctx.onDispose(() => modal.remove());

        const hide = () => modal.classList.add('hidden');
        modal.addEventListener('click', (e) => { if (e.target === modal) hide(); });
        close.addEventListener('click', hide);
        ctx.on(document, 'keydown', (e) => { if (e.key === 'Escape') hide(); });

        // Делегування подій: один слухач на контейнері
        ctx.on(ctx.container, 'click', (e) => {
          const item = e.target.closest('.card.photo');
          if (!item) return;
          const photo = ctx.data.find((p) => String(p.id) === item.dataset.id);
          if (!photo) return;
          holder.textContent = '';
          holder.appendChild(photoImage(photo.url, photo.title));
          caption.textContent = photo.title;
          modal.classList.remove('hidden');
        });
      },
    },

    12: {
      title: '12. /posts — форма додавання нового поста (POST)',
      path: '/posts',
      controls(ctx) {
        const form = el('form');
        const title = el('input');
        title.placeholder = 'Заголовок поста';
        title.maxLength = 120;
        title.required = true;
        const body = el('textarea');
        body.placeholder = 'Текст поста';
        body.rows = 3;
        body.required = true;
        const submit = el('button', '', 'Створити пост');
        submit.type = 'submit';
        form.append(title, body, submit);

        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          submit.disabled = true;
          setStatus(ctx.statusBox, 'Надсилання POST-запиту...', 'loading');
          try {
            const created = await fetchJson('/posts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json; charset=UTF-8' },
              body: JSON.stringify({ title: title.value.trim(), body: body.value.trim(), userId: 1 }),
            });
            ctx.data.unshift(created); // JSONPlaceholder лише імітує збереження
            ctx.refresh();
            setStatus(ctx.statusBox, `Пост створено (id=${created.id}). Сервер імітує збереження, тому пост додано локально.`, 'success');
            form.reset();
          } catch (err) {
            setStatus(ctx.statusBox, `Не вдалося створити пост: ${err.message}`, 'error');
          } finally {
            submit.disabled = false;
          }
        });
        return [form];
      },
      process: (data) => data,
      card: postCard,
    },
  };

  window.Variants = variants;
})(window);
