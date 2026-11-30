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
      var span = btn.querySelector('[data-copy-status]') || btn.querySelector('span:last-child') || btn;
      var restore = span.textContent;
      function done(ok) {
        span.textContent = ok ? 'адрес скопирован ✓' : 'выделите и скопируйте адрес';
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

})();
