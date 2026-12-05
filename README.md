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
| `aktualnosci.html` | Aktualności | lista wpisów z panelu Pages CMS |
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
tools/build-tresci.mjs  wstawia do stron teksty z content/strony i bilety z content/bilety.json
tools/build-aktualnosci.mjs  buduje aktualności z wpisów w content/aktualnosci
content/strony/        teksty podstron z panelu Pages CMS (.pages.yml)
content/bilety.json    stan sprzedaży i rodzaje biletów z panelu
content/aktualnosci/   wpisy z panelu
aktualnosci/           strony wpisów (budowane, nie edytować)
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

Zmiany zapisane w panelu Pages CMS trafiają na GitHuba, nie na komputer. Żeby podgląd sam je pobierał (co minutę, z gałęzi `main`), uruchom go z opcją:

```
node tools/serve.mjs --pobieraj
```

Pobieranie się wstrzymuje, gdy w plikach są niezapisane zmiany albo bieżąca gałąź ma własne commity – serwer wypisuje wtedy, co trzeba zrobić. Ręcznie: `git pull origin main`.

## Wdrożenie (dla Wojtka)

Na hosting wgrywamy **tylko**:

```
*.html
css/
js/
assets/
```

Nie wgrywamy: `README.md`, `BRAKUJE.md`, `partials/`, `tools/`, `content/`, `.github/`, `.claude/`, `.git/`. Przy wdrożeniu z GitHuba Hostinger pobiera całe repozytorium – wtedy te ścieżki chowa reguła w `.htaccess`.

Do sprawdzenia po wdrożeniu:
- https i przekierowanie `grajdolfestiwal.pl` → `www.grajdolfestiwal.pl` (albo odwrotnie – adres w `og:url` w `index.html` trzeba dopasować),
- podgląd linku na Facebooku (Sharing Debugger).

## Teksty do podmiany

Na stronie nie ma już widocznych oznaczeń wersji roboczej. Teksty tymczasowe mają niewidoczny atrybut:

- `data-makieta="tekst"` – tekst napisany od zera przez Claude,
- `data-makieta="parafraza"` – tekst przepisany przez Claude z naszych materiałów (posty o powrocie i o odwołaniu edycji 2026, sprawozdanie z Etnopolski 2025, stara informacja prasowa).

Żeby znaleźć wszystkie, wyszukaj `data-makieta` w plikach `.html` (i `makieta:` w `js/sprzedaz.js`). Po podmianie tekstu usuń atrybut. Panel go nie widzi: po zmianie tekstu w panelu atrybut zostaje w HTML, dopóki ktoś go nie usunie.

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

## Aktualności (panel Pages CMS)

Artykuły dodaje się w panelu https://app.pagescms.org – bez znajomości kodu, jak wpis w WordPressie.

- **Dostęp:** Adam (właściciel repozytorium) loguje się do Pages CMS przez GitHub, instaluje aplikację Pages CMS na repozytorium i zaprasza osoby z zespołu w zakładce **Collaborators**, podając ich e-mail. Zaproszeni nie potrzebują konta na GitHubie.
- **Pisanie:** Aktualności → nowy wpis: tytuł, data, zajawka, zdjęcie, podpis, treść. Pole „Opublikowany” chowa wpis bez usuwania.
- **Co się dzieje po zapisie:** wpis trafia do `content/aktualnosci/*.json`, zdjęcia do `assets/img/aktualnosci/`. GitHub Action (`.github/workflows/panel.yml`) uruchamia `tools/build-aktualnosci.mjs`, który buduje `aktualnosci.html`, `aktualnosci/<adres>.html` i trzy najnowsze wpisy na stronie głównej (między znacznikami `<!-- @aktualnosci -->`). Potem Hostinger pobiera zmiany jak każdy inny commit.
- **Konfiguracja panelu:** `.pages.yml`.
- **Ręcznie:** `node tools/build-aktualnosci.mjs` (np. po zmianie wyglądu kart).
- Plików w `aktualnosci/` i sekcji między znacznikami w `index.html` nie edytuje się ręcznie – nadpisze je kolejne budowanie.

## Teksty stron (panel Pages CMS)

Wszystkie teksty podstron – nadtytuły, tytuły, leady, akapity, karty, podpisy zdjęć, przyciski (napis i link), tytuł i opis strony dla Google i Facebooka – edytuje się w panelu w grupie **Strony**. Każda strona to jeden formularz podzielony na sekcje w kolejności takiej jak na stronie. Kalendarium (strona główna) i FAQ (O festiwalu) są listami: wpisy można dodawać, usuwać i przestawiać.

