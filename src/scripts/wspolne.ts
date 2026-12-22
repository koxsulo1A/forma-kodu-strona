// Pomocnicy wspólni dla skryptów strony (strona.ts, formularze.ts, przyklady.ts, ruch.ts).
export const html = document.documentElement;
export const ograniczRuch = () => html.classList.contains('bez-ruchu') || matchMedia('(prefers-reduced-motion: reduce)').matches;
export const zapisz = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* tryb prywatny */ } };
export const czytaj = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
