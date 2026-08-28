"""Рисует SVG-иконки папок в стиле macOS (скруглённые), с жёстким контуром
хтонь-люкс. Три варианта: серебро-глиттер / леопард / серая со звездой.
Запуск: python tools/make_folders.py  ->  assets/folders/{bi,web,bots}.svg"""
import pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "folders"
OUT.mkdir(parents=True, exist_ok=True)

INK = "#1E1C1F"

# скруглённый силуэт маковской папки (задняя панель с язычком + передняя)
BACK = ("M30 30 a20 20 0 0 0 -20 20 v112 a20 20 0 0 0 20 20 h180 "
        "a20 20 0 0 0 20 -20 v-92 a20 20 0 0 0 -20 -20 h-86 l-13 -14 "
        "a12 12 0 0 0 -9 -4 h-43 a12 12 0 0 0 -12 12 z")
FRONT = ("M14 66 h212 v78 a20 20 0 0 1 -20 20 H34 a20 20 0 0 1 -20 -20 z")


def svg(defs, back_fill, front_fill, extra=""):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 192">
<defs>{defs}</defs>
<path d="{BACK}" fill="{back_fill}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="{FRONT}" fill="{front_fill}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
{extra}
</svg>
'''


# --- серебро-глиттер ---
glit = ('<pattern id="g" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(9)">'
        '<rect width="13" height="13" fill="#C7C5C0"/>'
        '<circle cx="3" cy="4" r="1.4" fill="#FCFBF8"/>'
        '<circle cx="9" cy="9" r="1.1" fill="#98948C"/>'
        '<circle cx="7" cy="2" r=".8" fill="#EDEBE6"/>'
        '<circle cx="12" cy="12" r="1.2" fill="#FCFBF8"/>'
        '<circle cx="1" cy="10" r="1" fill="#B0ADA5"/>'
        '<circle cx="5" cy="11" r=".7" fill="#EDEBE6"/></pattern>')
(OUT / "bi.svg").write_text(svg(glit, "#B0ADA5", "url(#g)"), encoding="utf-8")

# --- леопард ---
leo = ('<pattern id="l" width="46" height="46" patternUnits="userSpaceOnUse">'
       '<rect width="46" height="46" fill="#B98F55"/>'
       '<g fill="#3B2A14">'
       '<path d="M8 8c6-3 10 2 7 8s-10 5-12-2 -1-4 5-6z"/>'
       '<path d="M30 4c5-1 8 3 5 7s-9 3-10-2 0-4 5-5z"/>'
       '<path d="M40 24c5-2 9 3 6 8s-10 3-11-3 0-3 5-5z"/>'
       '<path d="M18 26c6-2 9 3 6 8s-11 3-11-3 -1-4 5-5z"/>'
       '<path d="M6 40c5-2 8 3 5 8s-10 2-10-3 0-3 5-5z"/>'
       '<path d="M34 40c5-1 8 4 5 8s-10 2-10-3 0-3 5-5z"/></g>'
       '<g fill="#7A5A2E"><path d="M22 14c3-1 5 1 3 4s-5 2-6-1 0-2 3-3z"/>'
       '<path d="M43 12c2-1 4 1 3 4s-5 1-5-1 0-2 2-3z"/></g></pattern>')
(OUT / "web.svg").write_text(svg(leo, "#8A6A3E", "url(#l)"), encoding="utf-8")

# --- серая со звездой ---
star = ('<path d="M120 92 l9 24 26 1 -20 16 7 25 -22 -15 -22 15 7 -25 -20 -16 26 -1 z" '
        f'fill="{INK}"/>')
(OUT / "bots.svg").write_text(
    svg("", "#B9B7B2", "#D8D6D1", star), encoding="utf-8")

for p in sorted(OUT.glob("*.svg")):
    print("готово:", p.name)
