// Wersje językowe strony. Polska leży w głównym katalogu, pozostałe w podfolderach:
//   en/<strona>.html + content/en/… + partials/en/…   (angielska)
//   uk/<strona>.html + content/uk/… + partials/uk/…   (ukraińska; „uk” to kod języka ukraińskiego)
// Zdjęcia, wideo, CSS i JS są wspólne. Każde narzędzie (build-tresci, sync-partials, build-aktualnosci,
// build-galeria) przechodzi po wszystkich językach w jednym uruchomieniu.
// Nowy język: dopisz go tutaj, skopiuj szablony i treści (patrz README) i dodaj napisy w NAPISY.
import { join } from 'node:path';

export const JEZYKI = [
  { kod: 'pl', katalog: '', tresci: 'content', partiale: 'partials', nazwa: 'Polski', skrot: 'PL', locale: 'pl_PL' },
  { kod: 'en', katalog: 'en', tresci: 'content/en', partiale: 'partials/en', nazwa: 'English', skrot: 'EN', locale: 'en_GB' },
  { kod: 'uk', katalog: 'uk', tresci: 'content/uk', partiale: 'partials/uk', nazwa: 'Українська', skrot: 'УКР', locale: 'uk_UA' },
];

export const ADRES = 'https://www.grajdolfestiwal.pl';

// Pliki stron danego języka (bez styleguide).
export const katalogStron = (root, j) => (j.katalog ? join(root, j.katalog) : root);
export const czyStrona = (f) => f.endsWith('.html') && f !== 'styleguide.html';

// Strony w podfolderze (en/, uk/) sięgają do wspólnych plików przez „../”.
// Zamienia ścieżki względne assets/…, css/…, js/…, favicon.ico w atrybutach i url(…). Można wołać wiele razy.
export function sciezkiDlaJezyka(html, j) {
  if (!j.katalog) return html;
  return html
    .replace(/(\s(?:src|href|poster|data-src|data-src-m|content)=")(?=(?:assets|css|js)\/|favicon\.ico)/g, '$1../')
    .replace(/(\ssrcset=")([^"]*)"/g, (m, a, v) => `${a}${v.replace(/(^|,\s*)(?=(?:assets)\/)/g, '$1../')}"`)
    .replace(/url\((['"]?)(?=assets\/)/g, 'url($1../');
}

// Ustawia lang na <html> (bez ruszania innych atrybutów).
export const langHtml = (html, j) => html.replace(/<html\b([^>]*?)\slang="[^"]*"/, `<html$1 lang="${j.kod}"`);

// Napisy, które wstawiają narzędzia (teksty stron są w content/<język>/…).
export const NAPISY = {
  pl: {
    miesiace: ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'],
    data: (d, m, y, M) => `${d} ${M[m - 1]} ${y}`,
    czytaj: 'Czytaj', zamknijWpis: 'Zamknij wpis', aktualnosci: 'Aktualności', coSlychac: 'co słychać',
    starsze: (n) => `Starsze wpisy (${n})`,
    formularz: 'Wypełnij formularz!', formularzWkrotce: 'Coming soon', formularzWkrotceLang: 'en',
    zobacz: 'Zobacz', kupBilet: 'Kup bilet', kup: 'Kup', sprawdzCene: 'sprawdź cenę', od: (d) => `od ${d}`, wkrotce: 'wkrótce',
    odtworzFilm: 'Odtwórz film:', aftermovie: 'Aftermovie', zdjeciaZRoku: (r, n) => `Zdjęcia z ${r} roku (${n})`,
    inneEdycje: 'Inne edycje', wybierzEdycje: 'Wybierz edycję', powiekszone: 'Powiększone zdjęcie', zamknij: 'Zamknij',
    poprzednie: 'Poprzednie zdjęcie', nastepne: 'Następne zdjęcie', jezyk: 'Język strony', pobierzPdf: 'Pobierz PDF', czytajDok: 'Przeczytaj',
  },
  en: {
    miesiace: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    data: (d, m, y, M) => `${d} ${M[m - 1]} ${y}`,
    czytaj: 'Read', zamknijWpis: 'Close post', aktualnosci: 'News', coSlychac: "what's new",
    starsze: (n) => `Older posts (${n})`,
    formularz: 'Fill in the form!', formularzWkrotce: 'Coming soon',
    zobacz: 'See more', kupBilet: 'Buy a ticket', kup: 'Buy', sprawdzCene: 'check the price', od: (d) => `from ${d}`, wkrotce: 'coming soon',
    odtworzFilm: 'Play video:', aftermovie: 'Aftermovie', zdjeciaZRoku: (r, n) => `Photos from ${r} (${n})`,
    inneEdycje: 'Other editions', wybierzEdycje: 'Choose an edition', powiekszone: 'Enlarged photo', zamknij: 'Close',
    poprzednie: 'Previous photo', nastepne: 'Next photo', jezyk: 'Site language', pobierzPdf: 'Download PDF', czytajDok: 'Read',
  },
  uk: {
    miesiace: ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'],
    data: (d, m, y, M) => `${d} ${M[m - 1]} ${y}`,
    czytaj: 'Читати', zamknijWpis: 'Закрити допис', aktualnosci: 'Новини', coSlychac: 'що нового',
    starsze: (n) => `Старші дописи (${n})`,
    formularz: 'Заповни форму!', formularzWkrotce: 'Незабаром',
    zobacz: 'Детальніше', kupBilet: 'Купити квиток', kup: 'Купити', sprawdzCene: 'перевір ціну', od: (d) => `з ${d}`, wkrotce: 'незабаром',
    odtworzFilm: 'Відтворити відео:', aftermovie: 'Афтемуві', zdjeciaZRoku: (r, n) => `Фото з ${r} року (${n})`,
    inneEdycje: 'Інші випуски', wybierzEdycje: 'Обери випуск', powiekszone: 'Збільшене фото', zamknij: 'Закрити',
    poprzednie: 'Попереднє фото', nastepne: 'Наступне фото', jezyk: 'Мова сайту', pobierzPdf: 'Завантажити PDF', czytajDok: 'Прочитати',
  },
};

// Do testów: JEZYKI_TYLKO=pl node tools/build-tresci.mjs – buduje tylko wybrane języki.
export const AKTYWNE = JEZYKI.filter((j) => !process.env.JEZYKI_TYLKO || process.env.JEZYKI_TYLKO.split(',').includes(j.kod));
