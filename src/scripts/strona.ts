// Zachowania wspólne dla wszystkich stron (jeden mały moduł, bez bibliotek). Strona działa bez niego: treść jest w HTML,
// a każdy element ma wersję „bez JS” (przyciski-27-29.md, kolumna „Bez JS”).
// Spis: 1 pasek i postęp przewijania, 2 boczny wskaźnik segmentów, 3 motyw, 4 dostępność, 5 sheety i menu, 6 formularze → formularze.ts,
// 7 wskaźniki swipe, 8 akordeon, 9 zakładki, 10 rozwijanie grupowe (S8) i stosy kart (S10).
// Klikalne przykłady (okna w hero, czaty) → przyklady.ts.

import { opisListy } from '../lib/odmiana';
import { html, ograniczRuch, zapisz } from './wspolne';

// ---------- 1. Pasek: chowa się przy przewijaniu w dół, wraca w górę (próg 80 px). Pasek postępu 0–100%. ----------
const PROG = 80;
const postep = document.querySelector<HTMLElement>('[data-postep]');
let ostatnieY = scrollY;
let klatka = 0;
function naPrzewiniecie() {
  klatka = 0;
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  const proc = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
  if (postep) postep.style.transform = `scaleX(${proc})`;
  const wDol = y > ostatnieY;
  if (Math.abs(y - ostatnieY) > 4) {
    html.classList.toggle('pasek-schowany', wDol && y > PROG && !document.querySelector('dialog[open]'));
    ostatnieY = y;
  }
  if (y <= PROG) html.classList.remove('pasek-schowany');
  aktualizujWskaznik(proc);
}
addEventListener('scroll', () => { if (!klatka) klatka = requestAnimationFrame(naPrzewiniecie); }, { passive: true });
// Fokus z klawiatury w schowanym pasku: pokaż pasek.
document.querySelector('[data-pasek]')?.addEventListener('focusin', () => html.classList.remove('pasek-schowany'));

