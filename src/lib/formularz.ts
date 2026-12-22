// Wspólna obsługa formularzy po stronie serwera (Worker Cloudflare): te same zasady co w przeglądarce (src/lib/walidacja.ts).
// Przeglądarka z JS wysyła nagłówek Accept: application/json i dostaje JSON. Bez JS formularz wysyła się zwykle
// i dostaje prostą stronę z podziękowaniem albo błędem.
import { env } from 'cloudflare:workers';
import { BladWysylki } from './wysylka';
import { EMAIL_FIRMY } from './kontakt';
import { KLUCZ_STRONY, POLE_TOKENU, sprawdzTurnstile } from './turnstile';

const MAKS_BAJTOW = 20_000;

export const pole = (fd: FormData, nazwa: string, maks: number) => {
  const v = fd.get(nazwa);
  return typeof v === 'string' ? v.trim().slice(0, maks) : '';
};
export const wiele = (fd: FormData, nazwa: string, maks: number) =>
  fd.getAll(nazwa).filter((v): v is string => typeof v === 'string').map((v) => v.trim().slice(0, maks)).filter(Boolean).slice(0, 20);

const strona = (tytul: string, tresc: string, status: number) =>
  new Response(
    `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${tytul} | Forma Kodu</title>` +
      `<body style="font-family:system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 16px;line-height:1.5"><h1>${tytul}</h1><p>${tresc}</p><p><a href="/">Wróć na stronę główną</a></p></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } },
  );

// wyslij może zwrócić własny komunikat sukcesu (np. „kliknij link w mailu”); wtedy zastępuje on domyślny.
type Przetworz = (fd: FormData) => { bledy: string[]; wyslij: (klucz: string) => Promise<string | void> };

/** Treść żądania z limitem liczonym z faktycznie odebranych bajtów (nagłówek content-length można pominąć). null = za duża. */
async function trescZLimitem(request: Request, maks: number): Promise<Uint8Array<ArrayBuffer> | null> {
  if (Number(request.headers.get('content-length') ?? 0) > maks) return null;
  const czytnik = request.body?.getReader();
  const czesci: Uint8Array[] = [];
  let razem = 0;
  while (czytnik) {
    const { done, value } = await czytnik.read();
    if (done) break;
    razem += value.byteLength;
    if (razem > maks) { await czytnik.cancel(); return null; }
    czesci.push(value);
  }
  const calosc = new Uint8Array(razem);
  let poz = 0;
  for (const c of czesci) { calosc.set(c, poz); poz += c.byteLength; }
  return calosc;
}

export async function obsluz(request: Request, przetworz: Przetworz, sukces: string, kluczStrony = KLUCZ_STRONY): Promise<Response> {
  const json = (request.headers.get('accept') ?? '').includes('application/json');
  const odpowiedz = (status: number, dane: Record<string, unknown>, tytul: string, tresc: string) =>
    json
      ? new Response(JSON.stringify(dane), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })
      : strona(tytul, tresc, status);

  // Formularz wysyła się tylko z naszej strony (ochrona przed wysyłką z obcych witryn).
  const zrodlo = request.headers.get('origin');
  if (zrodlo && zrodlo !== new URL(request.url).origin) return odpowiedz(403, { ok: false }, 'Nie wysłano', 'Formularz można wysłać tylko z naszej strony.');
  const zaDuza = () => odpowiedz(413, { ok: false }, 'Za długa wiadomość', 'Skróć opis i spróbuj ponownie.');

  let fd: FormData;
  try {
    const tresc = await trescZLimitem(request, MAKS_BAJTOW);
    if (!tresc) return zaDuza();
    fd = await new Response(tresc, { headers: { 'content-type': request.headers.get('content-type') ?? '' } }).formData();
  } catch { return odpowiedz(400, { ok: false }, 'Nie wysłano', 'Formularz dotarł niekompletny. Spróbuj ponownie.'); }

  // Ukryte pole wypełniają tylko boty: udajemy sukces i nic nie wysyłamy.
  if (pole(fd, 'strona_www', 200)) return odpowiedz(200, { ok: true }, 'Dziękujemy', sukces);

  const { bledy, wyslij } = przetworz(fd);
  if (bledy.length) return odpowiedz(400, { ok: false, pola: bledy }, 'Sprawdź formularz', 'Brakuje danych albo mają zły format. Wróć i popraw pola formularza.');

  const sekrety = env as unknown as Record<string, string | undefined>;
  const sekretTurnstile = sekrety.TURNSTILE_SECRET_KEY?.trim();
  if (kluczStrony && sekretTurnstile && !(await sprawdzTurnstile(sekretTurnstile, pole(fd, POLE_TOKENU, 2048), request.headers.get('cf-connecting-ip'))))
    return odpowiedz(403, { ok: false, powod: 'turnstile' }, 'Nie wysłano', `Nie udało się potwierdzić, że formularz wysyła człowiek. Włącz JavaScript i spróbuj ponownie albo napisz do nas: ${EMAIL_FIRMY}.`);

  const klucz = sekrety.BREVO_API_KEY?.trim();
  if (!klucz) {
    console.error('Formularz: brak sekretu BREVO_API_KEY');
    return odpowiedz(503, { ok: false }, 'Chwilowa przerwa', `Formularz jeszcze nie działa. Napisz do nas: ${EMAIL_FIRMY}.`);
  }
  let komunikat: string | void;
  try {
    komunikat = await wyslij(klucz);
  } catch (e) {
    console.error('Formularz: błąd wysyłki', e instanceof BladWysylki ? `${e.status} ${e.tresc}` : e);
    return odpowiedz(502, { ok: false }, 'Nie wysłano', `Nie udało się wysłać. Spróbuj ponownie za chwilę albo napisz do nas: ${EMAIL_FIRMY}.`);
  }
  return odpowiedz(200, { ok: true, ...(komunikat ? { komunikat } : {}) }, 'Dziękujemy', komunikat || sukces);
}

/** Tekst maila: pary „Etykieta: wartość”, puste pomijamy. */
export const opis = (pary: [string, string | string[]][]) =>
  pary
    .map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : v] as const)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
