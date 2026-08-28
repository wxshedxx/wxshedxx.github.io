/* lightweight RU<->EN switch. RU lives in the HTML; EN strings here. */
(function () {
  'use strict';

  var EN = {
    'nav.work': 'work',
    'nav.about': 'about',
    'nav.contact': 'contact',

    'cover.kicker': '// product / bi analyst · developer',
    'cover.t1': 'data that',
    'cover.t2': 'points to',
    'cover.t3': 'the decision',
    'cover.sf': 'I build reporting from scratch — from data quality and metrics to dashboards in DataLens and Power BI. And I build what produces that data: integrations, bots, web.',
    'cover.meta': 'moscow / remote — open to projects, 2026',
    'cover.figtag': 'fig. 01 — a metric over time',

    's1': '<b>since 2023</b> freelance in analytics',
    's2': '<b>3</b> telegram bots in production',
    's3': '<b>5+</b> bi platforms in use',
    's4': '<b>nda</b> — details on a call',

    'work.head': 'work',
    'work.note': 'some under nda: task and outcome, without client data',
    'p1.name': 'BI reporting: CRM + API → DB → dashboards',
    'p1.desc': 'Sources (CRM, services) via REST API, loading into PostgreSQL / ClickHouse, data marts, metric unification, dashboards and recurring reporting for business teams.',
    'p2.name': 'Walking app · NDA',
    'p2.desc': 'Analyst and part-time coordinator: requirements for features and metrics, aligning goals and KPIs, assigning tasks to the team, tracking status.',
    'p3.name': 'Telegram bot “Starosta”',
    'p3.desc': 'An org tool for a student group: schedule, notifications, queue, materials. Real audience of 33 people, live user scenarios.',
    'p4.name': 'News bot with auto-posting',
    'p4.desc': 'Pipeline: parse sources → filter relevant → rephrase to a template with an LLM → publish to Telegram. Focus: cutting manual work.',
    'p5.name': 'Web app for a startup',
    'p5.desc': 'Project-based JavaScript feature development within the startup’s tasks.',
    'p6.name': 'Applied study: ETL on Airflow, EDA, SQL',
    'p6.desc': 'Automated data collection and prep for visualization on Apache Airflow; Python analytics (EDA, viz); SQL and data-mart design tasks.',

    'stack.head': 'toolkit',
    'sk.analytics': 'analytics',
    'sk.analytics.list': 'KPIs and metrics · funnels / conversions · cohort analysis · hypotheses and effect sizing · segmentation · A/B (basics)',
    'sk.marts': 'data marts, exports',
    'sk.eda': 'wrangling, EDA',
    'sk.bi': 'bi',
    'sk.cert': '(certified)',
    'sk.etl': 'data / etl',
    'sk.dq': 'data quality control',
    'sk.dev': 'development',

    'cta.kicker': '// open to projects',
    'cta.link': 'write to me',
    'foot.tag': 'analyst · developer · moscow',

    /* about */
    'about.t1': 'between',
    'about.t2': 'the data',
    'about.t3': 'and the product',
    'about.sf': 'An analyst equally at home computing a metric and building the service that serves it.',
    'about.pull': 'I help product and business make data-driven decisions — <em>from collection and quality control</em> to metrics and dashboards.',
    'about.c1': 'Worked with product and operational metrics: <strong>KPIs, funnels, conversions, process efficiency, financials.</strong> Aligned definitions and calculation logic with stakeholders.',
    'about.c2': 'Integration experience: CRM and external systems via API → load into a DB → data marts and BI. I automate recurring reporting and data refresh.',
    'about.c3': 'Beyond analytics I build: Telegram bots in Python, web apps in JavaScript, Tilda sites. It lets me speak the team’s language and close data tasks myself.',
    'about.c4': 'Some projects are under NDA — I’m happy to discuss tasks, stack and results in person.',
    'about.exp': 'experience',
    'about.now': 'present',
    'about.exp1.h': 'Freelance / project work — product / BI analyst',
    'about.exp1.p': 'Requirements for metrics and reporting · data from CRM via API · data marts in PostgreSQL / MySQL / ClickHouse · dashboards in DataLens, Power BI, Excel · refresh automation · stakeholder work · coordinating small teams when needed.',
    'about.edu': 'education & certificates',
    'about.edu1.p': 'certificate, 21 Feb 2026',
    'about.courses': 'courses',
    'about.edu2.p': 'statistical grounding for correct metric interpretation',
    'about.edu3.p': 'computer science and engineering',
    'about.edu4.h': 'Innotech School — systems analyst',
    'about.edu4.p': 'training and selection',

    /* contact */
    'contact.t1': 'open to',
    'contact.t2': 'projects',
    'contact.sf': 'Analytics, BI, ETL, reporting automation, bots. Reach out any way that suits you — I reply within a day.',
    'contact.phone': 'phone',
    'contact.geo': 'geo',
    'contact.geo.v': 'moscow / remote · hybrid on agreement',
    'contact.nda': 'On NDA projects — on a call I’ll cover the tasks, stack, my role and outcomes. I can show anonymized dashboard fragments and bot code.'
  };

  var nodes = document.querySelectorAll('[data-i18n]');
  nodes.forEach(function (n) { n.setAttribute('data-ru', n.innerHTML); });

  var btn = document.getElementById('lang-btn');

  function apply(lang) {
    nodes.forEach(function (n) {
      var k = n.getAttribute('data-i18n');
      if (lang === 'en' && EN[k] != null) n.innerHTML = EN[k];
      else n.innerHTML = n.getAttribute('data-ru');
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
