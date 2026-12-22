import { defineMiddleware } from 'astro:middleware';

// Panel Keystatic (/keystatic) to aplikacja React, która wstrzykuje style w locie i ładuje fonty z Google.
// CSP strony (security.csp w astro.config, meta z hashami) blokuje te style, więc panel był pustą białą stroną (test 25.11).
// Dlatego tylko w panelu zastępujemy ją krótką CSP bez reguł dla stylów i skryptów. Panel jest poza wyszukiwarkami (noindex) i wymaga logowania GitHub.
const META_CSP = /<meta http-equiv="content-security-policy"[^>]*>/i;
const CSP_PANELU = "frame-ancestors 'none'; object-src 'none'; base-uri 'self'";

// public/_headers działa tylko dla plików statycznych. Odpowiedzi Workera (/keystatic, /api/*) dostają te same nagłówki tutaj;
// zgodność obu list sprawdza testy/naglowki.test.ts.
export const NAGLOWKI = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
};

// Opcjonalnie: panel pod osobnym adresem (np. panel.formakodu.pl), żeby skrypty strony publicznej nie miały dostępu do jego ciasteczek.
// Zmienna budowania PUBLIC_PANEL_HOST; pusta = panel działa pod /keystatic na tej samej domenie.
const HOST_PANELU: string = import.meta.env?.PUBLIC_PANEL_HOST?.trim() ?? '';
const sciezkaPanelu = (p: string) => /^\/(api\/)?keystatic(\/|$)/.test(p);

export const onRequest = defineMiddleware(async (context, next) => {
  if (context.isPrerendered) return next(); // strony publiczne: nagłówki daje public/_headers, CSP jest w meta
  const { url } = context;
  const panel = sciezkaPanelu(url.pathname);
  if (panel && HOST_PANELU && url.host !== HOST_PANELU && url.hostname !== 'localhost')
    return new Response(null, { status: 302, headers: { ...NAGLOWKI, Location: `https://${HOST_PANELU}${url.pathname}${url.search}` } });

  const odpowiedz = await next();
  const naglowki = new Headers(odpowiedz.headers);
  for (const [k, v] of Object.entries(NAGLOWKI)) naglowki.set(k, v);
  let tresc: BodyInit | null = odpowiedz.body;
  if (panel) {
    naglowki.set('X-Robots-Tag', 'noindex, nofollow');
    naglowki.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups'); // logowanie GitHub może otworzyć osobne okno
    if ((naglowki.get('content-type') ?? '').includes('text/html')) {
      tresc = (await odpowiedz.text()).replace(META_CSP, '');
      naglowki.delete('content-length');
      naglowki.set('Content-Security-Policy', CSP_PANELU); // na stronach z serwera Astro wysyła CSP jako nagłówek
    }
  }
  return new Response(tresc, { status: odpowiedz.status, statusText: odpowiedz.statusText, headers: naglowki });
});
