---
name: Forma Kodu
description: "Strona małej pracowni, która tłumaczy swoją robotę. Biel jak kartka w kratkę, ciemna satyna jak okładka zeszytu, jeden fiolet do działania."
colors:
  tlo: "#ffffff"
  tlo-powierzchnia: "#f3f5f8"
  tlo-podniesione: "#e4e8ee"
  tekst-naglowek: "#111827"
  tekst: "#1f2937"
  tekst-pomocniczy: "#4b5563"
  akcent-fiolet: "#5638cc"
  akcent-fiolet-hover: "#4e34be"
  akcent-fiolet-active: "#432ca6"
  przelamanie-granat: "#1e3a8a"
  przelamanie-tekst: "#dce4ff"
  zielen-dzialania: "#18794e"
  zielen-gleboka: "#164f30"
  zielen-pastelowa: "#93dfb0"
  sukces: "#1f7a50"
  blad: "#b42318"
  obrys: "#cbd2dc"
  obrys-kontrolka: "#68727f"
  satyna-grafit: "#262c38"
  satyna-czern: "#0e1117"
  morski-petrol: "#0e6170"
  khaki: "#cec6a4"
  pudrowy-fiolet: "#ddd5f3"
  ciemny-tlo: "#050505"
typography:
  display:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "4rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
  number:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "2.5rem"
    fontWeight: 400
    lineHeight: 1.1
rounded:
  control: "10px"
  card: "16px"
  panel: "24px"
  pill: "999px"
spacing:
  micro: "8px"
  item: "16px"
  group: "32px"
  block: "64px"
  section: "160px"
  section-phone: "112px"
components:
  button-main:
    backgroundColor: "{colors.tlo}"
    textColor: "{colors.tekst-naglowek}"
    rounded: "{rounded.control}"
    padding: "15px 24px"
    height: "48px"
  button-main-hover:
    backgroundColor: "{colors.zielen-dzialania}"
    textColor: "{colors.tlo}"
  button-accent:
    backgroundColor: "{colors.akcent-fiolet}"
    textColor: "{colors.tlo}"
    rounded: "{rounded.control}"
    padding: "15px 24px"
    height: "48px"
  button-accent-hover:
    backgroundColor: "{colors.akcent-fiolet-hover}"
  card:
    backgroundColor: "{colors.tlo-powierzchnia}"
    textColor: "{colors.tekst}"
    rounded: "{rounded.card}"
    padding: "28px"
  panel-satin:
    backgroundColor: "{colors.satyna-grafit}"
    textColor: "{colors.przelamanie-tekst}"
    rounded: "{rounded.panel}"
    padding: "40px"
---

# Design System: Forma Kodu

> Wersja robocza z 01.12.2026, zebrana z tokenów (`src/styles/tokens.css`), komponentów i makiet Figmy (plik `tumyVJt49a89k7CUq7xTTx`). Nazwa „Creative North Star” i opisy charakteru są propozycją do potwierdzenia przez Kacpra.

## Overview

**Creative North Star: „Zeszyt inżyniera” (propozycja)**

Strona wygląda jak porządny zeszyt w kratkę, w którym ktoś wszystko wyjaśnia po kolei: stała kartka z lekkim połyskiem, na niej białe karty z wycięciami, a ważne rzeczy w ciemnej satynie. Jest rzeczowa i spokojna, bez krzykliwych obietnic. Kolor ma znaczenie: fiolet to działanie, zieleń to „zrobione”, granat i ciemna satyna to bloki, od których zaczyna się decyzja.

Cechy tej strony: czytelny tekst i liczby, dużo bieli, ruch tłumaczy, a nie ozdabia. Całość ma być zrozumiała dla właściciela małej firmy, który nie zna żargonu.

