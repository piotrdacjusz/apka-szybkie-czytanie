# Prawo i dokumenty

Źródło: lekcja 304 (adw. Dominika Królik, kancelaria Królik Liga, z Kacprem) + wzory dokumentów Nawykometru.
To nie jest porada prawna. Pełne streszczenie z checklistą: vault, `13 Automatyzacje i skille/akademia-automatyzacji/streszczenia/17b-eksperci-legalnosc-apek-vibe.md`.

## Zasada z nagrania

Dokumenty wynikają z modelu biznesowego. Najpierw spisujesz: **co sprzedajesz** (dostęp do treści cyfrowej w apce),
**komu** (konsumentom), **jak** (jednorazowo przez sklep). Potem dokumenty, które muszą się ze sobą zgadzać:
regulamin, polityka prywatności, treści checkboxów, wewnętrzna dokumentacja RODO, umowy powierzenia z narzędziami.

## Zestaw dla apki

| Dokument | Skąd | Kto zatwierdza |
|---|---|---|
| Regulamin apki (definicje, konto, zakup, odstąpienie, reklamacje, odpowiedzialność, licencja, dane, zmiany regulaminu, prawo i sąd) | Claude szkicuje na wzorze Nawykometru (17 paragrafów) | **[PRAWNIK]** — prawniczka mówi wprost: szkic AI to brief, nie dokument |
| Polityka prywatności (tabela: dane · cel · podstawa · czas · odbiorcy · transfer poza EOG) | Claude na wzorze (2) | **[PRAWNIK]** |
| Treści zgód w apce: regulamin, polityka, **żądanie dostępu przed upływem 14 dni i utrata prawa odstąpienia**, marketing osobno, analityka osobno | Claude na wzorze (4) | **[PRAWNIK]**, bo to największe ryzyko: źle opisane odstąpienie = klient korzysta i może odstąpić |
| Rejestr narzędzi z danymi (Supabase, RevenueCat, Sentry, PostHog, Apple, Google, Expo) + linki do ich umów powierzenia (DPA) | Claude | Piotr akceptuje |

## Specyficzne dla sklepów

- Przy zakupie przez App Store i Google Play to **sklep jest sprzedawcą wobec klienta** i obsługuje zwroty
  pieniędzy. Fundacja odpowiada za treść i za dane. Jak to wpisać do regulaminu: **[PRAWNIK]**.
- Konta osób niepełnoletnich: Nawykometr ogranicza się do 18+. SC kupują też rodzice dla dzieci —
  czy apka ma wpuszczać 16-latków i jak: **[PRAWNIK]**.
- AI w apce (jeśli będzie, np. pytania do tekstu generowane modelem): oznaczyć w interfejsie „to AI”, nie podpisywać
  cudzego modelu logo 5+, dostawca modelu w polityce prywatności.
- Prawa do kodu: kod pisze Claude na zlecenie Piotra dla fundacji; repo na koncie fundacji albo Piotra
  z jasnym zapisem, że należy do fundacji. Jeśli ktoś trzeci dopisze kod — umowa o przeniesienie praw. **[PRAWNIK]**

## Kolejność (żeby nie płacić prawnikowi dwa razy)

1. Claude spisuje model (ten folder + PRD) i architekturę danych z gotowej apki.
2. Claude szkicuje komplet na wzorach.
3. Prawnik dostaje: model, szkice, listę narzędzi, dostęp do repo (kancelaria o to prosi) i pisze od nowa.
4. Test „jak klient”: przejście ścieżki zakupu w TestFlight i porównanie checkboxów z regulaminem.
