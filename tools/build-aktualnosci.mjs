// Buduje aktualności z wpisów dodanych w Pages CMS (content/aktualnosci/*.json, content/en|uk/aktualnosci/*.json) – tylko na stronie
// głównej (osobnej podstrony nie ma): sekcja „co słychać” z kartami i okienkami z pełną treścią,
// między znacznikami <!-- @aktualnosci --> w index.html.
// Uruchamia go GitHub Action po każdym zapisie w panelu. Ręcznie: node tools/build-aktualnosci.mjs
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { obraz, sprzataj } from './obrazy.mjs';
import { JEZYKI, AKTYWNE, NAPISY, katalogStron, sciezkiDlaJezyka } from './jezyki.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
// bieżący język (pętla niżej) – każdy język ma własne wpisy w content/<język>/aktualnosci
let T = NAPISY.pl;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dzien = (d) => { const [y, m, dd] = String(d).slice(0, 10).split('-').map(Number); return y && m && dd ? T.data(dd, m, y, T.miesiace) : ''; };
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

// wymiary zdjęcia (jeśli znane) – przeglądarka rezerwuje miejsce, strona nie skacze przy ładowaniu
const wym = (v) => (v && v.w ? ` width="${v.w}" height="${v.h}"` : '');
const wariant = (f, szer) => (f.warianty && f.warianty[szer]) || f;

// --- wpisy ---------------------------------------------------------------
async function wczytaj(SRC) {
const pliki = (await readdir(SRC).catch(() => [])).filter((f) => f.endsWith('.json'));
const wpisy = [];
for (const f of pliki) {
  let w;
  try { w = JSON.parse(await readFile(join(SRC, f), 'utf8')); } catch (e) { console.warn(`! ${f}: zły plik (${e.message})`); continue; }
  if (w.published === false || !w.title) continue;
  const adres = f.replace(/\.json$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
  // zdjęcie z panelu → lekkie webp: 800 px na karcie, 1600 px w okienku z pełnym wpisem
  const foto = w.image ? await obraz(w.image, { folder: 'aktualnosci', szerokosci: [1600, 800] }) : null;
  wpisy.push({ ...w, foto, adres, date: String(w.date || f.slice(0, 10)).slice(0, 10) });
}
wpisy.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
return wpisy;
}

// --- strona główna: aktualności schowane w sekcji „co słychać” ------------------
// Bez osobnej podstrony: 3 najnowsze karty, starsze pod „Starsze wpisy”, a pełna treść
// każdego wpisu w okienku (<dialog id="wpis-…">), które otwiera js/main.js.
// Link do wpisu: index.html#wpis-<adres> (stare adresy aktualnosci/… przekierowuje .htaccess).
// Bez JS link #wpis-… pokazuje wpis pod sekcją (CSS :target).
function karta(w) {
  const href = `#wpis-${w.adres}`;
  const m = w.foto && wariant(w.foto, 800);
  const img = m ? `<a class="gd-news-card-img" href="${href}" tabindex="-1" aria-hidden="true"><img src="${esc(sciezka(m.src, ''))}" alt=""${wym(m)} loading="lazy"></a>` : '';
  return `<article class="gd-news-card">
  ${img}
  <div class="gd-news-card-body">
    <p class="gd-news-card-date"><time datetime="${w.date}">${dzien(w.date)}</time></p>
    <h3><a href="${href}" data-wpis>${esc(w.title)}</a></h3>
    ${w.lead ? `<p>${esc(w.lead)}</p>` : ''}
    <a class="gd-link gd-news-card-wiecej" href="${href}" data-wpis aria-hidden="true" tabindex="-1">${T.czytaj} <span aria-hidden="true">→</span></a>
  </div>
</article>`;
}

function okno(w) {
  const d = w.foto && wariant(w.foto, 1600);
  const foto = d ? `<figure class="gd-wpis-foto"><img src="${esc(sciezka(d.src, ''))}" alt="${esc(w.image_alt)}"${wym(d)} loading="lazy"></figure>` : '';
  return `<dialog class="gd-wpis" id="wpis-${w.adres}" aria-labelledby="wpis-${w.adres}-h">
  <div class="gd-wpis-in">
    <form method="dialog" class="gd-wpis-zamknij-form"><button class="gd-wpis-zamknij" type="submit" aria-label="${T.zamknijWpis}">×</button></form>
    <p class="gd-eyebrow">${T.aktualnosci} · <time datetime="${w.date}">${dzien(w.date)}</time></p>
    <h2 class="gd-wpis-h" id="wpis-${w.adres}-h">${esc(w.title)}</h2>
    ${w.lead ? `<p class="gd-wpis-lead">${esc(w.lead)}</p>` : ''}
    ${foto}
    <div class="pg-prose">
${tresc(w.body, '')}
    </div>
  </div>
</dialog>`;
}

for (const j of AKTYWNE) {
T = NAPISY[j.kod];
const wpisy = await wczytaj(join(root, j.tresci, 'aktualnosci'));
const nazwa = `${j.katalog ? j.katalog + '/' : ''}index.html`;
const indexPath = join(katalogStron(root, j), 'index.html');
const index = await readFile(indexPath, 'utf8');
const re = /<!-- @aktualnosci -->[\s\S]*?<!-- \/@aktualnosci -->/;
if (!re.test(index)) {
  console.warn(`! ${nazwa}: brak znacznika @aktualnosci`);
} else {
  const nowe = wpisy.slice(0, 3), starsze = wpisy.slice(3);
  const sekcja = wpisy.length ? `<section class="hp-section" id="aktualnosci" aria-labelledby="news-list-h" data-zaslona>
  <div class="hp-wrap">
    <header class="gd-section-heading">
      <span class="gd-ornament" aria-hidden="true"></span>
      <div>
        <p class="gd-eyebrow">${T.aktualnosci}</p>
        <h2 class="gd-heading" id="news-list-h">${T.coSlychac}</h2>
      </div>
    </header>
    <div class="gd-news-grid">
${nowe.map(karta).join('\n')}
    </div>
${starsze.length ? `    <details class="gd-starsze">
      <summary class="gd-btn gd-btn-secondary">${T.starsze(starsze.length)}</summary>
      <div class="gd-news-grid">
${starsze.map(karta).join('\n')}
      </div>
    </details>
` : ''}  </div>
${wpisy.map(okno).join('\n')}
</section>` : '';
  await writeFile(indexPath, index.replace(re, () => sciezkiDlaJezyka(`<!-- @aktualnosci -->\n${sekcja}\n<!-- /@aktualnosci -->`, j)));
  console.log(`✓ ${nazwa} – aktualności: ${wpisy.length}`);
}
}
// sprzątanie nieużywanych zdjęć tylko po pełnym przebiegu (wszystkie języki)
if (AKTYWNE.length === JEZYKI.length) await sprzataj('aktualnosci');
