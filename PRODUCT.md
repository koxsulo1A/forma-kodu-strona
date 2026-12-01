# Product

<!-- impeccable:product-schema 1 -->

> Wersja robocza z 01.12.2026, zebrana z repozytorium, wątków projektu, pamięci projektu i ustaleń Kacpra. Pozycje oznaczone „(do potwierdzenia)” nie były jeszcze potwierdzone wprost. Dane podane przez Kacpra są pewne i nie wolno ich zmieniać bez jego zgody.

## Platform

web

## Stack

- Astro 7 (strona statyczna), React tylko w wyspach, Motion (animacje) tylko na komputerze: wyspy `client:media` od 1024 px (Kacper 24.11, decyzja 13A+B). Telefon dostaje sam CSS.
- Panel treści: Keystatic 0.6 (Kacper 24.11 20:37; zastępuje Decap i wcześniejszą decyzję D-587 o headless WordPressie). Logowanie przez GitHub App „Forma Kodu Panel”, zapis prosto do repozytorium `koxsulo1A/forma-kodu-strona`.
- Hosting strony, panelu i formularzy: jeden Cloudflare Worker `forma-kodu-strona` (Kacper 24.11: „wszystko na Cloudflare”). Push do `main` wdraża stronę testową na workers.dev; produkcja na formakodu.pl dopiero na polecenie Kacpra „publikuj”.
- VPS w Hostido nie służy stronie. Zostaje na przyszłe własne narzędzia, np. własną wysyłkę zamiast Brevo (Kacper 24.11, 25.11).
- Formularze („Opisz projekt”, pilotaż, „Powiadom mnie”): `/api/kontakt`, `/api/pilotaz`, `/api/powiadom` w Workerze, wysyłka przez Brevo (firma z Francji). Cała integracja siedzi w `src/lib/wysylka.ts`, więc zmiana dostawcy dotyczy jednego pliku. Klucz API tylko jako sekret Cloudflare.
- Analityka: GA4 z Consent Mode v2 w trybie podstawowym, czyli zero połączeń z Google przed zgodą (decyzja 8C, 24.11). ID wpisane w panelu SEO.
- SEO: własny `Seo.astro` i JSON-LD z typami `schema-dts`; astro-seo odrzucone, bo dubluje `Seo.astro` (26.11). Unlighthouse z budżetem 90/100/100/100 (Performance/Accessibility/Best Practices/SEO), `check:seo` wykrywa duplikaty tytułów i martwe linki, strona 404 podpowiada podobny adres (PR #6, 28.11). Wpuszczamy wszystkie roboty AI (decyzja 7A). `llms.txt` robimy bez obietnic efektu.
- Dane powtarzane w wielu miejscach to zmienne `{{klucz}}` w panelu „Zmienne”. Pusta zmienna blokuje publikację, literówka w znaczniku zatrzymuje budowanie. Ceny pochodzą tylko z kolekcji `src/content/ceny/` (Kacper 24.11: „wszystkie ceny zsynchronizowane”).

## Domeny, poczta, DNS

- Domena główna: formakodu.pl, bez www. centrumkodu.pl przekierowuje na formakodu.pl (Kacper 26.11; zastępuje wcześniejszy wybór centrumkodu.pl z 24.11). Obie domeny zarejestrowane w Hostido.
- DNS formakodu.pl jest w Cloudflare. Rekordy dodaje się w Cloudflare, nie w Hostido. CNAME Brevo jako „DNS only” (szara chmurka). Subdomena Brevo: `em.formakodu.pl`, DMARC `p=none`.
- Skrzynka kontakt@formakodu.pl działa na iCloud+ (Apple). W polityce prywatności Apple jest wpisany jako dostawca poczty (Kacper 28.11).

## Users

- Właściciele małych firm lokalnych, w których klientów zna się po imieniu: salon, gabinet, studio treningowe, pracownia lub rękodzieło, sklep stacjonarny, usługi z przedpłatą.
- Sytuacja: klient dzwoni lub wchodzi na stronę z telefonu i nie znajduje ceny, wolnego terminu albo dojazdu. Właściciel traci telefony i czas, a obecna strona (albo jej brak) mu w tym nie pomaga.
- Zadanie: wybrać wykonawcę strony, sklepu lub automatyzacji, który wytłumaczy, co robi i po co, w budżecie małej firmy.
- Wiek i biegłość techniczna odbiorców: mieszane, część osób starsza, bez wiedzy technicznej (do potwierdzenia dla całej oferty; potwierdzone dla klienta Centrum Renowacji Nagrobków).

## Product Purpose

Strona formakodu.pl sprzedaje usługi firmy Forma Kodu: strony internetowe, sklepy, automatyzacje i boty czatowe, naprawę i opiekę nad stronami, analizę SEO/GEO (wkrótce). Sukces strony to zapytanie z formularza „Opisz projekt” albo zgłoszenie do bezpłatnego pilotażu, a w dalszej kolejności publikowane realizacje i case study.

Podstrony: główna, Strony internetowe, Automatyzacje, Analiza SEO/GEO, Realizacje (+ podstrona projektu `/realizacje/[slug]`), Pilotaże, Kontakt, Cennik (`/cennik`, makieta 35) i Sklepy internetowe (makieta 36), polityka prywatności, deklaracja dostępności (`/dostepnosc`). Blog o stronach i AI, case study, „Media o nas” i „Dla mediów” mają gotowe pola w panelu, ale bez stron (Kacper 24.11: „przygotuj, nie wdrażaj”).

Nawigacja: rozwijane Oferta, Pilotaże, Case study, Kontakt. „Realizacje” to zwykły link do `/realizacje` (Kacper 28.11). „Cennik” w Ofercie prowadzi do osobnej podstrony z cenami wszystkich ofert.

## Positioning

- Za cały projekt odpowiada jedna osoba, która rozmawia z klientem, projektuje, pisze kod, sprawdza go i zostaje po starcie.
- Wyjaśniamy prostym językiem, po co jest każda sekcja, przycisk i automatyzacja. Generator złoży stronę w kilka minut, ale nie powie, czemu klienci z niej wychodzą.
- Mówimy wprost, czego strona nie zrobi, i nie obiecujemy wyników, których nie da się zmierzyć.
- Pierwsze projekty robimy jako bezpłatne pilotaże. Nie udajemy, że mamy realizacje, których jeszcze nie ma.

## Operating Context

- Firma: Kacper Przychodzień Centrum usług (JDG), Prądzyńskiego 3, 50-434 Wrocław, biuro pn–pt 9–17 (klienci przyjmowani w tych godzinach, adres publiczny, decyzja 9B), e-mail kontakt@formakodu.pl. Telefon i NIP: brak (wg ustaleń z 25.11 JDG jeszcze nie założona), pola ukryte na stronie. Ta sama nazwa w stopce i polityce prywatności (Kacper 25.11).
- Osoba na stronie (S12): Kacper Przychodzień, „Założyciel, programista i inżynier”, na razie jedyna osoba odpowiedzialna za wszystko. Zdjęcie: brak.
- Treści zmienia Kacper w panelu Keystatic. Dane realizacji (technologie, miasto, daty, opisy) wpisuje sam.

## Oferta i ceny

Ceny netto, „od”, jednorazowo, jedno źródło: `src/content/ceny/`.

| Usługa | Cena od | Decyzja |
|---|---|---|
| Strona podstawowa | 2 390 zł | Kacper 28.11 |
| Strona szyta na miarę (polecana) | 4 390 zł | Kacper 28.11 |
| Strona od A do Z | 7 390 zł | Kacper 28.11 |
| Prosty sklep internetowy | 4 000 zł | Kacper 24.11 |
| Automatyzacja jednego procesu | 500 zł | Kacper 24.11 |
| Automatyzacja wielu procesów | 1 000 zł | Kacper 25.11 |
| Automatyczny recepcjonista | 1 000 zł | Kacper 25.11 |
| Bot czatowy | 1 800 zł | Kacper 24.11 |

- Pakiety stron kosztują ok. 10–20% mniej niż cennik designsolutions.pl (3 000 / 5 000 / 8 000 zł). Zastąpiły wcześniejsze „landing od 1 500 zł” i „dedykowana od 7 900 zł” z 24.11; pakietu landing już nie ma.
- Opisy pakietów (Kacper 28.11): w pakietach 1 i 2 nie wspominamy o szablonach WordPress. Pakiet 1 to układ dobrany do branży i problemów klienta, sprawdzone rozwiązania, „co najmniej na równi z konkurencją”. Pakiet 2 to projekt pod klienta, realna przewaga. Pakiet 3 ma dwa warianty z przełącznikiem: „WordPress” (motyw blokowy od zera z makiety Figma, Gutenberg, hosting PHP + Cloudflare) albo „Kod od zera” (Astro/Next.js z panelem Sanity, Storyblok lub Keystatic, Cloudflare). Każdy pakiet ma optymalizację kodu i wtyczek. SEO rośnie z pakietem: podstawowe, rozszerzone, pełne SEO i GEO.
- Czas budowy: 1–2 tygodnie, 2–4 tygodnie, 4+ tygodni (Kacper 25.11 dla starych pakietów; przypisanie do nowych pakietów do potwierdzenia).
- Sklep, S1 makiety 36 (Kacper 28.11): „Sklep internetowy od 4 000 zł netto. Katalog, koszyk, płatności online i wysyłka. Płacisz raz, za wykonanie.” Pakiety „Sklep z integracjami” i „Migracja”: wycena po rozmowie (do potwierdzenia). Segment o gotowości na wyszukiwarki AI, sklepie na Allegro, panelu B2B i przeniesieniu sklepu (makieta 36 S4a, Kacper 01.12): treści i obietnice do potwierdzenia.
- Koszty stałe (domena, hosting, SSL, licencje, opieka) płaci klient dostawcom. Źródła i daty kwot usunięte ze strony (Kacper 28.11).
- Analiza SEO/GEO: „wkrótce”, zapisy przez „Powiadom mnie”.

## Proces współpracy

Sześć etapów (Kacper 29.11), ten sam segment na stronie głównej (S7) i na Stronach internetowych (S13), komponent `ProcesPasek.astro`:

1. Rozmowa i wycena: zakres dobrany do budżetu i potrzeb.
2. Makieta i szkic.
3. Budowa strony.
4. Weryfikacja założeń, testy szybkości, dostępności i SEO.
5. Publikacja.
6. Opieka i aktualizacje (opcjonalnie).

- Zakres, cenę i termin spisujemy przed startem. Każdą wersję wystawiamy pod adresem testowym.
- Strona należy do kupującego: po odbiorze przekazujemy dostępy do domeny, hostingu i narzędzi z hasłami, a w umowie przenosimy całą własność intelektualną (Kacper 25.11).
- Po wysłaniu formularza klient dostaje automatyczny e-mail „Odezwiemy się w ciągu 14 dni” (Kacper 28.11). E-mail nie powtarza treści formularza.
- Pilotaż: jedynym warunkiem udziału jest zgoda na pokazanie projektu w realizacjach i case study. Hosting klient opłaca dopiero po publikacji strony; wyjątek to WordPress, który potrzebuje serwera już w czasie budowy (Kacper 25.11). Zasady hostingu przy pilotażu automatyzacji i analizy: do potwierdzenia. Formularz pilotażu jest krokowy, na telefonie jeden etap na ekranie (Kacper 24.11).

## Capabilities and Constraints

- Strona musi działać bez JavaScriptu i przy ograniczeniu ruchu, mieścić się w budżecie JS (≤50 kB gzip na telefonie, ≤150 kB na komputerze).
- W każdym formularzu kontaktowym telefon (min. 9 cyfr) i e-mail klienta są wymagane (Kacper 25.11). Formularze kontaktowe nie mają pola zgody, tylko klauzulę informacyjną (1A). „Powiadom mnie” ma osobną, niezaznaczoną zgodę (6B), zwykły zapis bez potwierdzania linkiem (Kacper 28.11), lista Brevo nr 3.
- Spam: ukryte pole i sprawdzanie źródła zgłoszenia. Cloudflare Turnstile dopiero, gdy pojawi się spam (Kacper 28.11).
- Okienko zgód cookies (pełne, 2C) pokazuje się tylko wtedy, gdy w panelu jest ID GA4 albo widżet opinii. Przycisk „Ustawienia cookies” w stopce.
- Zakazy treści: bez wymyślonych opinii, liczb i klientów, bez dopisków „przykładowe dane” w komponentach, bez obietnic wyników.
- Aktualizacje bibliotek (Kacper 01.12): Dependabot (`.github/dependabot.yml`) co tydzień proponuje pull requesty; nic nie scala sam.
- Zgłaszanie błędów (Kacper 01.12): Sentry (`src/scripts/bledy.ts`) działa tylko, gdy przy budowaniu ustawiono `PUBLIC_SENTRY_DSN`. Biblioteka ładuje się dopiero po pierwszym błędzie, bez cookies, nagrywania sesji i treści formularzy. Błędy po stronie serwera (Worker) nie są jeszcze zgłaszane.
- Opinie (Kacper 01.12): jeden komponent `src/components/opinie/Opinie.astro` z opiniami Google i Trustpilot, wpisywanymi w panelu (słowo w słowo, z linkiem). Zastępuje widżety zewnętrzne. Przed wpisaniem pierwszej opinii: zgoda autora i sprawdzenie warunków Google i Trustpilot co do przytaczania opinii poza ich widżetami; poprawić zapisy o widżetach w polityce prywatności (§2, §3, §8).
- Niezdecydowane: data publikacji, dane do zaślepek, miejsce paska zaufania (dziś pod nagłówkiem opinii).

## Prawo

- Sprawy prawne (RODO, polityki, deklaracje, regulaminy) opieramy na repozytorium Lex-Machina (Kacper 28.11).
- Decyzje Kacpra 24.11: pełne okienko zgód (2C), okresy przechowywania danych 12 miesięcy i 30 dni (3A, szczegóły w polityce), regulamin „Powiadom mnie” jako §10 polityki (4A), publikacja z szablonów, przegląd prawnika w ciągu 3 miesięcy od startu (14B).
- Polityka prywatności: dostawcy to Cloudflare, Brevo, Apple (iCloud+), Google (GA4), Trustpilot. Inspektora ochrony danych nie wyznaczono. Pozycje biura rachunkowego i CRM usunięte (28.11).
- Deklaracja dostępności pod `/dostepnosc`, link w kolumnie „Informacje prawne” każdej stopki. Dla prywatnej firmy nie jest obowiązkowa, publikujemy ją jako cechę marki. Metoda oceny: samoocena. Czas odpowiedzi: 24 godziny (Kacper 28.11). Strona nie ma własnych skrótów klawiszowych.
- Polski Akt o Dostępności obejmuje stronę z formularzem zapytania jako usługę handlu elektronicznego; zwalnia tylko status mikroprzedsiębiorcy. Status Forma Kodu: do potwierdzenia. Kara do 89 035,60 zł (2026). Ważne też przy stronach klientów.

## Brand Commitments

- Nazwa: Forma Kodu. Logo: komponent Figmy `353:1272`, w kodzie jako gotowy SVG.
- Głos: „my” („Zrobimy”, „Sprawdzimy”), do klienta „Ty” wielką literą. Prosty język klienta („cena, termin, dojazd”, nie „konwersja, lejek, UX”), terminy branżowe objaśniane.
- Treść zaczyna od problemu klienta jako pytania: „Znowu nie odebrałeś telefonu, bo byłeś z klientem?”, „Znowu odpisujesz na to samo pytanie o cennik i godziny?”, „Twoja strona nie pojawia się w wyszukiwarce?”. Wzór akapitu: pytanie, co zrobimy (1 zdanie), co dostajesz albo czego nie obiecujemy.
- Krótko: zdanie do ok. 20 słów, akapit 2–3 zdania. Nagłówek sekcji to pytanie albo obietnica, nie etykieta („Co Ci dziś zabiera klientów albo czas?” zamiast „Oferta”). Podnagłówek tylko, gdy niesie nową informację.
- Ograniczenia opisujemy konkretnie, nie jako „czego nie umiemy”: „Strona z wieloma animacjami ładuje się wolniej na słabszym telefonie. Mówimy o tym przed startem.”
- Obietnica wyniku zawsze w tej formie (Kacper 25.11): „Tego nie możemy obiecać. Możemy za to zadbać, żeby strona była lepiej widoczna w Google i w odpowiedziach AI.”
- Bez słów-wydmuszek (kompleksowy, innowacyjny, profesjonalne podejście, najwyższa jakość), bez „ok.” i „około” przy kwotach (Kacper 25.11), bez etykiet-zastrzeżeń przy elementach. Teksty przechodzą przez skill humanizer-pl. Dostępność opisujemy jako „według standardu WCAG 2.2”.
- Wszędzie „Automatyczny recepcjonista” (forma męska, Kacper 25.11 18:52). Przycisk główny: „Opisz projekt”. Nagłówek pakietów: „Wybierz pakiet na start”.
- Dostępność jako cecha marki: przycisk WCAG po lewej na środku wysokości, deklaracja dostępności, tryb ograniczonego ruchu i podwyższonego kontrastu.

## Evidence on Hand

- Realizacje w repozytorium (`src/content/realizacje/`): Centrum Renowacji Nagrobków (klient, Wrocław, 28.11–18.12.2026), BeddiEyes (strona klientki), Legit-check (1–14.11.2026), aplikacja fitness (6.11.2026–1.01.2027), zdjęcia sprzedażowe (1–14.12.2026), Przenoszenie playlist i inne. Dane BeddiEyes (data) i Przenoszenia playlist (data, opis, zakres) są niekompletne: Kacper uzupełnia je albo ukrywa na czas publikacji.
- Zweryfikowane dane do segmentu „Dane z badań” (28.11): Eurostat 2025, firmy używające AI: UE 20,0%, Polska 8,4%; firmy ze stroną: UE 79,02%, Polska 67,11%; McKinsey 2025: 88%; PwC 2025: 27% wobec 9% (korelacja, nie przyczyna); First Page Sage 2026, CTR: 22,6% / 3,6% / 5,2%; Gemius 2026: 65%. Liczby „9 na 10” i dane WK Dzik bez źródła: nie używać.
- Brak: prawdziwych opinii Google i Trustpilot, numeru telefonu, NIP, zdjęcia osoby (pole puste), adresu profilu Google i Trustpilot. Nie wolno ich zmyślać.

## Product Principles

1. Najpierw problem klienta, potem oferta. Pytanie, które klient sam sobie zadaje, otwiera sekcję.
2. Uczciwość ponad efekt: ograniczenia, ceny „od” i brak realizacji mówimy wprost.
3. Wytłumaczone, nie zaklęte: każdy element strony ma uzasadnienie, które da się powiedzieć prostym językiem.
4. Dostępność jest funkcją, nie dodatkiem: klawiatura, czytnik ekranu, kontrast i ruch działają od pierwszej wersji.
5. Telefon jest pierwszym ekranem klienta: to, czego klient szuka (cena, termin, dojazd, kontakt), widać na pierwszym ekranie.
6. Jedno źródło danych: cena, dane firmy i realizacja są wpisane raz, w panelu, a segmenty tylko je wybierają.

## Accessibility & Inclusion

Standard WCAG 2.2 AA. Obsługa klawiaturą bez własnych skrótów (strzałki przewijają stronę, w zakładkach i karuzelach na telefonie działają zgodnie ze standardem). Okienko cookies i stałe elementy nie mogą zasłaniać fokusu. Audyt: `audyty/WCAG-KLAWIATURA-TAB-STRZALKI-2026-11-28.md`. Do zrobienia: test z NVDA i VoiceOver.

## Przed publikacją (Kacper 28.11)

1. Zakończenie makiet i ich potwierdzenie przez Kacpra (35 Cennik gotowy do kodowania 01.12; 36 Sklepy w toku).
2. Zakodowanie animacji nowych makiet.
3. Skill impeccable na każdej makiecie i segmencie.
4. Przegląd treści przez Fable 5.2 (effort High) w roli potencjalnego klienta, potem poprawki treści i segmentów.
5. Komponent opinii, uzupełnione zaślepki, test na iPhonie, data publikacji (`npm run ustaw-date`) i „publikuj”.
6. Dependabot (Kacper 01.12): zacznie działać po trafieniu `.github/dependabot.yml` na gałąź `main`. W GitHubie włączyć też „Dependabot alerts” i „security updates” (Settings → Advanced Security).
7. Sentry (Kacper 01.12): założyć konto i projekt (region UE), wpisać DSN jako zmienną budowania `PUBLIC_SENTRY_DSN` w Cloudflare. Przed ustawieniem DSN dopisać do polityki prywatności:
   - §2: „Błąd na stronie | adres IP, typ przeglądarki, adres podstrony, opis błędu | naprawa błędów | art. 6 ust. 1 lit. f RODO (nasz interes: działająca strona) | [okres z planu Sentry]”;
   - §3: „Functional Software, Inc. (Sentry), dane w regionie UE: zbieranie informacji o błędach strony”;
   - sprawdzić umowę powierzenia (DPA) i przekazywanie poza EOG; tekst do weryfikacji, to nie porada prawna.
