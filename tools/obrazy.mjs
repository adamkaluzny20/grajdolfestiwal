// Zdjęcia i filmy z panelu Pages CMS → ścieżki do wstawienia w HTML.
// Zdjęcia wgrane w panelu (dowolny jpg/png/webp, nawet prosto z aparatu) zamieniamy na lekkie webp
// w kilku szerokościach w assets/img/_auto/<folder>/. Robi to ffmpeg (na serwerze GitHuba jest
// w systemie; lokalnie wskaż go zmienną FFMPEG albo dodaj do PATH). Bez ffmpeg zostaje oryginał.
// Nazwa pliku to skrót z zawartości oryginału, więc ten sam plik nie jest przeliczany drugi raz,
// a nieużywane już wersje są sprzątane na koniec (sprzataj).
import { readFile, mkdir, readdir, unlink, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { join, resolve, basename, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
export const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FFPROBE = process.env.FFPROBE || (process.env.FFMPEG ? join(dirname(process.env.FFMPEG), basename(process.env.FFMPEG).replace(/ffmpeg/i, 'ffprobe')) : 'ffprobe');

let maFfmpeg;
async function ffmpegDostepny() {
  if (maFfmpeg === undefined) {
    try { await run(FFMPEG, ['-hide_banner', '-version']); await run(FFPROBE, ['-version']); maFfmpeg = true; }
    catch { maFfmpeg = false; console.warn('! brak ffmpeg/ffprobe – zdjęcia zostają w oryginale (bez zmniejszania)'); }
  }
  return maFfmpeg;
}

// Ścieżka z panelu („/assets/media/zdjecia/x.jpg”) → względna („assets/media/zdjecia/x.jpg”). Linki http zostają.
export const sciezka = (v) => {
  const s = String(v ?? '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return s.replace(/^\.?\/+/, '');
};

async function wymiary(plik) {
  const { stdout } = await run(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', plik]);
  const [w, h] = stdout.trim().split(',').map(Number);
  return { w, h };
}

const uzyte = new Map(); // folder → Set nazw plików użytych w tym przebiegu

/**
 * Zdjęcie z panelu → { src, w, h, warianty: { [szer]: {src,w,h} } }.
 * szerokosci: np. [2000] dla tła sekcji, [1600, 640] dla galerii (duże + miniatura).
 * Gdy pliku nie ma albo brak ffmpeg – zwraca oryginał (src) bez wymiarów.
 */
export async function obraz(wartosc, { folder = 'strony', szerokosci = [2000] } = {}) {
  const src = sciezka(wartosc);
  if (!src || /^https?:/i.test(src)) return src ? { src, warianty: {} } : null;
  const pelna = join(root, src);
  if (!existsSync(pelna)) { console.warn(`! brak pliku ${src}`); return { src, warianty: {} }; }
  if (!(await ffmpegDostepny())) return { src, warianty: {} };

  const hash = createHash('sha1').update(await readFile(pelna)).digest('hex').slice(0, 10);
  const nazwa = basename(src, extname(src)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'zdjecie';
  const katalog = join(root, 'assets/img/_auto', folder);
  await mkdir(katalog, { recursive: true });
  if (!uzyte.has(folder)) uzyte.set(folder, new Set());

  const org = await wymiary(pelna);
  const warianty = {};
  for (const szer of szerokosci) {
    const cel = Math.min(szer, org.w);
    // webp, który już jest nie większy niż trzeba (np. galeria z poprzednich edycji) – bierzemy bez ponownej kompresji
    if (/.webp$/i.test(src) && org.w <= szer) { warianty[szer] = { src, w: org.w, h: org.h }; continue; }
    const plik = `${nazwa}-${hash}-${szer}.webp`;
    const docel = join(katalog, plik);
    if (!existsSync(docel)) {
      await run(FFMPEG, ['-v', 'error', '-y', '-i', pelna, '-vf', `scale=${cel}:-2:flags=lanczos`, '-frames:v', '1',
        '-c:v', 'libwebp', '-quality', szer <= 800 ? '72' : '80', '-compression_level', '6', docel]);
    }
    uzyte.get(folder).add(plik);
    const h = Math.round(org.h * (cel / org.w));
    warianty[szer] = { src: `assets/img/_auto/${folder}/${plik}`, w: cel, h };
  }
  const duzy = warianty[Math.max(...szerokosci)];
  return { ...duzy, warianty };
}

// Usuwa z assets/img/_auto/<folder>/ wersje, których ten przebieg nie użył (np. po podmianie zdjęcia w panelu).
export async function sprzataj(folder) {
  if (!(await ffmpegDostepny())) return;
  const zbior = uzyte.get(folder) || new Set();
  const katalog = join(root, 'assets/img/_auto', folder);
  let pliki = [];
  try { pliki = await readdir(katalog); } catch { return; }
  for (const p of pliki) if (!zbior.has(p) && (await stat(join(katalog, p))).isFile()) await unlink(join(katalog, p));
}
