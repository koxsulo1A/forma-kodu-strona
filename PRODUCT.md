# Product

<!-- impeccable:product-schema 1 -->

> Wersja robocza z 01.12.2026, zebrana z repozytorium, treści strony i ustaleń Kacpra. Pozycje oznaczone „(do potwierdzenia)” nie były jeszcze potwierdzone wprost.

## Platform

web

## Stack

Astro 7 (strona statyczna), React tylko w wyspach, Motion (animacje na komputerze), panel treści Keystatic. Hosting strony, panelu i formularzy: Cloudflare Workers. Formularze: Brevo. Domena: formakodu.pl (centrumkodu.pl przekierowuje).

## Users

- Właściciele małych firm lokalnych, w których klientów zna się po imieniu: salon, gabinet, studio treningowe, pracownia lub rękodzieło, sklep stacjonarny, usługi z przedpłatą.
- Sytuacja: klient dzwoni lub wchodzi na stronę z telefonu i nie znajduje ceny, wolnego terminu albo dojazdu. Właściciel traci telefony i czas, a obecna strona (albo jej brak) mu w tym nie pomaga.
- Zadanie: wybrać wykonawcę strony, sklepu lub automatyzacji, który wytłumaczy, co robi i po co, w budżecie małej firmy.
- Wiek i biegłość techniczna odbiorców: mieszane, część osób starsza, bez wiedzy technicznej (do potwierdzenia dla całej oferty; potwierdzone dla klienta Centrum Renowacji Nagrobków).

## Product Purpose

Strona formakodu.pl sprzedaje usługi firmy Forma Kodu: strony internetowe, sklepy, automatyzacje i boty czatowe, naprawę i opiekę nad stronami, analizę SEO/GEO (wkrótce). Sukces strony to zapytanie z formularza „Opisz projekt” albo zgłoszenie do bezpłatnego pilotażu, a w dalszej kolejności publikowane realizacje i case study.

## Positioning

- Za cały projekt odpowiada jedna osoba, która rozmawia z klientem, projektuje, pisze kod, sprawdza go i zostaje po starcie.
- Wyjaśniamy prostym językiem, po co jest każda sekcja, przycisk i automatyzacja. Generator złoży stronę w kilka minut, ale nie powie, czemu klienci z niej wychodzą.
- Mówimy wprost, czego strona nie zrobi, i nie obiecujemy wyników, których nie da się zmierzyć.
- Pierwsze projekty robimy jako bezpłatne pilotaże. Nie udajemy, że mamy realizacje, których jeszcze nie ma.

## Operating Context

- Firma: Kacper Przychodzień Centrum usług (JDG), Prądzyńskiego 3, 50-434 Wrocław, biuro pn–pt 9–17, e-mail kontakt@formakodu.pl. Telefon i NIP: brak (wg ustaleń z 25.11 JDG jeszcze nie założona), pola ukryte na stronie.
- Zakres i wycenę spisujemy na piśmie przed startem. Strona należy do kupującego.
- Hosting płaci klient dopiero po publikacji strony (wyjątek: WordPress, który potrzebuje serwera w czasie budowy).
- Treści zmienia Kacper w panelu Keystatic. Prawo (RODO, polityki, deklaracje, regulaminy) opieramy na repozytorium Lex-Machina.

## Capabilities and Constraints

- Ceny netto, „od”: strony 2 390 / 4 390 / 7 390 zł (podstawowa / szyta na miarę / od A do Z), sklep od 4 000 zł, automatyzacja od 500 zł, bot czatowy od 1 800 zł. Koszty stałe (domena, hosting, SSL, licencje) płaci klient dostawcom.
- Niezdecydowane: ceny pakietów sklepu „z integracjami” i „Migracja” (obecnie wycena po rozmowie), analiza SEO/GEO (wkrótce), data publikacji, dane do zaślepek.
- Strona musi działać bez JavaScriptu i przy ograniczeniu ruchu, mieścić się w budżecie JS (≤50 kB gzip na telefonie, ≤150 kB na komputerze).
- Zakazy treści: bez wymyślonych opinii, liczb i klientów, bez dopisków „przykładowe dane” w komponentach, bez obietnic wyników.

## Brand Commitments

- Nazwa: Forma Kodu. Głos: „my”, prosty język, branżowe terminy objaśniane.
- Treść zaczyna od problemu klienta jako pytania („Znowu nie odebrałeś telefonu?”).
- Wszędzie „Automatyczny recepcjonista” (forma męska). Przycisk główny: „Opisz projekt”.
- Dostępność jako cecha marki: przycisk WCAG po lewej na środku wysokości, deklaracja dostępności, tryb ograniczonego ruchu i podwyższonego kontrastu.

## Evidence on Hand

- Realizacje w repozytorium (`src/content/realizacje/`): Centrum Renowacji Nagrobków, BeddiEyes (strona klientki), Legit-check, zdjęcia sprzedażowe, aplikacja fitness, Przenoszenie playlist i inne. Dane BeddiEyes i Przenoszenia playlist są niekompletne (zaślepki).
- Brak: prawdziwych opinii Google i Trustpilot, numeru telefonu, NIP, zdjęcia osoby (pole puste), adresu profilu Google i Trustpilot. Nie wolno ich zmyślać.

## Product Principles

1. Najpierw problem klienta, potem oferta. Pytanie, które klient sam sobie zadaje, otwiera sekcję.
2. Uczciwość ponad efekt: ograniczenia, ceny „od” i brak realizacji mówimy wprost.
3. Wytłumaczone, nie zaklęte: każdy element strony ma uzasadnienie, które da się powiedzieć prostym językiem.
4. Dostępność jest funkcją, nie dodatkiem: klawiatura, czytnik ekranu, kontrast i ruch działają od pierwszej wersji.
5. Telefon jest pierwszym ekranem klienta: to, czego klient szuka (cena, termin, dojazd, kontakt), widać na pierwszym ekranie.

## Accessibility & Inclusion

Standard WCAG 2.2 AA. Obsługa klawiaturą bez własnych skrótów (strzałki przewijają stronę, w zakładkach i karuzelach na telefonie działają zgodnie ze standardem). Okienko cookies i stałe elementy nie mogą zasłaniać fokusu. Audyt: `audyty/WCAG-KLAWIATURA-TAB-STRZALKI-2026-11-28.md`. Do zrobienia: test z NVDA i VoiceOver.
