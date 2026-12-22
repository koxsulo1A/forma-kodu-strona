import './atrapy';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { onRequest, NAGLOWKI } = await import('../src/middleware');
const odpal = (sciezka: string, odp: Response) => (onRequest as any)({ url: new URL(`https://formakodu.pl${sciezka}`), isPrerendered: false }, async () => odp) as Promise<Response>;

test('nagłówki Workera są takie same jak w public/_headers', () => {
  const plik = readFileSync('public/_headers', 'utf8');
  for (const [k, v] of Object.entries(NAGLOWKI)) assert.ok(plik.includes(`${k}: ${v}\n`), `${k} różni się od public/_headers`);
});
test('API dostaje nagłówki bezpieczeństwa i zachowuje status', async () => {
  const o = await odpal('/api/kontakt', new Response('{}', { status: 400, headers: { 'content-type': 'application/json' } }));
  assert.equal(o.status, 400);
  for (const k of Object.keys(NAGLOWKI)) assert.ok(o.headers.get(k), k);
});
test('panel: bez CSP strony, ale z zakazem osadzania i noindex', async () => {
  const o = await odpal('/keystatic', new Response('<meta http-equiv="content-security-policy" content="x"><p>panel</p>', { headers: { 'content-type': 'text/html' } }));
  assert.equal(await o.text(), '<p>panel</p>');
  assert.match(o.headers.get('content-security-policy')!, /frame-ancestors 'none'/);
  assert.match(o.headers.get('x-robots-tag')!, /noindex/);
});
