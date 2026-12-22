---
tytul: "Dostępność"
wersja: "1.1"
obowiazuje_od: "{{data_publikacji}}"
data_przegladu: "{{data_publikacji}}"
zatwierdzone_przez_prawnika: false
---


{{nazwa_prawna}} chce, żeby strona formakodu.pl była wygodna dla wszystkich,
także dla osób korzystających z czytnika ekranu, samej klawiatury albo powiększenia.

## Standard
Projektujemy i testujemy stronę pod WCAG 2.2 na poziomie AA.
To oświadczenie jest dobrowolne. Nie jest deklaracją dostępności w rozumieniu
ustawy z 4 kwietnia 2019 r., która dotyczy podmiotów publicznych.

## Stan
- Data publikacji strony: {{data_publikacji|slownie}}.
- Data ostatniej istotnej aktualizacji: {{data_publikacji|slownie}}.
- Data sporządzenia oświadczenia: {{data_publikacji|slownie}}. Ostatni przegląd: {{data_publikacji|slownie}}.
- Sposób oceny: {{metoda_oceny}}.

## Co działa
- Pełna obsługa klawiaturą i widoczny fokus.
- Ustawienia dostępności pod przyciskiem przy lewej krawędzi ekranu (na telefonie w lewym dolnym rogu): większy tekst, mocniejszy kontrast, bez animacji. Wybór zapamiętuje ta przeglądarka.
- Animacje wyłączają się przy systemowym ustawieniu „ogranicz ruch”.
- Link „Przejdź do treści” na początku każdej strony.
- Ciemny i jasny motyw do wyboru.
- Błędy w formularzach są opisane tekstem przy polu.
- Test Turnstile, którym chronimy formularze przed botami, nie wymaga przepisywania znaków ani wybierania obrazków. Jeśli nie możesz wysłać formularza, napisz na {{email}}.

## Znane ograniczenia
Znamy kilka niedoskonałości. Wymieniamy je tutaj, nawet jeśli nie wszystkie od razu poprawimy.

- **Boczny wskaźnik segmentów** (pionowa lista sekcji przy krawędzi strony) ma w ciemnym motywie za niski kontrast, bo jest celowo półprzezroczysty. To nasz wybór projektowy i na razie go nie zmieniamy. Cała treść strony jest dostępna bez tego wskaźnika.
- **Na telefonie** przycisk ustawień dostępności może zasłonić fragment treści albo przycisku, a okienko cookies zakrywa ten przycisk, dopóki go nie zamkniesz. Problem wykryliśmy w testach z 26 listopada i 1 grudnia 2026 r.
- **Część małych celów dotyku** (m.in. linki do źródeł, linki w stopce, terminy w ilustracjach) może mieć mniej niż 44 px wysokości. Część takich miejsc już poprawiliśmy, ale nie sprawdziliśmy jeszcze wszystkich.

Przetestowaliśmy stronę z czytnikiem ekranu (NVDA, VoiceOver), na telefonie i z obsługą touchpadem. Testy nie wykazały innych problemów niż wymienione wyżej. Powtórzymy je po publikacji strony i zaktualizujemy tę listę. Jeśli trafisz na inną barierę, daj znać, a poprawimy ją jak najszybciej.

## Skróty klawiszowe
Strona nie używa własnych skrótów klawiszowych. Zakładki obsługują standardowo strzałki, Home i End, a klawisz Escape zamyka otwarte menu i okna.

## Zgłoś problem
Napisz: {{email}}. Odpowiadamy w ciągu {{czas_odpowiedzi}}.
Podaj adres podstrony i opisz, co nie działa.
