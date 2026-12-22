import { env } from './atrapy';
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

const { obsluz, pole } = await import('../src/lib/formularz');
const { sprawdzTurnstile } = await import('../src/lib/turnstile');
const { EMAIL, telefonOk } = await import('../src/lib/walidacja');
const { POST: powiadom } = await import('../src/pages/api/powiadom');
const { POST: kontakt } = await import('../src/pages/api/kontakt');

const ADRES = 'https://formakodu.pl/api/kontakt';
const zapytanie = (pola: Record<string, string>, naglowki: Record<string, string> = {}) =>
  new Request(ADRES, { method: 'POST', body: new URLSearchParams(pola), headers: { accept: 'application/json', origin: 'https://formakodu.pl', ...naglowki } });
let wyslane = 0;
const przetworz = (fd: FormData) => ({ bledy: pole(fd, 'imie', 10) ? [] : ['imie'], wyslij: async () => { wyslane += 1; } });

// Zapis wywołań do Brevo i Turnstile; żaden test nie wychodzi do sieci.
const prawdziwyFetch = globalThis.fetch;
let wywolania: { url: string; tresc: any }[] = [];
let odpowiedzi: (url: string) => Response;
beforeEach(() => {
  wyslane = 0; wywolania = [];
  for (const k of Object.keys(env)) delete env[k];
  env.BREVO_API_KEY = 'test';
  odpowiedzi = () => Response.json({ success: true });
  globalThis.fetch = (async (url: string, o: RequestInit) => { wywolania.push({ url: String(url), tresc: JSON.parse(String(o.body)) }); return odpowiedzi(String(url)); }) as typeof fetch;
});
afterEach(() => { globalThis.fetch = prawdziwyFetch; });

