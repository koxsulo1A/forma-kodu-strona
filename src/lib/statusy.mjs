// Statusy usług „dostępna” / „wkrótce” (Kacper, decyzja z 17.12): jedno miejsce w panelu steruje plakietkami „wkrótce” przy trzech usługach.
// Panel: „Dane firmy i ustawienia” → „Statusy usług” (src/content/ustawienia/statusy-uslug.json). Domyślnie wszystkie trzy „wkrótce”.
// Zmiana na „dostępna” usuwa plakietkę „wkrótce” i zamienia „Powiadom mnie” na zwykły przycisk „Opisz projekt” tam, gdzie nie trzeba nowej treści.
// Teksty „w przygotowaniu” przy SEO/GEO (notka S1, plakietki S7, pytania FAQ z polem „tylko_wkrotce”, S13 na głównej, llms.txt) znikają razem ze statusem „wkrótce”; pilnuje tego check:seo.
// Plik .mjs, bo czytają go też skrypty w Node (zmienne.mjs → llms.txt); komponenty .astro importują go jak ceny.mjs.
import { readFileSync, existsSync } from 'node:fs';

const PLIK = 'src/content/ustawienia/statusy-uslug.json';

/** @typedef {'analiza_seo_geo' | 'automatyczny_recepcjonista' | 'automatyzacja_wielu_procesow'} KluczUslugi */
/** Nazwy usług z treści stron → klucz w panelu. Nazwa w treści zmieniona w panelu = brak dopasowania; komponent używa wtedy statusu z treści strony. */
const PO_NAZWIE = /** @type {Record<string, KluczUslugi>} */ ({
  'Analiza SEO/GEO': 'analiza_seo_geo',
  'SEO/GEO (analiza)': 'analiza_seo_geo',
  'Automatyczny recepcjonista': 'automatyczny_recepcjonista',
  'Automatyzacja wielu procesów': 'automatyzacja_wielu_procesow',
});

/** @returns {Record<KluczUslugi, 'dostępna' | 'wkrótce'>} */
function wczytaj() {
  const zrodlo = existsSync(PLIK) ? JSON.parse(readFileSync(PLIK, 'utf8')) : {};
  const jak = (/** @type {unknown} */ w) => (w === 'dostępna' ? 'dostępna' : 'wkrótce');
  return {
    analiza_seo_geo: jak(zrodlo.analiza_seo_geo),
    automatyczny_recepcjonista: jak(zrodlo.automatyczny_recepcjonista),
    automatyzacja_wielu_procesow: jak(zrodlo.automatyzacja_wielu_procesow),
  };
}

/** @param {KluczUslugi} klucz */
export const dostepna = (klucz) => wczytaj()[klucz] === 'dostępna';

/** Czy usługa o danej nazwie (jak w treści stron) jest w panelu „wkrótce”. Nazwa spoza listy = false (nie nasza sprawa). */
export function wkrotcePoNazwie(/** @type {string | null | undefined} */ nazwa) {
  const klucz = PO_NAZWIE[(nazwa ?? '').trim()];
  return klucz ? wczytaj()[klucz] === 'wkrótce' : false;
}

/** Czy nazwa należy do jednej z trzech usług sterowanych z panelu. */
export const sterowana = (/** @type {string | null | undefined} */ nazwa) => (nazwa ?? '').trim() in PO_NAZWIE;

/** Usuwa z opisu zdanie „Usługa jeszcze niedostępna.” (jest tylko tam, gdzie usługa jest „wkrótce”). */
export const bezZdaniaNiedostepna = (/** @type {string} */ opis) => opis.replace(/\s*Usługa jeszcze niedostępna\.?\s*$/u, '').trim();

/** Czy cena z kolekcji „ceny” należy do usługi, której jeszcze nie sprzedajemy (nie trafia do Offer w JSON-LD). */
const PO_CENIE = /** @type {Record<string, KluczUslugi>} */ ({
  'automatyzacje-recepcjonistka': 'automatyczny_recepcjonista',
  'automatyzacje-wiele-procesow': 'automatyzacja_wielu_procesow',
});
export const cenaWkrotce = (/** @type {string} */ id) => id in PO_CENIE && !dostepna(PO_CENIE[id]);

/** Czy pytanie FAQ ma być na stronie: pole „tylko_wkrotce” wskazuje usługę, po której starcie pytanie znika. */
export const faqAktualne = (/** @type {{ tylko_wkrotce?: KluczUslugi | '' }} */ dane) => !dane.tylko_wkrotce || !dostepna(dane.tylko_wkrotce);

/** Zapis statusu do llms.txt (znaczniki {{status_…_llms}}, wbudowane w src/lib/zmienne.mjs). SEO/GEO ma dopisek „usługa w przygotowaniu”, jak dotąd. */
export const statusDlaLlms = (/** @type {KluczUslugi} */ klucz) =>
  dostepna(klucz) ? '(status: dostępna)' : klucz === 'analiza_seo_geo' ? '(status: wkrótce, usługa w przygotowaniu)' : '(status: wkrótce)';
