// Robi samodzielne kopie stron (CSS i obrazki wklejone do środka) do importu w Figmie.
// Najpierw: powershell -ExecutionPolicy Bypass -File tools/wypal-dla-figmy.ps1 -root . -out <folder>/wypalone
// Potem:    node tools/inline-for-figma.mjs <folder> [szerokość=1440] [--lorem]
//   --lorem  podmienia tekst opisowy (akapity, leady, opisy kart) na lorem ipsum; nagłówki, menu i przyciski zostają
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const out = resolve(process.argv[2] || join(root, 'figma-export'));
const width = Number(process.argv[3]) || 1440;
const lorem = process.argv.includes("--lorem");
const height = width < 720 ? 812 : 900;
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
// Konwerter Figmy nie zna docelowego ekranu: zapytania o szerokość rozstrzygamy z góry, a vw/vh zamieniamy na px.
function forWidth(css) {
  return css
    .replace(/@media \(max-width: (\d+)px\)/g, (m, n) => (width <= Number(n) ? '@media all' : '@media not all'))
    .replace(/(-?\d*\.?\d+)vw\b/g, (m, n) => `${+(Number(n) * width / 100).toFixed(2)}px`)
    .replace(/(-?\d*\.?\d+)vh\b/g, (m, n) => `${+(Number(n) * height / 100).toFixed(2)}px`);
}

// Lorem ipsum o długości zbliżonej do oryginału
const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';
function loremOf(len) {
  let t = '';
  while (t.length < len) t += (t ? ' ' : '') + LOREM;
  t = t.slice(0, Math.max(len, 12)).replace(/[\s,]+\S*$/, '');
  return t.replace(/[,.\s]+$/, '') + '.';
}
const visible = (h) => h.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, 'x').replace(/\s+/g, ' ').trim();
// Opisowe akapity: bez klasy albo z klasą leadu/opisu. Akapit będący samym linkiem (CTA) zostaje.
const TEXT_P = /^(|gd-lead|hp-hero-lead|pg-note|pg-lineup|gd-event-meta)$/;
function toLorem(html) {
  const main = html.indexOf('<main');
  const end = html.indexOf('</main>');
  if (main < 0 || end < 0) return html;
  let body = html.slice(main, end);
  body = body.replace(/<p((?:\s[^>]*)?)>([\s\S]*?)<\/p>/g, (m, attrs, inner) => {
    const cls = (attrs.match(/class="([^"]*)"/) || [, ''])[1];
    if (!TEXT_P.test(cls)) return m;
    if (/^\s*<a\b[^>]*>[\s\S]*<\/a>\s*$/.test(inner)) return m;
    const t = visible(inner);
    return t.length < 3 ? m : `<p${attrs}>${loremOf(t.length)}</p>`;
  });
  // punkty list w treści: same zdania, bez linków i nagłówków
  body = body.replace(/<li>([^<]{25,})<\/li>/g, (m, inner) => `<li>${loremOf(visible(inner).length)}</li>`);
  return html.slice(0, main) + body + html.slice(end);
}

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
.figma-wideo { position: absolute; top: 14px; right: 14px; z-index: 3; padding: 5px 10px; border-radius: 999px;
  background: rgba(20, 12, 20, .78); color: #f6ecd6; font: 600 12px/1.2 system-ui, sans-serif; letter-spacing: .02em; }
`;

await mkdir(out, { recursive: true });
for (const page of pages) {
  let html = (await readFile(join(root, page), 'utf8')).replace(/<!--[\s\S]*?-->/g, '');
  // arkusze CSS -> <style>
  for (const m of [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g)]) {
    const css = forWidth(await inlineUrls(await readFile(join(root, m[1]), 'utf8')));
    html = html.replace(m[0], () => `<style>\n${css}\n</style>`);
  }
  if (lorem) html = toLorem(html);
  // wideo -> klatka z tej wersji filmu, którą strona gra przy tej szerokości (pozioma/pionowa) + etykieta
  html = html.replace(/<video[^>]*data-src="([^"]+)"[^>]*data-src-m="([^"]+)"[^>]*><\/video>/g, (m, src, srcM) => {
    const film = width <= 720 ? srcM : src;
    return `<img src="${film.replace(/\.mp4$/, '.jpg')}" alt=""><span class="figma-wideo">▶ wideo w tle · ${film.split('/').pop()}</span>`;
  });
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
  const name = page.replace('.html', `-${width}${lorem ? '-lorem' : ''}.html`);
  await writeFile(join(out, name), html);
  console.log(`${name}  ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB`);
}
