/* хтонь-люкс: folder sheets → project drawer, copy-to-clipboard, year. */
(function () {
  'use strict';

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  var RU = document.documentElement.lang !== 'en';
  document.addEventListener('langchange', function (e) {
    RU = e.detail !== 'en';
    if (openId) fillDrawer(openId);         /* re-render open drawer in new lang */
  });

  /* ---- project drawer ---- */
  var src = document.getElementById('proj-src');
  var drawer = document.getElementById('drawer');
  var dN = document.getElementById('d-n');
  var dT = document.getElementById('d-t');
  var dRole = document.getElementById('d-role');
  var dTags = document.getElementById('d-tags');
  var dx = document.getElementById('drawer-x');
  var openId = null;

  function fillDrawer(id) {
    var node = src && src.querySelector('[data-proj="' + id + '"]');
    if (!node) return;
    dN.textContent = node.getAttribute('data-n');
    dT.innerHTML = node.querySelector('span').innerHTML;
    dRole.innerHTML = node.querySelector('p').innerHTML;
    dTags.innerHTML = '';
    (node.querySelector('em').textContent || '').split('|').forEach(function (t) {
      if (!t.trim()) return;
      var s = document.createElement('span');
      s.className = 'tag';
      s.textContent = t.trim();
      dTags.appendChild(s);
    });
    if (window.i18nApply) window.i18nApply();
  }

  function openDrawer(id) {
    openId = id;
    fillDrawer(id);
    drawer.hidden = false;
    drawer.scrollIntoView({ block: 'nearest' });
    dx.focus();
  }
  function closeDrawer() {
    drawer.hidden = true;
    openId = null;
  }

  document.querySelectorAll('.sheet[data-proj]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-proj');
      if (id === openId) { closeDrawer(); return; }
      openDrawer(id);
    });
  });
  if (dx) dx.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openId) closeDrawer();
  });

  /* ---- copy to clipboard on contacts ---- */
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
