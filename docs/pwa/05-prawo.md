# Prawo — co się zmienia przy PWA

Pełna checklista z lekcji 304 (to nie porada prawna): `../sklepy/06-prawo-i-dokumenty.md` i w vaulcie
`13 …/akademia-automatyzacji/streszczenia/17b-eksperci-legalnosc-apek-vibe.md`.

- **Sprzedaż idzie przez WTL**, więc umowę sprzedaży, płatność, fakturę i odstąpienie obsługuje regulamin sklepu WTL
  fundacji — jak przy kursie. Do sprawdzenia: czy regulamin WTL obejmuje „aplikację internetową” jako treść cyfrową,
  i czy przy zakupie jest zgoda na dostęp przed upływem 14 dni z utratą prawa odstąpienia. **[PRAWNIK]**
- **Apka ma własne dane** (konto, postęp, analityka), więc potrzebuje polityki prywatności apki albo rozszerzenia
  obecnej o: Supabase (UE), Sentry, analitykę, hosting (Cloudflare/GitHub), czas przechowywania, usuwanie konta.
  Claude szkicuje na wzorze z lekcji 304, prawnik zatwierdza.
- Regulamin korzystania z apki (krótki): licencja na użytek osobisty, zakaz udostępniania konta, dostępność usługi,
  zmiany. Szkic Claude, zatwierdzenie **[PRAWNIK]**.
- Zgody w apce: analityka osobno i domyślnie wyłączona, jeśli używa ciasteczek / identyfikatorów.
- Odpadają wymogi sklepów (etykiety prywatności, DSA w App Store, formularz Bezpieczeństwo danych).
