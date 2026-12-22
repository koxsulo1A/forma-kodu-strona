import './atrapy';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const { rt } = await import('../src/lib/tresc');
const { cenaTekst } = await import('../src/lib/ceny.mjs');
const { wstawZmienne } = await import('../src/lib/zmienne.mjs');

test('rt: pogrubienie i link działają, HTML i javascript: nie', () => {
  assert.equal(rt('**a** <b>'), '<strong>a</strong> &lt;b&gt;');
  assert.equal(rt('[x](/kontakt)'), '<a href="/kontakt">x</a>');
  assert.ok(!rt('[x](javascript:alert(1))').includes('href'));
  assert.ok(!rt('[x](/a"onclick="y)').includes('"onclick'));
});
test('zmienne: wartość, data słownie, zaślepka, literówka, fragment Turnstile', () => {
  const mapa = new Map([['d', { wartosc: '2026-12-01', opis: 'data' }], ['p', { wartosc: '', opis: 'opis pustej' }]]);
  assert.equal(wstawZmienne('{{d}} {{d|slownie}} {{p}}', mapa), '2026-12-01 1 grudnia 2026 [opis pustej]');
  assert.throws(() => wstawZmienne('{{nieznany}}', mapa), /nieznany znacznik/);
  delete process.env.PUBLIC_TURNSTILE_SITE_KEY;
  assert.equal(wstawZmienne('a{{#turnstile}} b{{/turnstile}}.', mapa), 'a.');
  process.env.PUBLIC_TURNSTILE_SITE_KEY = 'k';
  assert.equal(wstawZmienne('a{{#turnstile}} b{{/turnstile}}.', mapa), 'a b.');
  delete process.env.PUBLIC_TURNSTILE_SITE_KEY;
});
test('sprawdz-seo zatrzymuje zepsutą stronę', () => {
  const kat = mkdtempSync(join(tmpdir(), 'seo-'));
  try {
    writeFileSync(join(kat, 'index.html'), '<html lang="pl"><title>x</title><h1>a</h1><h1>b</h1><img src="x"><a href="/nie-ma">x</a></html>');
    const w = spawnSync('node', ['scripts/sprawdz-seo.mjs', kat], { encoding: 'utf8' });
    assert.equal(w.status, 1);
    for (const m of ['liczba <h1> = 2', 'obraz bez alt', 'martwy link wewnętrzny', 'brak canonical']) assert.ok(w.stderr.includes(m), m);
  } finally { rmSync(kat, { recursive: true }); }
});
