# Bezpieczeństwo

## Jest

- CSP z hashami skryptów, bez `unsafe-inline` (strony publiczne); panel `/keystatic` z krótką CSP (zakaz osadzania, `object-src`, `base-uri`), z `noindex` i logowaniem GitHub (`src/middleware.ts`).
- Nagłówki w `public/_headers` (pliki statyczne) i `src/middleware.ts` (panel i `/api/*`), zgodność pilnuje test: HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Formularze: walidacja na serwerze taka sama jak w przeglądarce, ukryte pole na boty, sprawdzanie `Origin`, limit 20 000 bajtów, ucięcie długości pól.
- Klucze tylko jako sekrety Cloudflare (`BREVO_API_KEY`, 3 klucze Keystatic). Nic tajnego w repozytorium.
- Brak zewnętrznych skryptów bez zgody: GA4 ładuje się dopiero po zgodzie (`src/lib/zgody.ts`), dziś nieużywane.
- Turnstile (`src/lib/turnstile.ts`): gotowy w kodzie, włącza się po dodaniu dwóch kluczy. Panel pod osobnym adresem: zmienna budowania `PUBLIC_PANEL_HOST`.
- `/.well-known/security.txt` z kontaktem.
- Dependabot (`.github/dependabot.yml`): cotygodniowe propozycje aktualizacji bibliotek (działa po wejściu na `main`).
- Sentry (`src/scripts/bledy.ts`): wyłączone bez `PUBLIC_SENTRY_DSN`; DSN nie jest sekretem, a jego adres trafia do CSP tylko, gdy jest ustawiony. Przed włączeniem: polityka prywatności (PRODUCT.md, „Przed publikacją”).

## Brakuje (decyzje)

| Co | Ryzyko | Opcje | Rekomendacja |
|--|--|--|--|
| Limit zgłoszeń na adres IP | bot bez wypełniania pułapki może wysłać setki zgłoszeń i zużyć limit Brevo (300 dziennie) | (a) reguła Rate limiting w Cloudflare (WAF → Rate limiting rules, plan Free ma 1 regułę) na `/api/*`; w planie Free okno 10 s i blokada 10 s; (b) Turnstile; (c) nic, reagować przy spamie | (a) i (b) razem: reguła łapie serie, Turnstile pojedyncze boty |
| Blokada IP w Brevo wyłączona | wyciek klucza = możliwość wysyłki z Twojego konta z dowolnego miejsca | Workery nie mają stałego IP, więc blokady nie da się włączyć | klucz tylko w sekrecie, osobny klucz tylko dla strony, wymiana przy podejrzeniu wycieku |
| CSP w `<meta>`, nie w nagłówku | `frame-ancestors` w meta nie działa | ochronę przed osadzaniem daje `X-Frame-Options: DENY` | zostawić (audyt 25.11) |
