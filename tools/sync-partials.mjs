// Wstawia wspólny nagłówek i stopkę (partials/*.html) do każdej podstrony.
// Uruchom po każdej zmianie menu albo stopki:  node tools/sync-partials.mjs
// Strony zostają zwykłymi plikami HTML – na hosting nic nie trzeba budować.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const parts = {
  header: await readFile(join(root, 'partials/header.html'), 'utf8'),
  footer: await readFile(join(root, 'partials/footer.html'), 'utf8'),
};

const pages = (await readdir(root)).filter((f) => f.endsWith('.html'));
for (const page of pages) {
  const path = join(root, page);
  let html = await readFile(path, 'utf8');
  for (const [name, body] of Object.entries(parts)) {
    let block = body.trim();
    if (name === 'header') {
      // Podświetl bieżącą zakładkę w menu.
      block = block.replace(`<a href="${page}">`, `<a href="${page}" aria-current="page">`);
    }
    const re = new RegExp(`<!-- @${name} -->[\\s\\S]*?<!-- /@${name} -->`);
    if (!re.test(html)) { console.warn(`! ${page}: brak znacznika @${name}`); continue; }
    html = html.replace(re, `<!-- @${name} -->\n${block}\n<!-- /@${name} -->`);
  }
  await writeFile(path, html);
  console.log(`✓ ${page}`);
}
