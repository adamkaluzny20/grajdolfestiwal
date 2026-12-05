// Buduje aktualności z wpisów dodanych w Pages CMS (content/aktualnosci/*.json):
//   - aktualnosci.html            lista wszystkich wpisów,
//   - aktualnosci/<adres>.html    strona każdego wpisu,
//   - index.html                  trzy najnowsze wpisy między znacznikami <!-- @aktualnosci -->.
// Uruchamia go GitHub Action po każdym zapisie w panelu. Ręcznie: node tools/build-aktualnosci.mjs
import { readFile, writeFile, readdir, mkdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SRC = join(root, 'content/aktualnosci');
const OUT = join(root, 'aktualnosci');
const SITE = 'https://www.grajdolfestiwal.pl';
const MIESIACE = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dzien = (d) => { const [y, m, dd] = String(d).slice(0, 10).split('-').map(Number); return y && m && dd ? `${dd} ${MIESIACE[m - 1]} ${y}` : ''; };
// Ścieżka z panelu („/assets/img/…” albo „assets/img/…”) względem strony, która ją wyświetla.
const sciezka = (p, prefix) => (!p ? '' : /^(https?:)?\/\//.test(p) ? p : prefix + String(p).replace(/^\/+/, ''));
// Treść z edytora: bez skryptów i atrybutów zdarzeń, obrazki i linki ze ścieżką względną.
function tresc(html, prefix) {
  return String(html ?? '')
    .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\s(src|href)="\/(?!\/)([^"]*)"/g, (m, a, p) => ` ${a}="${prefix}${p}"`)
    .replace(/<h[12](\s|>)/gi, '<h3$1').replace(/<\/h[12]>/gi, '</h3>');
}

// --- wpisy ---------------------------------------------------------------
const pliki = (await readdir(SRC).catch(() => [])).filter((f) => f.endsWith('.json'));
const wpisy = [];
for (const f of pliki) {
  let w;
  try { w = JSON.parse(await readFile(join(SRC, f), 'utf8')); } catch (e) { console.warn(`! ${f}: zły plik (${e.message})`); continue; }
  if (w.published === false || !w.title) continue;
  const adres = f.replace(/\.json$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
  wpisy.push({ ...w, adres, date: String(w.date || f.slice(0, 10)).slice(0, 10) });
}
wpisy.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

// --- wspólne części --------------------------------------------------------
const header = (await readFile(join(root, 'partials/header.html'), 'utf8')).trim();
const footer = (await readFile(join(root, 'partials/footer.html'), 'utf8')).trim();
// Względne linki o poziom wyżej (dla stron w folderze aktualnosci/).
const wGore = (html) => html.replace(/\s(src|href)="(?!https?:|mailto:|tel:|#|\/|\.\.\/)([^"]+)"/g, (m, a, p) => ` ${a}="../${p}"`);
const naglowek = (prefix) => {
  const h = header.replace('<a href="aktualnosci.html">', '<a href="aktualnosci.html" aria-current="page">');
  return prefix ? wGore(h) : h;
};

function strona({ prefix, tytul, opis, obraz, url, main }) {
  const og = obraz ? `${SITE}/${sciezka(obraz, '')}` : `${SITE}/assets/img/hero-laka.webp`;
  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(tytul)} – Grajdół Festiwal</title>
  <meta name="description" content="${esc(opis)}">
  <meta name="theme-color" content="#5e5c2d">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${esc(tytul)}">
  <meta property="og:description" content="${esc(opis)}">
  <meta property="og:url" content="${SITE}/${url}">
  <meta property="og:image" content="${esc(og)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Ojuju:wght@200..800&amp;family=Azeret+Mono:wght@300..800&amp;display=swap">
  <link rel="stylesheet" href="${prefix}css/tokens.css">
  <link rel="stylesheet" href="${prefix}css/components.css">
  <link rel="stylesheet" href="${prefix}css/style.css">
  <script src="${prefix}js/main.js" defer></script>
  <script src="${prefix}js/sprzedaz.js" defer></script>
</head>
<body>
<!-- Strona zbudowana przez tools/build-aktualnosci.mjs z content/aktualnosci – nie edytuj ręcznie. -->
<!-- @header -->
${naglowek(prefix)}
<!-- /@header -->

<main id="tresc">
${main}
</main>

<!-- @footer -->
${prefix ? wGore(footer) : footer}
<!-- /@footer -->
</body>
</html>
`;
}

function karta(w, prefix, poziom = 'h3') {
  const href = `${prefix}aktualnosci/${w.adres}.html`;
  const img = w.image ? `<a class="gd-news-card-img" href="${href}" tabindex="-1" aria-hidden="true"><img src="${esc(sciezka(w.image, prefix))}" alt="" loading="lazy"></a>` : '';
  return `<article class="gd-news-card">
  ${img}
  <div class="gd-news-card-body">
    <p class="gd-news-card-date"><time datetime="${w.date}">${dzien(w.date)}</time></p>
    <${poziom}><a href="${href}">${esc(w.title)}</a></${poziom}>
    ${w.lead ? `<p>${esc(w.lead)}</p>` : ''}
  </div>
