# grajdolfestiwal.pl

Strona Grajdół Festiwalu (Fundacja KarpatArt). Statyczny HTML, CSS i odrobina JS – bez WordPressa, bazy danych i kroku budowania.

## Drzewko strony

Na podstawie „Pomysł na nową stronę – Adam” i makiety w Claude Design.

| Plik | Zakładka | Sekcje |
|---|---|---|
| `index.html` | Strona główna | hero z licznikiem, ważne, czym jest Grajdół, Grajdół 2027 to…, kalendarium, tak było, bądź na bieżąco + kontakt |
| `edycja-2027.html` | Edycja 2027 | kiedy i gdzie, idea, program, bilety |
| `o-festiwalu.html` | O festiwalu | skąd się wziął, czemu to robimy, jak to robimy, FAQ |
| `poprzednie-edycje.html` | Poprzednie edycje | oś czasu edycji, galeria |
| `poznaj-nas.html` | Poznaj nas | fundacja, ekipa, załoga, inne projekty |
| `dzialaj-z-nami.html` | Działaj z nami | nasza praca, wolontariat, nabory, współpraca, wesprzyj nas |

## Struktura plików

```
*.html                 podstrony
partials/header.html   wspólny nagłówek z menu
partials/footer.html   wspólna stopka
css/tokens.css         kolory, fonty, odstępy z identyfikacji 2027 – zmiany marki tylko tutaj
css/components.css     komponenty identyfikacji (przyciski, tagi, ozdobniki, FAQ, stopka…)
css/style.css          układ stron
js/main.js             licznik dni do festiwalu + rok w stopce
assets/img/            grafiki i zdjęcia
tools/serve.mjs        podgląd lokalny
tools/sync-partials.mjs  wstawia nagłówek i stopkę do podstron
BRAKUJE.md             lista brakujących grafik i treści
```

## Zmiana menu albo stopki

Edytuj `partials/header.html` lub `partials/footer.html`, a potem:

```
node tools/sync-partials.mjs
```

Skrypt wstawia je do każdej podstrony między znaczniki `<!-- @header -->` / `<!-- @footer -->` i podświetla bieżącą zakładkę. Strony zostają zwykłymi plikami HTML – na hostingu nic się nie buduje.

Nowa podstrona: skopiuj dowolną istniejącą, zmień treść w `<main>`, dodaj link w `partials/header.html` i uruchom skrypt.

## Podgląd lokalny

Wymaga Node.js:

```
node tools/serve.mjs
```

Potem otwórz http://localhost:8080.

## Wdrożenie (dla Wojtka)

Na hosting wgrywamy **tylko**:

```
*.html
css/
js/
assets/
```

Nie wgrywamy: `README.md`, `BRAKUJE.md`, `partials/`, `tools/`, `.claude/`, `.git/`.

Do sprawdzenia po wdrożeniu:
- https i przekierowanie `grajdolfestiwal.pl` → `www.grajdolfestiwal.pl` (albo odwrotnie – adres w `og:url` w `index.html` trzeba dopasować),
- podgląd linku na Facebooku (Sharing Debugger).

## Teksty-makiety

Teksty tymczasowe mają klasę `mock`. Na stronie są widoczne: przerywana czerwona ramka, paski i etykieta, a na górze każdej strony jest baner „Wersja robocza”.

- etykieta **„makieta”** (`mock`) – tekst napisany od zera przez Claude,
- etykieta **„makieta · parafraza”** (`mock mock-para`) – tekst przepisany przez Claude z naszych materiałów (posty o powrocie i o odwołaniu edycji 2026, sprawozdanie z Etnopolski 2025, stara informacja prasowa).

Bez oznaczeń zostały tylko cytaty z naszych tekstów i suche fakty (daty, miejsca, adresy, linki).

Po podmianie tekstu usuń z elementu klasy `mock` / `mock-para`. Gdy w plikach `.html` nie będzie już `mock` (wyszukaj `mock`), usuń baner z `partials/header.html`, uruchom `node tools/sync-partials.mjs` i skasuj blok „MAKIETA” w `css/style.css`.

## Podmiana grafik i treści

Miejsca do uzupełnienia są oznaczone w kodzie komentarzami `TODO(...)`. Lista z wymiarami jest w [BRAKUJE.md](BRAKUJE.md).

## Warstwa wizualna 2027

Wygląd opiera się na tablicy Pawiego w Canvie („Grajdół 2027 – Elementy graficzne, identyfikacja”), a kompozycja hero na planszy „zasłona_info_2027”.

- **Kolory, fonty, ścieżki do grafik** – tylko w `css/tokens.css`.
- **Grafiki** – `assets/img/2027/`:
  - `tlo-papier.jpg`, `tlo-papier-obrobiony.jpg`, `tlo-akwarela.jpg` – tła,
  - `pagorek-*.jpg` + `pagorek-*-maska.png` – pagórki (kolor + kształt),
  - `ozdobnik-1…9.png` – ozdobniki ludowe jako maski (kolor nadaje CSS); zmiana wzoru: `--orn` w tokens.css,
  - `sloje-*.png` – słoje drewna jako maski.
- Żeby podmienić grafikę na lepszą wersję od Pawiego, wgraj plik o tej samej nazwie.

## Sprzedaż biletów

Stan sprzedaży na całej stronie zmienia się w jednym miejscu: górny blok `js/sprzedaz.js`.

- `stan: 'wkrotce'` – „bilety już wkrótce”,
- `stan: 'zapowiedz'` – „sprzedaż rusza 13 grudnia” (data w `dataStartu`),
- `stan: 'trwa'` + `linkSprzedazy: 'https://…ekobilet…'` – przyciski „Kup bilet” w menu, na stronie głównej i przy każdej puli.

Ceny wpisuje się w `bilety[].cena`, pulę chowa `widoczny: false`.
