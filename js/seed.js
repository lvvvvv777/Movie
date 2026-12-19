/**
 * seed.js — начальные данные каталога (загружаются при первом запуске).
 */
(function (global) {
  'use strict';

  const SEED_MOVIES = [
    { id: 1, title: 'Побег из Шоушенка', year: 1994, genre: 'Драма', director: 'Фрэнк Дарабонт', rating: 9.1, status: 'watched',
      description: 'Банкир, осуждённый за убийство, десятилетиями готовит побег из тюрьмы и находит друга.' },
    { id: 2, title: 'Крёстный отец', year: 1972, genre: 'Криминал', director: 'Фрэнсис Форд Коппола', rating: 9.0, status: 'watched',
      description: 'Хроника сицилийской мафиозной семьи Корлеоне и передачи власти от отца к сыну.' },
    { id: 3, title: 'Начало', year: 2010, genre: 'Фантастика', director: 'Кристофер Нолан', rating: 8.7, status: 'watched',
      description: 'Вор, способный проникать в сны, получает задание внедрить идею в сознание человека.' },
    { id: 4, title: 'Интерстеллар', year: 2014, genre: 'Фантастика', director: 'Кристофер Нолан', rating: 8.6, status: 'watching',
      description: 'Экипаж астронавтов отправляется через червоточину на поиски новой планеты для человечества.' },
    { id: 5, title: 'Матрица', year: 1999, genre: 'Боевик', director: 'Лана и Лилли Вачовски', rating: 8.5, status: 'watched',
      description: 'Хакер узнаёт, что привычный мир — компьютерная симуляция, и присоединяется к сопротивлению.' },
    { id: 6, title: 'Форрест Гамп', year: 1994, genre: 'Драма', director: 'Роберт Земекис', rating: 8.9, status: 'watched',
      description: 'История простодушного человека, который невольно оказывается участником важнейших событий эпохи.' },
    { id: 7, title: 'Бриллиантовая рука', year: 1968, genre: 'Комедия', director: 'Леонид Гайдай', rating: 8.4, status: 'watched',
      description: 'Скромный экономист по ошибке становится курьером контрабандистов во время круиза.' },
    { id: 8, title: 'Зелёная миля', year: 1999, genre: 'Драма', director: 'Фрэнк Дарабонт', rating: 9.1, status: 'planned',
      description: 'Надзиратель тюремного блока смертников сталкивается с необычным заключённым, обладающим даром.' },
    { id: 9, title: 'Бойцовский клуб', year: 1999, genre: 'Триллер', director: 'Дэвид Финчер', rating: 8.7, status: 'planned',
      description: 'Офисный работник и харизматичный торговец мылом создают подпольный клуб для мужчин.' },
    { id: 10, title: 'Унесённые призраками', year: 2001, genre: 'Мультфильм', director: 'Хаяо Миядзаки', rating: 8.6, status: 'planned',
      description: 'Девочка попадает в мир духов и должна спасти родителей, превращённых в свиней.' },
    { id: 11, title: 'Иван Васильевич меняет профессию', year: 1973, genre: 'Комедия', director: 'Леонид Гайдай', rating: 8.8, status: 'watched',
      description: 'Машина времени перемещает управдома и вора в Москву XVI века, а царя — в советскую квартиру.' },
    { id: 12, title: 'Властелин колец: Братство Кольца', year: 2001, genre: 'Приключения', director: 'Питер Джексон', rating: 8.6, status: 'planned',
      description: 'Хоббит Фродо отправляется в опасный поход, чтобы уничтожить Кольцо Всевластья.' }
  ];

  const api = { SEED_MOVIES };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { global.MovieApp = global.MovieApp || {}; global.MovieApp.Seed = api; }
})(typeof window !== 'undefined' ? window : globalThis);
