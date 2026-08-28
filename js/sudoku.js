/* Судоку — свой генератор и решатель с возвратом (backtracking). Без библиотек. */
(function () {
  'use strict';

  /* ---------- solver core ---------- */
  function findEmpty(g) { for (var i = 0; i < 81; i++) if (g[i] === 0) return i; return -1; }

  function ok(g, idx, val) {
    var r = (idx / 9) | 0, c = idx % 9;
    for (var i = 0; i < 9; i++) {
      if (g[r * 9 + i] === val) return false;
      if (g[i * 9 + c] === val) return false;
    }
    var br = r - r % 3, bc = c - c % 3;
    for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++)
      if (g[(br + y) * 9 + bc + x] === val) return false;
    return true;
  }

  function solve(g) {
    var idx = findEmpty(g);
    if (idx === -1) return true;
    for (var v = 1; v <= 9; v++) {
      if (ok(g, idx, v)) {
        g[idx] = v;
        if (solve(g)) return true;
        g[idx] = 0;
      }
    }
    return false;
  }

  function countSolutions(g, limit) {
    var idx = findEmpty(g);
    if (idx === -1) return 1;
    var total = 0;
    for (var v = 1; v <= 9; v++) {
      if (ok(g, idx, v)) {
        g[idx] = v;
        total += countSolutions(g, limit);
        g[idx] = 0;
        if (total >= limit) return total;
      }
    }
    return total;
  }

  function shuffled(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = (Math.random() * (i + 1)) | 0;
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function generateFull() {
    var g = new Array(81).fill(0);
    (function fill(pos) {
      if (pos === 81) return true;
      if (g[pos] !== 0) return fill(pos + 1);
      var order = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      for (var k = 0; k < 9; k++) {
        if (ok(g, pos, order[k])) {
          g[pos] = order[k];
          if (fill(pos + 1)) return true;
          g[pos] = 0;
        }
      }
      return false;
    })(0);
    return g;
  }

  function makePuzzle(clues) {
    var full = generateFull();
    var puzzle = full.slice();
    var order = shuffled(Array.from({ length: 81 }, function (_, i) { return i; }));
    var removed = 0;
    for (var i = 0; i < order.length && 81 - removed > clues; i++) {
      var idx = order[i];
      var backup = puzzle[idx];
      if (backup === 0) continue;
      puzzle[idx] = 0;
      var test = puzzle.slice();
      if (countSolutions(test, 2) !== 1) { puzzle[idx] = backup; }
      else { removed++; }
    }
    return { puzzle: puzzle, solution: full };
  }

  var LEVELS = { 'легко': 44, 'средне': 34, 'сложно': 28 };

  /* ---------- state ---------- */
  var boardEl = document.getElementById('sk-board');
  var padEl = document.getElementById('sk-pad');
  var timerEl = document.getElementById('sk-timer');
  var countEl = document.getElementById('sk-solved');
  var levelBtns = document.querySelectorAll('[data-level]');
  var msgEl = document.getElementById('sk-msg');

  var cells = [];
  var puzzle = [], solution = [], grid = [];
  var sel = -1, undo = [], level = 'средне';
  var t0 = 0, tick = null, running = false, byAlgo = false;

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  function fmt(ms) {
    var s = Math.floor(ms / 1000);
    return String((s / 60) | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function startTimer() {
    t0 = Date.now(); running = true;
    clearInterval(tick);
    tick = setInterval(function () { if (running) timerEl.textContent = fmt(Date.now() - t0); }, 500);
    timerEl.textContent = '00:00';
  }
  function stopTimer() { running = false; clearInterval(tick); }

  function buildBoard() {
    boardEl.innerHTML = '';
    cells = [];
    for (var i = 0; i < 81; i++) {
      var c = document.createElement('button');
      c.type = 'button';
      c.className = 'sk-cell';
      var col = i % 9, row = (i / 9) | 0;
      if (col === 2 || col === 5) c.classList.add('br');
      if (row === 2 || row === 5) c.classList.add('bb');
      c.setAttribute('aria-label', 'клетка ' + (row + 1) + '-' + (col + 1));
      (function (idx) { c.addEventListener('click', function () { select(idx); }); })(i);
      boardEl.appendChild(c);
      cells.push(c);
    }
  }

  function render() {
    for (var i = 0; i < 81; i++) {
      var c = cells[i];
      var v = grid[i];
      c.textContent = v || '';
      c.className = 'sk-cell' + ((i % 9 === 2 || i % 9 === 5) ? ' br' : '') + (((i / 9 | 0) === 2 || (i / 9 | 0) === 5) ? ' bb' : '');
      if (puzzle[i] !== 0) c.classList.add('given');
      else if (v !== 0) c.classList.add('user');
    }
    // peers + selection
    if (sel >= 0) {
      var sr = (sel / 9) | 0, sc = sel % 9, sbr = sr - sr % 3, sbc = sc - sc % 3;
      for (var j = 0; j < 81; j++) {
        var r = (j / 9) | 0, cc = j % 9;
        if (r === sr || cc === sc || (r >= sbr && r < sbr + 3 && cc >= sbc && cc < sbc + 3)) cells[j].classList.add('peer');
      }
      cells[sel].classList.remove('peer');
      cells[sel].classList.add('sel');
      var sv = grid[sel];
      if (sv) for (var s = 0; s < 81; s++) if (grid[s] === sv) cells[s].classList.add('same');
    }
    updatePad();
    // conflicts
    for (var k = 0; k < 81; k++) {
      var val = grid[k];
      if (!val) continue;
      grid[k] = 0;
      if (!ok(grid, k, val)) cells[k].classList.add('bad');
      grid[k] = val;
    }
    checkWin();
  }

  function select(i) { sel = i; render(); }

  function updatePad() {
    if (!padEl) return;
    var count = {};
    for (var i = 0; i < 81; i++) if (grid[i]) count[grid[i]] = (count[grid[i]] || 0) + 1;
    Array.prototype.forEach.call(padEl.children, function (b) {
      var d = +b.textContent;
      if (d >= 1 && d <= 9) b.classList.toggle('used', count[d] === 9);
    });
  }

  function setVal(v) {
    if (sel < 0 || puzzle[sel] !== 0) return;
    if (!running && grid.some(function (x) { return x === 0; })) startTimer();
    undo.push({ i: sel, prev: grid[sel] });
    grid[sel] = v;
    render();
  }

  function doUndo() {
    var m = undo.pop();
    if (!m) return;
    if (m.full) { grid = m.full; byAlgo = false; cells.forEach(function (c) { c.classList.remove('done'); }); }
    else { grid[m.i] = m.prev; sel = m.i; }
    render();
  }

  function checkWin() {
    for (var i = 0; i < 81; i++) if (grid[i] === 0) return;
    for (var k = 0; k < 81; k++) {
      var val = grid[k]; grid[k] = 0;
      var good = ok(grid, k, val); grid[k] = val;
      if (!good) return;
    }
    // filled correctly
    stopTimer();
    cells.forEach(function (c) { c.classList.add('done'); });
    if (byAlgo) { return; }
    var n = parseInt(read('tc-sudoku-solved') || '0', 10) + 1;
    store('tc-sudoku-solved', String(n));
    if (countEl) countEl.textContent = n;
    if (msgEl) msgEl.textContent = 'решено за ' + timerEl.textContent + '. новая?';
    var promo = document.getElementById('sk-promo');
    if (promo && level === 'сложно') promo.hidden = false;
  }

  function newGame() {
    if (msgEl) msgEl.textContent = 'генерирую…';
    setTimeout(function () {
      var made = makePuzzle(LEVELS[level] || 34);
      puzzle = made.puzzle; solution = made.solution;
      grid = puzzle.slice();
      undo = []; sel = -1; byAlgo = false;
      var promo = document.getElementById('sk-promo');
      if (promo) promo.hidden = true;
      render();
      startTimer();
      if (msgEl) msgEl.textContent = 'уровень: ' + level;
    }, 20);
  }

  function autoSolve() {
    var work = puzzle.slice();
    if (solve(work)) {
      undo.push({ full: grid.slice() });
      byAlgo = true;
      grid = work;
      stopTimer();
      render();
      if (msgEl) msgEl.textContent = 'решено алгоритмом с возвратом';
    }
  }

  /* ---------- number pad ---------- */
  if (padEl) {
    for (var d = 1; d <= 9; d++) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = d;
      (function (n) { b.addEventListener('click', function () { setVal(n); }); })(d);
      padEl.appendChild(b);
    }
    var clr = document.createElement('button');
    clr.type = 'button'; clr.textContent = '×';
    clr.addEventListener('click', function () { setVal(0); });
    padEl.appendChild(clr);
  }

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', function (e) {
    if (document.body.getAttribute('data-page') !== 'sudoku') return;
    if (sel < 0) return;
    if (e.key >= '1' && e.key <= '9') { setVal(+e.key); e.preventDefault(); }
    else if (e.key === '0' || e.key === 'Backspace' || e.key === 'Delete') { setVal(0); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' && sel % 9 > 0) select(sel - 1);
    else if (e.key === 'ArrowRight' && sel % 9 < 8) select(sel + 1);
    else if (e.key === 'ArrowUp' && sel > 8) select(sel - 9);
    else if (e.key === 'ArrowDown' && sel < 72) select(sel + 9);
  });

  levelBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      level = btn.getAttribute('data-level');
      levelBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      newGame();
    });
  });
  var nb = document.getElementById('sk-new'); if (nb) nb.addEventListener('click', newGame);
  var ub = document.getElementById('sk-undo'); if (ub) ub.addEventListener('click', doUndo);
  var sb = document.getElementById('sk-solve'); if (sb) sb.addEventListener('click', autoSolve);

  if (countEl) countEl.textContent = read('tc-sudoku-solved') || '0';

  buildBoard();
  newGame();
})();
