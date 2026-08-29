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


# --- ДАШБОРДЫ: серебро-глиттер + винтики ---
glit = ('<pattern id="g" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(9)">'
        '<rect width="13" height="13" fill="#C7C5C0"/>'
        '<circle cx="3" cy="4" r="1.4" fill="#FCFBF8"/>'
        '<circle cx="9" cy="9" r="1.1" fill="#98948C"/>'
        '<circle cx="7" cy="2" r=".8" fill="#EDEBE6"/>'
        '<circle cx="12" cy="12" r="1.2" fill="#FCFBF8"/>'
        '<circle cx="1" cy="10" r="1" fill="#B0ADA5"/>'
        '<circle cx="5" cy="11" r=".7" fill="#EDEBE6"/></pattern>')
screws = ('<g stroke="%s" stroke-width="2.5" fill="none">'
          '<circle cx="26" cy="82" r="4"/><circle cx="214" cy="82" r="4"/>'
          '<circle cx="26" cy="150" r="4"/><circle cx="214" cy="150" r="4"/></g>' % INK)
(OUT / "dashboards.svg").write_text(svg(glit, "#B0ADA5", "url(#g)", screws), encoding="utf-8")

# --- ДАННЫЕ / ETL: деним ---
denim = ('<pattern id="d" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
         '<rect width="6" height="6" fill="#3F4B5B"/>'
         '<line x1="0" y1="0" x2="0" y2="6" stroke="#4E5C6E" stroke-width="2"/>'
         '<line x1="3" y1="0" x2="3" y2="6" stroke="#33404F" stroke-width="1.5"/></pattern>')
stitch = ('<path d="M14 84 h212 M14 128 h212" stroke="#C9A45A" stroke-width="2.5" '
          'stroke-dasharray="7 5" fill="none"/>')
(OUT / "etl.svg").write_text(svg(denim, "#2E3947", "url(#d)", stitch), encoding="utf-8")

# --- САЙТЫ И ДИЗАЙН: леопард ---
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
(OUT / "sites.svg").write_text(svg(leo, "#8A6A3E", "url(#l)"), encoding="utf-8")

# --- БОТЫ: выстиранный чёрный + трещины + серебряная скрепка ---
bots_extra = (
    '<g stroke="#8B8B84" stroke-width="1.4" fill="none" opacity="0.55">'
    '<path d="M60 90 96 118 82 150 108 176"/><path d="M96 118 150 128 190 104"/>'
    '<path d="M150 128 168 158 140 176"/></g>'
    '<rect x="182" y="44" width="16" height="38" rx="7" fill="#C7C5C0" stroke="#1E1C1F" stroke-width="3"/>')
(OUT / "bots.svg").write_text(svg("", "#2A282E", "#211F25", bots_extra), encoding="utf-8")

for p in sorted(OUT.glob("*.svg")):
    print("готово:", p.name)