// ---------- 2. Boczny wskaźnik segmentów (od 1024 px) ----------
const wskaznik = document.querySelector<HTMLElement>('[data-wskaznik]');
const lista = document.querySelector<HTMLOListElement>('[data-wskaznik-lista]');
const pozycja = document.querySelector<HTMLElement>('[data-wskaznik-pozycja]');
const segmenty = [...document.querySelectorAll<HTMLElement>('[data-segment]')];
const pominiete = document.querySelector<HTMLOListElement>('[data-wskaznik-pominiete]');
let linkiSeg: HTMLAnchorElement[] = [];
let ostatniAktywny = -1;
// Nazwa w pasku bez numeru segmentu: „S2 Dlaczego my” → „Dlaczego my”, hero → „Powitanie” (Kacper 25.11).
const nazwaSegmentu = (s: HTMLElement) => {
  const n = (s.dataset.segment ?? '').replace(/^S\d+[a-z]?\s+/i, '').trim();
  if (/^hero/i.test(n)) return 'Powitanie';
  return n.charAt(0).toUpperCase() + n.slice(1);
};
function zbudujWskaznik() {
  if (!wskaznik || !lista || !segmenty.length) return;
  const calosc = document.documentElement.scrollHeight;
  const wys = wskaznik.clientHeight;
  lista.replaceChildren();
  linkiSeg = [];
  ostatniAktywny = -1;
  segmenty.forEach((s, i) => {
    if (!s.id) s.id = `segment-${i + 1}`;
    const li = document.createElement('li');
    const gora = (s.offsetTop / calosc) * wys;
    li.style.top = `${gora}px`;
    li.style.height = `${Math.max(4, (s.offsetHeight / calosc) * wys - 3)}px`;
    const a = document.createElement('a');
    a.href = `#${s.id}`;
    a.textContent = nazwaSegmentu(s);
    li.append(a);
    lista.append(li);
    linkiSeg.push(a);
  });
  wskaznik.querySelectorAll<HTMLElement>('[data-proc]').forEach((k) => { k.style.top = `${(Number(k.dataset.proc) / 100) * wys}px`; });
  wskaznik.hidden = false;
}
// Lista minionych segmentów: stos w prawym górnym rogu; nowo dodany element powiększa się z małej etykiety.
function ulozPominiete(aktywny: number) {
  if (!pominiete || !wskaznik) return;
  const nowe = aktywny > ostatniAktywny && ostatniAktywny >= 0;
  pominiete.replaceChildren(...linkiSeg.slice(0, aktywny).map((a) => {
    const li = document.createElement('li');
    const k = document.createElement('a');
    k.href = a.getAttribute('href') ?? '#'; k.textContent = a.textContent; k.tabIndex = -1;
    li.append(k);
    return li;
  }));
  pominiete.hidden = aktywny === 0;
  // Kacper 25.11 16:06: stos minionych nagłówków w prawym górnym rogu ekranu (góra wskaźnika).
  pominiete.style.top = '0px';
  if (nowe && !ograniczRuch()) {
    pominiete.querySelectorAll<HTMLElement>('li').forEach((el, i) => {
      if (i >= ostatniAktywny) el.animate([{ transform: 'scale(0.75)', opacity: 0.4, transformOrigin: 'right center' }, { transform: 'scale(1)', opacity: 1, transformOrigin: 'right center' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  }
}
function aktualizujWskaznik(proc: number) {
  if (!wskaznik || wskaznik.hidden) return;
  if (pozycja) pozycja.style.top = `${proc * wskaznik.clientHeight}px`;
  const srodek = scrollY + innerHeight / 3;
  let aktywny = 0;
  segmenty.forEach((s, i) => { if (s.offsetTop <= srodek) aktywny = i; });
  linkiSeg.forEach((a, i) => { a.setAttribute('aria-current', String(i === aktywny)); a.classList.toggle('pominiety', i < aktywny); });
  if (aktywny !== ostatniAktywny) { ulozPominiete(aktywny); ostatniAktywny = aktywny; }
}
addEventListener('load', () => { zbudujWskaznik(); naPrzewiniecie(); });
addEventListener('resize', () => { zbudujWskaznik(); naPrzewiniecie(); });
zbudujWskaznik();
naPrzewiniecie();

// ---------- 3. Motyw jasny / ciemny (W12) ----------
const motyw = document.querySelector<HTMLButtonElement>('[data-motyw]');
const ustawMotyw = (ciemny: boolean) => {
  if (ciemny) html.dataset.theme = 'dark'; else delete html.dataset.theme;
  motyw?.setAttribute('aria-checked', String(ciemny));
};
ustawMotyw(html.dataset.theme === 'dark');
motyw?.addEventListener('click', () => {
  const ciemny = html.dataset.theme !== 'dark';
  ustawMotyw(ciemny);
  zapisz('fk-motyw', ciemny ? 'dark' : 'light');
});

// ---------- 4. Dostępność (W10): większy tekst, kontrast, bez animacji ----------
const przelaczniki = [...document.querySelectorAll<HTMLButtonElement>('[data-przelacznik]')];
przelaczniki.forEach((p) => {
  const klasa = p.dataset.przelacznik!;
  p.setAttribute('aria-checked', String(html.classList.contains(klasa)));
  p.addEventListener('click', () => {
    const wl = !html.classList.contains(klasa);
    html.classList.toggle(klasa, wl);
    p.setAttribute('aria-checked', String(wl));
    zapisz('fk-dostepnosc', JSON.stringify(przelaczniki.map((x) => x.dataset.przelacznik!).filter((k) => html.classList.contains(k))));
  });
});

// ---------- 5. Sheety (<dialog>) i menu mobilne ----------
let otwierajacy: HTMLElement | null = null;
function otworz(d: HTMLDialogElement, zrodlo: HTMLElement | null) {
  otwierajacy = zrodlo;
  html.classList.remove('pasek-schowany');
  d.showModal();
  const pierwsze = d.querySelector<HTMLElement>('input:not([type=hidden]):not([tabindex="-1"]), [data-link-menu], [role=switch]');
  pierwsze?.focus();
}
function zamknij(d: HTMLDialogElement) { d.close(); }
document.querySelectorAll<HTMLDialogElement>('dialog').forEach((d) => {
  d.addEventListener('close', () => {
    const doFokusu = otwierajacy;
    otwierajacy = null;
    if (d.id === 'menu-mobilne') document.querySelector('[data-otworz-menu]')?.setAttribute('aria-expanded', 'false');
    if (doFokusu?.isConnected && doFokusu.offsetParent !== null) doFokusu.focus();
  });
  // Klik w zasłonę zamyka.
  d.addEventListener('click', (e) => { if (e.target === d) zamknij(d); });
  d.querySelectorAll('[data-zamknij-sheet], [data-zamknij-menu]').forEach((b) => b.addEventListener('click', () => zamknij(d)));
});
document.addEventListener('click', (e) => {
  const cel = (e.target as HTMLElement).closest<HTMLElement>('[data-otworz-sheet]');
  if (!cel) return;
  const d = document.getElementById(cel.dataset.otworzSheet!) as HTMLDialogElement | null;
  if (!d) return;
  e.preventDefault();
  const menu = cel.closest('dialog');
  // Z menu mobilnego: zamknij menu, fokus po sheecie wraca na przycisk menu.
  const zrodlo = menu ? document.querySelector<HTMLElement>('[data-otworz-menu]') : cel;
  if (menu) { otwierajacy = null; (menu as HTMLDialogElement).close(); }
  const opis = cel.dataset.opis;
  if (opis) { const pole = d.querySelector<HTMLTextAreaElement>('textarea[name=opis]'); if (pole && !pole.value) pole.value = opis; }
  // „Powiadom mnie”: nazwa usługi z przycisku trafia do zgody i do ukrytego pola formularza.
  const usluga = cel.dataset.usluga;
  if (usluga) {
    d.querySelectorAll('[data-usluga-nazwa]').forEach((el) => (el.textContent = usluga));
    const ukryte = d.querySelector<HTMLInputElement>('input[name=usluga]'); if (ukryte) ukryte.value = usluga;
  }
  otworz(d, zrodlo);
});
const menuPrzycisk = document.querySelector<HTMLButtonElement>('[data-otworz-menu]');
const menu = document.getElementById('menu-mobilne') as HTMLDialogElement | null;
menuPrzycisk?.addEventListener('click', () => {
  if (!menu) return;
  menuPrzycisk.setAttribute('aria-expanded', 'true');
  otworz(menu, menuPrzycisk);
});
menu?.querySelectorAll<HTMLAnchorElement>('a[data-link-menu]:not([data-otworz-sheet])').forEach((a) => a.addEventListener('click', () => menu.close()));
matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches && menu?.open) menu.close(); });

// ---------- 5b. Rozwijane grupy w pasku (Kacper 25.11): najechanie myszą, klik, Enter/Spacja; Esc i klik obok zamykają ----------
{
  const grupy = [...document.querySelectorAll<HTMLElement>('[data-grupa]')];
  const ustaw = (g: HTMLElement, otwarta: boolean) => {
    g.classList.toggle('otwarta', otwarta);
    g.querySelector('[data-grupa-przycisk]')?.setAttribute('aria-expanded', String(otwarta));
  };
  const zamknijWszystkie = (oprocz?: HTMLElement) => grupy.forEach((g) => g !== oprocz && ustaw(g, false));
  const mysz = matchMedia('(hover: hover) and (pointer: fine)');
  grupy.forEach((g) => {
    const b = g.querySelector<HTMLButtonElement>('[data-grupa-przycisk]')!;
    let czasZamk = 0;
    b.addEventListener('click', () => { const o = !g.classList.contains('otwarta'); zamknijWszystkie(g); ustaw(g, o); });
    g.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || !mysz.matches) return; clearTimeout(czasZamk); zamknijWszystkie(g); ustaw(g, true); });
    g.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; czasZamk = window.setTimeout(() => ustaw(g, false), 180); });
    g.addEventListener('focusout', (e) => { if (!g.contains(e.relatedTarget as Node)) ustaw(g, false); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Escape' && g.classList.contains('otwarta')) { ustaw(g, false); b.focus(); } });
    g.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => ustaw(g, false)));
  });
  document.addEventListener('click', (e) => { if (!(e.target as Element).closest?.('[data-grupa]')) zamknijWszystkie(); });
  addEventListener('scroll', () => { if (html.classList.contains('pasek-schowany')) zamknijWszystkie(); }, { passive: true });
}

