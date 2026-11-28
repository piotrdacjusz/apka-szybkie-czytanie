# Apka Szybkie Czytanie: od pomysłu do App Store i Google Play

> **Etap 2.** 28.11.2026 Piotr wybrał start jako PWA (strona instalowana jak apka, sprzedaż przez WTL): `../pwa/00-START.md`.
> Ten folder wraca, gdy PWA udowodni sprzedaż.

Dokumentacja pod płatną apkę mobilną Fundacji Pięć Plus, budowaną vibe codingiem w Claude Code.
Spisana 28.11.2026 na podstawie kursu Kacpera Trzepiecińskiego (Akademia Automatyzacji: lekcje 090–101
„Aplikacje mobilne w Claude Code”, 304 „Czy Twoja vibekodowana apka jest legalna?”), jego publicznego
szablonu `AIBiz-Automatyzacje/workspace-template-mobile` i aktualnych zasad obu sklepów (stan XI 2026).

## Kolejność czytania

| Plik | Dla kogo | Co w nim |
|---|---|---|
| `01-pilot.md` | **Piotr** | co musisz wiedzieć i zrobić własną ręką; reszta jest dla Claude'a |
| `02-model-i-platnosci.md` | Piotr + Claude | jak apka zarabia, prowizje sklepów, związek z kursem na WTL |
| `03-konta-i-dostepy.md` | Piotr (ręka) + Claude (konfiguracja) | konta Apple, Google, Expo, Supabase, RevenueCat; DUNS; kolejność |
| `04-workflow-budowy.md` | Claude | pipeline Kacpera: brainstorm → stress-test → plan → prep → autopilot → odbiór |
| `05-wymogi-sklepow.md` | Claude (przygotowuje) + Piotr (zatwierdza) | checklista przed wysłaniem do recenzji: metadane, prywatność, usuwanie konta, DSA |
| `06-prawo-i-dokumenty.md` | Piotr + prawnik | regulamin, polityka prywatności, checkboxy, odstąpienie; co bez prawnika, co z prawnikiem |
| `07-pulapki.md` | Claude | pułapki techniczne i wizualne apek pisanych przez AI |
| `08-harmonogram.md` | Piotr | ścieżka krytyczna w tygodniach; co zacząć dziś, bo trwa najdłużej |

## Trzy rzeczy, które decydują o terminie

1. **Numer D-U-N-S fundacji.** Bez niego nie założysz konta firmowego ani w Apple, ani w Google. Google pisze:
   do 30 dni. Zaczynasz od tego, zanim powstanie pierwsza linijka kodu.
2. **Konto firmowe (organizacja), nie osobiste.** Fundacja zakłada konto organizacji: w Google Play omija to
   obowiązek 14-dniowego testu z 12 testerami (dotyczy tylko nowych kont osobistych), a w App Store pod apką
   widnieje Fundacja, nie Piotr prywatnie.
3. **Płatność w apce przez sklep.** Treść cyfrowa (lekcje, ćwiczenia, odblokowanie) kupowana w apce musi iść
   przez zakupy w aplikacji (IAP) Apple i Google. Stripe ani WTL w środku apki nie przejdą recenzji.

## Czego tu nie ma

- **Treści samej apki (PRD).** Co dokładnie ma robić trener szybkiego czytania, decydujesz Ty; workflow
  w `04-workflow-budowy.md` zaczyna się od rozmowy `/dev-brainstorm`, która ten dokument wytworzy.
- **Dwóch poradników publikacji od Kacpera.** W live 090 zapowiedział „dwa dokumenty: proces wdrażania do sklepu
  Apple oraz Google” i dalsze lekcje „do momentu publikowania w sklepie”. W materiałach zgranych 21.10 ich nie ma,
  w publicznym repo też nie. Możliwe, że doszły później na Skoolu (patrz `01-pilot.md`, ostatni punkt).
- **Porady prawnej i podatkowej.** Miejsca, które wymagają prawnika albo księgowej (Pointway), są oznaczone
  **[PRAWNIK]** i **[KSIĘGOWA]**.
