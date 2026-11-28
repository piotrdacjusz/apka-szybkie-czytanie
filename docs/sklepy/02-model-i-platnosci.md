# Model biznesowy i płatności

## Twarda reguła obu sklepów

Wszystko, co odblokowuje **treść cyfrową w apce** (lekcje, ćwiczenia, poziomy, pełna wersja), sprzedajesz przez
**zakupy w aplikacji** (Apple In-App Purchase, Google Play Billing). Przycisk „kup na stronie”, Stripe, PayU
ani koszyk WTL w środku apki nie przejdą recenzji (Apple, wytyczna 3.1.1).

Wyjątki, z których korzystamy świadomie:

- **Klient kupił kurs na WTL i chce go w apce.** Apple pozwala odblokować treść kupioną poza apką
  (wytyczna 3.1.3(b), usługi wieloplatformowe), **pod warunkiem że ta sama rzecz jest też do kupienia w apce przez IAP**.
  Czyli: kursant SC loguje się i ma dostęp, ale nowy użytkownik musi mieć w apce przycisk zakupu przez sklep.
- **UE: link do zakupu poza apką.** Od 2025–2026 Apple w UE pozwala wyprowadzić do strony z zakupem (prowizja
  15%, a dla małych firm 10%). To dodatkowa umowa i osobny ekran zgody. **Na start nie warto**: komplikuje recenzję,
  a różnica prowizji przy naszej skali to grosze.

## Prowizje (stan XI 2026, do sprawdzenia przed ustaleniem ceny)

| Sklep | Prowizja dla nas | Warunek |
|---|---|---|
| App Store | **15%** | zapis do **App Store Small Business Program** (przychód < 1 mln USD rocznie). Bez zapisu 30%. Zapisuje się Piotr w panelu, raz |
| Google Play | **10%** od pierwszego 1 mln USD rocznie i od subskrypcji | nowy cennik od 30.06.2026 w UE, USA i UK |
| RevenueCat | 0 do 2 500 USD przychodu miesięcznie, potem 1% | pośrednik, który spina IAP obu sklepów w jedno; Kacper: „must-have” |

Ceny w sklepach podajesz **z VAT**; sklep sam rozlicza VAT od konsumenta w UE i przelewa fundacji kwotę po prowizji.
Jak to zaksięgować przy ryczałcie fundacji: **[KSIĘGOWA]** (Pointway). Apple wymaga też formularza podatkowego USA
(dla podmiotu spoza USA: W-8BEN-E), który wypełnia Piotr w App Store Connect.

**Zwolnienie z opłaty 99 USD dla organizacji non-profit nie wchodzi w grę:** Apple daje je tylko organizacjom, które
nie sprzedają treści cyfrowych w apkach. Płatna apka = płacimy 99 USD rocznie.

## Jaki model sprzedaży — rekomendacja

**Darmowe pobranie + jednorazowy zakup „pełny dostęp” (non-consumable), bez subskrypcji na start.**

- Kurs SC na WTL to też jednorazowa opłata, więc klient zna ten układ.
- Apka „płatna z góry” (pobranie za X zł) sprzedaje się gorzej: nikt nie widzi środka przed zapłatą.
  Darmowy pierwszy moduł działa jak lead magnet, a zakup odblokowuje resztę.
- Subskrypcja ma sens dopiero, gdy apka daje coś co tydzień (nowe teksty do ćwiczeń, ranking, przypomnienia
  z postępem). Wtedy w Google Play i po roku w App Store prowizja spada do 15%/10% tak czy inaczej.
- Cena: decyzja Piotra. Punkt odniesienia: SC na WTL kosztuje 500 zł (247 zł w promocji BF). Apka bez wideo
  Piotra i bez skryptu to inny produkt; rozsądny pułap to kwota impulsowa.

## Co z kursantami WTL

Do decyzji przed planem (pytanie do `/dev-brainstorm`):

1. **Apka osobno** — nie łączy się z kontami WTL. Najprostsze, zero integracji. Kursant płaci drugi raz albo dostaje
   kod promocyjny ze sklepu (oba sklepy mają kody promocyjne do IAP).
2. **Apka dla kursantów gratis** — logowanie, sprawdzenie zakupu SC w WTL po stronie serwera, odblokowanie.
   Wymaga API albo eksportu z WTL i nadal IAP dla nowych (3.1.3(b)). Więcej roboty i jedna zależność więcej.

Rekomendacja: **wariant 1 na start**, kody promocyjne dla kursantów; wariant 2 dopiero, gdy apka się sprzeda.
