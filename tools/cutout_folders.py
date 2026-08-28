"""Убирает белый/светлый фон у иконок папок → прозрачный PNG.
Кладёт результат рядом: bi.png -> bi.png (перезапись после бэкапа bi.orig.png).

Запуск: python tools/cutout_folders.py
Работает по всем *.png в assets/folders/ кроме *.orig.png.
Простой порог по яркости — для картинок на чистом белом. Для сложных краёв
лучше принести готовый вырез с прозрачностью."""
import pathlib
from PIL import Image

SRC = pathlib.Path(__file__).resolve().parent.parent / "assets" / "folders"
THRESHOLD = 244  # пиксели ярче — в прозрачность
FEATHER = 12     # ширина плавного края по яркости


def knockout(path: pathlib.Path):
    im = Image.open(path).convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            if lum >= THRESHOLD:
                px[x, y] = (r, g, b, 0)
            elif lum >= THRESHOLD - FEATHER:
                k = (lum - (THRESHOLD - FEATHER)) / FEATHER
                px[x, y] = (r, g, b, int(a * (1 - k)))
    return im


def main():
    if not SRC.exists():
        print("нет папки", SRC)
        return
    for p in sorted(SRC.glob("*.png")):
        if p.stem.endswith(".orig") or p.name == "README.md":
            continue
        orig = p.with_name(p.stem + ".orig.png")
        if not orig.exists():
            Image.open(p).save(orig)
        out = knockout(orig)
        # обрезать прозрачные поля
        bbox = out.getbbox()
        if bbox:
            out = out.crop(bbox)
        out.save(p)
        print("готово:", p.name, out.size)


if __name__ == "__main__":
    main()
