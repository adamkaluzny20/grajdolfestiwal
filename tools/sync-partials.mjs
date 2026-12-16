// Wstawia wspólny nagłówek i stopkę (partials/<język>/*.html) do każdej podstrony w każdym języku,
// a do tego: przełącznik języka w nagłówku (do tej samej podstrony w innym języku), menu dostępności
// i znaczniki <link rel="alternate" hreflang> w <head> (wyszukiwarki wiedzą, które strony są tłumaczeniami).
// Uruchom po każdej zmianie menu albo stopki:  node tools/sync-partials.mjs
// Strony zostają zwykłymi plikami HTML – na hosting nic nie trzeba budować.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JEZYKI, AKTYWNE, NAPISY, ADRES, katalogStron, sciezkiDlaJezyka, langHtml } from './jezyki.mjs';
import { menuDostepnosci, GLOWA } from './dostepnosc.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

// adres strony w innym języku, względem bieżącej
const wzgledny = (z, do_, page) => (z.katalog ? '../' : '') + (do_.katalog ? `${do_.katalog}/` : '') + page;
const pelny = (j, page) => `${ADRES}/${j.katalog ? `${j.katalog}/` : ''}${page === 'index.html' ? '' : page}`;

function przelacznik(j, page) {
  const N = NAPISY[j.kod];
  const li = JEZYKI.map((x) => {
    const biezacy = x.kod === j.kod;
    return `        <li><a href="${wzgledny(j, x, page)}" hreflang="${x.kod}" lang="${x.kod}"${biezacy ? ' aria-current="true"' : ''}><span aria-hidden="true">${x.skrot}</span><span class="gd-sr">${x.nazwa}</span></a></li>`;
  }).join('\n');
  return `<nav class="gd-jezyki" aria-label="${N.jezyk}">
      <ul>
${li}
      </ul>
    </nav>`;
}

function alternatywy(page) {
  return [...JEZYKI.map((x) => `<link rel="alternate" hreflang="${x.kod}" href="${pelny(x, page)}">`),
    `<link rel="alternate" hreflang="x-default" href="${pelny(JEZYKI[0], page)}">`].join('\n');
}

for (const j of AKTYWNE) {
  const kat = katalogStron(root, j);
  const parts = {
    header: await readFile(join(root, j.partiale, 'header.html'), 'utf8'),
    footer: await readFile(join(root, j.partiale, 'footer.html'), 'utf8'),
  };
  const pages = (await readdir(kat)).filter((f) => f.endsWith('.html'));
  for (const page of pages) {
    const path = join(kat, page);
    let html = await readFile(path, 'utf8');
    for (const [name, body] of Object.entries(parts)) {
      let block = body.trim();
      if (name === 'header') {
        // Podświetl bieżącą zakładkę w menu.
        block = block.replace(`<a href="${page}">`, `<a href="${page}" aria-current="page">`);
        // Przełącznik języka i menu dostępności: zaraz za głównym menu.
        if (page !== 'styleguide.html') {
          const koniecNav = block.indexOf('</nav>');
          if (koniecNav > 0) block = block.slice(0, koniecNav + 6) + `\n    ${przelacznik(j, page)}\n    ${menuDostepnosci(j)}` + block.slice(koniecNav + 6);
        }
      }
      const re = new RegExp(`<!-- @${name} -->[\\s\\S]*?<!-- /@${name} -->`);
      if (!re.test(html)) { console.warn(`! ${j.katalog ? j.katalog + '/' : ''}${page}: brak znacznika @${name}`); continue; }
      html = html.replace(re, () => `<!-- @${name} -->\n${block}\n<!-- /@${name} -->`);
    }
    if (page !== 'styleguide.html') {
      // hreflang w <head>
      const reAlt = /<!-- @hreflang -->[\s\S]*?<!-- \/@hreflang -->\n?/;
      const alt = `<!-- @hreflang -->\n${alternatywy(page)}\n<!-- /@hreflang -->\n`;
      html = reAlt.test(html) ? html.replace(reAlt, () => alt) : html.replace('</head>', () => `${alt}</head>`);
      // ustawienia dostępności (z localStorage) nakładane jeszcze przed narysowaniem strony
      const reD = /<!-- @dostepnosc -->[\s\S]*?<!-- \/@dostepnosc -->\n?/;
      const dost = `<!-- @dostepnosc -->\n${GLOWA}\n<!-- /@dostepnosc -->\n`;
      html = reD.test(html) ? html.replace(reD, () => dost) : html.replace('</head>', () => `${dost}</head>`);
      html = html.replace(/(<meta property="og:locale" content=")[^"]*(")/, `$1${j.locale}$2`);
      html = langHtml(html, j);
    }
    html = sciezkiDlaJezyka(html, j);
    await writeFile(path, html);
    console.log(`✓ ${j.katalog ? j.katalog + '/' : ''}${page}`);
  }
}
