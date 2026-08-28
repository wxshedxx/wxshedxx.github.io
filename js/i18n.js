/* RU<->EN. RU lives in the HTML; EN strings here. Fires 'langchange'. */
(function () {
  'use strict';

  var EN = {
    'bar.role': 'BI analyst · developer',
    'nav.work': 'work', 'nav.about': 'about', 'nav.contact': 'contact',

    'hero.line': '<b>BI analyst</b> · dashboards · ETL · systems analysis · bots & web',

    'work.head': 'Work',
    'c1.t': 'BI reporting: CRM + API → DB → dashboards',
    'c1.role': 'Full cycle: sources via REST API, data marts in PostgreSQL / ClickHouse, metric unification, dashboards and recurring reporting for business teams. 2023–2026.',
    'c2.t': 'Walking app · NDA',
    'c2.role': 'Analyst and part-time coordinator: requirements for features and metrics, aligning goals and KPIs, assigning tasks, tracking status.',
    'c3.t': 'Telegram bot “Starosta”',
    'c3.role': 'An org tool for a student group: schedule, notifications, queue, materials. Live user scenarios, real audience of 33 people.',
    'c4.t': 'News bot with auto-posting',
    'c4.role': 'Pipeline: parse sources → filter relevant → rephrase with an LLM → publish to Telegram. Cutting manual work.',
    'c5.t': 'Web app for a startup',
    'c5.role': 'Project-based JavaScript feature development within the startup’s product tasks.',
    'c6.t': 'ETL on Airflow · EDA · SQL',
    'c6.role': 'Applied study: automated data collection and prep on Apache Airflow, Python analytics, SQL and data-mart design.',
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
