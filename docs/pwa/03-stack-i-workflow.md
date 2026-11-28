# Stos i workflow

## Stos

Szablon Kacpera **`AIBiz-Automatyzacje/claude-code-starter`** (wariant webowy rdzenia, z którego powstał szablon mobilny):
**React 19 + TypeScript + Vite + Tailwind v4 + Supabase**. Do tego:

- `vite-plugin-pwa` — manifest i service worker (offline, aktualizacje).
- Supabase (region UE): logowanie linkiem magicznym, tabela `uprawnienia`, postęp ćwiczeń, funkcja sprawdzająca dostęp.
- Sentry (UE) na błędy; analityka: Clarity albo PostHog (UE) — lista zdarzeń przed kodem.
- Hosting: **Cloudflare Pages albo GitHub Pages** (darmowe, HTTPS, własna subdomena np. `apka.5plus.edu.pl`).
  Serwer LH też się nada, ale wdrożenie przez FTP/SSH jest wolniejsze niż `git push`.

## Instalacja (w projekcie, nie w vaulcie)

1. `npm create vite@latest` (React + TS) w `~/Kodowanie/apka-szybkie-czytanie`.
2. Skopiować `.claude/` z `claude-code-starter`, zacommitować; `settings.local.json` zostaje lokalny.
3. `/config` → Dynamic workflows = true.
4. Doctor szablonu i doinstalowanie braków.
5. Tokeny (Supabase, Cloudflare) z pęku `automatyzacje.keychain`, nie z profilu shella ani repo.

## Pętla jednego etapu (README szablonu)

```
/dev-brainstorm → /dev-prep → /dev-plan → dev-autopilot-wf → /dev-smoke → /dev-pr → merge
```

| Krok | Co robi | Piotr |
|---|---|---|
| `/dev-brainstorm` | wymagania pytanie po pytaniu → `docs/brainstorms/` | odpowiada |
| `/dev-prep` | lista „co dostarczasz Ty”: decyzje, konta, treści tekstów do ćwiczeń | tylko punkty z ręką |
| `/dev-plan` | plan w fazach, przegląd spójności (sprzeczności wracają jako pytania), gałąź, bramka gotowości | akceptuje |
| `dev-autopilot-wf` | fazy: kod → do 7 recenzentów (bezpieczeństwo, wydajność, poprawność, zgodność ze specyfikacją, testy, E2E w przeglądarce) → sceptyk → naprawa; na końcu lista do ręcznego sprawdzenia | nic |
| `/dev-smoke` | pyta o decyzje, sam klika apkę i naprawia; staje tylko przy telefonie i produkcji | sprawdza na iPhonie |
| `/dev-pr` | PR, opcjonalnie bot CodeRabbit (`--bez-bota` bez niego), merge po jednym pytaniu | „tak” |

## Nasze poprawki

- Autopilot na **Opusie**, nie Fable; przed każdym `bin/tokeny.py`; >20 agentów = liczba × model i zgoda Piotra.
- Przed migracją bazy agent wypisuje środowisko (pułapka z lekcji 100).
- Test na prawdziwym iPhonie w trybie „zainstalowana na ekranie”, nie tylko w Safari: to dwa różne środowiska
  (pamięć, powiadomienia, pasek stanu).
- Wygląd: `/grafiki` + paleta 5+ (granat, złoto `#FEAC32`, Alegreya Sans), mobile first.
