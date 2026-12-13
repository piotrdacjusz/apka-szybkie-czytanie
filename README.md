# Szybkie Czytanie — apka (Fundacja Pięć Plus)

Streszczenia książek na 5 minut i trening tempa czytania. Czytasz kartę w zadanym tempie, odpowiadasz na kilka pytań,
dostajesz tempo, zrozumienie i efektywne tempo (sł./min × zrozumienie). Postęp zostaje w telefonie.

**Adres:** https://piotrdacjusz.github.io/apka-szybkie-czytanie/
Na iPhonie: Safari → Udostępnij → „Do ekranu początkowego”. Po instalacji działa bez internetu.

**Wersja zielona (drugi wygląd):** https://piotrdacjusz.github.io/apka-szybkie-czytanie/zielona/ — ta sama logika (`site/app.js`)
i karty (`site/karty.json`), własny wygląd w `site/zielona/` (zieleń lasu i papier jak landing SC / radiobielany.pl, Lato + Caveat,
rysunki tuszem z zieloną akwarelą). Postęp w localStorage wspólny z wersją główną. Hooki wyglądu: `window.SC_WARIANT` w
`site/zielona/index.html` (`baza`, `okladka(k)`, `rysunek(gdzie, k)`). Rysunki: Codex na Intelu → `scripts/rysunki-zielona.py <folder png>`
(przycięcie, webp) → `scripts/weryfikator-rysunkow.py pary.json wynik.json` (GPT odrzuca slop). Nowa karta bez rysunku dostaje okładkę typograficzną.
Test: `ZRZUTY=docs/zrzuty/zielona TYLKO=02,03,07,08,09 npm run test:sciezka -- <adres>/zielona/`.

## Co jest w MVP (etap 1, bez backendu)

- Biblioteka kart (treści z `content/karty/*.md`).
- Test tempa na start: czytasz fragment swoim tempem, apka liczy sł./min i ustawia trening o ~20% szybciej.
- Dwa tryby czytania:
  - **Linijka** — cały tekst, bieżąca linijka wyraźna, złota kreska przesuwa się pod nią w zadanym tempie, tekst sam się przewija.
  - **Błysk** — 1, 2 albo 3 słowa naraz na środku ekranu, wyróżniona litera fiksacji; dłuższa pauza na końcu zdania i akapitu
    (łączny czas i tak odpowiada ustawionemu tempu).
- Suwak 150–900 sł./min, pauza dotknięciem, zmiana tempa w pauzie, pomiar rzeczywistego czasu i tempa (bez pauz).
- Pytania jednokrotnego wyboru z wyjaśnieniem i odesłaniem do idei; wynik i „W skrócie” z karty.
- Postęp: seria dni, wykres tempa (czytania i efektywnego, z linią testu) i zrozumienia, historia.
- PWA: manifest, ikony, service worker (offline), pasek „Jest nowa wersja” po aktualizacji. Jasny i ciemny motyw.

## Jak dodać kartę

**Z taśmy kart w vaulcie** (`02 Fundacja Pięć Plus/apka-szybkie-czytanie/karty/*.md`):

```bash
npm install          # raz
npm run karty        # import z vaulta do content/karty/ + przebudowa karty.json
git add -A && git commit -m "Karty: …" && git push    # GitHub Pages publikuje sam w ~1 min
```

Importer czyta oba formaty taśmy: plik z frontmatterem YAML (tytul, autor, kategoria, podtytul, opis, podsumowanie,
pytania) albo „gołą” kartę w formacie Seneki v3 (`# Autor, Tytuł`, linia `Kategoria · podtytuł · …`, `**O czym to:**`,
idee jako `##`, `## W skrócie`, `## Sprawdź się` z linią `Klucz:`). Inna ścieżka: `node scripts/import-kart.mjs <plik|folder>`.

**Ręcznie:** nowy plik `content/karty/<id>.md`, potem `npm run build`. Wzór: `content/karty/seneka-o-krotkosci-zycia.md`.

```yaml
---
id: autor-tytul               # adres karty w apce
tytul: …
autor: …
kategoria: Filozofia
podtytul: …                   # opcjonalnie
opis: …                       # 40–55 słów
kolejnosc: 10                 # opcjonalnie, mniejsza = wyżej w bibliotece
podsumowanie:
  teza: …
  punkty: [ …, … ]
  ruch: { etykieta: Dziś wieczorem, tekst: … }
pytania:
  - pytanie: …
    odpowiedzi: [ …, …, … ]   # prawda/fałsz = [Prawda, Fałsz]
    poprawna: 1               # liczone od 0
    wyjasnienie: …
    idee: [1]                 # numery idei, z których jest odpowiedź
edytowane: true               # opcjonalnie: import z vaulta nie nadpisze ręcznych poprawek
---

## Tytuł idei 1

Akapit…
```

Liczba słów liczy się sama (tytuły idei + akapity). `ukryta: true` chowa kartę.

## Lokalnie

```bash
npm install
npm run dev                   # http://localhost:5173
npm run test:sciezka -- http://localhost:5173/   # cała ścieżka w emulacji iPhone 13 + zrzuty do docs/zrzuty/
```

Bez frameworka i bundlera: `site/` to gotowa strona (index.html, app.js, styles.css, sw.js). `npm run build` składa
`site/karty.json` i podbija wersję cache w `sw.js` — odpalaj po każdej zmianie plików w `site/` (CI robi to też przy deployu).
Ikony: `node scripts/ikony.mjs`. Test i ikony używają Playwrighta z cache `npx` (`scripts/pw.mjs`).

## Etap 2 (nie ma w MVP)

- **Dostęp i płatność z WTL:** logowanie linkiem z maila, lista kupujących z WTL synchronizowana botem do Supabase (UE),
  sprawdzanie dostępu po stronie serwera, plan darmowy (np. 3 karty). Miejsce w kodzie: obiekt `Dostep` na górze
  `site/app.js` (`maDostep(karta)`, `plan`) — dziś zwraca „wszystko otwarte”. Opis: `docs/pwa/02-sprzedaz-i-dostep.md`.
- Synchronizacja postępu między urządzeniami (dziś tylko localStorage w jednym telefonie), usuwanie konta (RODO).
- Własna subdomena (np. `apka.5plus.edu.pl`), polityka prywatności i regulamin w apce.
- Przypomnienia (Web Push, na iPhonie tylko po instalacji na ekranie), analityka z listą zdarzeń.
- Okładki książek / ilustracje zamiast okładek typograficznych.
- Wersja sklepowa: `docs/sklepy/`.

Plan całości: `docs/pwa/00-START.md`.