// ---------- 7. Wskaźnik swipe (telefon): aktywna kropka = karta przy lewej krawędzi ----------
// data-petla: nieskończona pętla (zasada mobile 28, listy realizacji i opinii). Przed i za kartami dokładamy kopie
// (aria-hidden + inert, bez fokusu), a po zatrzymaniu przewijania przeskakujemy niewidocznie do oryginału.
const mobile = matchMedia('(max-width: 1023.98px)');
// Tor swipe przewija się w poziomie tylko na telefonie: wtedy musi przyjmować fokus, żeby dało się go przewinąć strzałkami
// (WCAG 2.1.1, axe scrollable-region-focusable, test 26.11). Na komputerze tor się nie przewija, więc nie zabiera tabulatora.
const torFokus = () => document.querySelectorAll<HTMLElement>('.swipe').forEach((t) => {
  if (mobile.matches && t.scrollWidth > t.clientWidth + 1) t.tabIndex = 0; else t.removeAttribute('tabindex');
});
torFokus();
mobile.addEventListener('change', torFokus);
// Tabele w polityce i deklaracji przewijają się w poziomie na wąskim ekranie: ten sam powód co wyżej.
const tabeleFokus = () => document.querySelectorAll<HTMLElement>('.dokument table').forEach((t) => {
  if (t.scrollWidth > t.clientWidth + 1) { t.tabIndex = 0; t.setAttribute('aria-label', 'Tabela, przewiń w bok'); } else { t.removeAttribute('tabindex'); t.removeAttribute('aria-label'); }
});
tabeleFokus();
addEventListener('resize', () => requestAnimationFrame(tabeleFokus), { passive: true });
document.querySelectorAll<HTMLElement>('[data-swipe]').forEach((tor) => {
  // Kropki czytane na bieżąco: filtr (31 S2) może zmienić ich liczbę po ukryciu kart.
  const wsk = document.getElementById(tor.dataset.swipe!);
  const kropkiTeraz = () => [...(wsk?.querySelectorAll('li') ?? [])];
  const licznik = wsk?.querySelector('[data-licznik]');
  if (!kropkiTeraz().length) return;
  const widoczne = () => ([...tor.children] as HTMLElement[]).filter((c) => c.offsetWidth > 0);
  const n = kropkiTeraz().length; // pętla: stała liczba oryginałów
  const petla = tor.hasAttribute('data-petla');
  let szerZestawu = 0;
  if (petla) {
    const oryginaly = widoczne();
    const kopia = (c: HTMLElement) => {
      const x = c.cloneNode(true) as HTMLElement;
      x.setAttribute('aria-hidden', 'true'); x.inert = true; x.dataset.kopia = '';
      x.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
      return x;
    };
    oryginaly.forEach((c) => tor.append(kopia(c)));
    oryginaly.slice().reverse().forEach((c) => tor.prepend(kopia(c)));
    const ustaw = () => {
      if (!mobile.matches) { tor.scrollLeft = 0; return; }
      const k = widoczne();
      szerZestawu = k[n].offsetLeft - k[0].offsetLeft;
      tor.scrollLeft = szerZestawu; // start od 01 (pierwszy oryginał)
    };
    ustaw();
    mobile.addEventListener('change', ustaw);
    let stop = 0;
    tor.addEventListener('scroll', () => {
      clearTimeout(stop);
      stop = window.setTimeout(() => {
        if (!mobile.matches || !szerZestawu) return;
        // Fokus na karcie (Tab): bez przeskoku, bo oryginał z fokusem uciekłby z ekranu, a na jego miejscu stanęłaby kopia.
        if (tor.contains(document.activeElement) && document.activeElement !== tor) return;
        if (tor.scrollLeft < szerZestawu * 0.5) tor.scrollLeft += szerZestawu;
        else if (tor.scrollLeft >= szerZestawu * 1.5) tor.scrollLeft -= szerZestawu;
      }, 140);
    }, { passive: true });
  }
  let k = 0;
  tor.addEventListener('scroll', () => {
    cancelAnimationFrame(k);
    k = requestAnimationFrame(() => {
      const karty = widoczne();
      const lewa = tor.getBoundingClientRect().left;
      let i = 0;
      karty.forEach((c, m) => { if (c.getBoundingClientRect().left - lewa < c.offsetWidth / 2) i = m; });
      const kropki = kropkiTeraz();
      const ile = petla ? n : kropki.length;
      i = ((i % ile) + ile) % ile;
      kropki.forEach((d, m) => d.setAttribute('aria-current', String(m === i)));
      if (licznik) licznik.textContent = `${i + 1} z ${ile}`;
    });
  }, { passive: true });
});

