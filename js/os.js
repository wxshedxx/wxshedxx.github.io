/* ТАИСИЯ OS — boot · clock · theme · window manager · dock · finder ·
   draggable icons/widget · context menu · terminal */
(function () {
  'use strict';

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = matchMedia('(hover: none)').matches;
  var small = function () { return matchMedia('(max-width: 560px)').matches; };
  var root = document.documentElement;
  var L = function () { return (window.i18nLang && window.i18nLang()) || 'ru'; };
  var T = function (ru, en) { return L() === 'en' ? en : ru; };

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById('theme-btn');
  try {
    var st = localStorage.getItem('tc-theme');
    if (st === 'light' || st === 'dark') root.setAttribute('data-theme', st);
  } catch (e) {}
  function curTheme() {
    return root.getAttribute('data-theme') ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  function syncTheme() { if (themeBtn) themeBtn.textContent = curTheme() === 'dark' ? '☀' : '☾'; }
  syncTheme();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var n = curTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', n);
    try { localStorage.setItem('tc-theme', n); } catch (e) {}
    syncTheme();
  });

  /* ---------- clock ---------- */
  var clockEl = document.getElementById('clock');
  function tickClock() {
    if (!clockEl) return;
    var d = new Date();
    clockEl.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tickClock(); setInterval(tickClock, 15000);

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- boot ---------- */
  var boot = document.getElementById('boot');
  var fill = document.getElementById('boot-fill');
  var btxt = document.getElementById('boot-txt');
  var bskip = document.getElementById('boot-skip');
  var booted = false;
  try { booted = sessionStorage.getItem('tc-booted') === '1'; } catch (e) {}

  function finishBoot() {
    if (!boot || boot.classList.contains('done')) return;
    boot.classList.add('done');
    try { sessionStorage.setItem('tc-booted', '1'); } catch (e) {}
    revealMeters();
    handleHash();
    setTimeout(function () { boot && boot.remove(); }, 600);
  }
  if (bskip) bskip.addEventListener('click', finishBoot);

  if (booted || reduce || !boot) {
    if (fill) fill.style.width = '100%';
    finishBoot();
  } else {
    var msgs = L() === 'en'
      ? ['booting…', 'mounting /work', 'loading dashboards', 'checking data quality', 'ready']
      : ['загрузка системы…', 'монтирую /работы', 'подгружаю дашборды', 'проверяю качество данных', 'готово'];
    var p = 0, i = 0;
    var iv = setInterval(function () {
      p = Math.min(100, p + 8 + Math.random() * 14);
      if (fill) fill.style.width = p + '%';
      var mi = Math.min(msgs.length - 1, Math.floor(p / 100 * msgs.length));
      if (mi !== i) { i = mi; if (btxt) btxt.textContent = msgs[i]; }
      if (p >= 100) { clearInterval(iv); setTimeout(finishBoot, 320); }
    }, 180);
  }

  /* ---------- window manager ---------- */
  var srcRoot = document.getElementById('win-src');
  var wins = {};
  var zTop = 20;
  var openCount = 0;

  function raise(win) {
    zTop++; win.style.zIndex = zTop;
    Object.keys(wins).forEach(function (k) { wins[k].classList.toggle('behind', wins[k] !== win); });
  }

  function updateDock() {
    document.querySelectorAll('.dock__item[data-open]').forEach(function (d) {
      d.classList.toggle('running', !!wins[d.getAttribute('data-open')]);
    });
  }

  function closeWin(id) {
    var w = wins[id];
    if (!w) return;
    w.classList.add('closing');
    var done = function () { w.remove(); delete wins[id]; updateDock(); };
    if (reduce) done(); else setTimeout(done, 150);
  }

  function openWin(id, origin) {
    if (wins[id]) { raise(wins[id]); return wins[id]; }
    var src = srcRoot && srcRoot.querySelector('[data-win="' + id + '"]');
    if (!src) return null;

    var win = document.createElement('section');
    win.className = 'window';
    win.setAttribute('data-id', id);
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', src.getAttribute('data-title') || id);

    var w = parseInt(src.getAttribute('data-w'), 10) || 460;
    var h = parseInt(src.getAttribute('data-h'), 10) || 0;
    win.style.width = Math.min(w, innerWidth - 24) + 'px';
    if (h) win.style.height = Math.min(h, innerHeight - 120) + 'px';

    var bar = document.createElement('div');
    bar.className = 'win__bar';
    bar.innerHTML =
      '<div class="win__lights">' +
        '<button class="tl tl--r" data-act="close" aria-label="Закрыть"></button>' +
        '<span class="tl tl--y"></span>' +
        '<button class="tl tl--g" data-act="zoom" aria-label="Развернуть"></button>' +
      '</div>' +
      '<div class="win__title"></div>';
    bar.querySelector('.win__title').textContent = src.getAttribute('data-title') || id;

    var body = document.createElement('div');
    body.className = 'win__body';
    var frag = src.cloneNode(true);
    while (frag.firstChild) body.appendChild(frag.firstChild);

    win.appendChild(bar);
    win.appendChild(body);

    // position
    if (small()) {
      // CSS handles full-screen sheet
    } else {
      var ox = 60 + (openCount % 6) * 30;
      var oy = 46 + (openCount % 6) * 26;
      win.style.left = Math.max(8, Math.min(ox, innerWidth - w - 8)) + 'px';
      win.style.top = Math.max(38, oy) + 'px';
    }
    openCount++;

    document.body.appendChild(win);
    wins[id] = win;
    raise(win);
    updateDock();
    if (window.i18nApply) window.i18nApply();

    // per-window wiring
    bar.addEventListener('pointerdown', function (e) {
      raise(win);
      if (e.target.closest('.tl') || small()) return;
      startDrag(win, e);
    });
    win.addEventListener('pointerdown', function () { raise(win); }, true);
    bar.querySelector('[data-act="close"]').addEventListener('click', function () { closeWin(id); });
    bar.querySelector('[data-act="zoom"]').addEventListener('click', function () { toggleZoom(win); });

    body.querySelectorAll('[data-open]').forEach(function (el) {
      el.addEventListener('click', function () { openWin(el.getAttribute('data-open'), el); });
    });

    if (id === 'works') initFinder(win);
    if (id === 'terminal') initTerminal(win);

    // entrance from origin
    if (!reduce && origin && !small()) {
      var r = origin.getBoundingClientRect();
      var wr = win.getBoundingClientRect();
      var tx = r.left + r.width / 2 - (wr.left + wr.width / 2);
      var ty = r.top + r.height / 2 - (wr.top + wr.height / 2);
      win.animate(
        [{ transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.2)', opacity: 0 },
         { transform: 'none', opacity: 1 }],
        { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
    }
    return win;
  }

  function startDrag(win, e) {
    var sx = e.clientX, sy = e.clientY;
    var r = win.getBoundingClientRect();
    var ox = r.left, oy = r.top;
    win.setPointerCapture && win.setPointerCapture(e.pointerId);
    function mv(ev) {
      var x = ox + (ev.clientX - sx);
      var y = oy + (ev.clientY - sy);
      x = Math.max(-r.width + 80, Math.min(innerWidth - 80, x));
      y = Math.max(32, Math.min(innerHeight - 44, y));
      win.style.left = x + 'px'; win.style.top = y + 'px';
    }
    function up() {
      document.removeEventListener('pointermove', mv);
      document.removeEventListener('pointerup', up);
    }
    document.addEventListener('pointermove', mv);
    document.addEventListener('pointerup', up);
  }

  function toggleZoom(win) {
    if (small()) return;
    if (win.__zoomed) {
      Object.assign(win.style, win.__prev);
      win.__zoomed = false;
    } else {
      win.__prev = { left: win.style.left, top: win.style.top, width: win.style.width, height: win.style.height };
      Object.assign(win.style, { left: '12px', top: '40px', width: (innerWidth - 24) + 'px', height: (innerHeight - 100) + 'px' });
      win.__zoomed = true;
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var top = null, z = -1;
      Object.keys(wins).forEach(function (k) {
        var zz = +wins[k].style.zIndex || 0;
        if (zz > z) { z = zz; top = k; }
      });
      if (top) closeWin(top);
      closeCtx();
    }
  });

  /* ---------- openers: icons + dock ---------- */
  document.querySelectorAll('.dock__item[data-open]').forEach(function (d) {
    d.addEventListener('click', function () {
      openWin(d.getAttribute('data-open'), d);
      if (!reduce) d.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }], { duration: 320 });
    });
  });

  var iconWrap = document.getElementById('icons');
  document.querySelectorAll('.icon[data-open]').forEach(function (ic) {
    var moved = false;
    ic.addEventListener('click', function () {
      if (moved) { moved = false; return; }
      document.querySelectorAll('.icon.sel').forEach(function (x) { x.classList.remove('sel'); });
      ic.classList.add('sel');
      if (coarse || small()) openWin(ic.getAttribute('data-open'), ic);
    });
    ic.addEventListener('dblclick', function () { openWin(ic.getAttribute('data-open'), ic); });
    ic.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWin(ic.getAttribute('data-open'), ic); }
    });
    // drag on desktop
    if (!coarse && !small()) {
      ic.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        var sx = e.clientX, sy = e.clientY;
        var r = ic.getBoundingClientRect();
        var pr = iconWrap.getBoundingClientRect();
        var started = false;
        ic.setPointerCapture(e.pointerId);
        function mv(ev) {
          if (!started && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return;
          if (!started) {
            started = true; moved = true;
            iconWrap.style.position = 'static';
            document.querySelectorAll('#icons .icon').forEach(function (o) {
              if (o === ic) return;
              var or = o.getBoundingClientRect();
              o.style.position = 'absolute';
              o.style.left = or.left + 'px'; o.style.top = or.top + 'px';
            });
            ic.style.position = 'absolute';
          }
          ic.style.left = (r.left + (ev.clientX - sx)) + 'px';
          ic.style.top = (r.top + (ev.clientY - sy)) + 'px';
        }
        function up() {
          ic.releasePointerCapture && ic.releasePointerCapture(e.pointerId);
          document.removeEventListener('pointermove', mv);
          document.removeEventListener('pointerup', up);
        }
        document.addEventListener('pointermove', mv);
        document.addEventListener('pointerup', up);
      });
    }
  });

  /* ---------- system widget ---------- */
  var widget = document.getElementById('widget-sys');
  var dockSys = document.getElementById('dock-sys');
  function placeWidget() {
    if (!widget || small()) return;
    widget.style.left = '20px';
    widget.style.bottom = '86px';
  }
  placeWidget();
  if (dockSys) dockSys.addEventListener('click', function () {
    if (!widget) return;
    widget.classList.toggle('hidden');
  });
  if (widget && !coarse && !small()) {
    widget.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a,button')) return;
      var r = widget.getBoundingClientRect();
      var sx = e.clientX, sy = e.clientY;
      widget.style.bottom = 'auto';
      widget.style.top = r.top + 'px'; widget.style.left = r.left + 'px';
      widget.setPointerCapture(e.pointerId);
      function mv(ev) {
        widget.style.left = Math.max(6, Math.min(innerWidth - r.width - 6, r.left + ev.clientX - sx)) + 'px';
        widget.style.top = Math.max(34, Math.min(innerHeight - 60, r.top + ev.clientY - sy)) + 'px';
      }
      function up() { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); }
      document.addEventListener('pointermove', mv);
      document.addEventListener('pointerup', up);
    });
  }
  function revealMeters() {
    document.querySelectorAll('.meter__fill').forEach(function (m) {
      m.style.width = (m.getAttribute('data-w') || 50) + '%';
    });
  }
  if (booted || reduce) revealMeters();

  /* ---------- finder filter ---------- */
  function initFinder(win) {
    var btns = win.querySelectorAll('.finder__side button');
    var files = win.querySelectorAll('.file');
    var count = win.querySelector('#finder-count');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var cat = b.getAttribute('data-cat');
        var n = 0;
        files.forEach(function (f) {
          var show = cat === 'all' || f.getAttribute('data-cat') === cat;
          f.classList.toggle('hidden', !show);
          if (show) n++;
        });
        if (count) count.textContent = n;
      });
    });
  }

  /* ---------- context menu ---------- */
  var ctx = document.getElementById('ctx');
  var desktop = document.getElementById('desktop');
  function closeCtx() { ctx && ctx.classList.remove('open'); }
  if (ctx && desktop) {
    desktop.addEventListener('contextmenu', function (e) {
      if (e.target.closest('.window, .widget')) return;
      e.preventDefault();
      ctx.style.left = Math.min(e.clientX, innerWidth - 200) + 'px';
      ctx.style.top = Math.min(e.clientY, innerHeight - 160) + 'px';
      ctx.classList.add('open');
    });
    document.addEventListener('pointerdown', function (e) {
      if (!e.target.closest('#ctx')) closeCtx();
    });
    ctx.querySelectorAll('button[data-ctx]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-ctx');
        closeCtx();
        if (a === 'wall') {
          var order = ['', 'mint', 'coral', 'slate'];
          var cur = document.body.getAttribute('data-wall') || '';
          var next = order[(order.indexOf(cur) + 1) % order.length];
          if (next) document.body.setAttribute('data-wall', next);
          else document.body.removeAttribute('data-wall');
        } else if (a === 'about') { openWin('about'); }
        else { openWin(a); }
      });
    });
  }
  var mbLogo = document.getElementById('mb-logo');
  if (mbLogo) mbLogo.addEventListener('click', function () { openWin('about', mbLogo); });

  /* ---------- terminal ---------- */
  function initTerminal(win) {
    var host = win.querySelector('#term');
    if (!host) return;
    host.style.cssText = 'font-family:var(--mono);font-size:12.5px;line-height:1.6;padding:12px;height:100%;overflow:auto;background:var(--win-2);color:var(--ink)';
    var en = L() === 'en';
    var out = [];
    function write(s) { out.push(s); render(); }
    function render() {
      host.innerHTML = out.join('<br>') +
        '<br><span style="color:var(--sel)">taisiya@os</span>:~$ <span id="tcaret">_</span>';
      host.scrollTop = host.scrollHeight;
    }
    var cmds = {
      help: en ? 'commands: whoami · ls · skills · projects · contact · clear' : 'команды: whoami · ls · skills · projects · contact · clear',
      whoami: en ? 'taisiya chegodaeva — BI / product analyst + developer' : 'таисия чегодаева — BI / продуктовый аналитик + разработчик',
      ls: 'работы/  о-себе/  контакты/  резюме.pdf  readme.txt',
      skills: 'SQL · Python(pandas,numpy) · DataLens · Power BI · Airflow · REST API · BPMN/UML · JavaScript · Tilda',
      projects: en ? 'open the “Work” folder — 6 items' : 'открой папку «Работы» — 6 объектов',
      contact: 'taisiyachegodaeva@gmail.com · t.me/taisechko',
      sudo: en ? 'nice try :)' : 'а вот это не надо :)'
    };
    write(en ? "type 'help'." : "введи 'help'.");
    host.addEventListener('keydown', function () {});
    host.tabIndex = 0;
    var buf = '';
    host.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        write('<span style="color:var(--sel)">taisiya@os</span>:~$ ' + buf);
        var c = buf.trim().toLowerCase();
        if (c === 'clear') { out = []; }
        else if (c) write(cmds[c] || (en ? 'command not found: ' + c : 'команда не найдена: ' + c));
        buf = ''; render();
      } else if (e.key === 'Backspace') { buf = buf.slice(0, -1); previewBuf(); }
      else if (e.key.length === 1) { buf += e.key; previewBuf(); }
    });
    function previewBuf() {
      render();
      var car = host.querySelector('#tcaret');
      if (car) car.textContent = buf + '_';
    }
    setTimeout(function () { host.focus(); }, 50);
  }

  /* ---------- deep link ---------- */
  function handleHash() {
    var h = (location.hash || '').replace('#', '');
    var map = { about: 'profile', 'o-sebe': 'profile', work: 'works', works: 'works', contact: 'contact', contacts: 'contact', resume: 'resume', profile: 'profile' };
    if (map[h]) openWin(map[h]);
  }
  window.addEventListener('hashchange', handleHash);

  /* re-render terminal / boot language on switch is not retro-active; fine */
})();
