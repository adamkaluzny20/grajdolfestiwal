// Robi samodzielne kopie stron (CSS i obrazki wklejone do środka) do importu w Figmie.
// Najpierw: powershell -ExecutionPolicy Bypass -File tools/wypal-dla-figmy.ps1 -root . -out <folder>/wypalone
// Potem:    node tools/inline-for-figma.mjs <folder> [szerokość=1440]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const out = resolve(process.argv[2] || join(root, 'figma-export'));
const width = Number(process.argv[3]) || 1440;
const baked = join(out, 'wypalone');
const pages = ['index.html', 'o-festiwalu.html', 'edycja-2027.html', 'poprzednie-edycje.html', 'poznaj-nas.html', 'dzialaj-z-nami.html'];
const mime = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const cache = new Map();

async function fileUri(p) {
  if (!cache.has(p)) cache.set(p, `data:${mime[extname(p)]};base64,${(await readFile(p)).toString('base64')}`);
  return cache.get(p);
}
const dataUri = (rel) => fileUri(join(root, rel.replace(/^\.\.\//, '')));
const bakedUri = async (name) => `url("${await fileUri(join(baked, name + '.png'))}")`;
async function inlineUrls(css) {
  const urls = [...new Set([...css.matchAll(/url\("?(\.\.\/assets\/[^")]+)"?\)/g)].map((m) => m[1]))];
  for (const u of urls) css = css.split(u).join(await dataUri(u));
  return css;
}

// Figma nie obsługuje masek CSS – zamiast nich wypalone PNG w tle (kolory jak na stronie).
const B = Object.fromEntries(await Promise.all(['orn1-oliwka', 'orn1-ciemna', 'orn1-krem', 'orn1-ochra', 'orn9-oliwka', 'orn9-krem',
  'sloje-krem', 'labirynt-oliwka', 'pagorek-ciemny', 'pagorek-jasny', 'pagorek-ochra'].map(async (n) => [n, await bakedUri(n)])));
const noMask = '-webkit-mask: none; mask: none;';
const figmaFixes = `
.gd-ornament { ${noMask} background: ${B['orn1-oliwka']} center / contain no-repeat; }
.gd-ornament-2 { background-image: ${B['orn9-oliwka']}; }
.pg-band .gd-ornament, .hp-orn-l, .hp-orn-r { background-image: ${B['orn1-ciemna']}; }
.hp-orn-bl, .hp-orn-br { background-image: ${B['orn9-krem']}; }
.hp-hero-strip i { ${noMask} background: ${B['orn1-ciemna']} top 24px center / 56px auto repeat-y; }
.pg-hero .hp-hero-strip i { background-image: ${B['orn1-krem']}; }
.gd-footer-strip .gd-strip-fill { ${noMask} background: ${B['orn1-ochra']} top center / 44px auto repeat-y; }
.hp-hero-paper::before { ${noMask} background: ${B['sloje-krem']} center / contain no-repeat; }
.hp-about::before { ${noMask} background: ${B['labirynt-oliwka']} center / contain no-repeat; }
.gd-hills i { ${noMask} }
.gd-hills .h-ciemny { background-image: ${B['pagorek-ciemny']}; }
.gd-hills .h-jasny { background-image: ${B['pagorek-jasny']}; }
.gd-hills .h-ochra { background-image: ${B['pagorek-ochra']}; }
.pg-hero::after { ${noMask} background: ${B['pagorek-ciemny']} center / 100% 100% no-repeat; }
`;

await mkdir(out, { recursive: true });
for (const page of pages) {
  let html = (await readFile(join(root, page), 'utf8')).replace(/<!--[\s\S]*?-->/g, '');
  // arkusze CSS -> <style>
  for (const m of [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g)]) {
    const css = await inlineUrls(await readFile(join(root, m[1]), 'utf8'));
    html = html.replace(m[0], () => `<style>\n${css}\n</style>`);
  }
  // wideo -> kadr (poster) jako zwykły obrazek
  html = html.replace(/<video[^>]*poster="([^"]+)"[^>]*><\/video>/g, '<img src="$1" alt="">');
  // obrazki -> data URI
  for (const m of [...html.matchAll(/src="(assets\/[^"]+)"/g)]) {
    html = html.split(m[0]).join(`src="${await dataUri(m[1])}"`);
  }
  // bez skryptów i zewnętrznych zasobów; licznik i bilety pokazane jak przed startem sprzedaży
  html = html.replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<link rel="preconnect"[^>]*>/g, '')
    .replace(/<link rel="stylesheet" href="https:[^>]*>/g, '')
    .replace(/data-countdown="[^"]*" hidden/, 'data-countdown')
    .replace('<span class="hp-countdown-num" data-countdown-days>…</span>', '<span class="hp-countdown-num" data-countdown-days>257</span>')
    .replace('</head>', `<style>html,body{width:${width}px;margin:0}${figmaFixes}</style>\n</head>`);
  const name = page.replace('.html', `-${width}.html`);
  await writeFile(join(out, name), html);
  console.log(`${name}  ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB`);
}
