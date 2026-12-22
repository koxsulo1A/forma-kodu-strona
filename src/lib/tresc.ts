// Odczyt treści segmentów stron (src/content/strony/*.json) przez czytnik Keystatic.
// Czytnik sprawdza dane według schematu z src/keystatic/strony.ts (jedno źródło), więc błędny plik zatrzymuje budowanie.
// Użycie w stronie .astro:
//   import { trescStrony, rt } from '../lib/tresc';
//   const t = await trescStrony('strona-glowna');   // null = brak pliku (strona jeszcze bez treści)
//   <p set:html={rt(t.s12_kim_jestesmy.opis)} />
//   const karty = await realizacjeWybrane(t.s5_realizacje.realizacje);
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';
import { wstawZmienneGleboko } from './zmienne.mjs';

const czytnik = createReader(process.cwd(), keystaticConfig);

// Znaczniki zmiennych {{klucz}} (src/lib/zmienne.mjs) podmieniamy od razu: komponenty dostają gotowe wartości albo zaślepkę „[opis]”.
export const trescStrony = async <K extends keyof typeof czytnik.singletons>(id: K) =>
  wstawZmienneGleboko(await czytnik.singletons[id].read()) as Awaited<ReturnType<(typeof czytnik.singletons)[K]['read']>>;

type Strona<K extends keyof typeof czytnik.singletons> = NonNullable<Awaited<ReturnType<(typeof czytnik.singletons)[K]['read']>>>;
/** Typ treści segmentu z panelu, np. Tresc<'strona-glowna', 's1_hero'>: literówka w nazwie pola to błąd `npm run check`. */
export type Tresc<K extends keyof typeof czytnik.singletons, S extends keyof Strona<K>> = Strona<K>[S];

// Pola „rt”: tylko **pogrubienie** i [link](/adres). Reszta jako zwykły tekst (bezpieczne: najpierw escapowanie HTML).
export function rt(tekst: string | null | undefined): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return esc(tekst ?? '')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/\n/g, '<br />');
}

// Realizacje: jedno źródło (kolekcja „Realizacje”), segmenty 27 S5, 28 S12, 29 S8, 31 S1 tylko wskazują projekty ręcznie (Kacper 24.11).
// Kolejność = kolejność wyboru w panelu. Brakujący wpis (usunięty z kolekcji) jest pomijany.
export async function realizacjeWybrane(slugi: readonly (string | null)[] | null | undefined) {
  const wynik = [];
  for (const slug of slugi ?? []) {
    if (!slug) continue;
    const entry = await czytnik.collections.realizacje.read(slug);
    // „Przykład układu” to wymyślony wpis z makiety, nie realizacja: bez znaczników nie pokazujemy go wcale (Kacper 01.12).
    if (entry && entry.typ !== 'przykład układu' && !entry.ukryta) wynik.push({ slug, entry });
  }
  return wynik;
}
