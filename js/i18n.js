/* RU<->EN. RU lives in the HTML; EN strings here. Fires 'langchange'. */
(function () {
  'use strict';

  var EN = {
    'bar.role': 'BI analyst · developer',
    'nav.work': 'work', 'nav.about': 'about', 'nav.contact': 'contact',

    'hero.line': '<b>BI analyst</b> · dashboards · ETL · systems analysis · bots & web',

    'work.head': 'Work',
    'works.hint': 'hover a folder → sheets stick out · click for details',

    'cat.bi': 'BI & data', 'cat.bi.n': '3 projects',
    'cat.bots': 'Bots', 'cat.bots.n': '2 projects',
    'cat.web': 'Web', 'cat.web.n': '1 project',

    'p1.t': 'CRM + API → dashboards',
    'p1.role': 'Full cycle: sources via REST API → data marts in PostgreSQL / ClickHouse → metric unification → dashboards and recurring reporting for business teams. Automated refresh. 2023–2026.',
    'p2.t': 'Walking app · NDA',
    'p2.role': 'Analyst and part-time coordinator: requirements for features and metrics, aligning goals and KPIs, assigning tasks, tracking status.',
    'p3.t': 'Bot “Starosta”',
    'p3.role': 'An org tool for a student group: schedule, notifications, queue, materials. Live user scenarios, real audience of 33 people.',
    'p4.t': 'News bot',
    'p4.role': 'Pipeline: parse sources → filter relevant → rephrase with an LLM → publish to Telegram. Cutting manual work.',
    'p5.t': 'Startup web app',
    'p5.role': 'Project-based JavaScript feature development within the startup’s product tasks.',
    'p6.t': 'ETL · Airflow · SQL',
    'p6.role': 'Applied study: automated data collection and prep on Apache Airflow, Python analytics (EDA, viz), SQL and data-mart design.',
    'prev': 'preview — on request',

    'about.head': 'About',
    'about.p1': '<b>I build BI reporting from scratch</b> — from data quality and metrics to dashboards in DataLens and Power BI.',
    'about.p2': 'I run the whole cycle: integrations and APIs, data marts in ClickHouse and PostgreSQL, refresh automation, stakeholder work.',
    'about.p3': 'I build what produces the data: Telegram bots in Python, web in JavaScript, Tilda sites.',
    'about.p4': 'Some projects are under NDA — I discuss tasks, stack and results in person.',
    'about.stackh': 'Stack',
    'about.eduh': 'Education · certificates',
    'edu1': 'certificate, 21 Feb 2026',
    'edu2': 'course',
    'edu3': 'computer science and engineering',
    'edu4b': 'Innotech School — systems analyst',
    'edu4': 'training and selection',

    'contact.head': 'Contact',
    'contact.phone': 'phone',
    'contact.geo': 'geo',
    'contact.geov': 'Moscow / remote',

    'foot.tag': 'Washed black · milk · dusty rose'
  };

  function capture(list) {
    list.forEach(function (n) { if (!n.hasAttribute('data-ru')) n.setAttribute('data-ru', n.innerHTML); });
  }
  capture(document.querySelectorAll('[data-i18n]'));

  var btn = document.getElementById('lang-btn');
  var lang = 'ru';
  try { lang = localStorage.getItem('tc-lang') || 'ru'; } catch (e) {}

  function apply(l) {
    if (l) lang = l;
    var nodes = document.querySelectorAll('[data-i18n]');
    capture(nodes);
    nodes.forEach(function (n) {
      var k = n.getAttribute('data-i18n');
      var v = (lang === 'en' && EN[k] != null) ? EN[k] : n.getAttribute('data-ru');
      if (n.innerHTML !== v) n.innerHTML = v;
    });
    document.documentElement.lang = lang;
    if (btn) btn.textContent = lang === 'en' ? 'RU' : 'EN';
    try { localStorage.setItem('tc-lang', lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }

  window.i18nApply = apply;
  window.i18nLang = function () { return lang; };

  apply(lang);
  if (btn) btn.addEventListener('click', function () { apply(lang === 'en' ? 'ru' : 'en'); });
})();
