# grajdolfestiwal.pl

Strona Grajdół Festiwalu (Fundacja KarpatArt). Statyczny HTML, CSS i odrobina JS – bez WordPressa, bazy danych i kroku budowania.

## Drzewko strony

Na podstawie „Pomysł na nową stronę – Adam” i makiety w Claude Design.

| Plik | Zakładka | Sekcje |
|---|---|---|
| `index.html` | Strona główna | hero, ważne, czym jest Grajdół, Grajdół 2027 to…, kalendarium, tak było, bądź na bieżąco + kontakt |
| `edycja-2027.html` | Edycja 2027 | kiedy i gdzie, idea, program, bilety |
| `o-festiwalu.html` | O festiwalu | skąd się wziął, czemu to robimy, jak to robimy, FAQ |
| `galeria.html` | Galeria | zdjęcia i aftermovie z każdej edycji |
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
js/main.js             rok w stopce, filmy w tle, newsletter
assets/img/            grafiki identyfikacji (logo, faktury, górki); _auto/ – lekkie wersje zdjęć robione przy budowaniu
assets/media/          zdjęcia (zdjecia/) i filmy (wideo/) – biblioteki panelu Pages CMS
tools/obrazy.mjs       zmniejsza zdjęcia z panelu do webp (ffmpeg)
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

Edytuj `partials/header.html` lub `partials/footer.html` (wersje EN i UK: `partials/en/…`, `partials/uk/…`), a potem:

```
node tools/sync-partials.mjs
```

Skrypt wstawia je do każdej podstrony między znaczniki `<!-- @header -->` / `<!-- @footer -->` i podświetla bieżącą zakładkę. Strony zostają zwykłymi plikami HTML – na hostingu nic się nie buduje.

Nowa podstrona: skopiuj dowolną istniejącą, zmień treść w `<main>`, dodaj link w `partials/header.html` i uruchom skrypt.

## Wersje językowe (PL / EN / UK)

- Strony: `*.html` (PL, w głównym folderze), `en/*.html`, `uk/*.html`. Zdjęcia, CSS i JS są wspólne (strony EN/UK sięgają do nich przez `../`).
- Treści: `content/…` (PL), `content/en/…`, `content/uk/…` – w panelu każda wersja ma osobne wpisy: „Strony (EN)”, „Aktualności (УКР)” itd. Zmiana w jednym języku nie zmienia pozostałych.
- Bilety: stan sprzedaży, link do ekobiletu i zasłona są wspólne (`content/bilety.json`); nazwy, opisy i data startu – osobno w `content/en|uk/bilety.json`.
- Napisy wstawiane przez skrypty (daty, „Czytaj”, etykiety galerii): `tools/jezyki.mjs` (`NAPISY`) i początek plików `js/*.js`.
- Przełącznik języka, menu dostępności i znaczniki `hreflang` wstawia `tools/sync-partials.mjs` – nie edytuj ich ręcznie w stronach.
- Nowa podstrona: dodaj ją w każdym języku (`x.html`, `en/x.html`, `uk/x.html`) i `content/<język>/strony/x.json`.

## Dostępność (WCAG)

Przycisk z ludzikiem w nagłówku otwiera menu ułatwień: wielkość tekstu (do 150%), wysoki kontrast (jasny / ciemny), czytelna czcionka, większe odstępy, podkreślone linki, zatrzymanie ruchu. Ustawienia zapamiętuje przeglądarka. Kod: `tools/dostepnosc.mjs` (HTML), `js/dostepnosc.js`, `css/style.css` (sekcja „Menu dostępności”). Każde zdjęcie z panelu ma pole na opis alternatywny – wypełniaj je w każdym języku.

## Podgląd lokalny

Wymaga Node.js:

```
node tools/serve.mjs
```

Potem otwórz http://localhost:8080.

Zmiany zapisane w panelu Pages CMS trafiają na GitHuba, nie na komputer. Żeby podgląd sam je pobierał (co 20 sekund, z bieżącej gałęzi), uruchom go z opcją:

```
node tools/serve.mjs --pobieraj
```

Pobieranie się wstrzymuje, gdy w plikach są niezapisane zmiany albo bieżąca gałąź ma własne commity – serwer wypisuje wtedy, co trzeba zrobić. Ręcznie: `git pull`.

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

- **Łączenia teł** – między sekcjami o różnych tłach i nad stopką zawsze stoi `<div class="gd-pas" aria-hidden="true"></div>` (fioletowy pasek z żółtym wzorkiem). Między sekcjami o tym samym tle paska nie ma.
- **Kolory, fonty, ścieżki do grafik** – tylko w `css/tokens.css`.
- **Grafiki** – `assets/img/2027/`:
  - `tlo-papier-hq.webp`, `tlo-akwarela-hq.webp` (na telefon: `…-hq-m.webp`), `trawa-hq.webp`, `trawa-kafel-hq.webp` – tła zrobione z dużych plików Pawiego z Dysku (12.2026), z kolorami dopasowanymi do poprzednich; starsze, mniejsze wersje (`tlo-*.jpg`, `trawa-kafel.webp`) nie są już używane,
  - `pagorek-*.jpg` + `pagorek-*-maska.png` – pagórki (kolor + kształt),
  - `ozdobnik-1…9.png` – ozdobniki ludowe jako maski (kolor nadaje CSS); zmiana wzoru: `--orn` w tokens.css,
  - `sloj-luk-hq.png`, `sloj-fala-hq.png` – słoje drewna jako maski.
