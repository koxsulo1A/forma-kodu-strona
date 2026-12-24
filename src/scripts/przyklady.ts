// Klikalne przykłady w hero: rozmowa z botem i karuzela okien (29 S1), okno rezerwacji i czat (27 S1). Wydzielone ze strona.ts 22.12.2026.
import { ograniczRuch } from './wspolne';

// ---------- 9d. Klikalna rozmowa z botem (29 S1, przykład): dni → propozycja godziny → Tak / Nie ----------
document.querySelectorAll<HTMLElement>('[data-czat-demo]').forEach((czat) => {
  const lista = czat.querySelector<HTMLElement>('[data-czat-wiadomosci]')!;
  const odp = czat.querySelector<HTMLElement>('[data-czat-odpowiedzi]')!;
  const start = { html: lista.innerHTML, przyciski: odp.innerHTML };
  const dodaj = (kto: 'klient' | 'asystent', tekst: string) => {
    const li = document.createElement('li');
    li.className = `dymek ${kto} nowy`;
    const s = document.createElement('small');
    s.textContent = kto === 'klient' ? 'Klient' : 'Asystent';
    li.append(s, tekst);
    // klasy z zakresu stylów komponentu (Astro dopisuje atrybut data-astro-cid-*)
    const wzor = lista.querySelector('li');
    if (wzor) [...wzor.attributes].filter((a) => a.name.startsWith('data-astro-cid')).forEach((a) => { li.setAttribute(a.name, a.value); s.setAttribute(a.name, a.value); });
    lista.append(li);
    // Okno czatu ma stałą wysokość: nowe wiadomości przewijają listę do dołu (Kacper 25.11 16:06).
    lista.scrollTo({ top: lista.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const przyciski = (opcje: [string, string][]) => {
    const wzor = odp.querySelector('button');
    const cid = wzor ? [...wzor.attributes].filter((a) => a.name.startsWith('data-astro-cid')) : [];
    odp.replaceChildren(...opcje.map(([tekst, akcja]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = tekst; b.dataset.czat = akcja;
      if (akcja === 'od-nowa') b.className = 'od-nowa';
      cid.forEach((a) => b.setAttribute(a.name, a.value));
      return b;
    }));
    (odp.querySelector('button') as HTMLButtonElement | null)?.focus({ preventScroll: true });
  };
  odp.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-czat]');
    if (!b) return;
    const akcja = b.dataset.czat;
    if (akcja === 'od-nowa') { lista.innerHTML = start.html; lista.scrollTop = 0; odp.innerHTML = start.przyciski; (odp.querySelector('button') as HTMLButtonElement | null)?.focus({ preventScroll: true }); return; }
    dodaj('klient', b.textContent ?? '');
    if (akcja === 'dni') { dodaj('asystent', 'Jasne, mam w te dni miejsce o godzinie 11–12. Pasuje?'); przyciski([['Tak', 'tak'], ['Nie', 'nie']]); }
    else { dodaj('asystent', akcja === 'tak' ? 'Jasne, to widzimy się na treningu!' : 'Szkoda, może spróbujemy inne dni?'); przyciski([['Zacznij od nowa', 'od-nowa']]); }
  });
});

// ---------- 9g. Okna w hero 29 S1 (Figma 617:1775): czat → diagram → recepcjonista → czat, zmiana przewinięciem w dół ----------
// Każde okno stoi 6 s, potem kolumna przesuwa się o jedno okno w górę (700 ms). Najechanie, fokus albo klik w okno zatrzymuje
// zmianę (klik w czat: do końca wizyty, żeby dokończyć rozmowę). Niewidoczne okna są inert. Bez ruchu: okna jedno pod drugim.
document.querySelectorAll<HTMLElement>('[data-okna]').forEach((okna) => {
  const tor = okna.querySelector<HTMLElement>('[data-okna-tor]');
  const lista = [...okna.querySelectorAll<HTMLElement>('[data-okno]')];
  if (!tor || lista.length < 2 || ograniczRuch()) return;
  okna.classList.add('karuzela');
  const kopia = lista[0].cloneNode(true) as HTMLElement; // płynne przejście z ostatniego na pierwszy
  kopia.setAttribute('aria-hidden', 'true'); kopia.inert = true; kopia.removeAttribute('data-okno');
  kopia.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
  tor.append(kopia);
  let i = 0, stop = false, najechane = false, reczny = false; // reczny: przycisk „Zatrzymaj zmianę” (WCAG 2.2.2, klawiatura i dotyk)
  const krok = () => lista[0].offsetHeight + parseFloat(getComputedStyle(tor).rowGap || '0');
  const ustaw = (n: number, anim: boolean) => {
    tor.style.transition = anim ? 'transform 700ms cubic-bezier(0.65, 0, 0.35, 1)' : 'none';
    tor.style.transform = `translate3d(0, ${-n * krok()}px, 0)`;
    lista.forEach((o, j) => { o.inert = j !== n % lista.length; });
  };
  ustaw(0, false);
  // Mały przycisk ↑/↓ pod oknami (Kacper 25.11 17:36): przełącza od razu i liczy 6 s od nowa; nie zatrzymuje zmiany na stałe.
  const ster = okna.parentElement?.querySelector<HTMLElement>('[data-okna-sterowanie]');
  const licznik = ster?.querySelector<HTMLElement>('[data-okna-licznik]');
  const opisz = () => { if (licznik) licznik.textContent = `${(i % lista.length) + 1} / ${lista.length}`; };
  let powrot = 0;
  const idz = (d: number) => {
    clearTimeout(powrot);
    if (i >= lista.length) { i = 0; ustaw(0, false); void tor.offsetHeight; } // klik w trakcie powrotu z kopii na pierwsze okno
    if (d < 0 && i === 0) { i = lista.length; ustaw(i, false); void tor.offsetHeight; } // z pierwszego na ostatnie: start z kopii
    i += d;
    ustaw(i, true);
    if (i >= lista.length) { i = lista.length; powrot = window.setTimeout(() => { i = 0; ustaw(0, false); opisz(); }, 720); }
    opisz();
  };
  let zegar = 0;
  const startuj = () => { clearInterval(zegar); zegar = window.setInterval(() => { if (!stop && !najechane && !reczny && !document.hidden) idz(1); }, 6000); };
  startuj();
  if (ster) {
    ster.hidden = false;
    opisz();
    // Wzór jak „Zatrzymaj przesuwanie” przy pasach realizacji (ruch.ts, pasyRealizacji): przycisk z aria-pressed, klasa .pas-stop.
    const przycisk = document.createElement('button');
    przycisk.type = 'button';
    przycisk.className = 'pas-stop t-maly';
    przycisk.setAttribute('aria-pressed', 'false');
    przycisk.textContent = 'Zatrzymaj zmianę';
    przycisk.addEventListener('click', () => {
      reczny = !reczny;
      przycisk.setAttribute('aria-pressed', String(reczny));
      przycisk.textContent = reczny ? 'Wznów zmianę' : 'Zatrzymaj zmianę';
    });
    ster.prepend(przycisk);
    ster.querySelectorAll<HTMLButtonElement>('[data-okna-krok]').forEach((b) => b.addEventListener('click', () => { idz(Number(b.dataset.oknaKrok)); startuj(); }));
  }
  okna.addEventListener('pointerenter', () => { najechane = true; });
  okna.addEventListener('pointerleave', () => { najechane = false; });
  okna.addEventListener('focusin', () => { najechane = true; });
  okna.addEventListener('focusout', () => { najechane = false; });
  okna.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('button')) stop = true; });
  addEventListener('resize', () => ustaw(i % lista.length, false));
});

