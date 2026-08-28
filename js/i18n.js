/* RU<->EN. RU lives in the HTML; EN strings here. Exposes window.i18nApply / i18nLang. */
(function () {
  'use strict';

  var EN = {
    'mb.file': 'File', 'mb.edit': 'Edit', 'mb.view': 'View',
    'ic.works': 'Work', 'ic.profile': 'About', 'ic.contact': 'Contacts',

    'w.title': 'System', 'w.status': 'online',
    'w.m1': 'analytics experience', 'w.m2': 'bots in production', 'w.m3': 'bi platforms',
    'w.m4': 'project load', 'w.m4v': 'open',

    'ctx.works': 'Open “Work”', 'ctx.readme': 'Open readme.txt',
    'ctx.wall': 'Change wallpaper', 'ctx.about': 'About this system',

    'readme.body': '// hi. this is my desktop.<br><br>my work, profile and contacts live here as folders and files. double-click an icon or tap it in the dock. windows drag by the title bar.<br><br>— taisiya, BI / product analyst + developer',

    'fs.fav': 'Categories', 'fs.all': 'All', 'fs.bi': 'BI reporting', 'fs.bots': 'Bots',
    'fs.web': 'Web', 'fs.edu': 'Study', 'fs.items': 'items', 'fs.avail': 'open to projects',

    'p1.file': 'BI reporting', 'p2.file': 'Walking app · NDA', 'p3.file': 'Bot “Starosta”',
    'p4.file': 'News bot', 'p5.file': 'Startup web', 'p6.file': 'ETL · EDA · SQL',

    'p1.name': 'CRM + API → DB → dashboards',
    'p1.role': 'role: analyst · full cycle · 2023–2026',
    'p1.desc': 'Sources (CRM, services) via REST API → load into PostgreSQL / ClickHouse → data marts, metric unification, dashboards and recurring reporting for business teams. Automated refresh.',
    'p2.name': 'Walking app',
    'p2.role': 'role: analyst / part-time coordinator',
    'p2.desc': 'Requirements for features and metrics, aligning goals and KPIs, assigning tasks, tracking status. Details on a call.',
    'p3.name': 'Bot “Starosta”',
    'p3.role': 'role: development · product · 33 users',
    'p3.desc': 'An org tool for a student group: schedule, notifications, queue, materials. Live user scenarios with a real audience.',
    'p4.name': 'News bot with auto-posting',
    'p4.role': 'role: development · automation',
    'p4.desc': 'Pipeline: parse sources → filter relevant → rephrase to a template with an LLM → publish to Telegram. Focus: cutting manual work.',
    'p5.name': 'Web app for a startup',
    'p5.role': 'role: development (project-based)',
    'p5.desc': 'JavaScript feature development within the startup’s product tasks.',
    'p6.name': 'ETL on Airflow, EDA, SQL',
    'p6.role': 'role: practice · many projects',
    'p6.desc': 'Automated data collection and prep for visualization on Apache Airflow; Python analytics (EDA, viz); SQL and data-mart design.',

    'pr.tag': 'BI / product analyst + developer · Moscow / remote',
    'pr.p1': '<b>I help product and business make data-driven decisions</b> — from collection and quality control to metrics and dashboards.',
    'pr.p2': 'Worked with product and operational metrics: KPIs, funnels, conversions, process efficiency, financials. Aligned definitions and calculation logic with stakeholders.',
    'pr.p3': 'Integration experience: CRM and external systems via API → load into a DB → data marts and BI. I automate recurring reporting.',
    'pr.p4': 'Beyond analytics I build: Telegram bots in Python, web apps in JavaScript, Tilda sites. It lets me speak the team’s language and close data tasks myself.',
    'pr.p5': 'Some projects are under NDA — happy to discuss tasks, stack and results in person.',
    'pr.exp': 'Experience', 'pr.now': 'now',
    'pr.exp1h': 'Freelance / project work — product / BI analyst',
    'pr.exp1p': 'Requirements for metrics · data from CRM via API · data marts in PostgreSQL / MySQL / ClickHouse · dashboards in DataLens, Power BI, Excel · refresh automation · stakeholders · coordinating small teams.',
    'pr.edu': 'Education · certificates',
    'pr.edu1': 'certificate “data analysis & visualization”, 21 Feb 2026',
    'pr.courses': 'courses',
    'pr.edu2': 'statistical grounding for metric interpretation',
    'pr.edu3': 'computer science and engineering',
    'pr.edu4h': 'Innotech School — systems analyst',
    'pr.edu4p': 'training and selection',
    'pr.stack': 'Stack',

    'ct.h': 'Get in touch',
    'ct.sub': 'Analytics, BI, ETL, reporting automation, bots. I reply within a day.',
    'ct.phone': 'phone', 'ct.geo': 'geo',
    'ct.geov': 'Moscow / remote · hybrid on agreement',
    'ct.nda': 'On NDA projects — on a call I’ll cover the tasks, stack and outcomes. I can show anonymized dashboard fragments and bot code.',

    'rs.h': 'Résumé', 'rs.sub': 'Product analyst — SQL · Python · BI · metrics.',
    'rs.k1': 'format', 'rs.v1': '1 page, PDF',
    'rs.k2': 'experience', 'rs.v2': 'freelance / project work since 2023',
    'rs.k3': 'languages',
    'rs.req': 'Request the PDF by email →',

    'ab.v': 'version 2026.4 · “desktop”',
    'ab.d': 'Portfolio: BI / product analyst + developer.<br>Built with HTML · CSS · JS, no frameworks.'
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
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }

  window.i18nApply = apply;
  window.i18nLang = function () { return lang; };

  apply(lang);
  if (btn) btn.addEventListener('click', function () { apply(lang === 'en' ? 'ru' : 'en'); });
})();
