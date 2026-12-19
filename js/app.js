/**
 * app.js — контроллер (Controller).
 * Связывает действия пользователя, бизнес-логику, хранилище и интерфейс.
 */
(function (global) {
  'use strict';

  const App = global.MovieApp;
  const Catalog = App.Catalog;
  const View = App.View;

  const state = { sortField: 'rating', sortDir: 'desc', genre: 'all', status: 'all', query: '' };
  const storage = App.Storage.createStorage();
  let catalog;

  /** Сохраняет данные и сообщает пользователю, если не удалось. */
  function persist() {
    const result = storage.save(catalog.getAll());
    if (!result.ok) {
      const text = result.error === 'quota'
        ? 'Хранилище браузера переполнено — изменения не сохранены.'
        : 'localStorage недоступен: данные сохранятся только до закрытия страницы.';
      View.toast(text, true);
    }
  }

  /** Полная перерисовка: фильтр → сортировка → вывод. */
  function render() {
    const all = catalog.getAll();
    const filtered = Catalog.filterMovies(all, state);
    const sorted = Catalog.sortMovies(filtered, state.sortField, state.sortDir);
    View.renderList(document.getElementById('movie-list'), document.getElementById('empty'), sorted);
    View.renderStats(Catalog.getStats(all));
    View.renderResultInfo(sorted.length, all.length);
    const dirBtn = document.getElementById('sort-dir');
    dirBtn.textContent = state.sortDir === 'asc' ? '↑ По возрастанию' : '↓ По убыванию';
    dirBtn.setAttribute('aria-label', state.sortDir === 'asc' ? 'Порядок: по возрастанию' : 'Порядок: по убыванию');
  }

  /** Первичная загрузка данных. */
  function loadInitialData() {
    const loaded = storage.load();
    if (loaded.movies === null) {
      if (loaded.error === 'bad-json' || loaded.error === 'bad-format') {
        View.toast('Сохранённые данные повреждены — загружен демонстрационный каталог.', true);
      }
      catalog = new Catalog.MovieCatalog(App.Seed.SEED_MOVIES);
      persist();
    } else {
      catalog = new Catalog.MovieCatalog(loaded.movies);
      if (loaded.error === 'partially-invalid') {
        View.toast('Часть записей была повреждена и пропущена.', true);
      }
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    const form = View.readForm();
    const result = form.id === null ? catalog.add(form.data) : catalog.update(form.id, form.data);
    if (!result.ok) { View.showErrors(result.errors); return; }
    persist();
    View.closeForm();
    render();
    View.toast(form.id === null ? 'Фильм добавлен' : 'Изменения сохранены');
  }

  function onListClick(event) {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.getAttribute('data-id'));
    const movie = catalog.getById(id);
    if (!movie) return;
    if (btn.getAttribute('data-action') === 'edit') {
      View.openForm(movie);
    } else if (global.confirm('Удалить фильм «' + movie.title + '»?')) {
      catalog.remove(id);
      persist();
      render();
      View.toast('Фильм удалён');
    }
  }

  function bind() {
    document.getElementById('search').addEventListener('input', function (e) { state.query = e.target.value; render(); });
    document.getElementById('filter-genre').addEventListener('change', function (e) { state.genre = e.target.value; render(); });
    document.getElementById('filter-status').addEventListener('change', function (e) { state.status = e.target.value; render(); });
    document.getElementById('sort-field').addEventListener('change', function (e) { state.sortField = e.target.value; render(); });
    document.getElementById('sort-dir').addEventListener('click', function () {
      state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      render();
    });
    document.getElementById('btn-add').addEventListener('click', function () { View.openForm(null); });
    document.getElementById('btn-cancel').addEventListener('click', View.closeForm);
    document.getElementById('movie-form').addEventListener('submit', onSubmit);
    document.getElementById('movie-list').addEventListener('click', onListClick);
    document.getElementById('btn-reset').addEventListener('click', function () {
      if (global.confirm('Заменить текущий каталог демонстрационными данными?')) {
        catalog = new Catalog.MovieCatalog(App.Seed.SEED_MOVIES);
        persist();
        render();
        View.toast('Каталог сброшен к демонстрационным данным');
      }
    });
    document.getElementById('btn-clear-filters').addEventListener('click', function () {
      state.query = ''; state.genre = 'all'; state.status = 'all';
      document.getElementById('search').value = '';
      document.getElementById('filter-genre').value = 'all';
      document.getElementById('filter-status').value = 'all';
      render();
    });
  }

  function init() {
    View.fillSelects();
    loadInitialData();
    bind();
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
