# Workflow budowy — metoda Kacpera, przycięta do nas

Źródło: lekcje 090–101 (apka „Nawykometr”), szablon `AIBiz-Automatyzacje/workspace-template-mobile`
(wersja z XI 2026: 16 agentów, ok. 20 skilli, hooki, bramki jakości, testy E2E w Maestro).

## Stos (bez dyskusji, tak jak u Kacpera)

Expo (React Native) + TypeScript + Expo Router · Uniwind (Tailwind v4) · Supabase (UE) · RevenueCat · Sentry ·
EAS Build/Submit · Maestro do testów na symulatorze. **Najpierw iOS** — szablon jest sprawdzony na żywo
na symulatorze iOS; ścieżki Androida autor jeszcze nie przeszedł, pierwszy przebieg traktuj jak test.

## Instalacja szablonu (w projekcie, nie globalnie i nie w vaulcie)

1. `npx create-expo-app` w `~/Kodowanie/apka-szybkie-czytanie`.
2. Skopiować `.claude/` z `workspace-template-mobile` do projektu (nie do vaulta: zderza się z routerem
   `CLAUDE.md` i rozdzielnią modeli).
3. Pluginy projektowe: `expo@claude-code-starter`, ewentualnie `figma`.
4. `/config` → Dynamic workflows = true (bez tego autopilot nie istnieje).
5. `bash .claude/scripts/doctor/doctor.sh` i doinstalowanie braków.
6. Tokeny kont (`SUPABASE_ACCESS_TOKEN`, `EXPO_TOKEN`) nie w profilu shella; w `.claude/settings.local.json` puste,
   do procesu z pęku.

## Pętla jednego etapu

| Krok | Komenda / skill | Co się dzieje | Co robi Piotr |
|---|---|---|---|
| 1 | `/dev-brainstorm` | rozmowa → wymagania w `docs/brainstorms/` (mechanika, ścieżka użytkownika, model płatności z `02-…`) | odpowiada na pytania, po jednym |
| 2 | stress-test planu („zroastuj mnie”) | agent szuka dziur logicznych przed kodem; w Nawykometrze 11 + 15 luk (liczenie punktów musi być po stronie serwera, monetyzacja do obejścia, strefy czasowe, offline) | decyduje, które luki łatać |
| 3 | podział na etapy | 10–11 etapów; najpierw fundamenty (logowanie, baza, zakup), efektowny onboarding później; każdy etap = działający przepływ | akceptuje kolejność |
| 4 | `design.md` | „brand book dla AI”: kolory, kroje, odstępy; inspiracje z Mobbin; ikona i splash | daje wzorzec 5+ (granat, złoto `#FEAC32`, Alegreya Sans) |
| 5 | `/dev-plan` + `/dev-prep` | plan etapu + **lista „co dostarczasz Ty”**: konta, klucze, decyzje, grafiki; co Claude może odhaczyć sam, odhacza sam | robi tylko punkty wymagające ręki |
| 6 | autopilot (`dev-autopilot-wf`) na gałęzi | kod + równoległe review (bezpieczeństwo, architektura, testy) + poprawki do czysta; 2,5 h na pierwszy etap, do 6–11 h na większe | nic; Max pracuje |
| 7 | odbiór na telefonie | build w chmurze EAS, apka na Twoim iPhonie; checklista operatora | klika apkę: wygląd, dotyk, czy działa jak w głowie |
| 8 | PR + review zewnętrzne | CodeRabbit (~20 USD/mies., jest trial) albo `/sprawdz`; Claude filtruje uwagi | merge |
| 9 | `dev-compound` | zapis błędów i rozwiązań, żeby kolejny etap ich nie powtórzył | nic |

## Nasze poprawki do metody Kacpera

- **Model autopilota: Opus, nie Fable.** Kacper sam przeszedł z Fable na Opusa, bo autopilot zjadał limit tygodnia.
  Przed każdym autopilotem `bin/tokeny.py`; workflow powyżej 20 agentów — najpierw liczba agentów × model i zgoda Piotra.
- **Środowisko na głos przed migracją.** W lekcji 100 agent puścił migracje na bazę testową zamiast deweloperskiej.
  Zanim agent dotknie bazy, wypisuje, na której jest.
- **Lista zdarzeń analitycznych przed kodem** (lekcja 099: „danych nie dorobisz wstecz”): start ćwiczenia, ukończenie,
  wynik słów/min, ekran zakupu, zakup, rezygnacja z zakupu.
- **Odbiór wizualny robi Claude, Piotr ogląda gotowe.** Zrzuty z symulatora na kilku rozmiarach, duża czcionka
  systemowa, tryb ciemny; Piotr dostaje zrzuty i krótką listę rzeczy do sprawdzenia palcem.
- **Rozmowa o wyglądzie przez `/grafiki`**: zakazy AI-designu z vaulta + `07-pulapki.md`.

## Publikacja (koniec ścieżki)

Szablon ma skille `expo:eas-app-stores` (build i wysyłka do sklepów) oraz `expo:eas-update` (poprawki bez nowej
recenzji, tylko JavaScript). Kolejność: `eas build --profile production` → `eas submit` → uzupełnienie metadanych
w panelach (`05-wymogi-sklepow.md`) → wysyłka do recenzji. U Kacpera: Apple przepuściło szybko, Google weryfikowało
kilka dni dłużej.
