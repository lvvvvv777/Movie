/**
 * model.js — модель данных (Model).
 * Описывает объект Movie, справочники и валидацию вводимых данных.
 */
(function (global) {
  'use strict';

  /** Допустимые статусы просмотра. */
  const STATUSES = {
    planned: 'Хочу посмотреть',
    watching: 'Смотрю',
    watched: 'Просмотрен'
  };

  /** Справочник жанров. */
  const GENRES = [
    'Драма', 'Комедия', 'Боевик', 'Фантастика', 'Триллер',
    'Мелодрама', 'Ужасы', 'Мультфильм', 'Криминал', 'Приключения'
  ];

  const MIN_YEAR = 1888; // год первого в истории фильма
  const MAX_TITLE = 100;
  const MAX_DIRECTOR = 80;
  const MAX_DESCRIPTION = 500;

  /**
   * Проверяет данные фильма.
   * @param {object} data — «сырые» данные из формы или хранилища
   * @param {number} [now] — текущий год (для тестов)
   * @returns {{valid: boolean, errors: Object<string,string>}}
   */
  function validateMovie(data, now) {
    const errors = {};
    const currentYear = now || new Date().getFullYear();
    const d = data || {};

    const title = String(d.title == null ? '' : d.title).trim();
    if (!title) errors.title = 'Укажите название фильма';
    else if (title.length > MAX_TITLE) errors.title = 'Не более ' + MAX_TITLE + ' символов';

    const year = Number(d.year);
    if (d.year === '' || d.year == null || !Number.isInteger(year)) {
      errors.year = 'Укажите год целым числом';
    } else if (year < MIN_YEAR || year > currentYear + 2) {
      errors.year = 'Год должен быть от ' + MIN_YEAR + ' до ' + (currentYear + 2);
    }

    if (!GENRES.includes(d.genre)) errors.genre = 'Выберите жанр из списка';

    const director = String(d.director == null ? '' : d.director).trim();
    if (!director) errors.director = 'Укажите режиссёра';
    else if (director.length > MAX_DIRECTOR) errors.director = 'Не более ' + MAX_DIRECTOR + ' символов';

    const rating = Number(d.rating);
    if (d.rating === '' || d.rating == null || Number.isNaN(rating)) {
      errors.rating = 'Укажите рейтинг числом';
    } else if (rating < 0 || rating > 10) {
      errors.rating = 'Рейтинг должен быть от 0 до 10';
    }

    if (!Object.prototype.hasOwnProperty.call(STATUSES, d.status)) {
      errors.status = 'Выберите статус';
    }

    if (String(d.description == null ? '' : d.description).length > MAX_DESCRIPTION) {
      errors.description = 'Не более ' + MAX_DESCRIPTION + ' символов';
    }

    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  /**
   * Создаёт нормализованный объект фильма (поля приведены к нужным типам).
   * Данные должны быть предварительно проверены validateMovie().
   */
  function createMovie(data, id) {
    return {
      id: id,
      title: String(data.title).trim(),
      description: String(data.description || '').trim(),
      year: Number(data.year),
      genre: data.genre,
      director: String(data.director).trim(),
      rating: Math.round(Number(data.rating) * 10) / 10,
      status: data.status
    };
  }

  const api = {
    STATUSES, GENRES, MIN_YEAR, MAX_TITLE, MAX_DIRECTOR, MAX_DESCRIPTION,
    validateMovie, createMovie
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { global.MovieApp = global.MovieApp || {}; global.MovieApp.Model = api; }
})(typeof window !== 'undefined' ? window : globalThis);
