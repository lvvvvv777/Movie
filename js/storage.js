/**
 * storage.js — модуль локального хранения данных (localStorage).
 * Сериализация / десериализация, обработка ошибок, резервный режим в памяти.
 */
(function (global) {
  'use strict';

  const Model = global.MovieApp ? global.MovieApp.Model : require('./model');

  const STORAGE_KEY = 'movieCatalog.v1';
  const FORMAT_VERSION = 1;

  /** Возвращает localStorage или null, если он недоступен (приватный режим, запрет). */
  function getBrowserStorage() {
    try {
      const s = global.localStorage;
      const probe = '__movieCatalog_probe__';
      s.setItem(probe, '1');
      s.removeItem(probe);
      return s;
    } catch (e) {
      return null;
    }
  }

  /**
   * Создаёт хранилище поверх переданного backend (по умолчанию localStorage).
   * Если backend недоступен — данные живут только в памяти (резервное состояние).
   */
  function createStorage(backend, key) {
    const storageKey = key || STORAGE_KEY;
    const store = backend === undefined ? getBrowserStorage() : backend;
    let memory = null; // резервная копия на случай недоступности localStorage

    /**
     * Загружает массив фильмов.
     * @returns {{movies: object[]|null, error: string|null}}
     *   movies === null — данных ещё нет (первый запуск) или они повреждены.
     */
    function load() {
      if (!store) return { movies: memory, error: memory ? null : 'storage-unavailable' };
      let raw;
      try {
        raw = store.getItem(storageKey);
      } catch (e) {
        return { movies: memory, error: 'read-failed' };
      }
      if (raw === null) return { movies: null, error: null };

      try {
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed) ? parsed : parsed && parsed.movies;
        if (!Array.isArray(list)) return { movies: null, error: 'bad-format' };
        // Отбрасываем записи, не прошедшие валидацию (целостность данных).
        const clean = list.filter(function (m) {
          return m && Number.isInteger(m.id) && Model.validateMovie(m, 9999).valid;
        });
        return { movies: clean, error: clean.length === list.length ? null : 'partially-invalid' };
      } catch (e) {
        return { movies: null, error: 'bad-json' };
      }
    }

    /** Сохраняет массив фильмов. @returns {{ok: boolean, error: string|null}} */
    function save(movies) {
      memory = movies.slice();
      if (!store) return { ok: false, error: 'storage-unavailable' };
      try {
        store.setItem(storageKey, JSON.stringify({ version: FORMAT_VERSION, movies: movies }));
        return { ok: true, error: null };
      } catch (e) {
        return { ok: false, error: e && e.name === 'QuotaExceededError' ? 'quota' : 'write-failed' };
      }
    }

    /** Удаляет данные каталога из хранилища. */
    function clear() {
      memory = null;
      if (store) { try { store.removeItem(storageKey); } catch (e) { /* ignore */ } }
    }

    return { load: load, save: save, clear: clear, key: storageKey };
  }

  const api = { createStorage, STORAGE_KEY, FORMAT_VERSION };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { global.MovieApp = global.MovieApp || {}; global.MovieApp.Storage = api; }
})(typeof window !== 'undefined' ? window : globalThis);
