/* хтонь-люкс: minimal. copy-to-clipboard on contacts, year. no scroll animation. */
(function () {
  'use strict';

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  var RU = document.documentElement.lang !== 'en';
  document.addEventListener('langchange', function (e) { RU = e.detail !== 'en'; });

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      var restore = btn.textContent;
      function done(ok) {
        btn.textContent = ok ? (RU ? 'скопировано' : 'copied') : val;
        setTimeout(function () { btn.textContent = restore; }, 1300);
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
