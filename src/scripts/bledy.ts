// Zgłaszanie błędów do Sentry (Kacper 01.12). Bez PUBLIC_SENTRY_DSN nic się nie ładuje i nic nie wychodzi.
// Biblioteka dociąga się dopiero przy pierwszym błędzie (import dynamiczny), więc nie wchodzi do budżetu JS.
// Nie wysyłamy treści formularzy, cookies ani śladu działań; z adresów obcinamy parametry po „?” i „#”.
const dsn = import.meta.env.PUBLIC_SENTRY_DSN as string | undefined;
const bezParametrow = (u?: string) => u?.split(/[?#]/)[0];
let sentry: Promise<typeof import('./sentry')> | undefined;
let wyslane = 0;

export function zglosBlad(blad: unknown) {
  // Limit na jedną odsłonę: błąd w pętli nie zużyje limitu konta.
  if (!dsn || wyslane >= 5) return;
  wyslane += 1;
  sentry ??= import('./sentry').then((S) => {
    S.init({
      dsn,
      sendDefaultPii: false,
      defaultIntegrations: false,
      integrations: [S.dedupeIntegration(), S.httpContextIntegration()],
      beforeSend(zdarzenie) {
        if (zdarzenie.request) {
          zdarzenie.request.url = bezParametrow(zdarzenie.request.url);
          delete zdarzenie.request.headers?.Referer;
        }
        return zdarzenie;
      },
    });
    return S;
  });
  sentry.then((S) => S.captureException(blad)).catch(() => {});
}

if (dsn) {
  addEventListener('error', (e) => { if (e.error) zglosBlad(e.error); });
  addEventListener('unhandledrejection', (e) => zglosBlad(e.reason));
}
