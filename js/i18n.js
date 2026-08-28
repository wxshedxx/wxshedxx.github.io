/* lightweight RU<->EN switch. RU lives in the HTML; EN strings here. */
(function () {
  'use strict';

  var EN = {
    'nav.work': 'Work',
    'nav.about': 'About',
    'nav.contact': 'Contact',

    'hero.eyebrow': 'Product / BI analyst · developer',
    'hero.lead': 'I help product and business make data-driven decisions — from data collection and quality to metrics and dashboards. And I build what generates that data: integrations, Telegram bots, web apps.',
    'spec.role': 'Role', 'spec.role.v': 'Product / BI analyst · developer',
    'spec.base': 'Base', 'spec.base.v': 'Moscow / remote · hybrid on agreement',
    'spec.stack': 'Stack',
    'spec.lang': 'Langs', 'spec.lang.v': 'Russian · English B1',

    'm.freelance': 'freelance in analytics since',
    'm.bots': 'Telegram bots in production',
    'm.bi': 'BI platforms in use',
    'm.nda': 'NDA projects — details on a call',

    'work.eyebrow': 'Selected projects',
    'work.title': 'What I did — and what can be shown',
    'work.note': 'Some work is under NDA: I describe the task and outcome, without client data. Screenshots and walk-throughs on request.',
    'p1.name': 'BI reporting: CRM + API → DB → dashboards',
    'p1.meta': 'Connecting sources (CRM, services) via REST API, loading into PostgreSQL / ClickHouse, data marts, metric unification, dashboards and recurring reporting for business teams.',
    'p2.name': 'Walking app · NDA',
    'p2.meta': 'Analyst and part-time coordinator: requirements for features and metrics, aligning goals and KPIs, assigning tasks to the team and tracking status.',
    'p3.name': 'Telegram bot “Starosta”',
    'p3.meta': 'An org tool for a student group: schedule, notifications, queue, materials. Real audience of 33 people, live user scenarios.',
    'p4.name': 'News bot with auto-posting',
    'p4.meta': 'Pipeline: parse sources → filter relevant → rephrase to a template with an LLM → publish to Telegram. Focus: cutting manual work.',
    'p5.name': 'Web app for a startup',
    'p5.meta': 'Project-based JavaScript feature development within the startup’s tasks.',
    'p6.name': 'Applied study: ETL on Airflow, EDA, SQL',
    'p6.meta': 'Automated data collection and prep for visualization on Apache Airflow; analytical work in Python (EDA, viz); SQL and data-mart design tasks.',

    'skills.eyebrow': 'Stack',
    'sk.analytics': 'Product analytics',
    'sk.cohort': 'cohort analysis', 'sk.hyp': 'hypotheses, effect sizing', 'sk.seg': 'segmentation',
    'sk.marts': 'data marts, exports', 'sk.eda': 'wrangling, EDA',
    'sk.bi': 'BI & reporting', 'sk.etl': 'Data & ETL', 'sk.dq': 'data quality control',
    'sk.dev': 'Development',

    'cta.title': 'Need an analyst<br>who can also build it?',
    'cta.lead': 'I’ll walk you through NDA tasks, stack and outcomes — on a short call.',
    'cta.btn': 'Get in touch →',
    'foot.tag': 'Analyst · developer · Moscow',

    /* about */
    'about.eyebrow': 'About',
    'about.h1a': 'Data —',
    'about.h1b': 'and what creates it',
    'about.p1': '<strong>Product / BI analyst.</strong> I help product and business make data-driven decisions — from data collection and quality control to metrics and dashboards.',
    'about.p2': 'Worked with product and operational metrics: KPIs, funnels, conversions, process efficiency, financials. Aligned definitions and calculation logic with stakeholders.',
    'about.p3': 'Integration experience: CRM and external systems via API → load into a DB → data marts and BI. I can automate recurring reporting.',
    'about.p4': 'Beyond analytics I build: Telegram bots in Python, web apps in JavaScript, Tilda sites. It lets me speak the team’s language and close data tasks myself.',
    'about.p5': 'Some projects are under NDA — I’m happy to discuss tasks, stack and results in person.',
    'about.exp': 'Experience',
    'about.now': 'present',
    'about.exp1.h': 'Freelance / project work — product / BI analyst',
    'about.exp1.p': 'Requirements for metrics and reporting · data from CRM and internal systems via API · data marts in PostgreSQL / MySQL / ClickHouse · dashboards in DataLens, Power BI, Excel · data refresh automation · stakeholder work · coordinating small teams when needed.',
    'about.edu': 'Education & certificates',
    'about.edu1.p': 'Certificate, 21 Feb 2026',
    'about.courses': 'Courses',
    'about.edu2.p': 'Statistical grounding for correct metric interpretation',
    'about.edu3.p': 'Computer science and engineering',
    'about.edu4.h': 'Innotech School — systems analyst',
    'about.edu4.p': 'Training and selection',
    'about.cta.title': 'Let’s talk<br>about your task',

    /* contact */
    'contact.h1a': 'Open to',
    'contact.h1b': 'projects',
    'contact.lead': 'Analytics, BI, ETL, reporting automation, bots. Reach out any way that suits you — I reply within a day.',
    'contact.phone': 'Phone',
    'contact.geo': 'Geo',
    'contact.geo.v': 'Moscow / remote · hybrid on agreement',
    'contact.nda': 'On NDA projects: on a call I’ll cover the tasks, stack, my role and outcomes. I can show anonymized dashboard fragments and bot code.'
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
