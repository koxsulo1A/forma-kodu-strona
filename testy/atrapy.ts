// Moduły, które istnieją dopiero w Workerze albo w buildzie Astro. Importuj ten plik przed kodem z src/.
import { registerHooks } from 'node:module';

export const env: Record<string, string | undefined> = {};
(globalThis as Record<string, unknown>).__env = env;
const ATRAPY: Record<string, string> = {
  'cloudflare:workers': 'export const env = globalThis.__env;',
  'astro:middleware': 'export const defineMiddleware = (f) => f;',
};
registerHooks({
  resolve: (nazwa, kontekst, dalej) =>
    nazwa in ATRAPY ? { url: `data:text/javascript,${encodeURIComponent(ATRAPY[nazwa])}`, format: 'module', shortCircuit: true } : dalej(nazwa, kontekst),
});
