# Czego brakuje

W kodzie każde takie miejsce ma komentarz `TODO(...)` – wyszukaj `TODO(` w plikach `.html`.

Teksty pochodzą z dokumentu „Baza tekstów – sociale Grajdół i Fundacja” (posty o powrocie i o odwołaniu edycji 2026), starej informacji prasowej i sprawozdania z Etnopolski 2025. Krótkie opisy kart (filary, inne projekty, działki) napisał Claude na ich podstawie – do przeczytania przez zespół.

## Grafiki (od Pawiego)

| Co | Plik | Format / rozmiar | Gdzie |
|---|---|---|---|
| Logo Grajdół 2027 – **jest wersja robocza** (Pawi, 25.11) | `assets/img/logo-grajdol.svg` (fiolet, nagłówek), `assets/img/logo-grajdol-pomaranczowe.svg` (stopka), `assets/img/logo-grajdol-faktura.svg` (hero głównej – faktura rysika dodana filtrem SVG, do zastąpienia plikiem od Pawiego) | podmienić na docelowe „porysowane” logo, gdy będzie gotowe | `partials/header.html`, `partials/footer.html` |
| Tła, pagórki, ozdobniki, słoje – **są, wycięte z tablicy w Canvie** (4.12) | `assets/img/2027/` | wycinki z eksportu tablicy; pliki źródłowe od Pawiego podniosą jakość (zwłaszcza akwarela: ok. 1050 px) | całe tło strony, hero, pasy, stopka |
| Favicon – **jest** (6.12, „Logo litera.png” z Dysku Pawiego) | `assets/img/favicon-32/180/512.png`, `favicon.ico` | – | wszystkie strony |
| Odręczne napisy z plakatu 2027: „festiwal”, „bacówka nad Wierchomlą”, „19–22 sierpnia 2027” – **brak osobnych plików** | PNG z przezroczystym tłem (albo SVG), każdy napis osobno, ok. 1200 px szerokości | na razie font Ojuju | strona główna, hero (`TODO(napisy)` w `index.html`) |
| Obrazek do podglądu linku | `assets/img/og-2027.jpg` | JPG 1200×630, z datą i logo | podgląd na FB / Messengerze / WhatsAppie |

## Zdjęcia

| Co | Plik | Rozmiar | Gdzie |
|---|---|---|---|
| Bacówka / panorama Tatr | `assets/img/bacowka.webp` | ok. 1200×900 | Edycja 2027 → kiedy i gdzie |
| Zdjęcie grupowe ekipy | `assets/img/ekipa.webp` | ok. 1200×900 | Poznaj nas → fundacja |
| Portrety ekipy | `assets/img/ekipa-<imie>.webp` | kwadrat ok. 600×600 | Poznaj nas → ekipa (tylko za zgodą osób) |
| Galeria z poprzednich edycji | `assets/img/galeria-<rok>-<n>.webp` | ok. 800×600 | strona główna, Poprzednie edycje |

## Treści do potwierdzenia przez zespół

- [x] **Liczba edycji** – potwierdzone przez Adama: edycje 2021–2025, przerwa w 2026, 2027 to szósta edycja.
- [ ] **Początek historii**: post o odwołaniu edycji 2026 mówi o „pandemicznym lecie 2020”. Na stronie rok usunięty z opowieści – czy pierwsze spotkanie było w 2020, a 1. edycja w 2021?
- [ ] **Filary**: „ludzie · natura · kultura” czy „kultura · natura · wspólnota”? Na stronie (O festiwalu) jest wersja z posta o odwołaniu: kultura, natura, wspólnota.
- [ ] **Edycje 2021–2024**: dokładne daty, line-up, co je wyróżniało (Poprzednie edycje). Miesiące i miejsca są już wpisane – z nazw folderów ze zdjęciami: 2021.09 i 2022.06 Magóry, 2023.06 i 2024.06 Wierchomla.
- [ ] **Dojazd i mapa terenu** (Edycja 2027, FAQ).
- [ ] **FAQ**: parking, jedzenie na miejscu, psy, co zabrać, pogoda, zasady dot. alkoholu.
- [ ] **Fundacja**: 2–3 zdania o misji i działaniach (Poznaj nas).
- [ ] **Ekipa**: imiona i działki osób, które chcą być na stronie.
- [ ] **1,5% podatku** – czy fundacja ma status OPP? Jeśli tak, dodać KRS na Działaj z nami.
- [ ] **Linki do IG i FB Grajdołu** – na razie wszędzie Linktree.
- [ ] **Polityka prywatności** – potrzebna, jeśli dojdą formularze albo analityka.

## Gdy ruszą bilety, nabory i wolontariat

- [ ] Ceny pul i link do sprzedaży biletów (Edycja 2027 → bilety, przycisk „Bilety” w menu).
- [ ] Linki do formularzy open calli (Działaj z nami → nabory).
- [ ] Link do formularza wolontariatu (Działaj z nami → wolontariat).
- [ ] Line-up i program (Edycja 2027 → program).
