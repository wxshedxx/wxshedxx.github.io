"""Убирает фон И мягкую тень у иконок папок → чистый прозрачный PNG.

Заливка от краёв внутрь: проходит по прозрачным и светлым пикселям (фон + тень),
останавливается на тёмном контуре папки. Всё, до чего дошли снаружи, → прозрачное.
Нутро папки (замкнуто контуром) остаётся.

Запуск: python tools/cutout_folders.py
Бэкап оригинала: *.orig.png (создаётся один раз, если ещё нет).
"""
import pathlib
from collections import deque
from PIL import Image

SRC = pathlib.Path(__file__).resolve().parent.parent / "assets" / "folders"
DARK = 110          # пиксель темнее — это контур, дальше заливка не идёт
ALPHA_BG = 10       # почти прозрачный — считаем фоном
EDGE_ERODE = 1      # подрезать 1px мягкой каймы после заливки


def lum(r, g, b):
    return 0.299 * r + 0.587 * g + 0.114 * b


def cut(path: pathlib.Path):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    px = im.load()

    outside = bytearray(w * h)
    q = deque()

    def passable(x, y):
        r, g, b, a = px[x, y]
        return a <= ALPHA_BG or lum(r, g, b) >= DARK

    for x in range(w):
        for y in (0, h - 1):
            if not outside[y * w + x] and passable(x, y):
                outside[y * w + x] = 1
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not outside[y * w + x] and passable(x, y):
                outside[y * w + x] = 1
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not outside[ny * w + nx] and passable(nx, ny):
                outside[ny * w + nx] = 1
                q.append((nx, ny))

    for y in range(h):
        for x in range(w):
            if outside[y * w + x]:
                r, g, b, _ = px[x, y]
                px[x, y] = (r, g, b, 0)

    for _ in range(EDGE_ERODE):
        edge = []
        for y in range(h):
            for x in range(w):
                if px[x, y][3] == 0:
                    continue
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0:
                        edge.append((x, y))
                        break
        for x, y in edge:
            r, g, b, _ = px[x, y]
            px[x, y] = (r, g, b, 0)

    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    return im


def main():
    for p in sorted(SRC.glob("*.png")):
        if p.stem.endswith(".orig"):
            continue
        orig = p.with_name(p.stem + ".orig.png")
        if not orig.exists():
            Image.open(p).save(orig)
        out = cut(orig)
        out.save(p, optimize=True)
        print("готово:", p.name, out.size, p.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
