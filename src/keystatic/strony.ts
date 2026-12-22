// Pola segmentów stron 27–32 w panelu Keystatic. Źródło: brama/pola-cms-27-29.md (limity = propozycja z makiet + ok. 20% zapasu).
// Każda strona = jeden „singleton” zapisany jako JSON w src/content/strony/<id>.json.
// JEDNO ŹRÓDŁO SCHEMATU: dla treści segmentów to ten plik. Strony czytają je w Astro przez czytnik Keystatic
// (createReader, patrz src/lib/tresc.ts), który sprawdza dane według tego schematu. Nie dublujemy go w Zod.
// Zasady treści pilnowane w panelu: kwota tylko ze źródłem i datą (walidacja nr 1), opinie tylko z widżetów Trustpilot/Google (decyzja wariant B, 24.11; dawniej nr 2, kolekcja „opinie”),
// obraz zawsze z alt (nr 3), zaślepki „[...]” blokują publikację (nr 4, skrypt sprawdz-zaslepki).
// FAQ, realizacje i ceny są wspólnymi kolekcjami; opinie to widżety z ustawień „Opinie” (keystatic.config.ts), żeby nie wpisywać ich dwa razy.
import { fields, singleton } from '@keystatic/core';

// ---------- klocki ----------
const t = (label: string, max: number, wymagane = false) =>
  fields.text({ label: `${label} (≤ ${max})`, validation: { length: { min: wymagane ? 1 : 0, max } } });
const a = (label: string, max: number, wymagane = false) =>
  fields.text({ label: `${label} (≤ ${max})`, multiline: true, validation: { length: { min: wymagane ? 1 : 0, max } } });
// „rt” z makiet: akapit z **pogrubieniem** i [linkiem](/adres) w składni Markdown (renderuje src/lib/tresc.ts).
const rt = (label: string, max: number, wymagane = false) =>
  fields.text({ label: `${label} (≤ ${max}; **pogrubienie**, [link](/adres))`, multiline: true, validation: { length: { min: wymagane ? 1 : 0, max } } });
const warstwa = () => fields.object({ narzedzie: t('Narzędzie', 30, true), rola: t('Rola', 20) });
const lista = <T extends Parameters<typeof fields.array>[0]>(label: string, el: T, min: number, max: number, pole?: string) =>
  fields.array(el, {
    label: `${label} (${min === max ? min : `${min}–${max}`})`,
    validation: { length: { min, max } },
    itemLabel: (p: any) => (pole ? String(p.fields?.[pole]?.value ?? '') : String(p.value ?? '')) || 'element',
  });
const obraz = (label: string) =>
  fields.object({
    plik: fields.image({ label, directory: 'src/assets/strony', publicPath: '../../assets/strony/' }),
    alt: fields.text({ label: 'Opis obrazu (alt, ≤ 125; puste tylko przy dekoracji)', validation: { length: { max: 125 } } }),
    dekoracja: fields.checkbox({ label: 'Obraz dekoracyjny (alt="")', defaultValue: false }),
  }, { label });
const wybor = (label: string, opcje: string[]) =>
  fields.select({ label, options: opcje.map((o) => ({ label: o, value: o })), defaultValue: opcje[0] });
// Koszty stałe po stronie klienta: bez pól źródła i daty (Kacper 28.11). Kwoty są zmiennymi koszt_*_zakres (panel „Zmienne”).
// Ceny: tylko relacja do kolekcji „Ceny” (jedno źródło, Kacper 24.11). Puste = „wycena indywidualna”.
const cenaRel = (label = 'Cena z cennika (puste = „wycena indywidualna”)') => fields.relationship({ label, collection: 'ceny' });
// Segment bazowy „Proces współpracy” (Kacper 29.11, Figma: zestaw komponentów 705:2752): 6 etapów jako pasek postępu.
// Ten sam układ na stronie głównej (S7) i na Stronach internetowych (S13); treść każda strona ma swoją.
const procesPasek = (nazwa: string) => seg(`${nazwa} (segment bazowy: pasek postępu z 6 odcinków, wypełnia się przy przewijaniu)`, {
  naglowek: t('Nagłówek H2', 70, true),
  lead: a('Zdanie pod nagłówkiem', 160),
  etapy: lista('Etapy', fields.object({ tytul: t('Nazwa etapu', 30, true), opis: a('Jedno zdanie', 120, true), opcjonalny: fields.checkbox({ label: 'Etap opcjonalny (odcinek paska przerywany)', defaultValue: false }) }), 6, 6, 'tytul'),
});

