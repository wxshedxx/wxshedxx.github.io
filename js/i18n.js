/* RU<->EN. RU lives in the HTML; EN strings here. */
(function () {
  'use strict';

  var EN = {
    'nav.work': 'work', 'nav.about': 'profile', 'nav.contact': 'contact',
    'foot.tag': 'BI analyst · developer · Moscow',
    'cta.kick': '// open to projects',
    'cta.link': 'write to me',
    'floor.txt': 'data → decisions',

    'tick': 'SQL · PYTHON · DATALENS · POWER BI · CLICKHOUSE · AIRFLOW · REST API · BPMN/UML · TELEGRAM BOTS · JAVASCRIPT · TILDA',
    'hero.tag': '[ portfolio ]',
    'hero.years': '2023 — 2026',
    'hero.l1': 'BI analyst',
    'hero.l2': '+ developer',
    'hero.sticker': 'open<br>for work<br>// 2026',
    'hero.sub': '<b>I build reporting from scratch</b> — from data quality and metrics to dashboards in DataLens and Power BI. And I build what produces that data: integrations, Telegram bots, web apps.',
    's1': 'freelance since', 's2': 'bots in production', 's3': 'bi platforms', 's4': 'details on a call',
    'mq2': 'DATA → DECISIONS · METRICS · FUNNELS · ETL · DASHBOARDS · A/B · REPORTING AUTOMATION',

    'work.head': 'work',
    'work.note': 'some under nda: task and outcome, no data',
    'p1.name': 'BI reporting: CRM + API → DB → dashboards',
    'p1.desc': 'Sources (CRM, services) via REST API → load into PostgreSQL / ClickHouse → data marts, metric unification, dashboards and recurring reporting for business teams.',
    'p2.name': 'Walking app · NDA',
    'p2.desc': 'Analyst and part-time coordinator: requirements for features and metrics, aligning goals and KPIs, assigning tasks, tracking status.',
    'p3.name': 'Telegram bot “Starosta”',
    'p3.desc': 'An org tool for a student group: schedule, notifications, queue, materials. Real audience of 33 people, live user scenarios.',
    'p4.name': 'News bot with auto-posting',
    'p4.desc': 'Pipeline: parse sources → filter relevant → rephrase to a template with an LLM → publish to Telegram. Focus: cutting manual work.',
    'p5.name': 'Web app for a startup',
    'p5.desc': 'Project-based JavaScript feature development within the startup’s tasks.',
    'p6.name': 'Applied study: ETL, EDA, SQL',
    'p6.desc': 'Automated data collection and prep on Apache Airflow; Python analytics (EDA, viz); SQL and data-mart design tasks.',

    'stack.head': 'stack',
    'sk.analytics': 'analytics',
    'sk.analytics.l': 'KPIs and metrics · funnels / conversions · cohorts · hypotheses, effect sizing · segmentation · A/B',
    'sk.marts': 'data marts, exports',
    'sk.eda': 'wrangling, EDA',
    'sk.cert': '(certified)',
    'sk.etl': 'Data / ETL',
    'sk.dq': 'quality control',
    'sk.dev': 'Development',

    /* about */
    'about.tick': 'PRODUCT / BI ANALYST · SYSTEMS ANALYSIS · DEVELOPMENT · MOSCOW / REMOTE',
    'about.l1': 'between',
    'about.l2': 'the data',
    'about.l3': 'and product',
    'about.sub': 'An analyst equally at home computing a metric and building the service that serves it.',
    'about.p1': '<b>I help product and business make data-driven decisions</b> — from collection and quality control to metrics and dashboards.',
    'about.p2': 'Worked with product and operational metrics: KPIs, funnels, conversions, process efficiency, financials. Aligned definitions and calculation logic with stakeholders.',
    'about.p3': 'Integration experience: CRM and external systems via API → load into a DB → data marts and BI. I automate recurring reporting and data refresh.',
    'about.p4': 'Beyond analytics I build: Telegram bots in Python, web apps in JavaScript, Tilda sites. It lets me speak the team’s language and close data tasks myself.',
    'about.p5': 'Some projects are under NDA — I’m happy to discuss tasks, stack and results in person.',
    'about.exp': 'experience',
    'about.now': 'now',
    'about.exp1.h': 'Freelance / project work — product / BI analyst',
    'about.exp1.p': 'Requirements for metrics and reporting · data from CRM via API · data marts in PostgreSQL / MySQL / ClickHouse · dashboards in DataLens, Power BI, Excel · refresh automation · stakeholder work · coordinating small teams.',
    'about.edu': 'education · certificates',
    'about.courses': 'courses',
    'about.edu1.p': 'certificate, 21 Feb 2026',
    'about.edu2.p': 'statistical grounding for correct metric interpretation',
    'about.edu3.p': 'computer science and engineering',
    'about.edu4.h': 'Innotech School — systems analyst',
    'about.edu4.p': 'training and selection',

    /* contact */
    'contact.tick': 'OPEN TO PROJECTS · 2026 · ANALYTICS · BI · ETL · REPORTING AUTOMATION · BOTS',
    'contact.l1': 'open',
    'contact.l2': 'to projects',
    'contact.sub': 'Analytics, BI, ETL, reporting automation, bots. Reach out any way that suits you — I reply within a day.',
    'contact.phone': 'phone',
    'contact.geo': 'geo',
    'contact.geo.v': 'Moscow / remote · hybrid on agreement',
    'contact.nda': 'On NDA projects — on a call I’ll cover the tasks, stack, my role and outcomes. I can show anonymized dashboard fragments and bot code.'
  };

  var strip = function (s) { return s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); };

  function capture(list) {
    list.forEach(function (n) {
      if (!n.hasAttribute('data-ru')) n.setAttribute('data-ru', n.innerHTML);
      if (n.hasAttribute('data-text') && !n.hasAttribute('data-text-ru')) n.setAttribute('data-text-ru', n.getAttribute('data-text'));
    });
  }
  capture(document.querySelectorAll('[data-i18n]'));

  var btn = document.getElementById('lang-btn');

  function apply(lang) {
    var nodes = document.querySelectorAll('[data-i18n]');
    capture(nodes);
    nodes.forEach(function (n) {
      var k = n.getAttribute('data-i18n');
      var val = (lang === 'en' && EN[k] != null) ? EN[k] : n.getAttribute('data-ru');
      n.innerHTML = val;
      if (n.hasAttribute('data-text')) {
        n.setAttribute('data-text', lang === 'en' && EN[k] != null ? strip(EN[k]) : n.getAttribute('data-text-ru'));
      }
    });
    document.documentElement.lang = lang;
    if (btn) {
      btn.textContent = lang === 'en' ? 'RU' : 'EN';
      btn.setAttribute('aria-label', lang === 'en' ? 'Switch to Russian' : 'Переключить на английский');
    }
    try { localStorage.setItem('tc-lang', lang); } catch (e) {}
  }

  var start = 'ru';
  try { start = localStorage.getItem('tc-lang') || 'ru'; } catch (e) {}
  apply(start);

  if (btn) btn.addEventListener('click', function () {
    apply(document.documentElement.lang === 'en' ? 'ru' : 'en');
  });
})();
