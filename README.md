# Forma Kodu: strona formakodu.pl

Astro (strona statyczna) + panel treści Keystatic (React działa tylko w panelu, strona publiczna używa zwykłego JS i CSS). Hosting strony, panelu i formularzy: Cloudflare Workers.

Punkt startu: pakiet `brama/wdrozenie-prawo-cms-seo/pliki` (24.11.2026). Makiety: Figma `tumyVJt49a89k7CUq7xTTx`, strony 27–32 + 31b.

## Uruchomienie

```bash
npm install
npm run dev        # strona: http://localhost:4321, panel: /keystatic
npm run verify     # testy, typy, budowanie i kontrole (treść, SEO, budżet JS, zaślepki w raporcie)
npm test           # same testy (kilka sekund)
```

Bramka publikacji (`scripts/bramka-publikacji.mjs`) działa na końcu `npm run build`, więc także na Cloudflare. Dopóki `TYMCZASOWY_NOINDEX = true` (`src/lib/publikacja.ts`), niczego nie blokuje.
Po ustawieniu `false` każda zaślepka `[…]`, błąd treści albo SEO zatrzymuje budowanie, a na produkcji zostaje poprzednia wersja. Nowa realizacja z zaślepką też zatrzyma wdrożenie.

`@emnapi/runtime` w `devDependencies` jest potrzebne tylko dla `npm run check` (bez niego `@astrojs/check` 0.9.12 ładuje złą wersję i nie działa). Usuń, gdy nowsza wersja działa bez niego.

## Hosting (Cloudflare Workers)

- Worker `forma-kodu-strona`, budowanie przez Workers Builds z gałęzi `main` (`npm run build`, potem `npx wrangler deploy`).
- Adres testowy: https://forma-kodu-strona.kacper111gra1a.workers.dev, docelowo https://formakodu.pl.
- Sekrety Workera: `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` (nigdy w repozytorium).
- Zmienne opcjonalne: `BREVO_SZABLON_DOI`, `TURNSTILE_SECRET_KEY` (sekrety Workera) oraz `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_PANEL_HOST`, `PUBLIC_SENTRY_DSN` (zmienne budowania). Opis: docs/API.md i docs/SECURITY.md.
- Panel `/keystatic` nie ma CSP strony (src/middleware.ts), bo blokowała jego style; ma krótką CSP z zakazem osadzania.