// Strzałki karuzeli (telefon): przesuwają tor o jedną kartę; pętla (data-petla) sama przeskakuje po zatrzymaniu przewijania.
document.querySelectorAll<HTMLButtonElement>('.swipe-nav [data-kierunek]').forEach((b) => b.addEventListener('click', () => {
  const tor = document.querySelector<HTMLElement>(`[data-swipe="${b.closest<HTMLElement>('.swipe-nav')?.dataset.tor}"]`);
  const karta = tor && ([...tor.children] as HTMLElement[]).find((c) => c.offsetWidth > 0);
  if (!tor || !karta) return;
  const odstep = parseFloat(getComputedStyle(tor).columnGap) || 12;
  const redukcja = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('bez-ruchu');
  tor.scrollBy({ left: Number(b.dataset.kierunek) * (karta.offsetWidth + odstep), behavior: redukcja ? 'auto' : 'smooth' });
}));

// ---------- 7b. Filtr kategorii (31 S2): przyciski aria-pressed, ukrywa karty innych kategorii, przelicza „Pokazano X z Y” i kropki swipe ----------
document.querySelectorAll<HTMLElement>('[data-filtr]').forEach((box) => {
  const przyciski = [...box.querySelectorAll<HTMLButtonElement>('button[data-kategoria]')];
  const karty = [...box.querySelectorAll<HTMLElement>('[data-karta]')];
  const status = box.querySelector<HTMLElement>('[data-filtr-status]');
  const tor = box.querySelector<HTMLElement>('[data-swipe]');
  const wsk = tor ? document.getElementById(tor.dataset.swipe!) : null;
  przyciski.forEach((b) => b.addEventListener('click', () => {
    const kat = b.dataset.kategoria!;
    przyciski.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const widac = karty.filter((k) => { const ok = kat === 'wszystkie' || k.dataset.kategoria === kat; k.hidden = !ok; return ok; });
    if (status) status.textContent = opisListy(widac.map((k) => k.dataset.typ ?? ''), karty.length);
    const ol = wsk?.querySelector('ol');
    if (ol) ol.innerHTML = widac.map((_, i) => `<li aria-current="${i === 0}"></li>`).join('');
    const lic = wsk?.querySelector('[data-licznik]');
    if (lic) lic.textContent = `1 z ${widac.length}`;
    if (tor) { tor.scrollLeft = 0; tor.dispatchEvent(new Event('scroll')); }
  }));
});

