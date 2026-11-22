# grajdolfestiwal.pl

Strona Grajdół Festiwalu (Fundacja KarpatArt). Teraz to **faza 1: landing page** na edycję 2027. Kolejne fazy (zakładki, wersja pełna) będą dokładane w tym repo.

Strona jest w pełni statyczna: czysty HTML, CSS i odrobina JS. Nie ma WordPressa, bazy danych ani kroku budowania.

## Struktura

```
index.html            cała strona (faza 1)
css/tokens.css        kolory, fonty, odstępy z identyfikacji 2027 – zmiany marki tylko tutaj
css/components.css    komponenty identyfikacji (przyciski, tagi, ozdobniki, stopka…)
css/style.css         układ landing page'a
js/main.js            licznik dni do festiwalu + rok w stopce
assets/img/           grafiki i zdjęcia
tools/serve.mjs       mini serwer do podglądu lokalnego (nie wgrywać na serwer)
BRAKUJE.md            lista brakujących grafik i treści
```

Fonty (Ojuju, Rubik) ładują się z Google Fonts.

## Podgląd lokalny

Wymaga Node.js:

```
node tools/serve.mjs
```

Potem otwórz http://localhost:8080.

## Wdrożenie (dla Wojtka)

Na hosting wgrywamy **tylko** te pliki i foldery:

```
index.html
css/
js/
assets/
```

Wystarczy podmienić nimi zawartość katalogu strony (np. `public_html` na Hostingerze). Nic nie trzeba instalować ani budować. Pozostałych plików (`README.md`, `BRAKUJE.md`, `tools/`, `.claude/`, `.git/`) nie wgrywamy.

Do sprawdzenia po wdrożeniu:
- czy działa https i przekierowanie `grajdolfestiwal.pl` → `www.grajdolfestiwal.pl` (albo odwrotnie – adres w `og:url` w `index.html` trzeba dopasować),
- podgląd linku na Facebooku (Sharing Debugger), bo obrazek podglądu to `assets/img/hero-laka.webp`.

## Podmiana grafik

Miejsca do podmiany są oznaczone w kodzie komentarzami `TODO(...)`. Lista z wymiarami jest w [BRAKUJE.md](BRAKUJE.md).
