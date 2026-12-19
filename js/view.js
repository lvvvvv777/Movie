/**
 * view.js — представление (View).
 * Все операции с DOM. Данные пользователя вставляются через textContent,
 * а не innerHTML, что исключает XSS-внедрение.
 */
(function (global) {
  'use strict';

  const Model = global.MovieApp.Model;

  /** Оттенок «постера» для каждого жанра. */
  const GENRE_HUE = {
    'Драма': 262, 'Комедия': 38, 'Боевик': 8, 'Фантастика': 200, 'Триллер': 150,
    'Мелодрама': 330, 'Ужасы': 350, 'Мультфильм': 170, 'Криминал': 20, 'Приключения': 100
  };

  /** Создаёт элемент: el('div', {class: 'x', 'data-id': 1}, ['текст', child]). */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  /** Класс цветовой индикации рейтинга. */
  function ratingClass(rating) {
    if (rating >= 8) return 'rating--high';
    if (rating >= 6) return 'rating--mid';
    if (rating > 0) return 'rating--low';
    return 'rating--none';
  }

  function initials(title) {
    const all = title.split(/\s+/).filter(Boolean);
    const long = all.filter(function (w) { return w.length > 2; }); // пропускаем «из», «на», «и»
    const words = long.length ? long : all;
    return (words[0][0] + (words[1] ? words[1][0] : '')).toUpperCase();
  }

  function formatRating(r) { return r > 0 ? r.toFixed(1) : '—'; }

  /** Карточка одного фильма. */
  function createCard(movie) {
    const hue = GENRE_HUE[movie.genre] || 250;
    const poster = el('div', { class: 'poster' }, [
      el('span', { class: 'poster__initials', text: initials(movie.title) }),
      el('span', { class: 'poster__year', text: String(movie.year) })
    ]);
    poster.style.background =
      'linear-gradient(145deg, hsl(' + hue + ' 55% 34%), hsl(' + ((hue + 40) % 360) + ' 60% 14%))';

    const badge = el('span', { class: 'rating ' + ratingClass(movie.rating), text: formatRating(movie.rating) });
    poster.appendChild(badge);

    const body = el('div', { class: 'card__body' }, [
      el('h3', { class: 'card__title', text: movie.title }),
      el('p', { class: 'card__meta', text: movie.genre + ' · ' + movie.director }),
      el('p', { class: 'card__desc', text: movie.description || 'Описание отсутствует.' }),
      el('div', { class: 'card__footer' }, [
        el('span', { class: 'status status--' + movie.status, text: Model.STATUSES[movie.status] }),
        el('div', { class: 'card__actions' }, [
          el('button', { type: 'button', class: 'btn btn--ghost', 'data-action': 'edit', 'data-id': movie.id,
                         'aria-label': 'Редактировать «' + movie.title + '»', text: 'Изменить' }),
          el('button', { type: 'button', class: 'btn btn--ghost btn--danger', 'data-action': 'delete', 'data-id': movie.id,
                         'aria-label': 'Удалить «' + movie.title + '»', text: 'Удалить' })
        ])
      ])
    ]);

    return el('article', { class: 'card', 'data-id': movie.id }, [poster, body]);
  }

  /** Отрисовывает список карточек (или пустое состояние). */
  function renderList(container, emptyNode, movies) {
    container.textContent = '';
    emptyNode.hidden = movies.length > 0;
    const fragment = document.createDocumentFragment();
    movies.forEach(function (m) { fragment.appendChild(createCard(m)); });
    container.appendChild(fragment);
  }

  /** Счётчики. */
  function renderStats(stats) {
    document.getElementById('stat-total').textContent = stats.total;
    document.getElementById('stat-watched').textContent = stats.watched;
    document.getElementById('stat-planned').textContent = stats.planned;
    document.getElementById('stat-rating').textContent = stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '—';
  }

  function renderResultInfo(shown, total) {
    document.getElementById('result-info').textContent = 'Показано ' + shown + ' из ' + total;
  }

  /** Заполняет выпадающие списки жанров и статусов. */
  function fillSelects() {
    const genreOptions = Model.GENRES.map(function (g) { return el('option', { value: g, text: g }); });
    const statusOptions = Object.keys(Model.STATUSES).map(function (k) {
      return el('option', { value: k, text: Model.STATUSES[k] });
    });
    const filterGenre = document.getElementById('filter-genre');
    const filterStatus = document.getElementById('filter-status');
    genreOptions.forEach(function (o) { filterGenre.appendChild(o.cloneNode(true)); });
    statusOptions.forEach(function (o) { filterStatus.appendChild(o.cloneNode(true)); });
    const formGenre = document.getElementById('f-genre');
    const formStatus = document.getElementById('f-status');
    genreOptions.forEach(function (o) { formGenre.appendChild(o.cloneNode(true)); });
    statusOptions.forEach(function (o) { formStatus.appendChild(o.cloneNode(true)); });
  }

  const FIELDS = ['title', 'year', 'genre', 'director', 'rating', 'status', 'description'];

  function clearErrors() {
    FIELDS.forEach(function (f) {
      const err = document.getElementById('e-' + f);
      if (err) err.textContent = '';
      const input = document.getElementById('f-' + f);
      if (input) input.removeAttribute('aria-invalid');
    });
  }

  /** Показывает ошибки валидации под полями формы. */
  function showErrors(errors) {
    clearErrors();
    let first = null;
    FIELDS.forEach(function (f) {
      if (errors[f]) {
        document.getElementById('e-' + f).textContent = errors[f];
        const input = document.getElementById('f-' + f);
        input.setAttribute('aria-invalid', 'true');
        if (!first) first = input;
      }
    });
    if (first) first.focus();
  }

  /** Открывает форму: пустую (добавление) или заполненную (редактирование). */
  function openForm(movie) {
    const form = document.getElementById('movie-form');
    const dialog = document.getElementById('movie-dialog');
    form.reset();
    clearErrors();
    document.getElementById('dialog-title').textContent = movie ? 'Редактирование фильма' : 'Новый фильм';
    document.getElementById('f-id').value = movie ? movie.id : '';
    if (movie) {
      FIELDS.forEach(function (f) { document.getElementById('f-' + f).value = movie[f]; });
    } else {
      document.getElementById('f-status').value = 'planned';
      document.getElementById('f-rating').value = '0';
    }
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.getElementById('f-title').focus();
  }

  function closeForm() {
    const dialog = document.getElementById('movie-dialog');
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  /** Считывает значения формы. */
  function readForm() {
    const data = {};
    FIELDS.forEach(function (f) { data[f] = document.getElementById('f-' + f).value; });
    const id = document.getElementById('f-id').value;
    return { id: id === '' ? null : Number(id), data: data };
  }

  let toastTimer = null;
  /** Всплывающее уведомление. */
  function toast(message, isError) {
    const node = document.getElementById('toast');
    node.textContent = message;
    node.className = 'toast toast--show' + (isError ? ' toast--error' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.className = 'toast'; }, 4000);
  }

  global.MovieApp.View = {
    renderList: renderList, renderStats: renderStats, renderResultInfo: renderResultInfo,
    fillSelects: fillSelects, openForm: openForm, closeForm: closeForm,
    readForm: readForm, showErrors: showErrors, toast: toast,
    createCard: createCard, ratingClass: ratingClass
  };
})(window);
