// POST /api/powiadom: „Powiadom mnie” (FormularzPowiadom.astro). Zgoda osobna i niezaznaczona (decyzja 6B, §10 polityki).
// Adres trafia na listę w Brevo (gdy USTAWIENIA.listaPowiadom jest ustawione), a do nas mail z treścią i wersją zgody: to nasz zapis zgody.
import type { APIRoute } from 'astro';
import { obsluz, pole, opis } from '../../lib/formularz';
import { EMAIL } from '../../lib/walidacja';
import { wyslijDoNas, zapiszNaListe, zPotwierdzeniem } from '../../lib/wysylka';

export const prerender = false;

export const POST: APIRoute = ({ request }) =>
  obsluz(request, (fd) => {
    const d = { email: pole(fd, 'email', 120), usluga: pole(fd, 'usluga', 120), zgoda: pole(fd, 'zgoda_powiadomienie', 10), wersja: pole(fd, 'zgoda_wersja', 40) };
    const bledy = [!EMAIL.test(d.email) && 'email', d.zgoda !== 'tak' && 'zgoda_powiadomienie'].filter(Boolean) as string[];
    return {
      bledy,
      wyslij: async (klucz) => {
        // Najpierw dowód zgody (mail do nas), potem lista: adres nie może trafić na listę bez zapisu zgody (art. 7 ust. 1 RODO).
        const doi = zPotwierdzeniem();
        await wyslijDoNas(klucz, {
          temat: `Powiadom mnie: ${d.usluga || 'usługa'}`,
          tekst: opis([['E-mail', d.email], ['Usługa', d.usluga], ['Zgoda', 'tak (pole niezaznaczone domyślnie)'], ['Wersja treści zgody', d.wersja], ['Czas', new Date().toISOString()], ['Potwierdzenie adresu', doi ? 'wysłano link; na listę Brevo adres trafi po kliknięciu' : '']]),
          odpowiedzDo: { email: d.email },
        });
        await zapiszNaListe(klucz, d.email);
        if (doi) return `Został jeden krok: kliknij link w wiadomości, którą wysłaliśmy na adres ${d.email}. Jeśli jej nie widzisz, sprawdź folder spam.`;
      },
    };
  }, 'Zapisane. Wyślemy jedną wiadomość, gdy usługa ruszy.');
