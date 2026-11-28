# Sprzedaż i dostęp

## Ścieżka klienta

Reklama Meta → landing apki → **zakup na WTL** (nowa szybka sprzedaż, produkt „Trener Szybkiego Czytania”) →
mail z linkiem do apki → logowanie e-mailem (link magiczny, bez hasła) → apka sprawdza, czy ten adres kupił → pełny dostęp
→ ekran „zainstaluj na telefonie” z instrukcją dla iPhone'a i Androida.

## Jak apka wie, że ktoś zapłacił — rekomendacja

**Lista uprawnień w Supabase zasilana z WTL przez naszego bota.**

1. W Supabase tabela `uprawnienia` (e-mail, produkt, od, do, źródło).
2. Skrypt na Maxie (bot WTL, ta sama sesja co `konto-klienta.mjs`) co 15 min czyta nowych kupujących produkt
   apki w panelu WTL i dopisuje ich do tabeli. Szybciej: wyzwalacz na mailu „Kupiono produkt” w skrzynce biuro@.
3. Apka po zalogowaniu pyta serwer (funkcja Supabase), czy e-mail ma uprawnienie. Decyzja zawsze po stronie serwera.
4. Kursanci SC dostają apkę w cenie: bot dopisuje też kupujących SC (ID 3/7) — **decyzja Piotra**.

Do sprawdzenia przed planem (Claude, w `/dev-prep`): czy WTL ma API albo webhook po zakupie. Jeśli tak, zastępuje
punkt 2 i usuwa 15-minutowe opóźnienie. Do tego czasu na ekranie „czekamy na płatność” apka odświeża się sama.

## Odrzucone

- **Jeden wspólny link do apki w mailu** — przekazywany dalej, zero kontroli.
- **Kody dostępu** — klient musi przepisywać kod; więcej zgłoszeń na biuro@.
- **Własny Stripe w apce** — drugi system płatności, faktury i zwroty obok WTL.

## Cena

Decyzja Piotra. Brak prowizji sklepów, więc cena może być niższa niż w wersji sklepowej przy tej samej marży.
Sprzedaż w WTL rozlicza się jak każdy kurs (ryczałt fundacji, faktura z WTL).
