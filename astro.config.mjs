// Fragment konfiguracji Astro dla SEO/GEO. Scal z istniejącym astro.config (nie nadpisuj innych ustawień).
// [Pamięć] opcje @astrojs/sitemap (filter, serialize, lastmod) i security.csp — sprawdź w docs.astro.build dla zainstalowanej wersji.
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import cloudflare from '@astrojs/cloudflare';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { wstawZmienne } from './src/lib/zmienne.mjs';
import { loadEnv } from 'vite';

// Sentry (Kacper 01.12): adres odbiorcy błędów trafia do CSP tylko wtedy, gdy ustawiono PUBLIC_SENTRY_DSN.
const SENTRY_DSN = process.env.PUBLIC_SENTRY_DSN || loadEnv('production', process.cwd(), 'PUBLIC_').PUBLIC_SENTRY_DSN;
const SENTRY_HOST = SENTRY_DSN ? ` ${new URL(SENTRY_DSN).origin}` : '';
// Turnstile (src/lib/turnstile.ts): domena Cloudflare w CSP tylko wtedy, gdy ustawiono klucz strony.
const TURNSTILE_HOST = process.env.PUBLIC_TURNSTILE_SITE_KEY || loadEnv('production', process.cwd(), 'PUBLIC_').PUBLIC_TURNSTILE_SITE_KEY ? ' https://challenges.cloudflare.com' : '';

// lastmod w sitemap = pole „aktualizacja” z CMS (zasada stała 13), nie data budowania.
const lastmod = Object.fromEntries(
  readdirSync('src/content/seo').map((f) => {
    const d = JSON.parse(readFileSync(`src/content/seo/${f}`, 'utf8'));
    const a = wstawZmienne(d.aktualizacja ?? ''); // {{data_publikacji}} → data ze Zmiennych
    return [d.adres, /^\d{4}-\d{2}-\d{2}$/.test(a) ? a : undefined];
  }),
);
// Dwa budowania z tego samego repozytorium:
// Decyzja Kacpra 24.11: wszystko na Cloudflare.
// 1) PANEL=1 (`npm run build`): strona statyczna + panel Keystatic jako Worker (/keystatic, /api/keystatic, /api/* formularzy).
// 2) bez PANEL: sama strona, bez panelu. Nie działa od dodania tras /api/* (wymagają adaptera), więc skrypt build:statyczna usunięty 26.11.
// Lokalnie (`astro dev`) panel działa zawsze i zapisuje do plików.
const PANEL = process.env.PANEL === '1';
const DEV = process.argv.includes('dev');
// Podstrony realizacji 31b: lastmod z pola „aktualizacja” wpisu („przykład układu” nie ma podstrony).
if (existsSync('src/content/realizacje')) for (const f of readdirSync('src/content/realizacje').filter((n) => n.endsWith('.md'))) {
  const t = wstawZmienne(readFileSync(`src/content/realizacje/${f}`, 'utf8'));
  const d = t.match(/^aktualizacja:\s*['"]?(\d{4}-\d{2}-\d{2})/m)?.[1];
  if (d && !/^typ:\s*['"]?przykład układu/m.test(t)) lastmod[`/realizacje/${f.replace(/\.md$/, '')}`] = d;
}
const firma = JSON.parse(readFileSync('src/content/ustawienia/firma.json', 'utf8'));

export default defineConfig({
  site: firma.domena.includes('[') ? 'https://example.invalid' : firma.domena, // zaślepka blokuje publikację osobno
  trailingSlash: 'never',
  build: { format: 'directory' },
  // Sesje Astro wyłączone: strona ich nie używa, a adapter Cloudflare dodawał wtedy wiązanie KV „SESSION” bez namespace_id,
  // przez co `wrangler preview` (buildy gałęzi PR w Workers Builds) kończył się błędem 10021 (log z 26.11).
  session: false,
  output: 'static', // cała strona prerenderowana: treść w HTML, bez zależności od JS (boty AI nie uruchamiają JS)
  // Panel Keystatic potrzebuje kodu serwera [Oficjalne: keystatic.com/docs/installation-astro].
  // Test 24.11: na Cloudflare (wrangler) logowanie przekierowuje do GitHub, gdy są ustawione zmienne
  // KEYSTATIC_GITHUB_CLIENT_ID, KEYSTATIC_GITHUB_CLIENT_SECRET, KEYSTATIC_SECRET. Bez nich panel daje błąd 500.
  // prerenderEnvironment 'node': strony statyczne renderują się w Node, nie w workerd. Bez tego czytnik Keystatic (src/lib/tresc.ts)
  // nie widzi plików na dysku i segmenty z realizacji wychodzą puste, bez błędu (test 24.11).
  adapter: PANEL ? cloudflare({ prerenderEnvironment: 'node' }) : undefined,
  integrations: [
    react(),
    ...(PANEL || DEV ? [keystatic()] : []),
    sitemap({
      filter: (page) => !/\/(keystatic|api|dziekujemy|404)/.test(page),
      serialize(item) {
        const sciezka = new URL(item.url).pathname.replace(/\/$/, '') || '/';
        if (lastmod[sciezka]) item.lastmod = lastmod[sciezka];
        return item;
      },
    }),
  ],
  // CSP w <meta> z hashami skryptów (Astro). Domeny Google tylko dla GA4 po zgodzie (decyzje 2C + 8C);
  // lista wg Google „Content Security Policy for Google Analytics” [Oficjalne: developers.google.com/tag-platform/security/guides/csp].
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com",
        `connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com${SENTRY_HOST}`,
        "font-src 'self'",
        `frame-src 'self'${TURNSTILE_HOST}`,
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
      ],
      scriptDirective: { resources: ["'self'", 'https://www.googletagmanager.com', ...(TURNSTILE_HOST ? [TURNSTILE_HOST.trim()] : [])] },
    },
  },
  image: { responsiveStyles: true },
});
