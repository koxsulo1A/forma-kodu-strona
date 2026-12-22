// Jedyny moduł, który rozmawia z Brevo (decyzja A3, 24.11.2026: Brevo na start, później własne oprogramowanie).
// Przy zmianie dostawcy wymieniamy tylko ten plik; adresy /api/* i formularze zostają bez zmian.
// Klucz API: sekret Cloudflare BREVO_API_KEY (Workers & Pages → forma-kodu-strona → Settings → Variables and Secrets).
// Nigdy w repozytorium. Instrukcja: /mnt/project-files/forma-kodu-strona/FORMULARZE-WORKER-BREVO.md
// [Oficjalne] developers.brevo.com: POST /v3/smtp/email, POST /v3/contacts, POST /v3/contacts/doubleOptinConfirmation.

import { env } from 'cloudflare:workers';
import { DOMENA, EMAIL_FIRMY, TERMIN_ODPOWIEDZI } from './kontakt';

export const USTAWIENIA = {
  // Skrzynka, na którą trafiają zgłoszenia (dane firmy, Kacper 25.11).
  odbiorca: EMAIL_FIRMY,
  // Nadawca musi być dodany i zweryfikowany w Brevo (Senders), a domena formakodu.pl uwierzytelniona (DNS).
  nadawca: { name: 'Forma Kodu – formularz strony', email: EMAIL_FIRMY },
  // ID listy „Powiadom mnie” z Brevo (Contacts → Lists). 0 = lista jeszcze nie ustawiona: zapis trafia tylko mailem do nas.
  listaPowiadom: 3,
  adresPoPotwierdzeniu: `${DOMENA}/`,
};

/**
 * Numer szablonu z linkiem potwierdzającym (double opt-in) z Brevo, wpisany w Cloudflare jako BREVO_SZABLON_DOI (Variables and Secrets, typ Secret).
 * Brak albo 0 = zapis na listę od razu, bez potwierdzenia.
 */
const szablonDoi = () => Number((env as unknown as Record<string, string | undefined>).BREVO_SZABLON_DOI) || 0;

const API = 'https://api.brevo.com/v3';

export class BladWysylki extends Error {
  constructor(public status: number, public tresc: string) { super(`Brevo ${status}: ${tresc}`); }
}

async function zapytanie(klucz: string, sciezka: string, dane: unknown) {
  const odp = await fetch(`${API}${sciezka}`, {
    method: 'POST',
    headers: { 'api-key': klucz, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(dane),
  });
  if (!odp.ok) throw new BladWysylki(odp.status, (await odp.text().catch(() => '')).slice(0, 300));
}

/** Wiadomość do nas. „Odpowiedz” w skrzynce trafia od razu do klienta (replyTo). */
export async function wyslijDoNas(klucz: string, w: { temat: string; tekst: string; odpowiedzDo: { email: string; imie?: string } }) {
  await zapytanie(klucz, '/smtp/email', {
    sender: USTAWIENIA.nadawca,
    to: [{ email: USTAWIENIA.odbiorca }],
    replyTo: { email: w.odpowiedzDo.email, ...(w.odpowiedzDo.imie ? { name: w.odpowiedzDo.imie } : {}) },
    subject: w.temat,
    textContent: w.tekst,
  });
}

/**
 * Automatyczne potwierdzenie dla klienta (Kacper 28.11.2026). Celowo bez treści wpisanych w formularz
 * (ani imienia, ani opisu): ktoś mógłby wpisać cudzy adres i użyć naszego formularza do wysyłki własnego tekstu.
 * Błąd potwierdzenia nie psuje zgłoszenia: wiadomość do nas już poszła, więc tylko go pomijamy.
 */
export async function potwierdzKlientowi(klucz: string, w: { email: string; temat: string; co: string }) {
  try {
    await zapytanie(klucz, '/smtp/email', {
      sender: { name: 'Forma Kodu', email: USTAWIENIA.nadawca.email },
      to: [{ email: w.email }],
      replyTo: { email: USTAWIENIA.odbiorca, name: 'Forma Kodu' },
      subject: w.temat,
      textContent: [
        'Dzień dobry,',
        '',
        `dostaliśmy ${w.co} ze strony ${new URL(DOMENA).host}. Odezwiemy się ${TERMIN_ODPOWIEDZI}.`,
        '',
        'Jeśli chcesz coś dodać, po prostu odpowiedz na tę wiadomość.',
        '',
        'Kacper',
        'Forma Kodu',
        USTAWIENIA.odbiorca,
        '',
        'Ta wiadomość została wysłana automatycznie, bo ktoś podał ten adres w formularzu na stronie formakodu.pl. Jeśli to nie Ty, zignoruj ją.',
      ].join('\n'),
    });
  } catch (e) {
    // Zgłoszenie dotarło do nas, więc dla klienta to nie błąd. W logu zostaje ślad (np. wyczerpany limit Brevo), bez adresu klienta.
    console.error('Formularz: nie wysłano potwierdzenia do klienta', e instanceof BladWysylki ? e.status : e instanceof Error ? e.name : e);
  }
}

/** Czy zapis na „Powiadom mnie” wymaga kliknięcia linku w mailu. */
export const zPotwierdzeniem = () => Boolean(USTAWIENIA.listaPowiadom && szablonDoi());

/** Zapis na listę „Powiadom mnie”. Bez ustawionej listy nic nie robi (zgłoszenie i tak przychodzi mailem). */
export async function zapiszNaListe(klucz: string, email: string) {
  if (!USTAWIENIA.listaPowiadom) return;
  if (zPotwierdzeniem()) {
    await zapytanie(klucz, '/contacts/doubleOptinConfirmation', {
      email,
      includeListIds: [USTAWIENIA.listaPowiadom],
      templateId: szablonDoi(),
      redirectionUrl: USTAWIENIA.adresPoPotwierdzeniu,
    });
  } else {
    await zapytanie(klucz, '/contacts', { email, listIds: [USTAWIENIA.listaPowiadom], updateEnabled: true });
  }
}