test('poprawny formularz: 200 i jedna wysyłka', async () => {
  const o = await obsluz(zapytanie({ imie: 'Anna' }), przetworz, 'ok');
  assert.equal(o.status, 200); assert.deepEqual(await o.json(), { ok: true }); assert.equal(wyslane, 1);
});
test('obca witryna: 403 bez wysyłki', async () => {
  assert.equal((await obsluz(zapytanie({ imie: 'Anna' }, { origin: 'https://obca.pl' }), przetworz, 'ok')).status, 403);
  assert.equal(wyslane, 0);
});
test('ukryte pole wypełnione przez bota: udawany sukces bez wysyłki', async () => {
  assert.equal((await obsluz(zapytanie({ imie: 'Anna', strona_www: 'x' }), przetworz, 'ok')).status, 200);
  assert.equal(wyslane, 0);
});
test('brak pola: 400 z nazwą pola', async () => {
  const o = await obsluz(zapytanie({}), przetworz, 'ok');
  assert.equal(o.status, 400); assert.deepEqual((await o.json() as any).pola, ['imie']);
});
test('za duża treść bez nagłówka content-length: 413', async () => {
  const strumien = new ReadableStream({ start(k) { k.enqueue(new TextEncoder().encode(`imie=${'a'.repeat(25_000)}`)); k.close(); } });
  const r = new Request(ADRES, { method: 'POST', body: strumien, duplex: 'half', headers: { accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded' } } as RequestInit);
  assert.equal(r.headers.get('content-length'), null);
  assert.equal((await obsluz(r, przetworz, 'ok')).status, 413); assert.equal(wyslane, 0);
});
test('brak klucza Brevo: 503, błąd wysyłki: 502', async () => {
  const konsola = console.error; console.error = () => {};
  try {
    assert.equal((await obsluz(zapytanie({ imie: 'A' }), () => ({ bledy: [], wyslij: async () => { throw new Error('x'); } }), 'ok')).status, 502);
    delete env.BREVO_API_KEY;
    assert.equal((await obsluz(zapytanie({ imie: 'A' }), przetworz, 'ok')).status, 503);
  } finally { console.error = konsola; }
});

test('Turnstile działa tylko z dwoma kluczami', async () => {
  odpowiedzi = () => Response.json({ success: false, 'error-codes': ['invalid-input-response'] });
  assert.equal((await obsluz(zapytanie({ imie: 'A' }), przetworz, 'ok', 'klucz')).status, 200, 'sam klucz strony');
  env.TURNSTILE_SECRET_KEY = 'tajny';
  assert.equal((await obsluz(zapytanie({ imie: 'A' }), przetworz, 'ok', '')).status, 200, 'sam sekret');
  assert.equal((await obsluz(zapytanie({ imie: 'A' }), przetworz, 'ok', 'klucz')).status, 403, 'brak tokenu');
  assert.equal((await obsluz(zapytanie({ imie: 'A', 'cf-turnstile-response': 'zly' }), przetworz, 'ok', 'klucz')).status, 403, 'zły token');
  odpowiedzi = () => Response.json({ success: true });
  assert.equal((await obsluz(zapytanie({ imie: 'A', 'cf-turnstile-response': 'dobry' }), przetworz, 'ok', 'klucz')).status, 200, 'dobry token');
});
test('Turnstile: awaria usługi albo zły sekret nie blokuje klienta', async () => {
  const konsola = console.error; console.error = () => {};
  try {
    assert.equal(await sprawdzTurnstile('s', 't', null, (async () => { throw new Error('sieć'); }) as typeof fetch), true);
    assert.equal(await sprawdzTurnstile('s', 't', null, (async () => Response.json({ success: false, 'error-codes': ['invalid-input-secret'] })) as typeof fetch), true);
  } finally { console.error = konsola; }
});

test('„Powiadom mnie”: najpierw dowód zgody, potem lista; z szablonem link potwierdzający', async () => {
  const pola = { email: 'a@b.pl', usluga: 'Bot', zgoda_powiadomienie: 'tak' };
  assert.equal((await powiadom({ request: zapytanie(pola) } as any)).status, 200);
  assert.deepEqual(wywolania.map((w) => new URL(w.url).pathname), ['/v3/smtp/email', '/v3/contacts']);
  wywolania = []; env.BREVO_SZABLON_DOI = '7';
  const o = await powiadom({ request: zapytanie(pola) } as any);
  assert.deepEqual(wywolania.map((w) => new URL(w.url).pathname), ['/v3/smtp/email', '/v3/contacts/doubleOptinConfirmation']);
  assert.equal(wywolania[1].tresc.templateId, 7);
  assert.match((await o.json() as any).komunikat, /kliknij link/);
});
test('„Powiadom mnie” bez zgody: 400; nieudany dowód zgody nie dodaje na listę', async () => {
  assert.equal((await powiadom({ request: zapytanie({ email: 'a@b.pl' }) } as any)).status, 400);
  const konsola = console.error; console.error = () => {};
  odpowiedzi = () => new Response('limit', { status: 429 });
  try { assert.equal((await powiadom({ request: zapytanie({ email: 'a@b.pl', zgoda_powiadomienie: 'tak' }) } as any)).status, 502); } finally { console.error = konsola; }
  assert.equal(wywolania.length, 1);
});
test('„Opisz projekt”: nieudane potwierdzenie do klienta nie psuje zgłoszenia, ale zostaje w logu', async () => {
  const logi: unknown[][] = []; const konsola = console.error; console.error = (...a) => { logi.push(a); };
  let n = 0; odpowiedzi = () => (++n === 1 ? Response.json({}) : new Response('limit', { status: 429 }));
  try { assert.equal((await kontakt({ request: zapytanie({ imie: 'A', email: 'a@b.pl', telefon: '737 494 297', opis: 'x' }) } as any)).status, 200); } finally { console.error = konsola; }
  assert.equal(logi.length, 1); assert.ok(!JSON.stringify(logi).includes('a@b.pl'));
});

test('telefon i e-mail', () => {
  for (const t of ['737494297', '+48 737-494-297', '(71) 737 49 42']) assert.ok(telefonOk(t), t);
  for (const t of ['12345678', '+ - ( ) - - - -', '73749429a', '']) assert.ok(!telefonOk(t), t);
  assert.ok(EMAIL.test('a@b.pl')); assert.ok(!EMAIL.test('a@b')); assert.ok(!EMAIL.test('a b@c.pl'));
});