**Key Characteristics:**
- Stała kartka w kratkę z połyskiem pod całą stroną, segmenty jako białe płaty z wycięciami (okna na kratkę).
- Dwa kroje: Schibsted Grotesk do czytania, Martian Mono do etykiet, numerów i liczb.
- Jeden akcent działania (fiolet), zieleń na „zrobione” i hover głównego przycisku.
- Bloki wyróżniające w ciemnej satynie (grafit, czerń) lub granacie zamiast kolorowych gradientów na całej stronie.
- Ruch pojawia się ze scrollem i jest zawsze wyłączalny.

## Colors

Paleta „Alt 6 v2”: biel, granat i fiolet, z zielenią jako kolorem końca drogi. Tryb jasny jest domyślny, ciemny działa na czerni (#050505) z neutralnymi szarościami bez granatu.

### Primary
- **Fiolet działania** (#5638cc): przyciski akcentowe, fokus, wskaźniki aktywne. Hover #4e34be, aktywny #432ca6.

### Secondary
- **Granat przełamujący** (#1e3a8a, koniec gradientu #382c9c): okna z wezwaniem do działania, kafle mozaiki. Tekst na nim #dce4ff.
- **Zieleń działania** (#18794e): hover przycisków głównych, kropka „zrobione”, ostatni krok procesu. Głęboka #164f30 na dużych blokach.

### Tertiary
- **Morski petrol** (#0e6170), **khaki** (#cec6a4), **pudrowy fiolet** (#ddd5f3), **pastelowa zieleń** (#93dfb0): tylko jako kafle mozaiki i pigułki, po jednym na segment.

### Neutral
- **Biel** (#ffffff) tło segmentów; **powierzchnia** (#f3f5f8) karty; **podniesiona** (#e4e8ee) wyróżnienia.
- **Nagłówek** (#111827), **tekst** (#1f2937), **pomocniczy** (#4b5563). Obrys karty #cbd2dc, obrys kontrolki #68727f.
- **Satyna grafit** (#262c38) i **czerń** (#0e1117) na bloki ciemne i stopkę.

### Named Rules
**The Jeden Fiolet Rule.** Fiolet oznacza „kliknij” i „tu jesteś”. Nie służy do ozdoby, więc nie pojawia się na dużych powierzchniach tła.
**The Zielone Hover Rule.** Główny przycisk „Opisz projekt” jest biały i przechodzi w zieleń #18794e po najechaniu i fokusie (160 ms).

## Typography

**Display i treść:** Schibsted Grotesk (fallback: system-ui)
**Etykiety, numery i liczby:** Martian Mono (fallback: ui-monospace)

**Character:** Grotesk jest prosty i ciepły, mono dodaje „zeszytowego” porządku: numery kroków, etykiety sekcji, ceny.

### Hierarchy
- **Display** (700, 36–64 px, 1.05): nagłówek hero.
- **Headline H2** (700, 30–44 px, 1.1): nagłówki segmentów.
- **H3** (700, 24–30 px) i **H4 / tytuł karty** (600, 19–22 px, 1.3).
- **Treść L / treść** (400, 17–19 px, 1.5): lead i opisy. Linia tekstu do ok. 65–75 znaków.
- **Etykieta** (mono, 12 px, 1.4): numer segmentu, kategoria, „Dla kogo”.
- **Liczba** (mono, 28–40 px): ceny i miejsca w pilotażu.

Rozmiary skalują się płynnie od telefonu 375 px do 1440 px (`clamp`).

### Named Rules
**The Liczby Mono Rule.** Ceny, numery i miejsca zawsze w Martian Mono, nigdy w kroju tekstowym.

## Layout

Kontener do 1680 px, marginesy `clamp(16px, 2vw, 32px)` (na komputerze min. 30 px, żeby zakładka WCAG nie wchodziła na treść). Odstęp między segmentami 160 px na komputerze, 112 px na telefonie. Odstępy wewnątrz: 8 / 16 / 32 / 64 px.

Architektura warstw: W1 kartka w kratkę z połyskiem (stała), W2 baza segmentu z wycięciami (przewija się), W3 okna i bloki, W4 treść, W5 stałe elementy (nawigacja, pasek postępu, wskaźnik boczny, przycisk WCAG), W6 arkusz „Opisz projekt”, W7 powiadomienie.

Telefon (≤1023 px): treść wielokolumnowa to jedna karta ze swipe i wskaźnikiem swipe, start od 01; listy realizacji i opinii jako karuzela jednej karty w pętli; sekcje informacyjne na całą szerokość.

## Elevation & Depth

Głębia pochodzi z warstw, nie z cieni: biały płat (W2) leży na kartce w kratkę, a karty to wycięcia, przez które widać kratkę. Cień używany oszczędnie.

### Shadow Vocabulary
- **Płat segmentu** (`0 1px 2px rgb(0 0 0 / 0.06), 0 4px 16px rgb(0 0 0 / 0.09)`): krawędź białego płata.
- **Przycisk po najechaniu** (`0 2px 6px rgb(14 17 23 / 0.12), 0 12px 32px rgb(14 17 23 / 0.18)`).
- **Zakładka / arkusz** (`0 1px 2px …0.2, 0 8px 24px …0.18, 0 16px 48px …0.12`).
- **Satynowy połysk:** ukośny gradient bieli (10% → 0 → 5% → 0) nałożony na ciemny blok.

## Shapes

Zaokrąglenia: kontrolki 10 px, karty 16 px, panele i okna 24–28 px, pigułki 999 px. Obrys 1 px (#cbd2dc). Wycięcia w bazie mają ten sam promień co karta, która w nich leży.

## Components

### Przyciski
Rozmiar M: wysokość min. 48 px, padding 15 × 24 px, promień 10 px, tekst 600. Główny (biały z obrysem, hover zielony), akcentowy (fiolet z wewnętrznym połyskiem), drugi (powierzchnia). Naciśnięcie: skala 0,98. Wyłączony: szary z obrysem.

### Karty
Powierzchnia #f3f5f8 lub biała z obrysem 1 px, promień 16 px, padding 28 px (komputer) lub 24 × 20 (telefon). Numer lub etykieta w mono na górze, tytuł H4, opis.

### Bloki satynowe
Ciemny grafit lub czerń z lekkim połyskiem, tekst #dce4ff lub biały, promień 24 px. Używane dla pilotażu, wyróżnionych pakietów i paneli „co widzisz Ty”.

### Pasek procesu
Sześć odcinków, kolor gęstnieje ku publikacji (krycie 30 → 100%), etap opcjonalny ma obrys przerywany. Zapala się ze scrollem od lewej, na telefonie pionowo.

### Nawigacja i stałe elementy
Górny pasek (72 px) chowa się przy scrollu w dół i wraca w górę; fioletowy pasek postępu pod nim; boczny wskaźnik segmentów z nazwami (krycie 50%); przycisk WCAG po lewej na środku wysokości.

### Opinie
Karta opinii z inicjałem, gwiazdkami i liczbową oceną; źródło (Google, Trustpilot) jako skromna pigułka tekstowa. Dane tylko prawdziwe.

## Do's and Don'ts

### Do
- Zaczynaj segment od pytania o problem klienta, mów „my”.
- Pokazuj ceny w Martian Mono i zawsze „od”, netto.
- Każdą animację podaj w czterech momentach (start, w trakcie, w trakcie, efekt) i zapewnij wersję bez ruchu.
- Dawaj fokus widoczny na każdym elemencie interaktywnym i cel dotykowy min. 44 px.
- Sprawdzaj kontrast tekstu (min. 4,5:1) i układ na 375 oraz 1440 px.

### Don't
- Nie dodawaj etykiet „przykładowe dane” do komponentów strony i nie zmyślaj opinii, klientów ani liczb.
- Nie używaj fioletu jako tła dużych powierzchni ani gradientowego tekstu.
- Nie przechwytuj strzałek ani nie dodawaj własnych skrótów klawiaturowych.
- Nie obiecuj wyników, których nie da się zmierzyć.
- Nie mieszaj klas `w0`–`w3` z klasami pomocniczymi (zajęte przez kratkę W1).
