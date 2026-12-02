// Pobiera ocenę i opinie firmy z Google (Places API New) przed buildem i zapisuje je do src/content/ustawienia/opinie-google.json.
// Wymaga zmiennych kompilacji: GOOGLE_PLACES_API_KEY (tajny klucz) i GOOGLE_PLACE_ID. Bez nich albo przy błędzie nic nie zmienia
// (zostają ostatnio zapisane dane) i nie przerywa buildu. Opinie zapisujemy w oryginale (Google zabrania zmiany treści) razem z autorem i linkiem.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const plik = fileURLToPath(new URL('../src/content/ustawienia/opinie-google.json', import.meta.url));
const klucz = process.env.GOOGLE_PLACES_API_KEY;
const miejsce = process.env.GOOGLE_PLACE_ID;

if (!klucz || !miejsce) {
  console.log('Opinie Google: brak GOOGLE_PLACES_API_KEY lub GOOGLE_PLACE_ID, pomijam.');
  process.exit(0);
}

try {
  const odp = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(miejsce)}?languageCode=pl`, {
    headers: { 'X-Goog-Api-Key': klucz, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
    signal: AbortSignal.timeout(15000),
  });
  if (!odp.ok) throw new Error(`Places API: HTTP ${odp.status}`);
  const d = await odp.json();
  const opinie = (d.reviews ?? [])
    .map((r) => ({
      autor: r.authorAttribution?.displayName ?? '',
      ocena: Math.round(r.rating ?? 0),
      tekst: (r.originalText?.text ?? r.text?.text ?? '').trim(),
      zrodlo: 'google',
      data: r.publishTime ? String(r.publishTime).slice(0, 10) : null,
      link: r.googleMapsUri ?? d.googleMapsUri ?? null,
    }))
    .filter((o) => o.autor && o.tekst && o.ocena >= 1 && o.ocena <= 5);
  const zapis = { ocena: typeof d.rating === 'number' ? d.rating : null, liczba: d.userRatingCount ?? 0, opinie };
  writeFileSync(plik, JSON.stringify(zapis, null, 2) + '\n');
  console.log(`Opinie Google: zapisano ${opinie.length} opinii (ocena ${zapis.ocena}, łącznie ${zapis.liczba}).`);
} catch (blad) {
  console.warn(`Opinie Google: nie udało się pobrać (${blad.message}); zostają poprzednie dane.`);
}