// Pola wspólne każdego segmentu (etykieta, H2, lead, CTA).
const wspolne = (cta = false) => ({
  etykieta: t('Etykieta nad nagłówkiem', 32),
  naglowek: t('Nagłówek H2 (najlepiej pytanie klienta)', 70, true),
  lead: a('Akapit pod nagłówkiem: pierwsze zdanie = odpowiedź', 220),
  ...(cta ? { cta_etykieta: t('Tekst przycisku', 24, true) } : {}),
});
const seg = (label: string, pola: Record<string, any>) => fields.object(pola, { label });
const tytulOpis = (mt: number, mo: number) => fields.object({ tytul: t('Tytuł', mt, true), opis: a('Opis', mo) });
const proces = () => seg('Proces (6 etapów + efekt; animacja jest pod 6+1)', {
  ...wspolne(),
  etapy: lista('Etapy', fields.object({ tytul: t('Tytuł', 40, true), decyzja_klienta: t('Decyzja klienta', 60), opis: a('Opis', 140) }), 7, 7, 'tytul'),
});
const hero = (h1: number, lead: number, ctaDwa = true) => seg('Hero', {
  h1: t('H1 = pytanie klienta (to samo co „intencja” w SEO strony)', h1, true),
  lead: a('Lead: odpowiedź w 1–2 zdaniach', lead),
  cta_1: t('Przycisk główny', 24, true),
  ...(ctaDwa ? { cta_2: t('Przycisk drugi', 24) } : {}),
});
const zamkniecie = () => seg('Zamknięcie', { naglowek: t('Nagłówek', 80, true), punkty: lista('Punkty', t('Punkt', 80), 0, 3), cta: t('Przycisk', 24, true), podpis: t('Podpis', 120) });
const faqInfo = (label = 'FAQ') => seg(`${label}: pytania dodajesz w „Treści wspólne → FAQ” (zaznacz tę stronę)`, wspolne());
// Dane z badań (Kacper 28.11): każda liczba ze źródłem, rokiem i linkiem. Korelacji nie opisujemy jako przyczyny.
const badania = (label: string) => seg(label, {
  naglowek: t('Nagłówek H2 (pytanie klienta)', 70, true), lead: a('Lead', 220),
  liczby: lista('Liczby (każda ze źródłem)', fields.object({
    wartosc: t('Liczba, np. „8 na 100”', 16, true), opis: a('Co oznacza', 140, true),
    porownanie: t('Porównanie, np. „UE: 20 na 100”', 40),
    zrodlo: t('Źródło i rok (wymagane), np. „Eurostat, 2025”', 60, true), url: t('Link do źródła (wymagany)', 300, true),
  }), 2, 4, 'wartosc'),
  wnioski: lista('Wnioski pod liczbami (bez obietnic wyników)', fields.object({ tekst: a('Tekst', 260, true), zrodlo: t('Źródło i rok', 60, true), url: t('Link do źródła', 300, true) }), 0, 3, 'zrodlo'),
});
const realizacjeWybor = (min: number, max: number) =>
  fields.multiRelationship({ label: `Wybrane realizacje (${min}–${max}) z kolekcji „Realizacje”`, collection: 'realizacje', validation: { length: { min, max } } });
// Cennik pakietów z kosztami stałymi (27 S8, 28 S14: ten sam układ „małe bloki”).
const cennik = (label: string) => seg(label, {
    naglowek: t('Nagłówek H2', 70, true),
    pakiety: lista('Pakiety', fields.object({
      etykieta: t('Etykieta w pasku', 40, true), nazwa: t('Nazwa (H3)', 50, true), opis: a('Opis', 140),
      cena: cenaRel(), podpis_ceny: a('Podpis pod ceną (przy pustej cenie)', 120),
      polecany: fields.checkbox({ label: 'Polecany pakiet', defaultValue: false }),
      zawiera: lista('Zawiera', t('Pozycja', 60), 1, 6),
      cta: t('Przycisk', 30),
    }), 3, 3, 'nazwa'),
    koszty_naglowek: t('Nagłówek kosztów stałych', 60),
    koszty_stale: lista('Koszty stałe', fields.object({ nazwa: t('Nazwa', 40, true), zakres: t('Zakres kwot', 40), okres: wybor('Okres', ['rocznie', 'miesięcznie', 'jednorazowo']) }), 0, 10, 'nazwa'),
    zrodla: rt('Źródła (opis)', 400),
  });
const strona = (id: string, label: string, schema: Record<string, any>) =>
  singleton({ label, path: `src/content/strony/${id}`, format: { data: 'json' }, schema });

