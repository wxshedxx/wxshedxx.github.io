/* ui: nav · theme · reveal · marquee · parallax · custom cursor ·
   draggable stickers · magnet button · count-up */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(hover: none)').matches;
  var root = document.documentElement;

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

  /* ---- theme (dark is default) ---- */
  var themeBtn = document.getElementById('theme-btn');
  try {
    var saved = localStorage.getItem('tc-theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {}
  function curTheme() {
    var a = root.getAttribute('data-theme');
    if (a) return a;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  function syncTheme() { if (themeBtn) themeBtn.textContent = curTheme() === 'dark' ? 'LIGHT' : 'DARK'; }
  syncTheme();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = curTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('tc-theme', next); } catch (e) {}
    syncTheme();
  });

  /* ---- reveal ---- */
  var items = document.querySelectorAll('.reveal');
  if (items.length) {
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); runCounters(en.target); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
      items.forEach(function (el) { io.observe(el); });
      setTimeout(function () { items.forEach(function (el) { el.classList.add('is-in'); }); }, 2400);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) items.forEach(function (el) { el.classList.add('is-in'); });
      });
    }
  }

  /* ---- marquee: duplicate track for seamless loop ---- */
  document.querySelectorAll('.marquee__track > span').forEach(function (span) {
    var c = span.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    span.parentNode.appendChild(c);
  });

  /* ---- count-up ---- */
  function runCounters(scope) {
    if (reduce) return;
    scope.querySelectorAll('.count').forEach(function (el) {
      var to = parseInt(el.getAttribute('data-to'), 10);
      if (isNaN(to)) return;
      var from = to > 100 ? to - 24 : 0;
      var t0 = null, dur = 900;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ---- ghost parallax ---- */
  var ghosts = [].slice.call(document.querySelectorAll('[data-parallax]'));
  if (ghosts.length && !reduce) {
    var tick = false;
    var move = function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var y = window.pageYOffset || 0;
        ghosts.forEach(function (g) {
          var r = parseFloat(g.getAttribute('data-parallax')) || 0.06;
          g.style.transform = 'translate3d(0,' + (-(y) * r).toFixed(1) + 'px,0)';
        });
        tick = false;
      });
    };
    window.addEventListener('scroll', move, { passive: true });
    move();
  }

  /* ---- custom cursor ---- */
  var cur = document.getElementById('cursor');
  var dot = document.getElementById('cursor-dot');
  if (cur && dot && !coarse && !reduce) {
    var mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
    }, { passive: true });
    (function loop() {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cur.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    var hot = 'a,button,[data-drag],[data-magnet],.job,.cell,input,textarea';
    document.addEventListener('pointerover', function (e) {
      if (e.target.closest(hot)) cur.classList.add('is-hot');
    });
    document.addEventListener('pointerout', function (e) {
      if (e.target.closest(hot)) cur.classList.remove('is-hot');
    });
    document.addEventListener('pointerdown', function () { cur.classList.add('is-hot'); });
    document.addEventListener('pointerup', function () { cur.classList.remove('is-hot'); });
  } else if (cur && dot) {
    cur.style.display = 'none'; dot.style.display = 'none';
  }

  /* ---- draggable stickers ---- */
  document.querySelectorAll('[data-drag]').forEach(function (el) {
    var drag = false, ox = 0, oy = 0, lastX = 0;
    el.addEventListener('pointerdown', function (e) {
      drag = true;
      var r = el.getBoundingClientRect();
      el.style.position = 'fixed';
      el.style.left = r.left + 'px';
      el.style.top = r.top + 'px';
      el.style.right = 'auto';
      el.style.margin = '0';
      ox = e.clientX - r.left; oy = e.clientY - r.top; lastX = e.clientX;
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var x = e.clientX - ox, y = e.clientY - oy;
      x = Math.max(4, Math.min(innerWidth - el.offsetWidth - 4, x));
      y = Math.max(4, Math.min(innerHeight - el.offsetHeight - 4, y));
      var vel = e.clientX - lastX; lastX = e.clientX;
      el.style.left = x + 'px'; el.style.top = y + 'px';
      el.style.transform = 'rotate(' + Math.max(-16, Math.min(16, vel * 0.6 - 7)) + 'deg)';
    });
    el.addEventListener('pointerup', function () { drag = false; el.style.transform = 'rotate(-7deg)'; });
  });

  /* ---- magnet button ---- */
  if (!coarse && !reduce) {
    document.querySelectorAll('[data-magnet]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + dx * 0.18 + 'px,' + dy * 0.18 + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }
})();
