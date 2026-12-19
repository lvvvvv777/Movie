/**
 * catalog.js — бизнес-логика (Service).
 * CRUD-операции, сортировка, фильтрация, поиск и статистика.
 */
(function (global) {
  'use strict';

  const Model = global.MovieApp ? global.MovieApp.Model : require('./model');

  /** Сортировка. Возвращает новый массив, исходный не изменяется. */
  function sortMovies(list, field, direction) {
    const dir = direction === 'desc' ? -1 : 1;
    const collator = new Intl.Collator('ru');
    return list.slice().sort(function (a, b) {
      let r;
      if (field === 'title' || field === 'director') r = collator.compare(a[field], b[field]);
      else r = a[field] - b[field]; // year, rating
      if (r === 0) r = collator.compare(a.title, b.title); // стабильный порядок
      return r * dir;
    });
  }

  /** Поиск по подстроке в названии, режиссёре и описании (без учёта регистра). */
  function searchMovies(list, query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return list.slice();
    return list.filter(function (m) {
      return (m.title + ' ' + m.director + ' ' + m.description).toLowerCase().includes(q);
    });
  }

  /** Фильтрация по жанру и статусу ('all' — без ограничения) + поиск. */
  function filterMovies(list, filters) {
    const f = filters || {};
    return searchMovies(list, f.query).filter(function (m) {
      return (!f.genre || f.genre === 'all' || m.genre === f.genre) &&
             (!f.status || f.status === 'all' || m.status === f.status);
    });
  }

  /** Сводная статистика по списку. */
  function getStats(list) {
    const rated = list.filter(function (m) { return m.rating > 0; });
    const sum = rated.reduce(function (acc, m) { return acc + m.rating; }, 0);
    return {
      total: list.length,
      planned: list.filter(function (m) { return m.status === 'planned'; }).length,
      watching: list.filter(function (m) { return m.status === 'watching'; }).length,
      watched: list.filter(function (m) { return m.status === 'watched'; }).length,
      averageRating: rated.length ? Math.round((sum / rated.length) * 10) / 10 : 0
    };
  }

  /** Класс-сервис каталога: хранит массив фильмов и реализует CRUD. */
  class MovieCatalog {
    constructor(movies) {
      this.movies = (movies || []).slice();
    }

    _nextId() {
      return this.movies.reduce(function (max, m) { return Math.max(max, m.id); }, 0) + 1;
    }

    getAll() { return this.movies.slice(); }

    getById(id) {
      return this.movies.find(function (m) { return m.id === id; }) || null;
    }

    /** Create. @returns {{ok: boolean, movie?: object, errors?: object}} */
    add(data) {
      const check = Model.validateMovie(data);
      if (!check.valid) return { ok: false, errors: check.errors };
      const movie = Model.createMovie(data, this._nextId());
      this.movies.push(movie);
      return { ok: true, movie: movie };
    }

    /** Update. */
    update(id, data) {
      const index = this.movies.findIndex(function (m) { return m.id === id; });
      if (index === -1) return { ok: false, errors: { id: 'Фильм не найден' } };
      const check = Model.validateMovie(data);
      if (!check.valid) return { ok: false, errors: check.errors };
      const movie = Model.createMovie(data, id);
      this.movies[index] = movie;
      return { ok: true, movie: movie };
    }

    /** Delete. */
    remove(id) {
      const before = this.movies.length;
      this.movies = this.movies.filter(function (m) { return m.id !== id; });
      return this.movies.length < before;
    }
  }

  const api = { MovieCatalog, sortMovies, searchMovies, filterMovies, getStats };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { global.MovieApp = global.MovieApp || {}; global.MovieApp.Catalog = api; }
})(typeof window !== 'undefined' ? window : globalThis);
