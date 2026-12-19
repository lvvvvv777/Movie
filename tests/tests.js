/**
 * tests.js — модульные и интеграционные тесты без внешних библиотек.
 * Запуск: в терминале `node tests/run-node.js` или откройте tests/tests.html в браузере.
 */
(function (global) {
  'use strict';

  const M = global.MovieApp ? global.MovieApp : {
    Model: require('../js/model'),
    Storage: require('../js/storage'),
    Catalog: require('../js/catalog'),
    Seed: require('../js/seed')
  };

  /** Имитация localStorage для тестов. */
  function fakeStorage(initial) {
    const data = Object.assign({}, initial);
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
      setItem: function (k, v) { data[k] = String(v); },
      removeItem: function (k) { delete data[k]; },
      _data: data
    };
  }

  const valid = { title: 'Тест', year: 2020, genre: 'Драма', director: 'Режиссёр', rating: 7.5, status: 'planned', description: '' };
  const tests = [];
  function test(name, fn) { tests.push({ name: name, fn: fn }); }
  function eq(actual, expected, msg) {
    const a = JSON.stringify(actual), e = JSON.stringify(expected);
    if (a !== e) throw new Error((msg || 'Ожидалось ' + e) + ', получено ' + a);
  }
  function ok(cond, msg) { if (!cond) throw new Error(msg || 'Условие не выполнено'); }

  // ---------- Model: валидация ----------
  test('Валидация: корректные данные проходят', function () {
    ok(M.Model.validateMovie(valid).valid);
  });
  test('Валидация: пустое название отклоняется', function () {
    const r = M.Model.validateMovie(Object.assign({}, valid, { title: '   ' }));
    ok(!r.valid && r.errors.title);
  });
  test('Валидация: год вне диапазона отклоняется', function () {
    ok(M.Model.validateMovie(Object.assign({}, valid, { year: 1500 })).errors.year);
    ok(M.Model.validateMovie(Object.assign({}, valid, { year: 3000 })).errors.year);
  });
  test('Валидация: нецелый и нечисловой год отклоняются', function () {
    ok(M.Model.validateMovie(Object.assign({}, valid, { year: 2000.5 })).errors.year);
    ok(M.Model.validateMovie(Object.assign({}, valid, { year: 'abc' })).errors.year);
    ok(M.Model.validateMovie(Object.assign({}, valid, { year: '' })).errors.year);
  });
  test('Валидация: рейтинг должен быть от 0 до 10', function () {
    ok(M.Model.validateMovie(Object.assign({}, valid, { rating: 10.1 })).errors.rating);
    ok(M.Model.validateMovie(Object.assign({}, valid, { rating: -1 })).errors.rating);
    ok(M.Model.validateMovie(Object.assign({}, valid, { rating: 0 })).valid);
    ok(M.Model.validateMovie(Object.assign({}, valid, { rating: 10 })).valid);
  });
  test('Валидация: неизвестные жанр и статус отклоняются', function () {
    ok(M.Model.validateMovie(Object.assign({}, valid, { genre: 'Вестерн' })).errors.genre);
    ok(M.Model.validateMovie(Object.assign({}, valid, { status: 'x' })).errors.status);
  });
  test('Валидация: слишком длинное название отклоняется', function () {
    const r = M.Model.validateMovie(Object.assign({}, valid, { title: 'я'.repeat(101) }));
    ok(r.errors.title);
  });
  test('createMovie: приводит типы и обрезает пробелы', function () {
    const m = M.Model.createMovie({ title: '  Фильм ', year: '2001', genre: 'Драма', director: ' Имя ', rating: '8.04', status: 'watched' }, 5);
    eq(m, { id: 5, title: 'Фильм', description: '', year: 2001, genre: 'Драма', director: 'Имя', rating: 8, status: 'watched' });
  });

  // ---------- Catalog: CRUD ----------
  test('CRUD: add добавляет фильм и назначает уникальный id', function () {
    const c = new M.Catalog.MovieCatalog([]);
    const a = c.add(valid), b = c.add(valid);
    ok(a.ok && b.ok);
    ok(a.movie.id !== b.movie.id);
    eq(c.getAll().length, 2);
  });
  test('CRUD: add не сохраняет некорректные данные', function () {
    const c = new M.Catalog.MovieCatalog([]);
    const r = c.add(Object.assign({}, valid, { title: '' }));
    ok(!r.ok && r.errors.title);
    eq(c.getAll().length, 0);
  });
  test('CRUD: update изменяет поля существующего фильма', function () {
    const c = new M.Catalog.MovieCatalog([]);
    const id = c.add(valid).movie.id;
    const r = c.update(id, Object.assign({}, valid, { title: 'Новое', rating: 9 }));
    ok(r.ok);
    eq(c.getById(id).title, 'Новое');
    eq(c.getById(id).rating, 9);
  });
  test('CRUD: update несуществующего фильма возвращает ошибку', function () {
    const c = new M.Catalog.MovieCatalog([]);
    ok(!c.update(99, valid).ok);
  });
  test('CRUD: remove удаляет по id', function () {
    const c = new M.Catalog.MovieCatalog([]);
    const id = c.add(valid).movie.id;
    ok(c.remove(id));
    ok(!c.remove(id), 'повторное удаление должно вернуть false');
    eq(c.getAll().length, 0);
  });

  // ---------- Сортировка ----------
  const sample = [
    { id: 1, title: 'Б', year: 2000, rating: 7, director: 'Я', genre: 'Драма', description: 'про море', status: 'planned' },
    { id: 2, title: 'А', year: 1990, rating: 9, director: 'Б', genre: 'Комедия', description: '', status: 'watched' },
    { id: 3, title: 'В', year: 2010, rating: 5, director: 'А', genre: 'Драма', description: 'Космос', status: 'watching' }
  ];
  test('Сортировка по рейтингу (убывание)', function () {
    eq(M.Catalog.sortMovies(sample, 'rating', 'desc').map(function (m) { return m.id; }), [2, 1, 3]);
  });
  test('Сортировка по году (возрастание)', function () {
    eq(M.Catalog.sortMovies(sample, 'year', 'asc').map(function (m) { return m.id; }), [2, 1, 3]);
  });
  test('Сортировка по названию — по алфавиту (рус.)', function () {
    eq(M.Catalog.sortMovies(sample, 'title', 'asc').map(function (m) { return m.title; }), ['А', 'Б', 'В']);
  });
  test('Сортировка не изменяет исходный массив', function () {
    const copy = JSON.stringify(sample);
    M.Catalog.sortMovies(sample, 'year', 'desc');
    eq(JSON.stringify(sample), copy);
  });

  // ---------- Фильтрация и поиск ----------
  test('Фильтр по жанру', function () {
    eq(M.Catalog.filterMovies(sample, { genre: 'Драма' }).length, 2);
  });
  test('Фильтр по статусу', function () {
    eq(M.Catalog.filterMovies(sample, { status: 'watched' }).map(function (m) { return m.id; }), [2]);
  });
  test('Комбинация фильтров и поиска', function () {
    eq(M.Catalog.filterMovies(sample, { genre: 'Драма', status: 'watching', query: 'косм' }).map(function (m) { return m.id; }), [3]);
  });
  test('Поиск без учёта регистра по названию, режиссёру и описанию', function () {
    eq(M.Catalog.searchMovies(sample, 'МОРЕ').length, 1);
    eq(M.Catalog.searchMovies(sample, 'а').length >= 1, true);
  });
  test('Пустой запрос возвращает все фильмы; несуществующий — пустой список', function () {
    eq(M.Catalog.searchMovies(sample, '  ').length, 3);
    eq(M.Catalog.searchMovies(sample, 'zzzzz').length, 0);
  });
  test('Статистика: количество и средний рейтинг', function () {
    const s = M.Catalog.getStats(sample);
    eq(s.total, 3); eq(s.watched, 1); eq(s.planned, 1); eq(s.watching, 1);
    eq(s.averageRating, 7);
  });
  test('Статистика пустого каталога не ломается', function () {
    eq(M.Catalog.getStats([]).averageRating, 0);
  });

  // ---------- Storage ----------
  test('Storage: сохранение и загрузка возвращают те же данные', function () {
    const s = M.Storage.createStorage(fakeStorage());
    s.save(M.Seed.SEED_MOVIES);
    const r = s.load();
    eq(r.error, null);
    eq(r.movies, M.Seed.SEED_MOVIES);
  });
  test('Storage: первый запуск — данных нет (null)', function () {
    const r = M.Storage.createStorage(fakeStorage()).load();
    eq(r.movies, null); eq(r.error, null);
  });
  test('Storage: повреждённый JSON обрабатывается без исключения', function () {
    const s = M.Storage.createStorage(fakeStorage({ 'movieCatalog.v1': '{broken' }));
    const r = s.load();
    eq(r.movies, null); eq(r.error, 'bad-json');
  });
  test('Storage: некорректная структура данных обрабатывается', function () {
    const s = M.Storage.createStorage(fakeStorage({ 'movieCatalog.v1': '{"movies": 5}' }));
    eq(s.load().error, 'bad-format');
  });
  test('Storage: невалидные записи отбрасываются', function () {
    const raw = JSON.stringify({ version: 1, movies: [M.Seed.SEED_MOVIES[0], { id: 77, title: '' }] });
    const r = M.Storage.createStorage(fakeStorage({ 'movieCatalog.v1': raw })).load();
    eq(r.movies.length, 1); eq(r.error, 'partially-invalid');
  });
  test('Storage: переполнение хранилища возвращает ошибку quota', function () {
    const bad = { getItem: function () { return null; }, setItem: function () { const e = new Error('q'); e.name = 'QuotaExceededError'; throw e; }, removeItem: function () {} };
    const r = M.Storage.createStorage(bad).save([]);
    ok(!r.ok); eq(r.error, 'quota');
  });
  test('Storage: без localStorage данные сохраняются в памяти', function () {
    const s = M.Storage.createStorage(null);
    s.save([M.Seed.SEED_MOVIES[0]]);
    eq(s.load().movies.length, 1);
  });

  // ---------- Интеграция ----------
  test('Интеграция: форма → модель → хранилище → перезагрузка', function () {
    const backend = fakeStorage();
    const st = M.Storage.createStorage(backend);
    const c1 = new M.Catalog.MovieCatalog([]);
    c1.add(valid);
    st.save(c1.getAll());
    // «Перезагрузка страницы»: новое хранилище поверх тех же данных
    const c2 = new M.Catalog.MovieCatalog(M.Storage.createStorage(backend).load().movies);
    eq(c2.getAll().length, 1);
    eq(c2.getAll()[0].title, 'Тест');
  });
  test('Интеграция: демо-данные корректны и проходят валидацию', function () {
    M.Seed.SEED_MOVIES.forEach(function (m) {
      ok(M.Model.validateMovie(m).valid, 'Некорректная запись: ' + m.title);
    });
  });

  function runAll() {
    const results = tests.map(function (t) {
      try { t.fn(); return { name: t.name, pass: true }; }
      catch (e) { return { name: t.name, pass: false, error: e.message }; }
    });
    return results;
  }

  const api = { runAll: runAll, count: tests.length };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { global.MovieTests = api; }
})(typeof window !== 'undefined' ? window : globalThis);
