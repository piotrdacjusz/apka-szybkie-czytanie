# Pilot — wersja PWA

## Jak to działa

Apka to strona, którą klient instaluje na telefonie jak zwykłą apkę. Kupuje ją na WTL tak jak kurs, loguje się mailem,
a apka sprawdza, czy zapłacił. Budujesz ją tak samo jak wersję sklepową: rozmawiasz z Claude'em o tym, co ma robić,
on dzieli pracę na etapy i buduje na autopilocie, a Ty po każdym etapie klikasz w nią na iPhonie.

## Decyzje tylko Twoje

1. **Co apka robi** i czym różni się od kursu SC (brainstorm).
2. **Cena** (bez prowizji sklepów; sprzedaż w WTL).
3. **Kursanci SC dostają apkę w cenie** — tak czy nie.
4. **Adres**: proponuję `apka.5plus.edu.pl`.
5. Akcept landingu, maila po zakupie i dokumentów od prawnika.

## Twoja ręka

1. Logowanie przy zakładaniu kont: Supabase, Cloudflare (albo GitHub Pages), Sentry — resztę konfiguruje Claude.
2. Odbiór każdego etapu na iPhonie, w wersji zainstalowanej na ekranie początkowym.
3. Prawnik: regulamin apki i polityka prywatności (Claude daje mu gotowe szkice).
4. Akcept ceny, zanim Claude założy produkt w WTL.

Każdą rzecz przeprowadzę Cię krok po kroku, jedną czynność na wiadomość.

## Czas i pieniądze

Ok. **20–30 h** Twojego czasu przez ok. 5 tygodni; stałe koszty **ok. 1 200 zł rocznie** (baza danych w planie płatnym),
zero prowizji sklepów, zero DUNS i kont deweloperskich.

## Trzy rzeczy, które warto rozumieć

1. **Na iPhonie klient sam musi „dodać do ekranu”.** Instrukcja i krótki film w apce i w mailu to część produktu,
   nie dodatek — od niej zależy, czy ludzie będą wracać.
2. **Dostęp sprawdza serwer**, nie telefon: lista kupujących trafia z WTL do bazy apki co kilkanaście minut.
3. **Sklepy to etap 2.** Jeśli PWA się sprzeda, ten sam kod opakujemy do App Store i Google Play (dokumentacja w `../sklepy/`);
   DUNS warto zamówić wtedy, nie teraz.