// ---------- 8. Akordeon (S11): jedno pytanie naraz ----------
document.querySelectorAll<HTMLElement>('[data-akordeon]').forEach((grupa) => {
  const przyciski = [...grupa.querySelectorAll<HTMLButtonElement>('button[aria-controls]')];
  przyciski.forEach((b) => b.addEventListener('click', () => {
    const otworz = b.getAttribute('aria-expanded') !== 'true';
    przyciski.forEach((x) => {
      const wl = x === b && otworz;
      x.setAttribute('aria-expanded', String(wl));
      const panel = document.getElementById(x.getAttribute('aria-controls')!);
      if (panel) panel.hidden = !wl;
      x.closest('[data-pytanie]')?.classList.toggle('otwarte', wl);
    });
  }));
});

// ---------- 9. Zakładki (S13): strzałki ←/→, Home/End ----------
document.querySelectorAll<HTMLElement>('[role=tablist]').forEach((lista) => {
  const zakladki = [...lista.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const wybierz = (z: HTMLButtonElement, fokus = true) => {
    zakladki.forEach((x) => {
      const wl = x === z;
      x.setAttribute('aria-selected', String(wl));
      x.tabIndex = wl ? 0 : -1;
      const panel = document.getElementById(x.getAttribute('aria-controls')!);
      if (panel) panel.hidden = !wl;
    });
    if (fokus) z.focus();
  };
  zakladki.forEach((z, i) => {
    z.addEventListener('click', () => wybierz(z, false));
    z.addEventListener('keydown', (e) => {
      const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? zakladki.length - 1 : null;
      if (n === null) return;
      e.preventDefault();
      wybierz(zakladki[(n + zakladki.length) % zakladki.length]);
    });
  });
  // Bez JS wszystkie panele są widoczne jedna pod drugą; z JS tylko wybrany.
  const start = zakladki.find((z) => z.getAttribute('aria-selected') === 'true') ?? zakladki[0];
  if (start) wybierz(start, false);
  lista.hidden = false;
});

// ---------- 9b. Proces na osi (28 S13): paginacja „← Wstecz · 01 / 06 · Dalej →”, etapy przed wybranym = zielone ✓ ----------
document.querySelectorAll<HTMLElement>('[data-kroki]').forEach((k) => {
  const zakladki = [...k.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const licznik = k.querySelector<HTMLElement>('[data-kroki-licznik]');
  const [wstecz, dalej] = [...k.querySelectorAll<HTMLButtonElement>('[data-krok]')];
  const pag = licznik?.parentElement;
  if (!zakladki.length) return;
  const dwa = (i: number) => String(i).padStart(2, '0');
  const biezacy = () => Math.max(0, zakladki.findIndex((z) => z.getAttribute('aria-selected') === 'true'));
  const odswiez = () => {
    const i = biezacy();
    zakladki.forEach((z, j) => z.classList.toggle('przeszly', j < i));
    if (licznik) licznik.textContent = `${dwa(i + 1)} / ${dwa(zakladki.length)}`;
    if (wstecz) wstecz.disabled = i === 0;
    if (dalej) dalej.disabled = i === zakladki.length - 1;
  };
  k.querySelectorAll<HTMLButtonElement>('[data-krok]').forEach((b) => b.addEventListener('click', () => {
    const n = Math.min(zakladki.length - 1, Math.max(0, biezacy() + Number(b.dataset.krok)));
    zakladki[n].click();
  }));
  zakladki.forEach((z) => { z.addEventListener('click', odswiez); z.addEventListener('keyup', odswiez); });
  if (pag) pag.hidden = false;
  odswiez();
});

// ---------- 9c. Oś pionowa (28 S9): węzły, które minęły środek ekranu, robią się zielone ✓ ----------
document.querySelectorAll<HTMLElement>('[data-os-pionowa]').forEach((os) => {
  const kroki = [...os.querySelectorAll<HTMLElement>('[data-krok-osi]')];
  if (!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver((wpisy) => {
    wpisy.forEach((w) => {
      const el = w.target as HTMLElement;
      // Krok jest „przejściowy”, gdy jego węzeł jest nad środkiem ekranu.
      el.classList.toggle('przeszly', w.boundingClientRect.top < window.innerHeight / 2);
    });
  }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
  kroki.slice(1).forEach((el) => obs.observe(el));
});

// ---------- 9e. Odsłona przy wejściu w ekran (29 S5 stos kart, 29 S6 stepper): klasa .widoczny raz, gdy segment jest w 25% widoczny ----------
{
  const odslony = [...document.querySelectorAll<HTMLElement>('[data-odslon]')];
  if (odslony.length && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver((wpisy) => wpisy.forEach((w) => {
      if (w.isIntersecting) { w.target.classList.add('widoczny'); obs.unobserve(w.target); }
    }), { threshold: 0.15 });
    odslony.forEach((el) => obs.observe(el));
  } else odslony.forEach((el) => el.classList.add('widoczny'));
}

// ---------- 10a. Rozwijanie grupowe (S8): klik w dowolnym „Co zawiera” rozwija wszystkie trzy pakiety ----------
document.querySelectorAll<HTMLElement>('[data-rozwin-grupa]').forEach((grupa) => {
  const przyciski = [...grupa.querySelectorAll<HTMLButtonElement>('[data-rozwin]')];
  const listy = przyciski.flatMap((b) => b.dataset.rozwin!.split(' ').map((id) => document.getElementById(id))).filter(Boolean) as HTMLElement[];
  // Zwinięte listy są w DOM (animacja wysokości), ale niedostępne dla klawiatury i czytnika: inert.
  const ustaw = (wl: boolean) => {
    przyciski.forEach((x) => x.setAttribute('aria-expanded', String(wl)));
    listy.forEach((l) => { l.inert = !wl; });
    grupa.classList.toggle('rozwiniete', wl);
  };
  przyciski.forEach((b) => {
    b.setAttribute('aria-controls', listy.map((l) => l.id).join(' '));
    b.addEventListener('click', () => ustaw(b.getAttribute('aria-expanded') !== 'true'));
  });
  ustaw(false);
});

// ---------- 10b. Stos kart (S10): „+N warstwy” rozkłada stos w listę, „Zwiń warstwy” składa ----------
// Kacper 28.11 (zastępuje 25.11): rozwinięcie jednego stosu rozwija wszystkie, zwinięcie zwija wszystkie (porównanie pakietów obok siebie).
{
  const stosy: ((wl: boolean) => void)[] = [];
  document.querySelectorAll<HTMLElement>('[data-stos]').forEach((stos) => {
    const b = stos.querySelector<HTMLButtonElement>('[data-stos-przycisk]');
    const etykieta = b?.querySelector('[data-stos-etykieta]');
    const podpis = b?.querySelector<HTMLElement>('[data-stos-podpis]');
    if (!b || !etykieta) return;
    const zwiniety = etykieta.textContent;
    stos.classList.add('zlozony');
    b.setAttribute('aria-expanded', 'false');
    const ustaw = (wl: boolean) => {
      if ((b.getAttribute('aria-expanded') === 'true') === wl) return;
      b.setAttribute('aria-expanded', String(wl));
      stos.classList.toggle('zlozony', !wl);
      etykieta.textContent = wl ? 'Zwiń warstwy' : zwiniety;
      if (podpis) podpis.hidden = wl;
      if (!ograniczRuch() && wl) stos.classList.add('w-ruchu');
      setTimeout(() => stos.classList.remove('w-ruchu'), 800);
    };
    stosy.push(ustaw);
    b.addEventListener('click', () => {
      const wl = b.getAttribute('aria-expanded') !== 'true';
      stosy.forEach((f) => f(wl));
    });
  });
}

// ---------- 10c. Warianty pakietu w S10 (np. od A do Z: WordPress / Kod od zera) ----------
// Bez JS widać oba warianty jeden pod drugim. Z JS: przełącznik, widoczny jeden wariant, licznik warstw z aktywnego.
{
  document.querySelectorAll<HTMLElement>('[data-pakiet-warianty]').forEach((pakiet) => {
    const grupa = pakiet.querySelector<HTMLElement>('[data-warianty-przelacznik]');
    const przyciski = [...pakiet.querySelectorAll<HTMLButtonElement>('[data-wariant-przycisk]')];
    const warianty = [...pakiet.querySelectorAll<HTMLElement>('[data-wariant]')];
    const liczba = pakiet.querySelector('[data-licznik-warstw]');
    const slowo = pakiet.querySelector('[data-licznik-slowo]');
    if (!grupa || przyciski.length < 2) return;
    grupa.hidden = false;
    pakiet.classList.add('z-przelacznikiem');
    const pokaz = (i: number) => {
      przyciski.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      warianty.forEach((w, j) => { w.hidden = i !== j; });
      if (liczba) liczba.textContent = przyciski[i].dataset.liczba ?? '';
      if (slowo) slowo.textContent = przyciski[i].dataset.slowo ?? '';
    };
    przyciski.forEach((b, i) => b.addEventListener('click', () => pokaz(i)));
    pokaz(0);
  });
}

// ---------- 11. „Planowany koniec” realizacji (src/lib/okres.ts) ----------
// Strona jest budowana raz, a termin mija później: miniony plan usuwamy przy wyświetleniu, żeby nie wyglądał na opóźnienie.
document.querySelectorAll<HTMLElement>('[data-plan-do]').forEach((el) => {
  if (Date.parse(el.dataset.planDo!) > Date.now()) return;
  el.textContent = (el.textContent ?? '').replace(/, planowany koniec [\d.]+/, '');
});
