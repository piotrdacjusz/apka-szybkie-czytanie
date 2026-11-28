# Konta i dostępy — kolejność

Zasada: konta zakładasz **na fundację** (organizacja), w Chrome na profilu **5plusowe@** (`Profile 1`).
Hasła do LastPassa, klucze API do pęku `automatyzacje.keychain`, nigdy do repo ani `.env` w gicie
(`rules/sejf.md` vaulta — Kacper w kursie trzyma tokeny w `.env`, my nie).

## Krok 0 — dzień pierwszy, bo trwa najdłużej

| # | Co | Kto | Ile trwa | Uwagi |
|---|---|---|---|---|
| 0.1 | **Numer D-U-N-S fundacji** — sprawdź, czy już jest (wyszukiwarka Dun & Bradstreet / formularz Apple „D-U-N-S Number Look Up”), jeśli nie: wniosek bezpłatny | Piotr | do 30 dni | dane muszą się zgadzać z KRS co do litery: nazwa „FUNDACJA PIĘĆ PLUS”, adres Żeromskiego 25/34, 00-882 Warszawa. **Ten adres pokaże się publicznie pod apką w UE** (wymóg DSA) |
| 0.2 | Domena i strona pod apkę: polityka prywatności, regulamin, strona „usuń konto”, kontakt | Claude (WordPress 5plus.edu.pl) | 1 dzień po treściach | sklepy wymagają publicznych adresów URL; Google Docs ani Notion się nie nadają (Kacper, live 090) |

## Krok 1 — konta sklepów (po DUNS)

| # | Konto | Koszt | Kto | Uwagi |
|---|---|---|---|---|
| 1.1 | **Apple Developer Program, typ Organization** — developer.apple.com/programs/enroll | 99 USD / rok | Piotr: Apple ID fundacji z 2FA, DUNS, telefon weryfikacyjny od Apple (sprawdzają, czy Piotr może reprezentować fundację) | Account Holder = Piotr. Nie zakładaj konta indywidualnego „na szybko” — przeniesienie apki potem to osobna procedura |
| 1.2 | App Store Connect: **Paid Applications Agreement**, konto bankowe, formularz podatkowy (W-8BEN-E), **Small Business Program** | 0 | Piotr | bez umowy płatnej IAP nie zadziała nawet w testach |
| 1.3 | App Store Connect: **status przedsiębiorcy (DSA)** — telefon i e-mail do publicznego wyświetlenia | 0 | Piotr | weryfikacja potrafi wisieć tygodniami („In Review”), a apka jest wtedy niewidoczna w całej UE; zrobić od razu, nie przy publikacji |
| 1.4 | **Google Play Console, konto organizacji** — play.google.com/console | 25 USD jednorazowo | Piotr: DUNS, dokument organizacji (odpis KRS), dowód osobisty | konto organizacji **nie ma** obowiązku 14 dni testów z 12 testerami |
| 1.5 | Google Payments: profil płatności, konto bankowe | 0 | Piotr | |

## Krok 2 — narzędzia budowy (może iść równolegle z krokiem 1)

| # | Konto | Koszt na start | Do czego | Kto |
|---|---|---|---|---|
| 2.1 | **Expo / EAS** | darmowy plan: 30 buildów miesięcznie (w tym do 15 iOS) | budowanie apki w chmurze, wysyłka do sklepów | Piotr zakłada, Claude konfiguruje; token `EXPO_TOKEN` do pęku |
| 2.2 | **Supabase**, region UE | darmowy | baza, logowanie, postęp użytkownika | j.w.; **token z datą wygaśnięcia** (Kacper daje bezterminowy) |
| 2.3 | **RevenueCat** | darmowy do 2 500 USD/mies. | zakupy w apce na obu platformach, jedna lista „kto ma dostęp” | j.w. |
| 2.4 | **Sentry**, region UE | darmowy | zbieranie błędów z telefonów | j.w. |
| 2.5 | PostHog, region UE (wybór regionu nieodwracalny) | darmowy | analityka: które ćwiczenia robią, gdzie odpadają | opcjonalnie od wersji 1.1 |
| 2.6 | GitHub: prywatne repo `apka-szybkie-czytanie` | 0 | kod | konto `piotrdacjusz` |

## Krok 3 — rzeczy w trakcie budowy (Claude prowadzi, Piotr klika)

- Identyfikator apki: propozycja **`pl.piecplus.szybkieczytanie`** (odwrócona domena; raz nadanego nie da się zmienić).
- Logowanie: jeśli apka ma logowanie Google albo inne zewnętrzne, Apple (wytyczna 4.8) wymaga też opcji logowania
  chroniącej prywatność; najprościej spełnia to **Sign in with Apple**. Układ: Apple + Google + e-mail z linkiem.
- Android: klucz podpisu (keystore) generuje EAS i trzyma u siebie; Google Play App Signing włączone.
  Kopia klucza uploadu do pęku. Zgubiony klucz = brak aktualizacji apki.
- Produkty IAP: ten sam identyfikator w App Store Connect, Google Play i RevenueCat (np. `pelny_dostep`).
- Testerzy: TestFlight (iOS) i test wewnętrzny Google Play — Piotr, Paweł nie, rodzina tak.
