// Mini serwer do podglądu strony lokalnie: node tools/serve.mjs [--pobieraj]
//   --pobieraj  co 20 sekund pobiera z GitHuba zmiany zapisane w panelu Pages CMS (bieżąca gałąź),
//               żeby podgląd pokazywał aktualne teksty. Pomija pobieranie, gdy w plikach są
//               niezapisane zmiany albo gałąź ma własne niewypchnięte commity (wtedy trzeba scalić ręcznie).
// Tylko do pracy na komputerze – nie wgrywać na hosting.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const port = Number(process.env.PORT) || 8080;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
};

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (path.endsWith('/')) path += 'index.html';
  const file = normalize(join(root, path));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Nie ma takiego pliku');
  }
}).listen(port, '127.0.0.1', () => console.log(`Podgląd: http://localhost:${port}`));

// --- pobieranie zmian z panelu ------------------------------------------------------
if (process.argv.includes('--pobieraj')) {
  const git = async (...a) => (await promisify(execFile)('git', a, { cwd: root })).stdout.trim();
  const czyPotomek = (a, b) => git('merge-base', '--is-ancestor', a, b).then(() => true, () => false);
  async function pobierz() {
    try {
      await git('fetch', '-q', 'origin');
      const head = await git('rev-parse', 'HEAD');
      const zdalna = `origin/${await git('rev-parse', '--abbrev-ref', 'HEAD')}`;
      const main = await git('rev-parse', zdalna);
      if (head === main || await czyPotomek(main, head)) return; // nic nowego
      if (await git('status', '--porcelain', '--untracked-files=no')) {
        console.log('Są nowe zmiany z panelu, ale w plikach są niezapisane zmiany – pomijam pobieranie.');
        return;
      }
      if (!(await czyPotomek(head, main))) {
        console.log('Są nowe zmiany z panelu, ale ta gałąź ma własne commity – trzeba je scalić ręcznie.');
        return;
      }
      await git('merge', '-q', '--ff-only', zdalna);
      console.log(`${new Date().toLocaleTimeString('pl-PL')} pobrano zmiany z panelu: ${await git('log', '-1', '--format=%s', zdalna)}`);
    } catch (e) {
      console.log(`Nie udało się pobrać zmian: ${e.message.split('\n')[0]}`);
    }
  }
  pobierz();
  setInterval(pobierz, 20_000);
}
