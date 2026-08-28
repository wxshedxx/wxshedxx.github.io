/* case page: render one project from ?p=pN into the 8-point template */
(function () {
  'use strict';

  var TODO = '<span class="todo">раздел заполняется — напишите Таисии, что здесь было</span>';

  var DATA = {
    p1: {
      n: '01', title: 'Отчётность из CRM и API',
      sub: 'Полный цикл — от загрузки данных до дашбордов.',
      context: 'Считали в экселе руками. Каждый отчёт собирали заново, сверяли по вечерам.',
      data: 'CRM через REST API. Выгрузки из внешних сервисов. Разные форматы, разные ключи, часть без документации.',
      cut: TODO,
      solution: 'Витрины в PostgreSQL и ClickHouse. Единый слой метрик с согласованными определениями. Обновление по расписанию. Дашборды в DataLens и Power BI.',
      result: '<span class="todo">цифры — по запросу</span>',
      shots: [['скриншот дашборда — по запросу', 'подпись — по запросу'], ['скриншот витрины — по запросу', 'подпись — по запросу']],
      stack: 'SQL · PostgreSQL · ClickHouse · DataLens · Power BI · REST API · Airflow'
    },
    p2: {
      n: '02', title: 'Приложение для прогулок · NDA',
      sub: 'Роль — аналитик, частично координатор. Проект под NDA.',
      context: 'Продукт на старте. Метрики не заданы, цели формулировались по ходу.',
      data: 'Детали под NDA. Расскажу на созвоне.',
      cut: TODO,
      solution: 'Собрала требования к функциональности и метрикам. Согласовала цели и показатели. Ставила задачи команде, держала статус.',
      result: '<span class="todo">по запросу</span>',
      shots: [],
      stack: 'сбор требований · метрики · BPMN · координация'
    },
    p3: {
      n: '03', title: 'Бот «Староста»',
      sub: 'Организационный бот для учебной группы: расписание, уведомления, очередь, материалы.',
      context: 'Группа 33 человека. Всё жило в чате и терялось.',
      data: 'Расписание, дедлайны, списки — вручную из разных источников.',
      cut: TODO,
      solution: 'Бот на Python. Команды под частые сценарии. Рассылки по расписанию. Очередь на сдачи.',
      result: 'Пользуются 33 человека. <span class="todo">удержание — по запросу</span>',
      shots: [['экран бота — по запросу', 'подпись — по запросу']],
      stack: 'Python · Telegram Bot API'
    },
    p4: {
      n: '04', title: 'Новостной бот с автопостингом',
      sub: 'Бот, который сам собирает и публикует новости в телеграм.',
      context: 'Канал вели руками. Отбор и переписывание занимали час в день.',
      data: 'RSS и страницы источников. Разный HTML, дубли, мусор.',
      cut: TODO,
      solution: 'Парсер → фильтр релевантности → переписывание под шаблон нейромоделью → публикация. Ручная работа свелась к проверке.',
      result: 'Публикация без участия человека. <span class="todo">объём — по запросу</span>',
      shots: [['лента канала — по запросу', 'подпись — по запросу']],
      stack: 'Python · парсинг · LLM'
    },
    p5: {
      n: '05', title: 'Веб-приложение для стартапа',
      sub: 'Разработка функциональности на JavaScript под задачи стартапа.',
      context: '<span class="todo">контекст — по запросу</span>',
      data: '<span class="todo">по запросу</span>',
      cut: TODO,
      solution: 'Реализация фич по продуктовым задачам.',
      result: '<span class="todo">по запросу</span>',
      shots: [['экран приложения — по запросу', 'подпись — по запросу']],
      stack: 'JavaScript'
    },
    p7: {
      n: '07', title: 'Сайт для творческой студии',
      sub: 'Вела проект: от постановки задач до публикации. Собрано на Tilda.',
      context: 'У студии не было сайта. Был разрозненный контент и общее «хочется красиво».',
      data: 'Тексты, фото работ, референсы — в разном виде и качестве. Часть пришлось пересобирать.',
      cut: TODO,
      solution: 'Структура и макет. Сбор и правка контента. Вёрстка на Tilda. Согласование по этапам, контроль сроков, публикация.',
      result: '<span class="todo">по запросу</span>',
      shots: [['главная — по запросу', 'подпись — по запросу'], ['страница работ — по запросу', 'подпись — по запросу']],
      stack: 'Tilda · Figma · структура · контент · вёрстка'
    },
    p6: {
      n: '06', title: 'ETL · EDA · SQL',
      sub: 'Учебно-прикладные: пайплайны, разведочный анализ, SQL.',
      context: 'Практика на реальных датасетах.',
      data: 'Открытые датасеты, выгрузки.',
      cut: TODO,
      solution: 'Пайплайны на Apache Airflow. EDA и визуализация на Python. Задачи по SQL и проектированию витрин.',
      result: '<span class="todo">по запросу</span>',
      shots: [['граф пайплайна — по запросу', 'подпись — по запросу']],
      stack: 'Airflow · Python · pandas · SQL'
    }
  };

  var q = new URLSearchParams(location.search);
  var id = q.get('p');
  var d = DATA[id] || DATA.p1;

  document.title = d.title + ' — Таисия Чегодаева';
  var m = document.getElementById('case');

  function step(k, html) {
    return '<section class="case-step"><div class="case-step__k">' + k + '</div><div class="case-step__b">' + html + '</div></section>';
  }

  var shotsHtml = '';
  if (d.shots.length) {
    d.shots.forEach(function (s) {
      shotsHtml += '<figure><div class="case-shot"><span>' + s[0] + '</span></div><figcaption>' + s[1] + '</figcaption></figure>';
    });
  } else {
    shotsHtml = '<p>Без скриншотов — NDA.</p>';
  }

  m.innerHTML =
    '<div class="case-hd">' +
      '<p class="eyebrow">кейс ' + d.n + '</p>' +
      '<h1 class="huge" style="margin-top:10px">' + d.title + '</h1>' +
      '<p class="sub">' + d.sub + '</p>' +
    '</div>' +
    step('контекст<br>что было до меня', '<p>' + d.context + '</p>') +
    step('данные<br>что пришло', '<p>' + d.data + '</p>') +
    step('что не сошлось<br>что выкинула', '<p>' + d.cut + '</p>') +
    step('решение<br>что построила', '<p>' + d.solution + '</p>') +
    step('результат<br>что изменилось', '<p>' + d.result + '</p>') +
    step('скриншоты', shotsHtml) +
    '<p class="case-stack">' + d.stack + '</p>' +
    '<p class="lede" style="padding-block:20px 0">Хотите разобрать похожую задачу — <a href="https://t.me/taisechko" target="_blank" rel="noopener" style="text-decoration:underline;text-underline-offset:4px">напишите в телеграм →</a></p>';

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
