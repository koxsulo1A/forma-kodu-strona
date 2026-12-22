// Formularze: „Opisz projekt”, zgłoszenie na pilotaż i „Powiadom mnie” (data-formularz) oraz szkic pilotażu. Wydzielone ze strona.ts 22.12.2026.
import { zglosBlad } from './bledy';
import { ograniczRuch, zapisz, czytaj } from './wspolne';
import { EMAIL, telefonOk } from '../lib/walidacja';
import { czekajNaToken, odswiezToken } from './turnstile';

// ---------- 6. Formularz „Opisz projekt” (stany R19: błąd pola, wysyłanie, błąd wysyłki, sukces) ----------
document.querySelectorAll<HTMLFormElement>('[data-formularz]').forEach((f) => {
  const wyslij = f.querySelector<HTMLButtonElement>('[data-wyslij]')!;
  const bladWysylki = f.querySelector<HTMLElement>('[data-blad-wysylki]')!;
  const sukces = f.nextElementSibling as HTMLElement;
  const pola = [...f.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]')];
  const sprawdz = (p: HTMLInputElement | HTMLTextAreaElement) => {
    const v = p.value.trim();
    const ok = p.type === 'radio' ? !!f.querySelector(`input[name="${p.name}"]:checked`) : p.type === 'checkbox' ? (p as HTMLInputElement).checked
      : v !== '' && (p.type !== 'email' || EMAIL.test(v)) && (p.type !== 'tel' || telefonOk(v));
    return oznacz(p, ok);
  };
  const oznacz = (p: HTMLInputElement | HTMLTextAreaElement, ok: boolean) => {
    const blad = document.getElementById(`${p.id}-blad`);
    p.setAttribute('aria-invalid', String(!ok));
    const opisy = (p.getAttribute('aria-describedby') ?? '').split(' ').filter((x) => x && x !== blad?.id);
    if (!ok && blad) opisy.push(blad.id);
    if (opisy.length) p.setAttribute('aria-describedby', opisy.join(' ')); else p.removeAttribute('aria-describedby');
    if (blad) blad.hidden = ok;
    return ok;
  };
  pola.forEach((p) => p.addEventListener('blur', () => { if (p.getAttribute('aria-invalid')) sprawdz(p); }));
  // Grupa radio (32 S6): wybór dowolnej opcji zdejmuje błąd z pierwszej (to ona ma required).
  pola.filter((p) => p.type === 'radio').forEach((p) => f.querySelectorAll(`input[name="${p.name}"]`).forEach((r) => r.addEventListener('change', () => { if (p.getAttribute('aria-invalid')) sprawdz(p); })));
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (f.getAttribute('aria-busy') === 'true') return; // blokada podwójnego wysłania
    const zle = pola.filter((p) => !sprawdz(p));
    if (zle.length) { zle[0].focus(); return; }
    bladWysylki.hidden = true;
    f.setAttribute('aria-busy', 'true');
    pola.forEach((p) => (p.readOnly = true));
    wyslij.setAttribute('aria-busy', 'true');
    // Tabela ruchu: „Wysyłanie” + 4 kropki, potem „Wysłano!” (ok. 1,2 s). Bez ruchu: sama zmiana tekstu.
    const etykieta = wyslij.textContent;
    const ruch = !ograniczRuch();
    wyslij.innerHTML = ruch ? 'Wysyłanie<span class="kropki" aria-hidden="true"><span>.</span><span>.</span><span>.</span><span>.</span></span>' : 'Wysyłanie…';
    try {
      await czekajNaToken(f);
      // Limit 20 s: wolne łącze albo zawieszony serwer kończy się komunikatem, a nie wiecznym „Wysyłanie…”.
      const limit = new AbortController();
      const stoper = setTimeout(() => limit.abort(), 20000);
      const odp = await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' }, signal: limit.signal }).finally(() => clearTimeout(stoper));
      const wynik = (await odp.json().catch(() => ({}))) as { pola?: string[]; komunikat?: string };
      // Serwer wskazał złe pola (zasady serwera i przeglądarki są te same, więc to rzadkie): zaznaczamy je zamiast ogólnego błędu.
      const zleNaSerwerze = pola.filter((p) => wynik.pola?.includes(p.name));
      if (odp.status === 400 && zleNaSerwerze.length) {
        zleNaSerwerze.forEach((p) => oznacz(p, false));
        wyslij.textContent = etykieta;
        odswiezToken(f);
        zleNaSerwerze[0].focus();
        return;
      }
      if (!odp.ok) throw new Error(`Formularz ${new URL(f.action).pathname}: odpowiedź ${odp.status}`);
      const email = (f.querySelector('input[type=email]') as HTMLInputElement).value;
      if (f.dataset.szkic) { try { localStorage.removeItem(f.dataset.szkic); } catch { /* tryb prywatny */ } }
      wyslij.removeAttribute('aria-busy');
      wyslij.textContent = 'Wysłano!';
      if (ruch) await new Promise((r) => setTimeout(r, 600));
      wyslij.textContent = etykieta;
      f.hidden = true;
      sukces.hidden = false;
      const tekst = sukces.querySelector('[data-sukces-tekst]');
      if (wynik.komunikat && tekst) tekst.textContent = wynik.komunikat;
      const poleEmail = sukces.querySelector('[data-sukces-email]');
      if (poleEmail) poleEmail.textContent = email;
      sukces.querySelector<HTMLElement>('[data-sukces-naglowek]')?.focus();
    } catch (blad) {
      zglosBlad(blad);
      odswiezToken(f);
      bladWysylki.hidden = false;
      wyslij.textContent = 'Spróbuj ponownie';
    } finally {
      f.removeAttribute('aria-busy');
      wyslij.removeAttribute('aria-busy');
      pola.forEach((p) => (p.readOnly = false));
    }
  });
});

// ---------- 6b. Szkic formularza w tej przeglądarce (32 S6, data-szkic="klucz"): przycisk zapisuje, przy wejściu wraca. Do nas nic nie idzie. ----------
document.querySelectorAll<HTMLFormElement>('form[data-szkic]').forEach((f) => {
  const klucz = f.dataset.szkic!;
  const przycisk = f.querySelector<HTMLButtonElement>('[data-zapisz-szkic]');
  const stan = f.querySelector<HTMLElement>('[data-szkic-stan]');
  f.querySelector<HTMLElement>('[data-szkic-info]')?.removeAttribute('hidden');
  if (!przycisk) return;
  przycisk.hidden = false;
  const pomin = new Set(['strona_www', 'cf-turnstile-response']);
  przycisk.addEventListener('click', () => {
    const dane: Record<string, string[]> = {};
    new FormData(f).forEach((v, k) => { if (!pomin.has(k) && typeof v === 'string') (dane[k] ??= []).push(v); });
    zapisz(klucz, JSON.stringify(dane));
    if (stan) stan.textContent = 'Zapisano w tej przeglądarce. Możesz wrócić i dokończyć później.';
  });
  const zapisane = czytaj(klucz);
  if (!zapisane) return;
  try {
    const dane = JSON.parse(zapisane) as Record<string, string[]>;
    f.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[name], textarea[name]').forEach((p) => {
      const w = dane[p.name];
      if (!w || pomin.has(p.name)) return;
      if (p instanceof HTMLInputElement && (p.type === 'checkbox' || p.type === 'radio')) p.checked = w.includes(p.value);
      else p.value = w[0] ?? '';
    });
    if (stan) stan.textContent = 'Wczytaliśmy formularz zapisany wcześniej w tej przeglądarce.';
  } catch { /* uszkodzony szkic: pomijamy */ }
});
