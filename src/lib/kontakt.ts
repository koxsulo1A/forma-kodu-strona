// Dane kontaktowe dla kodu działającego na serwerze i w komponentach. Źródło: panel → „Dane firmy” (firma.json) i „Zmienne” (zmienne.json).
import firma from '../content/ustawienia/firma.json';
import zmienne from '../content/ustawienia/zmienne.json';

export const EMAIL_FIRMY = firma.email;
export const DOMENA = firma.domena.replace(/\/$/, '');
/** Termin odpowiedzi na zapytanie, np. „w ciągu 24 godzin” (Kacper 17.12). */
export const TERMIN_ODPOWIEDZI = zmienne.zmienne.find((z) => z.klucz === 'termin_odpowiedzi')?.wartosc || 'najszybciej, jak to możliwe';
