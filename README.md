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

## Teksty do podmiany

Na stronie nie ma już widocznych oznaczeń wersji roboczej. Teksty tymczasowe mają niewidoczny atrybut:

- `data-makieta="tekst"` – tekst napisany od zera przez Claude,
- `data-makieta="parafraza"` – tekst przepisany przez Claude z naszych materiałów (posty o powrocie i o odwołaniu edycji 2026, sprawozdanie z Etnopolski 2025, stara informacja prasowa).

Żeby znaleźć wszystkie, wyszukaj `data-makieta` w plikach `.html` (i `makieta:` w `js/sprzedaz.js`). Po podmianie tekstu usuń atrybut.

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

## Tła z filmów i zdjęć

- `assets/video/hero-dron.mp4` (hero na stronie głównej) i `pas-taniec.mp4` (pas „Bądź na bieżąco”): nieme pętle po ok. 1 MB, wycięte z aftermovie 2025. Obok każdej leży kadr `.jpg`.
- Kadr widać na telefonie (do 720 px), przy włączonym ograniczeniu ruchu i w trybie oszczędzania danych. Odpowiada za to skrypt na końcu `js/main.js`.
- Nagłówki podstron i galeria „Tak było” korzystają ze zdjęć z `assets/img/foto/` (2023 i 2025, z Dysku). Pliki `-m.jpg` to miniatury 800 px.
- Zmiana tła: podmień plik albo ścieżkę w `<div class="gd-media">` na górze sekcji. Przyciemnienie ustawia `.gd-media::after` w `css/style.css`.
- Przed publikacją warto potwierdzić u autorów zdjęć i filmu, jak mają być podpisani.
