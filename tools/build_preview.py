"""Собирает все 5 страниц сайта в один файл-превью с hash-роутером.
Запуск:  python tools/build_preview.py <output.html>
Только для демонстрации в артефакте — рабочий сайт это отдельные файлы."""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "preview.html"

css = (ROOT / "css/styles.css").read_text(encoding="utf-8")
site_js = (ROOT / "js/site.js").read_text(encoding="utf-8")
sudoku_js = (ROOT / "js/sudoku.js").read_text(encoding="utf-8")
case_js = (ROOT / "js/case.js").read_text(encoding="utf-8")

# DATA object out of case.js
data_src = re.search(r"(var DATA = \{.*?\n  \};)", case_js, re.S).group(1)
todo_src = re.search(r"(var TODO = .*?;)", case_js).group(1)

# inline работ-скриншоты as data URIs for the preview's renderCase
import base64 as _b64, json as _json
_shots = {}
_wd = ROOT / "assets" / "works"
if _wd.is_dir():
    for _p in _wd.iterdir():
        if _p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
            _mt = "image/jpeg" if _p.suffix.lower() in {".jpg", ".jpeg"} else f"image/{_p.suffix.lower()[1:]}"
            _shots[_p.name] = f"data:{_mt};base64," + _b64.b64encode(_p.read_bytes()).decode()
shots_map = _json.dumps(_shots)


import base64

_MIME = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp"}

def _inline_assets(b):
    for rel in ["assets/folders", "assets/stickers", "assets/about", "assets/works"]:
        d = ROOT / rel
        if not d.is_dir():
            continue
        for p in d.iterdir():
            if p.suffix.lower() not in _MIME:
                continue
            uri = f"data:{_MIME[p.suffix.lower()]};base64," + base64.b64encode(p.read_bytes()).decode()
            b = b.replace(f'src="{rel}/{p.name}"', f'src="{uri}"')
    return b


def body_of(fn):
    h = (ROOT / fn).read_text(encoding="utf-8")
    b = re.search(r"<body[^>]*>(.*)</body>", h, re.S).group(1)
    b = _inline_assets(b)
    b = re.sub(r'<script[^>]*></script>\s*', '', b)
    b = re.sub(r'<script>[^<]*</script>\s*', '', b)
    # rewrite links to hash routes
    for a, b_ in [("index", "home"), ("works", "works"), ("about", "about"),
                  ("sudoku", "sudoku"), ("moodboard", "moodboard")]:
        b = b.replace(f'href="{a}.html"', f'href="#{b_}"')
        b = b.replace(f'href="../{a}.html"', f'href="#{b_}"')
    b = re.sub(r'href="works/case\.html\?p=(p\d)"', r'href="#case/\1"', b)
    b = b.replace('href="js/sudoku.js"', 'href="#sudoku"')
    return b


home = body_of("index.html")
works = body_of("works.html")
about = body_of("about.html")
sudoku = body_of("sudoku.html")
moodboard = body_of("moodboard.html")
case = body_of("works/case.html")

