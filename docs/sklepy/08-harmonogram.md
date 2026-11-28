# Harmonogram — ścieżka krytyczna

Szacunek przy założeniu: apka prosta (trener + zakup), Piotr ma 2–3 h tygodniowo na decyzje i odbiory,
Max buduje w tle. Rzeczywiste terminy recenzji zależą od sklepów.

| Tydzień | Ścieżka „papiery” (Piotr) | Ścieżka „apka” (Claude + Max) |
|---|---|---|
| 1 | DUNS (sprawdzenie / wniosek); konto Expo, Supabase, RevenueCat, Sentry, GitHub | `/dev-brainstorm` → PRD; stress-test; podział na etapy; `design.md` w barwach 5+ |
| 2–4 | czekanie na DUNS (do 30 dni) | etapy 1–4: szkielet, logowanie, ćwiczenia offline, postęp; odbiory na iPhonie przez build deweloperski EAS |
| 4–5 | Apple Developer (organizacja) + telefon od Apple; Google Play (organizacja); umowa płatna, bank, podatki, DSA, Small Business Program | etapy 5–7: zakup przez RevenueCat, ekran zakupu, przywracanie, usuwanie konta |
| 5–6 | prawnik: regulamin, polityka, zgody | szkice dokumentów, strony www (polityka, regulamin, usuń konto); zrzuty ekranu i opisy |
| 6 | akcept tekstów i grafik do sklepów | TestFlight + test wewnętrzny Google; zakup w sandboxie na obu |
| 7 | — | wysyłka do recenzji; poprawki po ewentualnym odrzuceniu |

**Najdłuższy pojedynczy element to DUNS i weryfikacja kont, nie kod.** Dlatego krok 0.1 w `03-konta-i-dostepy.md`
robisz dziś, nawet jeśli apka ruszy za miesiąc.

Koszt gotówkowy na start: 99 USD (Apple, rocznie) + 25 USD (Google, raz) + prawnik. Reszta narzędzi darmowa
do pierwszych przychodów; CodeRabbit (~20 USD/mies.) opcjonalnie.
