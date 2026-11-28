# Wymogi PWA — checklista

## Żeby dała się zainstalować

- [ ] HTTPS na własnej (sub)domenie.
- [ ] `manifest.webmanifest`: `name`, `short_name`, `start_url`, `display: standalone`, `theme_color`,
      `background_color`, ikony 192 i 512 px + wersja `maskable`.
- [ ] iOS: `apple-touch-icon` 180 px, meta `apple-mobile-web-app-capable`, kolor paska stanu, ekran startowy.
- [ ] Service worker: cache plików apki i tekstów do ćwiczeń → **ćwiczenia działają w metrze bez zasięgu**;
      postęp zapisuje się lokalnie i synchronizuje po powrocie sieci.
- [ ] Aktualizacja: nowa wersja wykrywana w tle, komunikat „jest nowa wersja — odśwież”, bez gubienia postępu.

## Instalacja w oczach klienta

- [ ] Android/Chrome: własny przycisk „Zainstaluj apkę” (zdarzenie `beforeinstallprompt`).
- [ ] iPhone: Safari nie ma przycisku instalacji — ekran z instrukcją krok po kroku i 15-sekundowym filmem
      (Udostępnij → „Do ekranu początkowego”). Rozpoznanie, czy apka już działa jako zainstalowana
      (`display-mode: standalone`), i wtedy instrukcja znika.
- [ ] Link z maila po zakupie otwiera się w Safari/Chrome, nie w przeglądarce wbudowanej w Gmaila
      albo Instagrama (tam instalacja nie działa) — komunikat „otwórz w Safari”.

## Konto i dane

- [ ] Logowanie linkiem magicznym; sesja trzymana tak, żeby zainstalowana apka nie wylogowywała po tygodniu.
- [ ] Dostęp sprawdzany po stronie serwera (`02-sprzedaz-i-dostep.md`), nigdy flagą w przeglądarce.
- [ ] Usunięcie konta i danych na żądanie (RODO) — przycisk w ustawieniach.
- [ ] Polityka prywatności i regulamin podlinkowane w ustawieniach i na ekranie logowania.

## Powiadomienia (opcjonalnie, wersja 1.1)

- [ ] Web Push przypomina o ćwiczeniu. Na iPhonie działa tylko w apce zainstalowanej na ekranie początkowym,
      a zgodę można prosić dopiero po kliknięciu przez użytkownika.

## Jakość

- [ ] Lighthouse: kategoria PWA i wydajność na telefonie; zrzuty z 390 i 320 px.
- [ ] Duża czcionka systemowa i tryb ciemny nie psują układu.