- Dane leżą w `content/strony/<strona>.json`. W HTML każdy edytowalny element ma atrybut `data-cms="sekcja.pole"`, a listy `data-cms-lista="sekcja.lista"`.
- Po zapisie w panelu GitHub Action uruchamia `tools/build-tresci.mjs`, który wstawia teksty do plików `.html` (zwykły tekst jest escapowany; pola „Treść” i odpowiedzi FAQ przyjmują HTML z edytora, bez skryptów).
- **Tekstów w elementach z `data-cms` nie poprawia się ręcznie w HTML** – nadpisze je kolejne budowanie. Zmieniaj je w panelu albo w pliku JSON.
- Poza panelem zostają: logo, data i miejsce w plakacie na górze strony głównej (część grafiki), licznik dni, menu i stopka (`partials/`), zdjęcia i filmy oraz zdania o sprzedaży biletów, które ustawia `js/sprzedaz.js`.
- **Nowe pole albo sekcja:** dodaj element z `data-cms="sekcja.pole"` w HTML, wartość w `content/strony/<strona>.json` i opis pola w `.pages.yml` (inaczej panel go nie pokaże i przy zapisie usunie z pliku).
- Ręcznie: `node tools/build-tresci.mjs`.

## Sprzedaż biletów

Stan sprzedaży na całej stronie zmienia się w panelu: **Bilety i sprzedaż** (`content/bilety.json`). Przy budowaniu `tools/build-tresci.mjs` przepisuje te dane do górnego bloku `js/sprzedaz.js` i do listy biletów widocznej bez JavaScriptu na stronie Edycja 2027.

- `stan: 'wkrotce'` – „bilety już wkrótce”,
- `stan: 'zapowiedz'` – „sprzedaż rusza 13 grudnia” (data w `dataStartu`),
- `stan: 'trwa'` + `linkSprzedazy: 'https://…ekobilet…'` – przyciski „Kup bilet” w menu, na stronie głównej i przy każdej puli.

Ceny wpisuje się w polu „Cena” przy każdym bilecie, a pulę chowa się, odznaczając pole „Widoczny na stronie”. Uwaga: każdy, kto ma dostęp do panelu, może zmienić ceny i linki do sprzedaży.

## Tła z filmów i zdjęć

- Wszystkie pętle są nieme i leżą w `assets/video/`. Każda ma dwie wersje: poziomą na komputer (`nazwa.mp4`, 1280 px) i pionową na telefon (`nazwa-m.mp4`, 540 px).
- Wersje poziome są wycięte z aftermovie 2025. Pionowe pochodzą z rolek: wolontariusze, IK_dzien 1, IK_grajdolowicze i grajdół 2.
- Strona główna: `hero-dron` w hero i `pas-taniec` w pasie „Bądź na bieżąco”.
- Podstrony: `o-festiwalu`, `edycja`, `poprzednie`, `poznaj` i `dzialaj`. Kadrem zastępczym (`poster`) jest zdjęcie z `assets/img/foto/`.
- Wersję wybiera skrypt na końcu `js/main.js`, przy szerokości ekranu do 720 px pionową. Przy ograniczeniu ruchu i w trybie oszczędzania danych film się nie wczytuje i zostaje sam kadr.
- Zmiana tła: podmień pliki albo atrybuty `data-src`, `data-src-m` i `poster` w `<div class="gd-media">` na górze sekcji. Przyciemnienie ustawia `.gd-media::after` w `css/style.css`.
- Galeria „Tak było” korzysta z miniatur `-m.jpg` z `assets/img/foto/`.
- Przed publikacją warto potwierdzić u autorów zdjęć i filmów, jak mają być podpisani.

## Eksport do Figmy

Figma nie obsługuje masek CSS, więc ozdobniki, słoje i pagórki trzeba najpierw zamienić na gotowe kolorowe PNG. Filmy w eksporcie zastępuje ich kadr.

1. Wypalenie masek do PNG:
   `powershell -ExecutionPolicy Bypass -File tools/wypal-dla-figmy.ps1 -root . -out figma-export/wypalone`
2. Samodzielne strony HTML, z CSS i obrazkami w środku:
   `node tools/inline-for-figma.mjs figma-export 1440`
   Wersja na telefon z lorem ipsum zamiast tekstu opisowego: `node tools/inline-for-figma.mjs figma-export 375 --lorem`
3. Każdy plik `figma-export/*-1440.html` trzeba wysłać przez import HTML do Figmy. Plik roboczy: Grajdół – strona (Psnli3ScE4hWSxtl7QVTCz). Wysyłaj z selektorem `body`, żeby ramka miała szerokość strony (na telefonie 375 px, a nie 1280). Filmy w tle są w Figmie klatką z tej wersji nagrania, która gra przy danej szerokości, z etykietą „▶ wideo w tle · plik.mp4”.