</article>`;
}

// Tło nagłówka: zdjęcie wpisu albo zdjęcie z poprzednich edycji (jak filmy na innych podstronach).
const TLO = "assets/img/foto/2023-spotkanie.jpg";
const hero = (eyebrow, tytul, lead, tlo) => `<section class="pg-hero" aria-labelledby="pg-h">
  <div class="gd-media" aria-hidden="true"><img src="${esc(tlo)}" alt=""></div>
  <div class="hp-hero-strip" aria-hidden="true"><i></i></div>
  <div class="pg-hero-in">
    <p class="gd-eyebrow">${eyebrow}</p>
    <h1 id="pg-h">${esc(tytul)}</h1>
    ${lead ? `<p>${esc(lead)}</p>` : ''}
  </div>
</section>
<div class="gd-wzorek" aria-hidden="true"></div>`;

// --- strony wpisów -----------------------------------------------------------
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const w of wpisy) {
  const pre = '../';
  const foto = w.image ? `<figure class="gd-photo-frame pg-article-photo"><img src="${esc(sciezka(w.image, pre))}" alt="${esc(w.image_alt)}">${w.image_alt ? `<figcaption>${esc(w.image_alt)}</figcaption>` : ''}</figure>` : '';
  const main = `${hero(`<a href="../aktualnosci.html">Aktualności</a> · <time datetime="${w.date}">${dzien(w.date)}</time>`, w.title, w.lead, sciezka(w.image || TLO, pre))}

<section class="hp-section pg-article" aria-label="Treść wpisu">
  <div class="hp-wrap">
    ${foto}
    <div class="pg-prose">
${tresc(w.body, pre)}
    </div>
    <p class="pg-cta-row"><a class="gd-btn gd-btn-secondary" href="../aktualnosci.html">Wszystkie aktualności</a></p>
  </div>
</section>`;
  await writeFile(join(OUT, `${w.adres}.html`), strona({ prefix: pre, tytul: w.title, opis: w.lead || w.title, obraz: w.image, url: `aktualnosci/${w.adres}.html`, main }));
  console.log(`✓ aktualnosci/${w.adres}.html`);
}

// --- lista ---------------------------------------------------------------------
const lista = wpisy.length
  ? `<div class="gd-news-grid">\n${wpisy.map((w) => karta(w, '', 'h2')).join('\n')}\n</div>`
  : '<p>Na razie nie ma tu wpisów. Zajrzyj wkrótce.</p>';
await writeFile(join(root, 'aktualnosci.html'), strona({
  prefix: '', tytul: 'Aktualności', opis: 'Nowości z Grajdołu: bilety, nabory, Grajdołki i wszystko, co dzieje się między festiwalami.', url: 'aktualnosci.html',
  main: `${hero('Aktualności', 'co słychać', 'Bilety, nabory, Grajdołki i wszystko, co dzieje się między festiwalami.', TLO)}

<section class="hp-section" aria-label="Wpisy">
  <div class="hp-wrap">
${lista}
  </div>
</section>`,
}));
console.log('✓ aktualnosci.html');

// --- strona główna -------------------------------------------------------------
const indexPath = join(root, 'index.html');
const index = await readFile(indexPath, 'utf8');
const re = /<!-- @aktualnosci -->[\s\S]*?<!-- \/@aktualnosci -->/;
if (!re.test(index)) {
  console.warn('! index.html: brak znacznika @aktualnosci');
} else {
  const sekcja = wpisy.length ? `<section class="hp-section" aria-labelledby="news-list-h">
  <div class="hp-wrap">
    <header class="gd-section-heading">
      <span class="gd-ornament" aria-hidden="true"></span>
      <div>
        <p class="gd-eyebrow">Aktualności</p>
        <h2 class="gd-heading" id="news-list-h">co słychać</h2>
      </div>
    </header>
    <div class="gd-news-grid">
${wpisy.slice(0, 3).map((w) => karta(w, '')).join('\n')}
    </div>
    <div class="pg-cta-row"><a class="gd-btn gd-btn-secondary" href="aktualnosci.html">Wszystkie aktualności</a></div>
  </div>
</section>` : '';
  await writeFile(indexPath, index.replace(re, `<!-- @aktualnosci -->\n${sekcja}\n<!-- /@aktualnosci -->`));
  console.log(`✓ index.html (${Math.min(3, wpisy.length)} najnowsze)`);
}