// ---------- 9f. 27 S1: klikalne okno strony i czat w ilustracji (plansze 450:1815 i 450:1947, dane przykładowe) ----------
{
  document.querySelectorAll<HTMLElement>('[data-okno-demo]').forEach((okno) => {
    const terminy = [...okno.querySelectorAll<HTMLButtonElement>('[data-termin]')];
    const rezerwuj = okno.querySelector<HTMLButtonElement>('[data-rezerwuj]')!;
    const potw = okno.querySelector<HTMLElement>('[data-potwierdzenie]')!;
    let wybrany = '';
    terminy.forEach((b) => b.addEventListener('click', () => {
      wybrany = b.textContent ?? '';
      terminy.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      rezerwuj.textContent = `Zarezerwuj ${wybrany}`;
      rezerwuj.hidden = false; potw.hidden = true; rezerwuj.classList.remove('zwija');
    }));
    rezerwuj.addEventListener('click', () => {
      if (!wybrany) { terminy[0]?.focus(); terminy.forEach((x) => x.animate?.([{ borderColor: 'var(--fk-akcent)' }, {}], { duration: 600 })); return; }
      const pokaz = () => { rezerwuj.hidden = true; potw.textContent = `✓ Zarezerwowano: ${wybrany}`; potw.hidden = false; };
      if (ograniczRuch()) { pokaz(); return; }
      rezerwuj.classList.add('zwija');
      setTimeout(pokaz, 300);
    });
  });
  const czat = document.querySelector<HTMLElement>('[data-czat-hero]');
  if (czat) {
    const lista = czat.querySelector<HTMLElement>('[data-czat-lista]')!;
    const cid = [...(lista.querySelector('li')?.attributes ?? [])].filter((a) => a.name.startsWith('data-astro-cid'));
    const dymek = (kto: 'klient' | 'asystent', tekst: string, klasa = '') => {
      const li = document.createElement('li');
      li.className = `dymek ${kto} nowy ${klasa}`.trim();
      const s = document.createElement('small');
      s.textContent = kto === 'klient' ? 'Klient' : 'Asystent';
      li.append(s, tekst);
      [li, s].forEach((e) => cid.forEach((a) => e.setAttribute(a.name, a.value)));
      lista.append(li);
      lista.scrollTo({ top: lista.scrollHeight, behavior: ograniczRuch() ? 'auto' : 'smooth' });
      return li;
    };
    lista.scrollTop = lista.scrollHeight;
    czat.querySelectorAll<HTMLButtonElement>('[data-odpowiedz]').forEach((b) => b.addEventListener('click', () => {
      const pytanie = b.textContent ?? '', odp = b.dataset.odpowiedz!;
      const dalej = () => {
        const fokus = document.activeElement === b;
        const nast = (b.nextElementSibling ?? b.previousElementSibling) as HTMLElement | null;
        b.remove(); dymek('klient', pytanie);
        if (fokus) (nast ?? lista).focus();
      };
      if (ograniczRuch()) { dalej(); dymek('asystent', odp); return; }
      b.classList.add('wcisnieta');
      setTimeout(() => {
        dalej();
        let pisze: HTMLElement | null = null;
        setTimeout(() => { pisze = dymek('asystent', '• • •', 'pisze'); pisze.setAttribute('aria-hidden', 'true'); }, 600);
        setTimeout(() => { pisze?.remove(); dymek('asystent', odp); }, 1200);
      }, 100);
    }));
  }
}