html = f"""<meta charset="utf-8">
<title>Таисия Чегодаева — BI-аналитик</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<style>
{css}
[data-view]{{display:none}}
[data-view].on{{display:block}}
</style>

<div data-view="home" class="on">{home}</div>
<div data-view="works">{works}</div>
<div data-view="moodboard">{moodboard}</div>
<div data-view="about">{about}</div>
<div data-view="sudoku">{sudoku}</div>
<div data-view="case">{case}</div>

<script>
{todo_src}
{data_src}
var SHOTS = {shots_map};
function renderCase(id){{
  var d = DATA[id] || DATA.p1;
  var m = document.getElementById('case');
  if(!m) return;
  function step(k,h){{return '<section class="case-step"><div class="case-step__k">'+k+'</div><div class="case-step__b">'+h+'</div></section>';}}
  var IMG=/\\.(png|jpe?g|webp)$/i;
  var shots='';
  if(d.shots.length){{d.shots.forEach(function(s){{
    var src = SHOTS[s[0]]||('../assets/works/'+s[0]);
    var inner = IMG.test(s[0])
      ? '<img src="'+src+'" alt=""><button type="button" class="case-shot__open">Смотреть в цвете &rarr;</button>'
      : '<span>'+s[0]+'</span>';
    shots+='<figure><div class="case-shot'+(IMG.test(s[0])?' case-shot--gate':'')+'" data-src="'+src+'">'+inner+'</div><figcaption>'+s[1]+'</figcaption></figure>';
  }});}}
  else shots='<p>'+(d.shotsNote||'Без скриншотов.')+'</p>';
  var linkHtml = d.link ? '<p style="padding-top:6px"><a class="blk" href="'+d.link+'" target="_blank" rel="noopener">'+(d.linkLabel||'Открыть')+' &rarr;</a></p>' : '';
  m.innerHTML =
    '<div class="case-hd"><p class="eyebrow">кейс '+d.n+'</p><h1 class="huge" style="margin-top:10px">'+d.title+'</h1><p class="sub">'+d.sub+'</p>'+linkHtml+'</div>'+
    step('контекст<br>что было до меня','<p>'+d.context+'</p>')+
    step('данные<br>что пришло','<p>'+d.data+'</p>')+
    step('что не сошлось<br>что выкинула','<p>'+d.cut+'</p>')+
    step('решение<br>что построила','<p>'+d.solution+'</p>')+
    step('результат<br>что изменилось','<p>'+d.result+'</p>')+
    step('скриншоты',shots)+
    '<p class="case-stack">'+d.stack+'</p>';
  initShotGates(m);
}}

function initShotGates(root){{
  var box = document.getElementById('lightbox');
  if(!box){{
    box = document.createElement('div');
    box.id = 'lightbox';
    box.className = 'lightbox';
    box.innerHTML = '<button type="button" class="lightbox__close">Закрыть &times;</button><img alt=""><p class="lightbox__cap"></p>';
    document.body.appendChild(box);
    var boxImg = box.querySelector('img'), boxCap = box.querySelector('.lightbox__cap');
    function closeBox(){{ box.classList.remove('is-open'); boxImg.src=''; }}
    box.querySelector('.lightbox__close').addEventListener('click', closeBox);
    box.addEventListener('click', function(e){{ if(e.target===box) closeBox(); }});
    document.addEventListener('keydown', function(e){{ if(e.key==='Escape') closeBox(); }});
    box.openShot = function(src, cap){{
      boxImg.src = src; boxImg.alt = cap||''; boxCap.textContent = cap||'';
      box.classList.add('is-open');
    }};
  }}
  root.querySelectorAll('.case-shot--gate').forEach(function(gate){{
    var src = gate.getAttribute('data-src');
    var img = gate.querySelector('img');
    if(img) img.addEventListener('error', function(){{
      gate.classList.add('case-shot--missing');
      gate.innerHTML = '<span class="case-shot__tag">скрин будет добавлен</span>';
    }});
    function open(){{
      if(gate.classList.contains('case-shot--missing')) return;
      var cap = gate.parentElement.querySelector('figcaption');
      document.getElementById('lightbox').openShot(src, cap?cap.textContent:'');
    }}
    gate.addEventListener('click', open);
    gate.setAttribute('tabindex','0');
    gate.setAttribute('role','button');
    gate.addEventListener('keydown', function(e){{ if(e.key==='Enter'||e.key===' '){{ e.preventDefault(); open(); }} }});
  }});
}}

(function(){{
  var VIEWS = ['home','works','moodboard','about','sudoku','case'];
  function route(){{
    var h = (location.hash||'').replace('#','') || 'home';
    var parts = h.split('/');
    var view = VIEWS.indexOf(parts[0])>=0 ? parts[0] : 'home';
    document.querySelectorAll('[data-view]').forEach(function(v){{ v.classList.toggle('on', v.getAttribute('data-view')===view); }});
    document.body.setAttribute('data-page', view);
    if(view==='case') renderCase(parts[1]||'p1');
    window.scrollTo(0,0);
  }}
  window.addEventListener('hashchange', route);
  route();
}})();
</script>
<script>
{site_js}
</script>
<script>
{sudoku_js}
</script>
"""

OUT.write_text(html, encoding="utf-8")
print("wrote", OUT, len(html.encode("utf-8")), "bytes")
