/* общий скрипт: год, копирование контакта, счётчик судоку на главной */
(function () {
  'use strict';

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  var skc = document.getElementById('sk-count');
  if (skc) {
    try { skc.textContent = localStorage.getItem('tc-sudoku-solved') || '0'; } catch (e) {}
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      var span = btn.querySelector('span:last-child') || btn;
      var restore = span.textContent;
      function done(ok) {
        span.textContent = ok ? 'скопировано' : val;
        setTimeout(function () { span.textContent = restore; }, 1300);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () { done(true); }, function () { done(false); });
      } else {
        try {
          var ta = document.createElement('textarea');
          ta.value = val; ta.style.position = 'fixed'; ta.style.top = '-999px';
          document.body.appendChild(ta); ta.select();
          done(document.execCommand('copy'));
          document.body.removeChild(ta);
        } catch (e) { done(false); }
      }
    });
  });

  /* draggable stickers (о себе) — desktop only */
  var fine = window.matchMedia('(hover: hover) and (min-width: 821px)').matches;
  var noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine && !noMotion) {
    document.querySelectorAll('[data-drag]').forEach(function (el) {
      el.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        var r = el.getBoundingClientRect();
        var rot = el.style.transform;
        el.style.position = 'fixed';
        el.style.margin = '0';
        el.style.left = r.left + 'px';
        el.style.top = r.top + 'px';
        el.style.right = 'auto';
        el.style.bottom = 'auto';
        el.style.zIndex = 60;
        var ox = e.clientX - r.left, oy = e.clientY - r.top, lastX = e.clientX;
        el.setPointerCapture(e.pointerId);
        function mv(ev) {
          var x = Math.max(4, Math.min(innerWidth - el.offsetWidth - 4, ev.clientX - ox));
          var y = Math.max(4, Math.min(innerHeight - el.offsetHeight - 4, ev.clientY - oy));
          var tilt = Math.max(-14, Math.min(14, (ev.clientX - lastX) * 0.7));
          lastX = ev.clientX;
          el.style.left = x + 'px'; el.style.top = y + 'px';
          el.style.transform = 'rotate(' + tilt + 'deg)';
        }
        function up() {
          el.releasePointerCapture(e.pointerId);
          el.removeEventListener('pointermove', mv);
          el.removeEventListener('pointerup', up);
          el.style.transform = rot || 'rotate(-2deg)';
        }
        el.addEventListener('pointermove', mv);
        el.addEventListener('pointerup', up);
        e.preventDefault();
      });
    });
  }
})();
