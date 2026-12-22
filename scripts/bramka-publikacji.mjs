#!/usr/bin/env node
// Bramka publikacji: ostatni krok `npm run build`, więc działa też na Cloudflare bez zmiany ustawień.
// TYMCZASOWY_NOINDEX = true  → strona jest niewidoczna dla Google, bramka tylko informuje i przepuszcza.
// TYMCZASOWY_NOINDEX = false → strona ma być widoczna: błąd treści, SEO albo zaślepka zatrzymuje budowanie i na produkcji zostaje poprzednia wersja.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

if (/TYMCZASOWY_NOINDEX\s*=\s*true/.test(readFileSync('src/lib/publikacja.ts', 'utf8'))) {
  console.log('Bramka publikacji: noindex włączony, kontrole nie blokują wdrożenia.');
  process.exit(0);
}
const nieudane = ['check:tresc', 'check:seo', 'check:zaslepki'].filter((k) => spawnSync('npm', ['run', k], { stdio: 'inherit' }).status !== 0);
if (nieudane.length) {
  console.error(`Bramka publikacji: STOP. Nie przeszły: ${nieudane.join(', ')}. Popraw je albo przywróć TYMCZASOWY_NOINDEX = true.`);
  process.exit(1);
}
console.log('Bramka publikacji: wszystkie kontrole przeszły.');
