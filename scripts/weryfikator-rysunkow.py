#!/usr/bin/python3
"""Weryfikator rysunków wersji zielonej (wzór: rymowisko/narzedzia/weryfikator.py). GPT (Codex na Intelu) ogląda arkusz
i wydaje werdykt OK / ODRZUĆ: AI slop, tekst lub pseudo-litery, twarze, niespójny styl, nieczytelne w małym rozmiarze, nie pasuje do idei.
Użycie: /usr/bin/python3 scripts/weryfikator-rysunkow.py pary.json wynik.json
pary.json = [["site/zielona/rysunki/seneka.webp", "gdzie stoi i jaką ideę ma nieść"], ...]"""
import json, sys, subprocess, pathlib, textwrap, re
from PIL import Image, ImageDraw
pary = json.loads(pathlib.Path(sys.argv[1]).read_text()); wyj = sys.argv[2]
R = pathlib.Path(__file__).resolve().parent.parent
K = 360; kol = 4; wier = (len(pary) + kol - 1) // kol
arkusz = Image.new('RGB', (kol * K, wier * K), (251, 249, 243)); d = ImageDraw.Draw(arkusz)
for n, (plik, _) in enumerate(pary):
    im = Image.open(R / plik).convert('RGB'); im.thumbnail((K - 30, K - 40))
    x, y = (n % kol) * K, (n // kol) * K; arkusz.paste(im, (x + 15, y + 30)); d.text((x + 8, y + 6), str(n + 1), fill='black')
arkusz.save('/tmp/weryfikator-sc-arkusz.png')
lista = '\n'.join(f'{n+1}. {opis}' for n, (_, opis) in enumerate(pary))
prompt = textwrap.dedent(f"""\
 Jesteś bezlitosnym art directorem. Na arkuszu są ponumerowane ilustracje do spokojnej, przyjaznej apki do czytania streszczeń książek
 (Fundacja Pięć Plus). Styl zamówiony: tusz + lekka zielona akwarela na białym papierze, rysunek książkowy, bez tekstu, bez twarzy.
 Okładki kart będą widoczne także jako miniatury ok. 90 px.
 Oceń każdy obrazek osobno. ODRZUĆ, jeśli: wygląda jak typowy AI slop (zlane albo nielogiczne przedmioty, dziwna perspektywa, przesłodzenie,
 plastikowy połysk, 3D), zawiera jakikolwiek tekst, litery, cyfry albo pseudo-pismo, pokazuje twarz, odstaje stylem od reszty arkusza,
 w małym rozmiarze będzie nieczytelną plamą albo nie niesie podanej idei. OK tylko, gdy jest czytelny, spokojny, ładny i pasuje.
 Opisy:
 {lista}
 Odpowiedz WYŁĄCZNIE tablicą JSON: [{{"nr":1,"werdykt":"OK"|"ODRZUĆ","powod":"krótko po polsku"}}, ...] dla wszystkich {len(pary)} obrazków.""")
subprocess.run(['ssh', 'intel', 'mkdir -p ~/weryfikator-sc'], check=True)
subprocess.run(['scp', '-q', '/tmp/weryfikator-sc-arkusz.png', 'intel:weryfikator-sc/arkusz.png'], check=True)
out = subprocess.run(['ssh', 'intel', 'cd ~/weryfikator-sc && ~/.local/bin/codex exec --skip-git-repo-check -s read-only -C ~/weryfikator-sc -i arkusz.png -'],
                     input=prompt, capture_output=True, text=True).stdout
pathlib.Path('/tmp/weryfikator-sc-surowe.txt').write_text(out)
m = list(re.finditer(r'\[\s*\{\s*"nr".*?\}\s*\]', out, re.S))
wynik = json.loads(m[-1].group(0))
for w in wynik: w['plik'], w['opis'] = pary[w['nr'] - 1]
pathlib.Path(wyj).write_text(json.dumps(wynik, ensure_ascii=False, indent=1))
for w in wynik: print(w['werdykt'], w['plik'], '—', w['powod'])
