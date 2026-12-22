# Formularze: `/api/*`

Wszystkie trzy adresy działają w Workerze (`export const prerender = false`) i mają wspólną obsługę w `src/lib/formularz.ts`.

| Adres | Formularz | Pola wymagane | Co robi |
|--|--|--|--|
| `POST /api/kontakt` | „Opisz projekt” | `imie`, `email`, `telefon` (min. 9 cyfr), `opis` | e-mail do `kontakt@formakodu.pl`, „Odpowiedz” trafia do klienta |
| `POST /api/pilotaz` | zgłoszenie na pilotaż (32 S6) | `rodzaj`, `imie`, `email`, `telefon` | jw. |
| `POST /api/powiadom` | „Powiadom mnie” | `email` | e-mail do nas + zapis na listę Brevo (`listaPowiadom`), opcjonalnie double opt-in (sekret `BREVO_SZABLON_DOI`); mail z dowodem zgody idzie przed zapisem na listę |

## Odpowiedzi

| Kod | Kiedy |
|--|--|
| 200 | wysłano; opcjonalne pole `komunikat` zastępuje tekst sukcesu (double opt-in); także gdy wypełniono ukryte pole `strona_www` (bot dostaje „sukces”, nic nie wysyłamy) |
| 400 | brak pól albo zły format; JSON: `{ ok: false, pola: [...] }` |
| 403 | nagłówek `Origin` z innej strony albo nieudany test Turnstile (`powod: "turnstile"`) |
| 413 | treść większa niż 20 000 bajtów (liczone z odebranych danych, nie z nagłówka) |
| 502 | Brevo odrzuciło wysyłkę |
| 503 | brak sekretu `BREVO_API_KEY` (formularz podaje adres e-mail zastępczy) |

Przeglądarka z JS wysyła `Accept: application/json` i dostaje JSON. Bez JS formularz wysyła się zwykle i dostaje prostą stronę z wynikiem.

## Konfiguracja

- Sekret Cloudflare: `BREVO_API_KEY` (Workers & Pages → forma-kodu-strona → Settings → Variables and Secrets).
- Jawne ustawienia: `USTAWIENIA` w `src/lib/wysylka.ts` (nazwa nadawcy, ID listy, adres po potwierdzeniu). E-mail i domena: `firma.json`, termin odpowiedzi: zmienna `termin_odpowiedzi`.
- Double opt-in: sekret `BREVO_SZABLON_DOI` = numer szablonu z linkiem `{{ params.DOIurl }}`. Brak = zapis od razu.
- Turnstile: `PUBLIC_TURNSTILE_SITE_KEY` (zmienna budowania, ustawiana w środowisku, nie w pliku `.env`, bo od niej zależy też tekst polityki) i `TURNSTILE_SECRET_KEY` (sekret Workera). Bez obu test jest wyłączony. Po dodaniu klucza strony potrzebne jest nowe wdrożenie.
- Test lokalny: `npm run build && npx wrangler dev -c dist/server/wrangler.json` (+ `dist/server/.dev.vars` z kluczem testowym).
