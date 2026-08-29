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


import base64

_MIME = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp"}

def _inline_assets(b):
    for rel in ["assets/folders", "assets/stickers", "assets/about"]:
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
function renderCase(id){{
  var d = DATA[id] || DATA.p1;
  var m = document.getElementById('case');
  if(!m) return;
  function step(k,h){{return '<section class="case-step"><div class="case-step__k">'+k+'</div><div class="case-step__b">'+h+'</div></section>';}}
  var shots='';
  if(d.shots.length){{d.shots.forEach(function(s){{shots+='<figure><div class="case-shot"><span>'+s[0]+'</span></div><figcaption>'+s[1]+'</figcaption></figure>';}});}}
  else shots='<p>Без скриншотов — NDA.</p>';
  m.innerHTML =
    '<div class="case-hd"><p class="eyebrow">кейс '+d.n+'</p><h1 class="huge" style="margin-top:10px">'+d.title+'</h1><p class="sub">'+d.sub+'</p></div>'+
    step('контекст<br>что было до меня','<p>'+d.context+'</p>')+
    step('данные<br>что пришло','<p>'+d.data+'</p>')+
    step('что не сошлось<br>что выкинула','<p>'+d.cut+'</p>')+
    step('решение<br>что построила','<p>'+d.solution+'</p>')+
    step('результат<br>что изменилось','<p>'+d.result+'</p>')+
    step('скриншоты',shots)+
    '<p class="case-stack">'+d.stack+'</p>';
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
