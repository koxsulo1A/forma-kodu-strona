// Turnstile w formularzach: skrypt Cloudflare ładuje się dopiero przy pierwszym wejściu w pole formularza (strona startuje bez niego).
// Token trafia do ukrytego pola cf-turnstile-response, które Turnstile sam dodaje do formularza. Jest jednorazowy, ważny 5 minut.
type Turnstile = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id: string) => void; getResponse: (id: string) => string | undefined };
declare global { interface Window { turnstile?: Turnstile; fkTurnstileGotowy?: () => void } }

const CZEKAJ_MS = 10000;
const widgety = new WeakMap<HTMLFormElement, string>();
let ladowanie: Promise<Turnstile> | null = null;

const zaladuj = () => (ladowanie ??= new Promise<Turnstile>((ok, zle) => {
  window.fkTurnstileGotowy = () => ok(window.turnstile!);
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=fkTurnstileGotowy';
  s.async = true;
  s.onerror = () => { ladowanie = null; s.remove(); zle(new Error('Turnstile: skrypt się nie załadował')); };
  document.head.append(s);
}));

async function przygotuj(f: HTMLFormElement) {
  const miejsce = f.querySelector<HTMLElement>('[data-turnstile]');
  if (!miejsce) return;
  const t = await zaladuj();
  if (!widgety.has(f)) widgety.set(f, t.render(miejsce, { sitekey: miejsce.dataset.turnstile, appearance: 'interaction-only', size: 'flexible', language: 'pl', theme: 'auto' }));
}

document.querySelectorAll<HTMLElement>('[data-turnstile]').forEach((m) => {
  const f = m.closest('form')!;
  f.addEventListener('focusin', () => { przygotuj(f).catch(() => { /* ponowna próba przy wysyłce */ }); }, { once: true });
});

/** Czeka, aż formularz ma token. Po 10 s wysyłamy bez niego: serwer odpowie komunikatem z adresem e-mail. */
export async function czekajNaToken(f: HTMLFormElement) {
  if (!f.querySelector('[data-turnstile]')) return;
  const koniec = Date.now() + CZEKAJ_MS;
  await Promise.race([przygotuj(f).catch(() => {}), new Promise((r) => setTimeout(r, CZEKAJ_MS))]);
  const id = widgety.get(f);
  while (id && !window.turnstile!.getResponse(id) && Date.now() < koniec) await new Promise((r) => setTimeout(r, 100));
}

/** Po nieudanej wysyłce token jest zużyty: prosimy o nowy. */
export function odswiezToken(f: HTMLFormElement) {
  const id = widgety.get(f);
  if (id) window.turnstile!.reset(id);
}