- Żeby podmienić grafikę na lepszą wersję od Pawiego, wgraj plik o tej samej nazwie.

## Aktualności (panel Pages CMS)

Artykuły dodaje się w panelu https://app.pagescms.org – bez znajomości kodu, jak wpis w WordPressie.

- **Dostęp:** Adam (właściciel repozytorium) loguje się do Pages CMS przez GitHub, instaluje aplikację Pages CMS na repozytorium i zaprasza osoby z zespołu w zakładce **Collaborators**, podając ich adres @karpatart.org. Zaproszeni nie potrzebują konta na GitHubie: na https://app.pagescms.org wybierają „Sign in with Google” albo kod na e-mail, zawsze tym adresem, na który przyszło zaproszenie. Całej domeny nie da się wpuścić naraz – każdą osobę zaprasza się osobno i tak samo osobno usuwa.
- **Pisanie:** Aktualności → nowy wpis: tytuł, data, zajawka, zdjęcie, opis zdjęcia (tylko dla niewidomych, na stronie się nie wyświetla), treść. Pole „Opublikowany” chowa wpis bez usuwania.
- **Co się dzieje po zapisie:** wpis trafia do `content/aktualnosci/*.json`, zdjęcia do biblioteki „Zdjęcia” (`assets/media/zdjecia/`). GitHub Action (`.github/workflows/panel.yml`) uruchamia `tools/build-aktualnosci.mjs`, który buduje `aktualnosci.html`, `aktualnosci/<adres>.html` i trzy najnowsze wpisy na stronie głównej (między znacznikami `<!-- @aktualnosci -->`). Potem Hostinger pobiera zmiany jak każdy inny commit.
- **Konfiguracja panelu:** `.pages.yml`.
- **Ręcznie:** `node tools/build-aktualnosci.mjs` (np. po zmianie wyglądu kart).
- Plików w `aktualnosci/` i sekcji między znacznikami w `index.html` nie edytuje się ręcznie – nadpisze je kolejne budowanie.

## Teksty stron (panel Pages CMS)

Wszystkie teksty podstron – nadtytuły, tytuły, leady, akapity, karty, przyciski (napis i link), tytuł i opis strony dla Google i Facebooka – edytuje się w panelu w grupie **Strony**. Każda strona to jeden formularz podzielony na sekcje w kolejności takiej jak na stronie. Kalendarium (strona główna) i FAQ (O festiwalu) są listami: wpisy można dodawać, usuwać i przestawiać.

- Dane leżą w `content/strony/<strona>.json`. W HTML każdy edytowalny element ma atrybut `data-cms="sekcja.pole"`, a listy `data-cms-lista="sekcja.lista"`.
- Po zapisie w panelu GitHub Action uruchamia `tools/build-tresci.mjs`, który wstawia teksty do plików `.html` (zwykły tekst jest escapowany; pola „Treść” i odpowiedzi FAQ przyjmują HTML z edytora, bez skryptów).
- **Tekstów w elementach z `data-cms` nie poprawia się ręcznie w HTML** – nadpisze je kolejne budowanie. Zmieniaj je w panelu albo w pliku JSON.
- Poza panelem zostają: logo, data i miejsce w plakacie na górze strony głównej (część grafiki), menu i stopka (`partials/`) oraz zdania o sprzedaży biletów, które ustawia `js/sprzedaz.js`.
- **Nowe pole albo sekcja:** dodaj element z `data-cms="sekcja.pole"` w HTML, wartość w `content/strony/<strona>.json` i opis pola w `.pages.yml` (inaczej panel go nie pokaże i przy zapisie usunie z pliku).
- Ręcznie: `node tools/build-tresci.mjs`.

## Sprzedaż biletów

Stan sprzedaży na całej stronie zmienia się w panelu: **Bilety i sprzedaż** (`content/bilety.json`). Przy budowaniu `tools/build-tresci.mjs` przepisuje te dane do górnego bloku `js/sprzedaz.js` i do listy biletów widocznej bez JavaScriptu na stronie Edycja 2027.

- `stan: 'wkrotce'` – „bilety już wkrótce”,
- `stan: 'zapowiedz'` – „sprzedaż rusza 13 grudnia” (data w `dataStartu`),
- `stan: 'trwa'` + `linkSprzedazy: 'https://…ekobilet…'` – przyciski „Kup bilet” w menu, na stronie głównej i przy każdej puli.

