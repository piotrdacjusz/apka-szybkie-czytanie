# Wymogi sklepów — checklista przed wysłaniem do recenzji

Claude przygotowuje wszystko, Piotr zatwierdza teksty i grafiki. Opcje paneli sprawdzać w dokumentacji Apple/Google
w dniu wysyłki — interfejsy się zmieniają.

## Wspólne dla obu sklepów

- [ ] **Polityka prywatności** pod publicznym adresem (5plus.edu.pl), zgodna z tym, co apka naprawdę zbiera
      (konto, postęp, analityka, Sentry, RevenueCat, Supabase), z krajem przetwarzania i czasem przechowywania.
- [ ] **Regulamin** pod publicznym adresem; w apce link w ustawieniach i przy zakupie.
- [ ] **Usuwanie konta:** w apce (Apple 5.1.1(v): użytkownik inicjuje usunięcie w środku apki, łatwe do znalezienia,
      zwykle w ustawieniach konta) **i** strona www do żądania usunięcia bez instalowania apki (Google Play, podawana
      w formularzu Bezpieczeństwo danych). Zakup zostaje w dokumentacji podatkowej — to wolno.
- [ ] **Przywracanie zakupów** — przycisk „Przywróć zakupy” (wymóg Apple przy non-consumable).
- [ ] Ekran zakupu: cena widoczna przed przyciskiem, co dokładnie odblokowuje, linki do regulaminu i polityki.
- [ ] Opis, słowa kluczowe, kategoria (**Edukacja**), klasyfikacja wiekowa z kwestionariusza (apka dla dorosłych
      i młodzieży, **nie** kategoria „Dla dzieci” — ta ma ostrzejsze zasady).
- [ ] Zrzuty ekranu: iPhone (największy wymagany rozmiar), iPad tylko jeśli apka wspiera iPada; Android telefon
      + grafika promocyjna 1024×500. Robi je Claude z symulatora, Piotr akceptuje.
- [ ] Ikona 1024×1024 bez przezroczystości (iOS), ikona adaptacyjna (Android), splash.
- [ ] Konto demo dla recenzenta (login + hasło) i notatka „jak sprawdzić zakup” — recenzent musi wejść do płatnej części.
- [ ] Nic w apce nie odsyła do zakupu poza sklepem (żadnego „taniej na 5plus.edu.pl”).

## Apple (App Store Connect)

- [ ] Etykiety prywatności („App Privacy”) zgodne z polityką.
- [ ] Produkt IAP utworzony, opisany, ze zrzutem ekranu, **wysłany do recenzji razem z pierwszą wersją apki**.
- [ ] Sign in with Apple, jeśli jest jakiekolwiek inne logowanie zewnętrzne.
- [ ] Status przedsiębiorcy DSA zweryfikowany (inaczej apka niewidoczna w UE).
- [ ] Szyfrowanie: deklaracja eksportowa (zwykle „tylko standardowe HTTPS” → zwolnienie).
- [ ] TestFlight: build przeszedł na telefonie Piotra, zakup w środowisku testowym (sandbox) działa.

## Google Play (Play Console)

- [ ] Formularz **Bezpieczeństwo danych** (co zbieramy, czy szyfrowane, link do usuwania danych).
- [ ] Deklaracje treści: grupa docelowa i treść (nie kierujemy do dzieci), reklamy (brak), uprawnienia.
- [ ] Ścieżka testów: test wewnętrzny → (konto organizacji: wolno od razu produkcja; konto osobiste wymagałoby
      zamkniętego testu z 12 testerami przez 14 dni, z realnym użyciem — od 2026 Google odrzuca „martwe” testy).
- [ ] Produkt w aplikacji aktywny, licencjonowani testerzy dodani, zakup testowy przechodzi.
- [ ] Docelowy poziom API Androida zgodny z wymogiem roku (EAS i bieżące SDK Expo to załatwiają; sprawdzić przy buildzie).

## Najczęstsze powody odrzucenia (do sprawdzenia przed wysyłką)

1. Brak usuwania konta w apce.
2. Zakup poza IAP albo link do zakupu na stronie.
3. Recenzent nie mógł wejść do płatnej części (brak konta demo).
4. Polityka prywatności nie zgadza się z etykietami / formularzem danych.
5. Apka „za cienka” (Apple 4.2 minimalna funkcjonalność) — trener musi coś robić w apce, nie być opakowaną stroną.
6. Brak przycisku „Przywróć zakupy”.
