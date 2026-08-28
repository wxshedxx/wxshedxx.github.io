/* ui: mobile nav, theme toggle, Moscow clock, scroll reveal, marquee clone */
(function () {
  'use strict';

  /* ---- mobile nav ---- */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---- theme toggle (3-state aware, persisted) ---- */
  var root = document.documentElement;
  var themeBtn = document.getElementById('theme-btn');
  try {
    var saved = localStorage.getItem('tc-theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {}

  function currentTheme() {
    var attr = root.getAttribute('data-theme');
    if (attr) return attr;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function syncThemeLabel() {
    if (!themeBtn) return;
    themeBtn.textContent = currentTheme() === 'dark' ? '☀' : '☾';
  }
  syncThemeLabel();
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('tc-theme', next); } catch (e) {}
      syncThemeLabel();
    });
  }

  /* ---- Moscow clock ---- */
  var clock = document.getElementById('clock');
  if (clock) {
    var fmt = new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    });
    var tick = function () { clock.textContent = 'MSK ' + fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  }

  /* ---- marquee: duplicate track content for seamless loop ---- */
  document.querySelectorAll('.marquee__track > span').forEach(function (span) {
    var clone = span.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    span.parentNode.appendChild(clone);
  });

  /* ---- scroll reveal ---- */
  var items = document.querySelectorAll('.reveal');
  if (items.length) {
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach(function (el) { io.observe(el); });
      // safety net
      setTimeout(function () { items.forEach(function (el) { el.classList.add('is-in'); }); }, 2200);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) items.forEach(function (el) { el.classList.add('is-in'); });
      });
    }
  }
})();
