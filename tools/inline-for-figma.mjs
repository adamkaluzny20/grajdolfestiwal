// Robi samodzielne kopie stron (CSS i obrazki wklejone do środka) do importu w Figmie.
// Użycie: node tools/inline-for-figma.mjs <folder-wyjściowy> [szerokość=1440]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const out = resolve(process.argv[2] || join(root, 'figma-export'));
const width = Number(process.argv[3]) || 1440;
const pages = ['styleguide.html', 'index.html', 'edycja-2027.html', 'o-festiwalu.html', 'poprzednie-edycje.html', 'poznaj-nas.html', 'dzialaj-z-nami.html'];
const mime = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const cache = new Map();

async function dataUri(rel) {
  const p = join(root, rel.replace(/^\.\.\//, ''));
  if (!cache.has(p)) cache.set(p, `data:${mime[extname(p)]};base64,${(await readFile(p)).toString('base64')}`);
  return cache.get(p);
}
async function inlineUrls(css) {
  const urls = [...new Set([...css.matchAll(/url\("?(\.\.\/assets\/[^")]+)"?\)/g)].map((m) => m[1]))];
  for (const u of urls) css = css.split(u).join(await dataUri(u));
  return css;
}

// Figma nie obsługuje masek CSS – ozdobnik podajemy jako gotowe, pokolorowane SVG w tle.
const ornSvg = await readFile(join(root, 'assets/img/ornament.svg'), 'utf8');
const orn = (color) => `url("data:image/svg+xml;base64,${Buffer.from(ornSvg.replaceAll('#43283a', color)).toString('base64')}")`;
const figmaFixes = `
.hp-hero-strip i, .gd-footer-strip .gd-strip-fill, .sg-orn-strip i { -webkit-mask: none; mask: none; background: ${orn('#d8d03e')} top center / 100% auto repeat-y; }
.gd-ornament { -webkit-mask: none; mask: none; background: ${orn('#8e8a5f')} center / contain no-repeat; }
.pg-band .gd-ornament { background-image: ${orn('#d8d03e')}; }
`;

await mkdir(out, { recursive: true });
for (const page of pages) {
  let html = (await readFile(join(root, page), 'utf8')).replace(/<!--[\s\S]*?-->/g, '');
  // arkusze CSS -> <style>
  for (const m of [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g)]) {
    const css = await inlineUrls(await readFile(join(root, m[1]), 'utf8'));
    html = html.replace(m[0], () => `<style>\n${css}\n</style>`);
  }
  // obrazki -> data URI
  for (const m of [...html.matchAll(/src="(assets\/[^"]+)"/g)]) {
    html = html.split(m[0]).join(`src="${await dataUri(m[1])}"`);
  }
  // bez skryptów i zewnętrznych zasobów; licznik pokazany z przykładową liczbą
  html = html.replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<link rel="preconnect"[^>]*>/g, '')
    .replace(/<link rel="stylesheet" href="https:[^>]*>/g, '')
    .replace(/data-countdown="[^"]*" hidden/, 'data-countdown')
    .replace('<span class="hp-countdown-num" data-countdown-days>…</span>', '<span class="hp-countdown-num" data-countdown-days>270</span>')
    .replace('</head>', `<style>html,body{width:${width}px;margin:0}${figmaFixes}</style>\n</head>`);
  const name = page.replace('.html', `-${width}.html`);
  await writeFile(join(out, name), html);
  console.log(`${name}  ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB`);
}