Ceny wpisuje się w polu „Cena” przy każdym bilecie, a pulę chowa się, odznaczając pole „Widoczny na stronie”. Uwaga: każdy, kto ma dostęp do panelu, może zmienić ceny i linki do sprzedaży.

## Zdjęcia i filmy (panel Pages CMS)

Żadne zdjęcie ani film nie jest wpisane na sztywno w HTML – wszystkie wybiera się w panelu.

- **Biblioteki:** w panelu są trzy – **Zdjęcia** (`assets/media/zdjecia/`), **Wideo** (`assets/media/wideo/`) i **Dokumenty (PDF)** (`assets/media/dokumenty/`). Limit to 20 MB na plik; polskie znaki i spacje w nazwach panel zamienia sam. PDF podpina się w Strony → Dokumenty, w polu „Plik PDF”. Plik wgrywa się w bibliotece albo prosto z pola przy sekcji. Zdjęcia galerii trzymamy w podfolderach `galeria/<rok>/`.
- **Gdzie są pola:** w każdej stronie (grupa **Strony**):
  - „Tytuł i opis strony” → obrazek podglądu linku (Facebook, Messenger),
  - nagłówek każdej strony i pas „bądź na bieżąco” → wideo w tle (poziome), wideo na telefon (pionowe, opcjonalne) i kadr, który widać, zanim film się załaduje,
  - sekcje ze zdjęciem w tle (O festiwalu, Edycja 2027, Poznaj nas, „po co to robimy” na głównej) → zdjęcie,
  - „tak było” na głównej → lista zdjęć (pierwsze jest szerokie),
  - Poznaj nas → ekipa → zdjęcie grupowe (puste = zaślepka),
  - Poznaj nas → „Inne projekty” → pasek grafik przewijany w poziomie (grafika, nazwa, opis do `alt`, link),
  - Galeria → każda edycja: lista zdjęć i filmy z YouTube (z opcjonalnym własnym kadrem okładki).
- **Opis zdjęcia** w panelu trafia tylko do atrybutu `alt` (dla czytników ekranu) – na stronie nie ma widocznych podpisów.
- **Rozmiary:** zdjęcia można wgrywać prosto z aparatu. `tools/obrazy.mjs` (przez ffmpeg) robi z nich lekkie webp w `assets/img/_auto/` – tła do 2000 px, galeria 1600 px + miniatury 640 px, aktualności 1600 + 800 px. Nazwa pliku zawiera skrót zawartości, więc niezmienione zdjęcia nie są przeliczane, a nieużywane wersje są usuwane. Filmy nie są przeliczane: poziome mp4 ok. 1280 px, pionowe ok. 540 px, bez dźwięku, najlepiej do 15 MB.
- **Po zapisie** GitHub Action instaluje ffmpeg (jeśli go nie ma), buduje strony i dopisuje do repozytorium HTML oraz `assets/img/_auto/`.
- **Lokalnie:** `FFMPEG=<ścieżka do ffmpeg.exe> node tools/build-tresci.mjs` (i `build-aktualnosci.mjs`, `build-galeria.mjs`). Bez ffmpeg build wstawia oryginały bez zmniejszania.
- W HTML: `<div data-cms-zdjecie="sekcja.zdjecie">` (w środku wstawiany jest `<img>`), `<video data-cms-wideo="sekcja">` (atrybuty `data-src`, `data-src-m`, `poster`) i `data-cms-lista="sekcja.zdjecia"`.
- Film na telefonie (do 720 px) wybiera skrypt na końcu `js/main.js`. Przy ograniczeniu ruchu i oszczędzaniu danych zostaje sam kadr. Przyciemnienie ustawia `.gd-media::after` w `css/style.css`.
- Obecne filmy są wycięte z aftermovie 2025 (poziome) i z rolek: wolontariusze, IK_dzien 1, IK_grajdolowicze i grajdół 2 (pionowe).

## Eksport do Figmy

Figma nie obsługuje masek CSS, więc ozdobniki, słoje i pagórki trzeba najpierw zamienić na gotowe kolorowe PNG. Filmy w eksporcie zastępuje ich kadr.

1. Wypalenie masek do PNG:
   `powershell -ExecutionPolicy Bypass -File tools/wypal-dla-figmy.ps1 -root . -out figma-export/wypalone`
2. Samodzielne strony HTML, z CSS i obrazkami w środku:
   `node tools/inline-for-figma.mjs figma-export 1440`
   Wersja na telefon z lorem ipsum zamiast tekstu opisowego: `node tools/inline-for-figma.mjs figma-export 375 --lorem`
3. Każdy plik `figma-export/*-1440.html` trzeba wysłać przez import HTML do Figmy. Plik roboczy: Grajdół – strona (Psnli3ScE4hWSxtl7QVTCz). Wysyłaj z selektorem `body`, żeby ramka miała szerokość strony (na telefonie 375 px, a nie 1280). Filmy w tle są w Figmie klatką z tej wersji nagrania, która gra przy danej szerokości, z etykietą „▶ wideo w tle · plik.mp4”.
