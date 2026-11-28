# Pułapki apek pisanych przez AI

## Techniczne (z budowy Nawykometru)

1. **Logika pieniędzy i wyników po stronie serwera.** Stress-test wykazał, że liczenie punktów w telefonie da się
   obejść. U nas: status „pełny dostęp” bierze się z RevenueCat/serwera, nigdy z flagi w pamięci telefonu.
2. **Migracje na złej bazie** (lekcja 100) — przed migracją agent wypisuje nazwę środowiska.
3. **Autopilot staje na brakującym kluczu** i zjada kontekst — dlatego `/dev-prep` przed planem.
4. **Testy przechodzą, a człowiek na telefonie znajduje błędy**: brak cofnięcia przypadkowego kliknięcia, białe paski
   na starcie, ucięty tekst przy dużej czcionce systemowej, brak odświeżenia po powrocie do apki. Odbiór na żywym
   telefonie jest obowiązkowy.
5. **Strefy czasowe i offline** — Kacper dorabiał je za późno. Trener czytania ma działać w metrze bez zasięgu:
   ćwiczenia offline, synchronizacja po powrocie sieci.
6. **Model językowy gorzej zna kod mobilny niż webowy** (Kacper, live 090) — więcej błędów niż przy landingach;
   stąd skille `rn-expo-guidelines` i bramki w szablonie.
7. **Odwzorowanie weba w RN**: tekst poza `<Text>` wywala apkę; `localStorage` nie istnieje (sekrety w `expo-secure-store`).

## Wizualne („tanio wygląda”) — skrót z `ai-pitfalls.md` szablonu

- Zero gradientów w tle (zwłaszcza lawendowo-różowego), cień tylko na elementach unoszących się (arkusz, modal).
- Odstępy tylko z siatki 4/8/12/16/24/32.
- Kroje: systemowy (SF Pro / Roboto) na tekst; krój marki tylko na nagłówek-bohatera. Maks. 3 grubości.
- Jeden główny przycisk na ekran (wypełniony), reszta obrys albo tekst.
- Jedna rodzina ikon, jedna grubość, maks. 6–8 ikon na ekran.
- Kolory jako tokeny znaczeniowe (primary, success, error…), kontrast tekstu min. 4,5:1; tryb ciemny projektowany,
  nie odwracany.
- Każdy przycisk ma stany: zwykły, wciśnięty, nieaktywny, fokus. Animacje 150–300 ms i tylko z celem.
- Nie mieszać wyglądu iOS i Material w jednym ekranie.
- Test 5 sekund: ktoś obcy patrzy na ekran 5 s i ma wskazać, co kliknąć.

U nas dochodzą zakazy z `/grafiki` (krem + terakota + szeryf = styl „Claude'a”, odpada) i paleta 5+.
