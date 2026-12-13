#!/usr/bin/python3
"""Rysunki wersji zielonej: PNG z GPT (Codex na Intelu) → przycięte do motywu, białe tło, webp w site/zielona/rysunki/.
Użycie: /usr/bin/python3 scripts/rysunki-zielona.py <folder z png>
Nazwy: start.png (3:2), test, wynik, pusto, seneka, marek-aureliusz, epiktet, franklin, thoreau, sun-zi (kwadrat)."""
import sys, pathlib
from PIL import Image, ImageChops
SRC = pathlib.Path(sys.argv[1]); DST = pathlib.Path(__file__).resolve().parent.parent / 'site' / 'zielona' / 'rysunki'
DST.mkdir(parents=True, exist_ok=True)
ROZM = {'start': (840, 560), 'test': (380, 380), 'wynik': (300, 300), 'pusto': (340, 340)}
KARTY = ['seneka', 'marek-aureliusz', 'epiktet', 'franklin', 'thoreau', 'sun-zi']

def przytnij(im, proporcja, margines=.05):
    im = im.convert('RGB')
    szare = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).convert('L').point(lambda v: 255 if v > 18 else 0)
    x0, y0, x1, y1 = szare.getbbox()
    w, h = x1 - x0, y1 - y0
    W = max(w, h * proporcja) * (1 + 2 * margines); H = W / proporcja
    plotno = Image.new('RGB', (round(W), round(H)), 'white')
    plotno.paste(im.crop((x0, y0, x1, y1)), (round((W - w) / 2), round((H - h) / 2)))
    return plotno

def zapisz(im, nazwa, rozm):
    im = im.resize(rozm, Image.LANCZOS)
    # papier: prawie biel → czysta biel, żeby mix-blend-mode: multiply nie zostawiał prostokąta
    im = im.point(lambda v: 255 if v > 246 else v)
    im.save(DST / f'{nazwa}.webp', 'WEBP', quality=80, method=6)
    print(f'{nazwa}.webp {rozm[0]}×{rozm[1]} {round((DST / f"{nazwa}.webp").stat().st_size / 1024)} KB')

for n, r in ROZM.items():
    if (SRC / f'{n}.png').exists(): zapisz(przytnij(Image.open(SRC / f'{n}.png'), r[0] / r[1]), n, r)
for n in KARTY:
    if (SRC / f'{n}.png').exists():
        im = przytnij(Image.open(SRC / f'{n}.png'), 1)
        zapisz(im, n, (420, 420)); zapisz(im, f'{n}-m', (184, 184))