// ---------- strony ----------
export const strony = {
  // Strona 27 (główna): pola odwzorowują makietę 27 (Figma tumyVJt49a89k7CUq7xTTx, ramka 100:30), segment po segmencie.
  // Zmiany względem pola-cms-27-29.md (port makiety 24.11): S2 mozaika 1+4+pasek, S4 osiem usług w układzie bento, S6 oś czasu z makiety
  // (zamiast benefitów z realizacji: wybrane realizacje nie mają jeszcze benefitów), S7 trzy szczegóły kroku, S8 pakiety z listami, S12 pasek osoby i misji.
  'strona-glowna': strona('glowna', 'Strona 27: główna', {
    s1_hero: seg('S1 Hero', {
      h1: t('H1 = obietnica / pytanie klienta', 80, true),
      h1_slowa: lista('H1: zmieniające się słowa (pierwsze musi występować w H1; puste = bez zmiany słów)', t('Słowo', 30), 0, 6),
      lead: a('Lead', 220), cta_1: t('Przycisk główny', 24, true), cta_2: t('Przycisk drugi (do oferty)', 24),
      pas_naglowek: t('Pas zakresu: nagłówek', 40),
      pas_zakresu: lista('Pas zakresu', fields.object({ tytul: t('Tytuł', 40, true), opis: a('Opis', 90) }), 3, 5, 'tytul'),
    }),
    s2_dlaczego: seg('S2 Dlaczego my (mozaika)', {
      naglowek: t('Nagłówek H2', 90, true), lead: a('Lead', 220),
      wyrozniony: fields.object({ tytul: t('Tytuł', 50, true), opis: a('Opis', 200), pytanie_wstep: t('Nad pytaniem', 20), pytanie: t('Pytanie klienta', 30), pytanie_podpis: t('Pod pytaniem', 40) }, { label: 'Kafel wyróżniony (niebieski, z pytaniem klienta)' }),
      kafle: lista('Kafle (kolejno: biały, zieleń, khaki, fiolet)', tytulOpis(50, 200), 4, 4, 'tytul'),
      pasek: fields.object({ tytul: t('Tytuł', 60, true), opis: a('Opis', 160) }, { label: 'Pasek pod mozaiką' }),
    }),
    s2b_badania: badania('S2b Dane z badań: strony, wyszukiwarka i AI w firmach'),
    s3_opinie: seg('S3 Opinie (widżety z „Ustawienia: opinie”, po zgodzie na treści zewnętrzne; brak widżetów i profili = segment ukryty)', { naglowek: t('Nagłówek H2', 70, true) }),
    s4_oferta: seg('S4 Oferta (bento: 2 duże, pas z grupami, 2 duże)', {
      naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 160), akcja_tekst: a('Tekst przy przycisku', 120), cta: t('Przycisk', 24, true),
      grupa_opieka: t('Nazwa grupy usług 3–4', 30), grupa_sklepy: t('Nazwa grupy usług 5–6', 30),
      uslugi: lista('Usługi (kolejność = miejsce w siatce: 1 strony, 2 WordPress, 3–4 opieka, 5–6 sklepy, 7 automatyzacje, 8 analiza)', fields.object({
        nazwa: t('Nazwa (H4)', 40, true), pytanie: t('Pytanie klienta (nagłówek kafla)', 100, true), opis: a('Opis', 180),
        podpozycje: lista('Podpozycje (pigułki)', t('Podpozycja', 30), 0, 3),
        status: wybor('Status (pole danych, niewidoczne)', ['dostępne', 'na zapytanie', 'wkrótce']),
      }), 8, 8, 'nazwa'),
    }),
    s5_realizacje: seg('S5 Realizacje', { naglowek: t('Nagłówek H2', 70, true), realizacje: realizacjeWybor(1, 6), link_wszystkie: t('Link do wszystkich realizacji', 60) }),
    s6_benefity: seg('S6 Benefity (pozioma oś czasu)', {
      naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 160),
      etapy: lista('Etapy osi', fields.object({
        nazwa: t('Etap', 24, true),
        bloki: lista('Bloki', fields.object({
          tytul: t('Tytuł (H4)', 60, true), wyroznienie: t('Drugi nagłówek (opcjonalnie)', 60), opis: a('Opis', 220),
          kolor: wybor('Kolor kafla', ['bez tła', 'niebieski', 'zieleń', 'fiolet', 'khaki', 'satyna', 'miejsce do uzupełnienia']),
        }), 1, 3, 'tytul'),
      }), 3, 6, 'nazwa'),
    }),
    s7_proces: procesPasek('S7 Proces'),
    s8_cennik: cennik('S8 Cennik: pakiety i koszty stałe'),
    s9_mala_rzecz: seg('S9 Zacznij od jednej małej rzeczy (schody)', {
      naglowek: t('Nagłówek H2', 70, true), lead: t('Podtytuł (H3)', 100), cta: t('Przycisk na pierwszym stopniu', 24),
      stopnie: lista('Stopnie (od najmniejszego)', fields.object({ etykieta: t('Etykieta', 24), tytul: t('Tytuł', 50, true), opis: a('Opis', 120) }), 3, 5, 'tytul'),
    }),
    s10_technologie: seg('S10 Technologie (stosy kart)', {
      etykieta: t('Etykieta', 24), naglowek: t('Nagłówek H2', 70, true), podpis: a('Podpis pod siatką', 160),
      pakiety: lista('Pakiety', fields.object({
        nazwa: t('Nazwa', 40, true), znacznik: t('Znacznik (np. Polecany pakiet)', 24), opis: a('Opis', 160),
        warstwy: lista('Warstwy (od spodu stosu; ostatnia = karta z wierzchu; puste, gdy pakiet ma warianty)', warstwa(), 0, 8, 'narzedzie'),
        warianty: lista('Warianty pakietu (przełącznik w karcie, np. WordPress / Kod od zera; zastępują warstwy)', fields.object({
          etykieta: t('Etykieta przełącznika', 20, true), opis: a('Opis wariantu', 160),
          warstwy: lista('Warstwy wariantu', warstwa(), 2, 8, 'narzedzie'),
        }), 0, 2, 'etykieta'),
      }), 3, 3, 'nazwa'),
    }),
    s11_a_co_jesli: faqInfo('S11 A co jeśli…?'),
    s12_kim_jestesmy: seg('S12 Kim jesteśmy (prawdziwe osoby, zasada 12)', {
      osoby: lista('Osoby', fields.object({ imie: t('Imię i nazwisko', 40, true), rola: t('Rola', 40), zdjecie: obraz('Zdjęcie (portret 4:5; puste = miejsce na zdjęcie)') }), 1, 4, 'imie'),
      kto_opis: a('Kto wykonuje pracę', 200), misja: a('Misja (cytat)', 200),
      naglowek: t('Nagłówek H2', 80, true), lead: a('Lead', 200), cel: a('Cel', 200),
      zyski_naglowek: t('Nagłówek „Co zyskujesz”', 60),
      wyrozniony: fields.object({ tytul: t('Tytuł', 60, true), opis: a('Opis', 160), cytat: t('Cytat', 60) }, { label: 'Benefit wyróżniony' }),
      benefity: lista('Benefity 2×2', tytulOpis(50, 160), 4, 4, 'tytul'),
      ograniczenia: tytulOpis(50, 160),
    }),
    s13_szczegolowa_oferta: seg('S13 Szczegółowa oferta (zakładki)', {
      etykieta: t('Etykieta', 24), naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 160), cta_tekst: t('Tekst przy przycisku', 40), cta: t('Przycisk', 24),
      zakladki: lista('Zakładki', fields.object({
        etykieta: t('Etykieta (telefon pokazuje tylko ją)', 30, true), podpis: t('Podpis', 30),
        uslugi: lista('Usługi (pierwsza = karta główna)', fields.object({
          nazwa: t('Nazwa', 40, true), opis: a('Opis', 160), ograniczenie: a('Ograniczenie', 140),
          ceny: lista('Ceny z cennika', fields.object({ cena: fields.relationship({ label: 'Cena', collection: 'ceny' }), za: t('Za co (np. za landing)', 40) }), 0, 3),
          status: t('Tekst, gdy brak ceny (np. wycena po rozmowie, wkrótce)', 40),
        }), 1, 6, 'nazwa'),
      }), 3, 3, 'etykieta'),
    }),
    // S14 Stopka: dane z „Dane firmy” (jedno źródło), bez pól tutaj.
  }),

  // Strona 28: pola odwzorowują makietę 28 (Figma ramka 203:50), segment po segmencie (port 24.11).
  'strona-strony-internetowe': strona('strony-internetowe', 'Strona 28: Strony internetowe', {
    s1_hero: seg('S1 Hero', {
      h1: t('H1 = pytanie klienta', 90, true), lead: a('Lead', 220), cta_1: t('Przycisk główny', 24, true), cta_2: t('Przycisk drugi (do pakietów)', 24),
      notka: t('Notka pod przyciskami', 120), atuty: lista('Etykiety atutów', t('Atut', 30), 0, 4),
    }),
    s2_dla_kogo: seg('S2 Dla kogo (trzy kolumny z linią akcentu)', { naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 160), branze: lista('Branże', fields.object({ branza: t('Branża (H3)', 40, true), opis: a('Opis', 160) }), 3, 3, 'branza') }),
    s3_warianty: seg('S3 Trzy warianty (bloki ze schematem strony)', {
      naglowek: t('Nagłówek H2', 70, true),
      warianty: lista('Warianty', fields.object({
        nazwa: t('Nazwa (H3)', 40, true), status: wybor('Status', ['dostępne', 'na zapytanie', 'wkrótce']), opis: a('Opis', 140),
        uwaga: t('Uwaga pod opisem', 80), cta: t('Przycisk', 24, true), schemat: wybor('Schemat okna', ['landing', 'firmowa', 'wordpress']),
      }), 3, 3, 'nazwa'),
    }),
    s4_dlaczego: seg('S4 Dlaczego my (nagłówek przyklejony po lewej, lista 01–06)', { naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 220), punkty: lista('Punkty', tytulOpis(50, 180), 6, 6, 'tytul') }),
    s5_zapytaj: seg('S5 Zapytaj o stronę (formularz wspólny „Opisz projekt”, pod nim klauzula bez pola zgody, decyzja 1A)', {
      naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 220), korzysci_naglowek: t('Nagłówek korzyści', 40), korzysci: lista('Korzyści', tytulOpis(40, 120), 2, 6, 'tytul'),
    }),
    s6_pakiety: seg('S6 Pakiety: „Ile strony potrzebuje Twoja firma?”', { naglowek: t('Nagłówek H2', 70, true), pakiety: lista('Pakiety', fields.object({ nazwa: t('Nazwa (H3)', 40, true), opis: a('Opis', 160), zawiera: lista('Zawiera', t('Pozycja', 60), 2, 6) }), 3, 3, 'nazwa') }),
    s7_koszta: seg('S7 Koszta po stronie klienta', {
      naglowek: t('Nagłówek H2', 60, true), etykieta: t('Etykieta przy nagłówku', 40),
      pozycje: lista('Pozycje', fields.object({ nazwa: t('Nazwa', 40, true), zakres: t('Kwota od–do', 30, true), okres: wybor('Okres', ['rocznie', 'miesięcznie', 'jednorazowo']) }), 2, 6, 'nazwa'),
    }),
    s8_standard: seg('S8 Standard strony (blok z nagłówkiem po lewej, lista cech po prawej)', { naglowek: t('Nagłówek', 30, true), lead: a('Podnagłówek (opcjonalnie)', 200), cechy: lista('Cechy', t('Cecha', 40), 3, 6) }),
    s9_wcag: seg('S9 Jak wdrażamy WCAG (oś pionowa; bez obietnic „zgodność gwarantowana”)', { naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 220), kroki: lista('Kroki', tytulOpis(40, 160), 3, 6, 'tytul') }),
    s10_obowiazek: seg('S10 Dostępność w małej firmie (drzewo decyzji; fakty prawne tylko ze źródłem)', {
      naglowek: t('Nagłówek H2', 80, true), lead: a('Lead', 200),
      start: fields.object({ tytul: t('Tytuł', 40, true), opis: a('Opis', 260) }, { label: 'Pytanie startowe' }),
      galezie: lista('Gałęzie', fields.object({ etykieta: t('Etykieta', 30, true), tytul: t('Tytuł', 40, true), opis: a('Opis', 300) }), 2, 2, 'tytul'),
      my: fields.object({ tytul: t('Tytuł', 40, true), opis: a('Opis', 260) }, { label: 'Co robimy my (zielony blok)' }),
    }),
    s11_ai: seg('S11 Wyszukiwarki i asystenci AI (bez obietnic cytowań)', {
      naglowek: t('Nagłówek H2', 90, true), lead: a('Lead', 160),
      // Kacper 25.11 16:06: pigułki = zakładki. Pierwsza „Wszystkie” (wszystkie karty) jest stała; po kliknięciu dostawcy widać jego panel i tylko związane z nim karty (Figma 630:2604 i dalej).
      dostawcy: lista('Dostawcy (zakładki; po kliknięciu panel i wybrane karty)', fields.object({
        nazwa: t('Nazwa na zakładce', 30, true),
        skad: a('Skąd bierze informacje (tylko fakty z oficjalnej dokumentacji)', 220, true),
        sprawdzamy: t('Sprawdzamy w', 80),
        roboty: lista('Roboty w pliku robots.txt', fields.object({ nazwa: t('Nazwa robota (user-agent)', 30, true), rola: t('Do czego służy', 90, true) }), 0, 4, 'nazwa'),
        karty: fields.multiselect({ label: 'Które karty pokazać (numer = kolejność na liście „Karty”; 2–4)', options: ['1', '2', '3', '4', '5', '6'].map((v) => ({ label: `Karta ${v}`, value: v })) }),
      }), 0, 12, 'nazwa'),
      uwaga: a('Akapit pod pigułkami', 220),
      karty: lista('Karty', tytulOpis(40, 120), 3, 6, 'tytul'),
      nie_robimy: fields.object({ naglowek: t('Nagłówek', 50, true), pozycje: lista('Pozycje', tytulOpis(60, 80), 2, 4, 'tytul') }, { label: 'Czego nie robimy (ciemny blok)' }),
    }),
    s12_realizacje: seg('S12 Realizacje (pierwsza = duża karta; wybór ręczny z kolekcji „Realizacje”)', { naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 240), realizacje: realizacjeWybor(1, 3) }),
    s13_proces: procesPasek('S13 Proces'),
    s14_kalkulator: cennik('S14 Kalkulator zakresu (układ jak 27 S8)'),
    s15_opinie: seg('S15 Opinie (jak 27 S3: widżety po zgodzie, przed zgodą linki do profili; brak profili = segment ukryty)', { naglowek: t('Nagłówek H2', 70, true) }),
    s16_faq: seg('S16 FAQ: pytania dodajesz w „Treści wspólne → FAQ” (zaznacz tę stronę)', { naglowek: t('Nagłówek H2', 70, true) }),
    s17_zamkniecie: zamkniecie(),
  }),

  // Strona 29: pola odwzorowują makietę 29 (Figma ramka 203:148), segment po segmencie (port 24.11).
  'strona-automatyzacje': strona('automatyzacje', 'Strona 29: Automatyzacje', {
    s1_hero: seg('S1 Hero (po prawej klikalna przykładowa rozmowa, treść rozmowy w kodzie)', {
      atuty: lista('Etykiety atutów (nad H1)', t('Atut', 30), 0, 4), h1: t('H1 = pytanie klienta', 90, true), lead: a('Lead', 220),
      cta_1: t('Przycisk główny', 24, true), cta_2: t('Przycisk drugi (do „Jak pracujemy”)', 30),
    }),
    s2_dla_kogo: seg('S2 Dla kogo (sytuacje w dwóch rzędach po 3)', { naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 200), sytuacje: lista('Sytuacje', tytulOpis(40, 120), 3, 6, 'tytul') }),
    s2b_badania: badania('S2b Dane z badań o AI w firmach (Eurostat, McKinsey, PwC, przykład z Polski)'),
    s3_zakres: seg('S3 Zakres (dwie połowy: jasna i ciemna)', {
      naglowek: t('Nagłówek H2', 60, true), lead: a('Lead', 160),
      zakresy: lista('Zakresy (kolejność: jasna, ciemna, jasna, ciemna)', fields.object({ nazwa: t('Nazwa (H3)', 40, true), opis: a('Opis', 220), status: wybor('Status („wkrótce” = przycisk „Powiadom mnie”)', ['dostępny', 'wkrótce']), cta: t('Przycisk (przy „dostępny”)', 24) }), 4, 4, 'nazwa'),
    }),
    s4_boty: seg('S4 Co potrafią, a czego nie (ciemny panel, 3 bloki)', {
      naglowek: t('Nagłówek H2', 60, true), lead: a('Lead', 200),
      bloki: lista('Bloki', fields.object({ nazwa: t('Nazwa (zakładka)', 40, true), tytul: t('Tytuł bloku', 60, true), podtytul: t('Podtytuł', 80), potrafi: lista('Co potrafi', t('Punkt', 90), 1, 4), nie_potrafi: lista('Czego nie potrafi (min. 2)', t('Punkt', 90), 2, 4) }), 3, 3, 'nazwa'),
    }),
    s5_jak_pracujemy: seg('S5 Jak pracujemy (stos kart po skosie)', { naglowek: t('Nagłówek H2', 60, true), lead: a('Lead', 160), kroki: lista('Kroki', tytulOpis(40, 120), 4, 4, 'tytul') }),
    s6_ograniczenia: seg('S6 Ograniczenia i koszty: segment usunięty ze strony 25.11, pole nieużywane', { naglowek: t('Nagłówek H2', 60, true), lead: a('Lead', 120), kroki: lista('Kroki', t('Treść', 110), 4, 4) }),
    s7_cena: seg('S7 Cena (cztery kolumny, cena na dole karty)', {
      naglowek: t('Nagłówek H2', 60, true), lead: a('Lead', 160),
      zakresy: lista('Zakresy', fields.object({ nazwa: t('Nazwa', 40, true), opis: a('Opis', 200), cena: cenaRel() }), 4, 4, 'nazwa'),
      przypisy: lista('Przypisy pod kartami', a('Przypis', 200), 0, 3),
    }),
    s8_przyklad: seg('S8 Przykład pracy (realizacje z kolekcji + puste miejsca „brak realizacji”)', {
      naglowek: t('Nagłówek H2', 80, true), lead: a('Lead', 160), realizacje: realizacjeWybor(0, 6),
      puste: lista('Puste miejsca (usługi bez realizacji)', tytulOpis(40, 120), 0, 3, 'tytul'),
      pilotaz: fields.object({ tytul: t('Tytuł', 50, true), opis: a('Opis', 120), cta: t('Przycisk', 30, true) }, { label: 'Pasek pilotażu' }),
    }),
    s9_faq: seg('S9 FAQ: pytania dodajesz w „Treści wspólne → FAQ” (zaznacz tę stronę)', { naglowek: t('Nagłówek H2', 70, true) }),
    s10_zamkniecie: seg('S10 Zamknięcie (pytanie jako dymek rozmowy)', { naglowek: t('Pytanie', 90, true), cta: t('Przycisk', 24, true), atuty: lista('Etykiety atutów', t('Atut', 30), 0, 4) }),
  }),

  // Strona 30: pola odwzorowują makietę 30 (Figma ramka 203:873), segment po segmencie (port 24.11). Usługa „wkrótce”: bez cen i terminów.
  'strona-analiza-seo-geo': strona('analiza-seo-geo', 'Strona 30: Analiza SEO/GEO', {
    s1_hero: seg('S1 Hero (po prawej oś stanu: teraz, potem, wynik)', {
      h1: t('H1 = pytanie klienta', 90, true), cta: t('Przycisk (do zakresu)', 30, true),
      os: lista('Oś stanu', fields.object({ etykieta: t('Etykieta', 20, true), opis: a('Opis', 100) }), 3, 3, 'etykieta'),
      notka: a('Pasek pod hero', 220),
    }),
    s2_status: seg('S2 Status (gdy usługa ruszy: odznacz „widoczny”)', {
      widoczny: fields.checkbox({ label: 'Segment widoczny (usługa jeszcze nie ruszyła)', defaultValue: true }),
      naglowek: t('Nagłówek', 60, true), opis: a('Opis', 220), dzis_tytul: t('„Co możesz zrobić dziś”: tytuł', 40), dzis_opis: a('„Co możesz zrobić dziś”: opis', 160), cta: t('Przycisk', 30),
    }),
    s3_zakres: seg('S3 Planowany zakres (nagłówek przyklejony, stos kart)', { naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 160), punkty: lista('Punkty (ostatni = szeroka karta)', tytulOpis(60, 160), 3, 3, 'tytul') }),
    s4_mierzymy: seg('S4 Co da się zmierzyć (droga klienta)', {
      naglowek: t('Nagłówek H2', 80, true), lead: a('Lead', 200),
      etapy: lista('Etapy', fields.object({ nazwa: t('Nazwa etapu', 50, true), narzedzie: t('Narzędzie', 40), mierzymy: a('Mierzymy', 140), sluzy: a('Służy Ci', 140) }), 3, 6, 'nazwa'),
    }),
    s5_nie_obiecamy: seg('S5 Czego nie obiecamy (zdanie-cytat i pigułki)', { etykieta: t('Etykieta', 30), naglowek: t('Nagłówek (cytat)', 100, true), punkty: lista('Pigułki „nie obiecujemy”', t('Punkt', 60), 2, 6), podpis: a('Zdanie pod pigułkami', 160) }),
    s6_lejek: seg('S6 Przykład (lejek; liczby przykładowe, prawdziwe liczby = źródło i data)', {
      naglowek: t('Nagłówek H2', 70, true), etykieta: t('Etykieta', 40),
      etapy: lista('Etapy', fields.object({ liczba: fields.integer({ label: 'Liczba' }), nazwa: t('Nazwa', 40, true) }), 2, 5, 'nazwa'),
      wskaznik: t('Wskaźnik (np. 7,5%)', 10), obserwacja: a('Obserwacja', 180), uwaga: t('Uwaga pod słupkami', 80),
      zrodlo: fields.text({ label: 'Źródło liczb (gdy prawdziwe)' }), data: fields.text({ label: 'Data liczb (gdy prawdziwe)' }),
    }),
    s7_raport: seg('S7 Jak będzie wyglądał raport (oś pionowa, nagłówek przyklejony)', {
      plakietki: lista('Plakietki', t('Plakietka', 30), 0, 3), naglowek: t('Nagłówek H2', 60, true), lead: a('Lead', 200),
      kroki: lista('Kroki', fields.object({ etap: t('Etap (np. POMIAR)', 20, true), tytul: t('Tytuł', 50, true), opis: a('Opis', 160) }), 3, 7, 'tytul'),
      przyklad: a('Przykładowy wpis (przy kroku 04)', 200),
    }),
    s8_powiadomienie: seg('S8 Powiadom mnie (zgoda: komponent ZgodaMarketingowa, tekst z polityki)', {
      naglowek: t('Nagłówek', 60, true), lead: a('Lead', 220), karta_tytul: t('Tytuł karty', 40, true), karta_opis: a('Opis karty', 120), usluga: t('Nazwa usługi w zgodzie', 40, true),
    }),
    s9_faq: seg('S9 FAQ: pytania dodajesz w „Treści wspólne → FAQ” (zaznacz tę stronę)', { naglowek: t('Nagłówek H2', 70, true) }),
  }),

  'strona-realizacje': strona('realizacje', 'Strona 31: Realizacje', {
    s1_hero: seg('S1 Hero', {
      h1: t('H1 = pytanie klienta', 70, true), lead: a('Lead', 220), cta_1: t('Przycisk główny', 24, true), cta_2: t('Przycisk drugi', 24),
      wyrozniony_projekt: fields.relationship({ label: 'Wyróżniony projekt', collection: 'realizacje' }),
      brak_realizacji: fields.object({ tytul: t('Tytuł', 60), opis: a('Opis', 200) }, { label: 'Blok „brak realizacji klientów” (znika przy pierwszej realizacji klienta)' }),
    }),
    s2_projekty: seg('S2 Projekty (lista z kolekcji „Realizacje”, wszystkie)', { naglowek: t('Nagłówek', 70, true), lead: a('Lead', 220) }),
    s3_pilotaze: seg('S3 Pilotaże', { naglowek: t('Nagłówek', 60, true), lead: a('Lead', 160), zalety: lista('Zalety', t('Zaleta', 80), 3, 3), cta: t('Przycisk', 40, true) }),
    s4_faq: faqInfo('S4 FAQ'),
  }),

  'strona-pilotaze': strona('pilotaze', 'Strona 32: Darmowe pilotaże', {
    s1_hero: seg('S1 Hero (wyśrodkowany nagłówek + pasek „W skrócie”)', {
      etykieta: t('Plakietka nad nagłówkiem', 60),
      h1: t('H1', 80, true),
      lead: a('Lead', 360, true),
      lead_2: a('Drugi akapit (mniejszy)', 160),
      cta: t('Przycisk (→ formularz)', 30, true),
      fakty: lista('Pasek „W skrócie”', t('Fakt', 110), 2, 4),
    }),
    s2_kategorie: seg('S2 Wybierz kategorię', {
      ...wspolne(),
      plakietka: t('Plakietka pod leadem (puste = bez plakietki)', 40),
      kategorie: lista('Kategorie', fields.object({
        nazwa: t('Nazwa', 40, true),
        opis: a('Opis', 160, true),
        status: wybor('Status (decyduje o przycisku: nabór = Zapytaj o pilotaż, komplet = Zapisz się na listę, wkrótce = Powiadom mnie)', ['nabór', 'komplet', 'wkrótce']),
        wolne: fields.integer({ label: 'Wolne miejsca (nabór / komplet)', defaultValue: 3, validation: { min: 0, max: 20 } }),
        miejsca: fields.integer({ label: 'Wszystkie miejsca w kategorii', defaultValue: 3, validation: { min: 1, max: 20 } }),
        notka_wkrotce: t('Tekst przy „wkrótce” (np. „Nabór jeszcze nie ruszył.”)', 60),
      }), 1, 8, 'nazwa'),
    }),
    s3_jak_dziala: seg('S3 Jak działa pilotaż (oś pionowa)', { ...wspolne(), kroki: lista('Kroki', tytulOpis(40, 200), 3, 6, 'tytul') }),
    s4_warunki: seg('S4 Warunki (rozwijane bloki)', { ...wspolne(), warunki: lista('Warunki', tytulOpis(80, 300), 3, 8, 'tytul') }),
    s5_faq: faqInfo('S5 FAQ (spis pytań + panel odpowiedzi)'),
    s6_formularz: seg('S6 Formularz (pod nim klauzula bez pola zgody, decyzja 1A)', {
      naglowek: t('Nagłówek', 70, true),
      lead: a('Lead', 220),
      etapy: lista('Nazwy etapów', t('Nazwa etapu', 30), 4, 4),
      opcje_strony: lista('„Czego potrzebujesz?”: grupa Strony', t('Opcja', 40), 1, 10),
      opcje_pozostale: lista('„Czego potrzebujesz?”: pozostałe z oferty', t('Opcja', 40), 1, 12),
      podpowiedzi_technologie: lista('Podpowiedzi: technologia', t('Podpowiedź', 40), 0, 12),
      podpowiedzi_wymagania: lista('Podpowiedzi: wymagania', t('Podpowiedź', 40), 0, 12),
      godziny: lista('Przedziały godzin kontaktu telefonicznego', t('Przedział', 20), 1, 8),
      przycisk: t('Przycisk wysyłki', 30, true),
      komunikat_sukcesu: a('Komunikat po wysłaniu', 200, true),
    }),
    s7_nie_wiesz: seg('S7 Nie wiesz, czy pilotaż jest dla Ciebie?', { naglowek: t('Nagłówek', 60, true), opis: a('Opis', 200), cta: t('Przycisk', 24, true) }),
  }),
  // Strona 36 (Sklepy internetowe, Figma 653:165): hero z makietą karty produktu, wybór „Kim jesteś?”, zakres, rozszerzenia, pakiety z kosztami stałymi, proces, pilotaż, pytania, formularz.
  // Liczba wolnych miejsc pilotażu pochodzi z „Strona: Pilotaże” (kategoria Sklepy), nie jest wpisywana tutaj. Kwoty tylko relacją do kolekcji „Ceny”.
  'strona-sklepy-internetowe': strona('sklepy-internetowe', 'Strona 36: Sklepy internetowe', {
    s1_hero: seg('S1 Hero (H1 z ceną, lead, dwa przyciski, tagi, makieta karty produktu)', {
      h1_przed: t('H1 przed ceną', 40, true),
      cena: cenaRel('Cena w H1 (z cennika)'),
      h1_po: t('H1 po cenie (zwykle puste)', 20),
      lead: a('Lead', 220, true),
      cta_1: t('Przycisk główny', 24, true),
      cta_2: t('Przycisk drugi (kotwica do pakietów)', 24),
      uwaga: rt('Uwaga pod przyciskami (link do Stron internetowych)', 160),
      tagi: lista('Tagi', t('Tag', 24), 0, 4),
      produkt_kategoria: t('Makieta: kategoria produktu', 40),
      produkt_nazwa: t('Makieta: nazwa produktu', 40, true),
      produkt_cena: t('Makieta: cena produktu', 12, true),
      produkt_warianty: lista('Makieta: warianty', t('Wariant', 16), 0, 4),
      produkt_dostawa: t('Makieta: zdanie o dostawie', 60),
      produkt_gosc: t('Makieta: zdanie o zamówieniu bez konta', 50),
    }),
    s2_dla_kogo: seg('S2 Dla kogo („Kim jesteś?”, wybór jednej z 4 sytuacji)', {
      etykieta: t('Etykieta', 32),
      naglowek: t('Nagłówek H2', 70, true),
      lead: a('Lead', 160),
      panel_naglowek: t('Nagłówek listy po prawej', 30, true),
      opcje: lista('Sytuacje', fields.object({
        nazwa: t('Nazwa', 30, true), opis: a('Opis', 160, true),
        punkty: lista('Punkty „W Twoim sklepie”', t('Punkt', 90), 2, 5),
      }), 4, 4, 'nazwa'),
    }),
    s3_zakres: seg('S3 Co dostajesz (6 elementów standardu)', {
      etykieta: t('Etykieta', 32), naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 260),
      punkty: lista('Elementy', tytulOpis(36, 80), 6, 6, 'tytul'),
    }),
    s4a_poza: seg('S4a Poza prostym sklepem (4 karty)', {
      etykieta: t('Etykieta', 32), naglowek: t('Nagłówek H2', 80, true), lead: a('Lead', 160),
      karty: lista('Karty', fields.object({ etykieta: t('Etykieta karty', 24, true), tytul: t('Tytuł', 60, true), opis: a('Opis', 360, true) }), 4, 4, 'etykieta'),
    }),
    s4_pakiety: seg('S4 Pakiety i ceny (trzy bloki + koszty stałe sklepu)', {
      etykieta: t('Etykieta', 32), naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 160),
      link_tekst: t('Link do pełnego cennika', 40), link_url: t('Adres linku', 60),
      pakiety: lista('Pakiety', fields.object({
        etykieta: t('Etykieta pakietu', 24, true), nazwa: t('Nazwa', 40, true), opis: a('Opis', 160, true),
        podpis_ceny: t('Etykieta nad ceną', 24),
        cena: cenaRel('Cena z cennika (puste = tekst poniżej)'),
        tekst_ceny: t('Tekst zamiast ceny, np. „wycena indywidualna”', 30),
        pod_cena: t('Podpis pod ceną', 80),
        zawiera: lista('Co zawiera', t('Punkt', 60), 0, 8),
      }), 3, 3, 'nazwa'),
      koszty_naglowek: t('Nagłówek kosztów stałych', 50, true),
      koszty: lista('Koszty stałe (kwoty = zmienne koszt_*_zakres lub tekst)', fields.object({ nazwa: t('Nazwa', 30, true), kwota: t('Kwota lub opis', 40, true), okres: t('Okres', 40) }), 0, 6, 'nazwa'),
    }),
    s4b_proces: procesPasek('S4b Jak przebiega współpraca'),
    s6_pilotaz: seg('S6 Darmowy pilotaż (ciemne okno; wolne miejsca z „Strona: Pilotaże”)', {
      etykieta: t('Etykieta', 40), naglowek: t('Nagłówek H2', 70, true), lead: a('Lead', 200, true),
      karty: lista('Karty „mówimy wprost”', a('Zdanie', 120), 3, 3),
      cta: t('Przycisk', 30),
    }),
    s7_pytania: seg('S7 Pytania o sklep (lista pytań z odpowiedziami)', {
      etykieta: t('Etykieta', 32), naglowek: t('Nagłówek H2', 50, true),
      pytania: lista('Pytania', fields.object({ pytanie: t('Pytanie', 70, true), odpowiedz: rt('Odpowiedź (pierwsze zdanie = odpowiedź)', 300, true) }), 3, 8, 'pytanie'),
      stopka: rt('Zdanie pod odpowiedzią (link do formularza)', 80),
    }),
    s8_formularz: seg('S8 Opisz swój sklep (kroki + formularz projektu)', {
      etykieta: t('Etykieta', 24), naglowek: t('Nagłówek H2', 50, true), kroki_naglowek: t('Nagłówek kroków', 40),
      kroki: lista('Kroki po wysłaniu', a('Krok', 120), 3, 3),
      notka: a('Notka pod formularzem', 120),
    }),
  }),
  // Strona 35 (Cennik, Figma 662:2118): krótki hero, jeden segment z cennikiem wszystkich usług, zamknięcie. Ceny tylko relacją do kolekcji „Ceny”.
  'strona-cennik': strona('cennik', 'Strona 35: Cennik', {
    s1_hero: seg('S1 Hero (nagłówek, lead, pigułki najniższych kwot)', {
      h1: t('H1 = pytanie klienta', 70, true),
      lead: a('Lead', 220, true),
      kwoty: lista('Pigułki najniższych kwot', fields.object({ nazwa: t('Nazwa', 24, true), cena: cenaRel('Cena z cennika') }), 0, 4, 'nazwa'),
    }),
    s2_cennik: seg('S2 Cennik wszystkich usług (jeden segment)', {
      etykieta: t('Etykieta nad nagłówkiem', 40),
      naglowek: t('Nagłówek H2', 70, true),
      lead: a('Akapit po prawej', 160),
      grupy: lista('Grupy usług (kolejno: kolumna 1, kolumna 2)', fields.object({
        nazwa: t('Nazwa grupy', 40, true),
        link_tekst: t('Tekst linku grupy', 30),
        link_url: t('Adres linku grupy (np. /strony-internetowe)', 80),
        pozycje: lista('Pozycje', fields.object({
          nazwa: t('Nazwa', 50, true),
          opis: a('Opis (1–2 zdania)', 220),
          cena: cenaRel('Cena z cennika (puste = pokaż „Tekst zamiast ceny”)'),
          tekst_zamiast_ceny: t('Tekst zamiast ceny (np. wycena, wkrótce)', 24),
          podpis_ceny: t('Podpis pod ceną (np. po diagnozie)', 40),
        }), 1, 6, 'nazwa'),
      }), 4, 4, 'nazwa'),
      koszty_naglowek: t('Nagłówek kosztów stałych', 60, true),
      koszty_podpis: t('Dopisek obok nagłówka', 60),
      koszty: lista('Koszty stałe (kwoty jako zmienne, np. {{koszt_domena_zakres}})', fields.object({ nazwa: t('Nazwa', 40, true), kwota: t('Kwota', 40, true), okres: t('Okres', 40) }), 0, 6, 'nazwa'),
      uwaga: a('Uwaga pod kosztami', 200),
    }),
    s3_zamkniecie: seg('S3 Zamknięcie: zapytaj albo pilotaż', {
      naglowek: t('Nagłówek', 70, true), lead: a('Lead', 260), cta_1: t('Przycisk główny', 24, true), cta_2: t('Przycisk drugi', 24),
    }),
  }),
};
