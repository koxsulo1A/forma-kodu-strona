# Forma Kodu: strona formakodu.pl

Astro (strona statyczna) + panel treści Keystatic (React działa tylko w panelu, strona publiczna używa zwykłego JS i CSS). Hosting strony, panelu i formularzy: Cloudflare Workers.

Makiety: Figma `tumyVJt49a89k7CUq7xTTx`. Dokumentacja techniczna: [docs/](docs/README.md) (architektura, API formularzy, bezpieczeństwo, instrukcja dla właściciela). Wymagany Node.js 22 lub nowszy (`.node-version`).

## Uruchomienie

```bash
npm install
npm run dev        # strona: http://localhost:4321, panel: /keystatic (lokalnie zapisuje do plików)
npm run verify     # testy, typy, budowanie i kontrole (treść, SEO, budżet JS, zaślepki tylko w raporcie)
npm run release    # to samo co verify, ale zaślepki w treści zatrzymują kontrolę (przed publikacją)
```

## Komendy

| Komenda | Co robi |
|--|--|
| `npm run build` | buduje stronę do `dist/`, generuje wersje markdown stron i uruchamia bramkę publikacji |
| `npm run preview` | podgląd zbudowanej strony |
| `npm test` | testy z `testy/` (`tsx --test`, kilka sekund) |
| `npm run check` | `astro check` (typy w plikach Astro) |
| `npm run check:typy` | `tsc` na konfiguracji `tsconfig.typy.json` |
| `npm run check:tresc` | kontrola treści z CMS |
| `npm run check:seo` | kontrola SEO zbudowanych stron (po `build`) |
| `npm run check:budzet` | budżet JS (po `build`) |
| `npm run check:zaslepki` | zaślepki `[…]` w treści i zbudowanej stronie; blokuje. `check:zaslepki:test` tylko raportuje |
| `npm run przeglad` | lista treści do przeglądu (starsze niż 90 dni, alarm po 180) |
| `npm run ustaw-date -- RRRR-MM-DD` | ustawia datę publikacji w `src/content/ustawienia/zmienne.json` (bez daty: dzisiejsza) |
| `npm run indexnow` | zgłasza adresy do IndexNow (wymaga `INDEXNOW_KEY`) |
| `npm run audyt` / `audyt:ci` | Unlighthouse |

Opinie: `PUBLIC_PODGLAD_OPINII=1 npm run build` (lokalnie `PUBLIC_PODGLAD_OPINII=1 npm run dev`) pokazuje segment Opinie z testowymi wpisami (`podglad: true`), ale tylko przy `TYMCZASOWY_NOINDEX = true`. Domyślnie 0: segment jest ukryty do czasu prawdziwych opinii. Dotyczy zachowania po scaleniu PR #31.

Na każdym pull requeście GitHub Actions (`.github/workflows/kontrole.yml`) uruchamia `npm run verify`. Dependabot jest włączony (`.github/dependabot.yml`).

## Publikacja i noindex

Bramka publikacji (`scripts/bramka-publikacji.mjs`) działa na końcu `npm run build`, więc także na Cloudflare. Dopóki `TYMCZASOWY_NOINDEX = true` (`src/lib/publikacja.ts`), niczego nie blokuje, a strona jest ukryta przed wyszukiwarkami.
Przed publikacją zdejmij noindex w dwóch miejscach: ustaw `TYMCZASOWY_NOINDEX = false` i usuń linię `X-Robots-Tag` w sekcji `/*` pliku `public/_headers`. Wtedy każda zaślepka `[…]`, błąd treści albo SEO zatrzymuje budowanie, a na produkcji zostaje poprzednia wersja. Nowa realizacja z zaślepką też zatrzyma wdrożenie.

`@emnapi/runtime` w `devDependencies` jest potrzebne tylko dla `npm run check` (bez niego `@astrojs/check` 0.9.12 ładuje złą wersję i nie działa). Usuń, gdy nowsza wersja działa bez niego.

## Hosting (Cloudflare Workers)

- Worker `forma-kodu-strona`, budowanie przez Workers Builds z gałęzi `main` (`npm run build`, potem `npx wrangler deploy`).
- Adres testowy: https://forma-kodu-strona.kacper111gra1a.workers.dev, docelowo https://formakodu.pl.
- Sekrety Workera: `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` (nigdy w repozytorium).
- Formularze: sekret `BREVO_API_KEY`. Opcjonalnie `BREVO_SZABLON_DOI`, `TURNSTILE_SECRET_KEY` (sekrety Workera) oraz `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_PANEL_HOST`, `PUBLIC_SENTRY_DSN` (zmienne budowania; `SITE_URL` domyślnie `https://formakodu.pl`). Opis: docs/API.md i docs/SECURITY.md.
- Panel `/keystatic` nie ma CSP strony (src/middleware.ts), bo blokowała jego style; ma krótką CSP z zakazem osadzania.
