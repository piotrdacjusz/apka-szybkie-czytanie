# Apka Szybkie Czytanie jako PWA — etap 1

PWA = strona, którą instaluje się na telefonie jak apkę: ikona na ekranie, pełny ekran, działa offline.
Sprzedaż przez WTL jak kurs, bez App Store i Google Play. Decyzja Piotra 28.11.2026 (zamiast sklepów na start).
Wersja sklepowa zostaje w `../sklepy/` jako **etap 2**, gdy PWA udowodni sprzedaż.

| Plik | Dla kogo | Co w nim |
|---|---|---|
| `01-pilot.md` | **Piotr** | decyzje, rzeczy do zrobienia ręką, czas i koszty |
| `02-sprzedaz-i-dostep.md` | Piotr + Claude | jak klient kupuje na WTL i jak apka wie, że zapłacił |
| `03-stack-i-workflow.md` | Claude | szablon `claude-code-starter` Kacpera (React 19 + Vite + Supabase + Tailwind v4), pętla etapu |
| `04-wymogi-pwa.md` | Claude | manifest, offline, instalacja na iPhonie i Androidzie, ikony, powiadomienia |
| `05-prawo.md` | Piotr + prawnik | co się zmienia względem kursu na WTL |
| `06-harmonogram-i-koszty.md` | Piotr | tygodnie i złotówki |

Pułapki AI (techniczne i wizualne) są wspólne: `../sklepy/07-pulapki.md` — poza punktami o Expo i React Native.

## Czym PWA wygrywa na start

- Bez DUNS, kont deweloperskich, recenzji, 99 USD rocznie i 10–15% prowizji.
- Sprzedaż tym samym lejkiem co dziś: reklama Meta → landing → WTL.
- Poprawka jest u klienta od razu po wdrożeniu.
- Ten sam kod da się później opakować do sklepów (etap 2), więc nic nie przepada.

## Czym przegrywa

- Na iPhonie instalacja jest ręczna (Udostępnij → „Do ekranu początkowego”); bez instrukcji ludzie używają jej
  w Safari i giną w kartach.
- Powiadomienia na iPhonie działają tylko po zainstalowaniu na ekranie początkowym.
- Brak wiarygodności „jest w App Store” i brak ruchu z wyszukiwarki sklepu.
