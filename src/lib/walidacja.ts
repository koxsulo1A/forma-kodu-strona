// Reguły pól formularzy: jedno źródło dla przeglądarki (src/scripts/formularze.ts), serwera (src/lib/formularz.ts) i atrybutu pattern w HTML.
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Nawiasy i myślnik muszą mieć „\”: Chrome czyta atrybut pattern z flagą v i bez tego go ignoruje.
export const TELEFON_PATTERN = '[+0-9 \\(\\)\\-]{9,20}';
const TELEFON = new RegExp(`^${TELEFON_PATTERN}$`);
/** Cyfry, spacje, +, nawiasy i myślnik (9–20 znaków), w tym co najmniej 9 cyfr. */
export const telefonOk = (v: string) => TELEFON.test(v) && v.replace(/\D/g, '').length >= 9;
