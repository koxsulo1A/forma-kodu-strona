// Cloudflare Turnstile: darmowy test „czy to człowiek” w trzech formularzach. Włącza się dopiero, gdy są OBA klucze:
//   PUBLIC_TURNSTILE_SITE_KEY  jawny, zmienna budowania (Workers & Pages → Settings → Build → Build variables and secrets)
//   TURNSTILE_SECRET_KEY       tajny, sekret Workera (Settings → Variables and Secrets)
// Bez kluczy albo z jednym z nich formularze działają jak dotąd. [Oficjalne] developers.cloudflare.com/turnstile
export const KLUCZ_STRONY: string = import.meta.env?.PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? ''; // trim: spacja wklejona z kluczem w Cloudflare psuła wszystkie formularze (22.12)
export const POLE_TOKENU = 'cf-turnstile-response';

/**
 * true = wpuszczamy zgłoszenie. Awaria samego Turnstile nie może zabrać nam klienta, więc wtedy też wpuszczamy i zostawiamy ślad w logu;
 * bot nie ma wpływu na połączenie Workera z Cloudflare, więc nie wywoła tego celowo.
 */
export async function sprawdzTurnstile(sekret: string, token: string, ip: string | null, pobierz: typeof fetch = fetch): Promise<boolean> {
  if (!token) return false;
  try {
    const odp = await pobierz('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret: sekret, response: token, ...(ip ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(5000),
    });
    const wynik = (await odp.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (wynik.success) return true;
    const kody = wynik['error-codes'] ?? [];
    // Błędna konfiguracja po naszej stronie albo awaria Cloudflare: klient nie jest winny.
    if (kody.some((k) => ['missing-input-secret', 'invalid-input-secret', 'internal-error'].includes(k))) {
      console.error('Turnstile: nie sprawdzono zgłoszenia', kody.join(', '));
      return true;
    }
    return false;
  } catch (e) {
    console.error('Turnstile: brak odpowiedzi', e instanceof Error ? e.name : e);
    return true;
  }
}
