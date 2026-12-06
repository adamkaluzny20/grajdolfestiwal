// Buduje galerię (galeria.html, między znacznikami <!-- @galeria -->) z:
//   - content/strony/galeria.json            → edycje: rok, opis, aftermovie (edytowane w panelu),
//   - assets/img/galeria/<rok>/galeria.json  → lista zdjęć edycji (NN.webp + NN-m.webp, wymiary, opis).
// Uruchamia go GitHub Action po każdym zapisie w panelu. Ręcznie: node tools/build-galeria.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const czytajJson = async (p, zapas) => { try { return JSON.parse(await readFile(join(root, p), 'utf8')); } catch { return zapas; } };
// ID filmu z linku YouTube (watch?v=, youtu.be/, shorts/, embed/) albo samo ID.
function idYouTube(link) {
  const s = String(link || '').trim();
  const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/);
  return m ? m[1] : '';
}

const tresc = await czytajJson('content/strony/galeria.json', {});
const edycje = (tresc.edycje || []).filter((e) => e && e.rok);
const KANAL = 'https://www.youtube.com/@grajdofestiwal1336';

function film(f, plakat) {
  const id = idYouTube(f.link);
  if (!id) return '';
  const tytul = f.tytul || 'Aftermovie';
  return `      <figure class="gd-film">
        <a class="gd-film-start" href="https://www.youtube.com/watch?v=${id}" data-yt="${id}" data-tytul="${esc(tytul)}">
          ${plakat ? `<img src="${esc(plakat)}" alt="" loading="lazy">` : ''}
          <span class="gd-film-play" aria-hidden="true"></span>
          <span class="gd-sr">Odtwórz film: </span><span class="gd-film-tytul">${esc(tytul)}</span>
        </a>
        <figcaption>Film z YouTube – odtworzy się po kliknięciu.</figcaption>
      </figure>`;
}

const sekcje = [];
for (const [i, e] of edycje.entries()) {
  const rok = esc(e.rok);
  const zdj = await czytajJson(`assets/img/galeria/${e.rok}/galeria.json`, []);
  const baza = `assets/img/galeria/${e.rok}/`;
  const plakat = zdj.length ? `${baza}${zdj[0].plik}.webp` : '';
  const filmy = (e.filmy || []).map((f) => film(f, plakat)).filter(Boolean);
  const poprz = edycje[i - 1], nast = edycje[i + 1];
  const meta = [e.kiedy, e.miejsce].filter(Boolean).map(esc).join(' · ');
  const siatka = zdj.length
    ? `    <ul class="gd-zdjecia" aria-label="Zdjęcia z ${rok} roku (${zdj.length})">
${zdj.map((z, n) => `      <li><a href="${baza}${esc(z.plik)}.webp" data-lightbox="${rok}" data-w="${z.w}" data-h="${z.h}"><img src="${baza}${esc(z.plik)}-m.webp" alt="${esc(z.alt)}" width="${Math.round(640 * Math.min(1, z.w / Math.max(z.w, z.h)) )}" height="${Math.round(640 * Math.min(1, z.h / Math.max(z.w, z.h)))}" loading="${n < 6 ? 'eager' : 'lazy'}" decoding="async"></a></li>`).join('\n')}
    </ul>`
    : `    <p class="gd-zdjecia-brak">Zdjęcia z tej edycji wkrótce.</p>`;
  sekcje.push(`  <section class="gd-edycja" id="edycja-${rok}" aria-labelledby="edycja-${rok}-h">
    <header class="gd-edycja-head">
      <div class="gd-section-heading">
        <span class="gd-ornament" aria-hidden="true"></span>
        <div>
          <p class="gd-eyebrow">${esc(e.numer)}</p>
          <h2 class="gd-heading" id="edycja-${rok}-h">grajdół ${rok}</h2>
          ${meta ? `<p class="gd-edycja-meta">${meta}</p>` : ''}
          ${e.opis ? `<p class="gd-lead">${esc(e.opis)}</p>` : ''}
          ${e.sklad ? `<p class="gd-edycja-sklad">${esc(e.sklad)}</p>` : ''}
        </div>
      </div>
      ${zdj.length ? `<p class="gd-edycja-licznik"><strong>${zdj.length}</strong> zdjęć${filmy.length ? ` · <strong>${filmy.length}</strong> ${filmy.length === 1 ? 'film' : 'filmy'}` : ''}</p>` : ''}
    </header>
${filmy.length ? `    <div class="gd-filmy">\n${filmy.join('\n')}\n    </div>` : `    <p class="gd-filmy-brak">Aftermovie z tej edycji nie ma na naszym kanale – <a class="gd-link" href="${KANAL}">zobacz inne filmy na YouTube</a>.</p>`}
${siatka}
    <nav class="gd-edycja-dalej" aria-label="Inne edycje">
      ${poprz ? `<a class="gd-btn gd-btn-secondary" href="#edycja-${esc(poprz.rok)}" data-edycja="${esc(poprz.rok)}"><span aria-hidden="true">←</span> ${esc(poprz.rok)}</a>` : '<span></span>'}
      ${nast ? `<a class="gd-btn gd-btn-secondary" href="#edycja-${esc(nast.rok)}" data-edycja="${esc(nast.rok)}">${esc(nast.rok)} <span aria-hidden="true">→</span></a>` : '<span></span>'}
    </nav>
  </section>`);
}

const przelacznik = `  <nav class="gd-edycje-nav" aria-label="Wybierz edycję">
    <ul>
${edycje.map((e) => `      <li><a href="#edycja-${esc(e.rok)}" data-edycja="${esc(e.rok)}"><span class="gd-edycje-rok">${esc(e.rok)}</span><span class="gd-edycje-nr">${esc(e.numer)}</span></a></li>`).join('\n')}
    </ul>
  </nav>`;

const blok = `<div class="gd-galeria" data-galeria>
${sekcje.join('\n')}
</div>
<dialog class="gd-lightbox" aria-label="Powiększone zdjęcie">
  <figure class="gd-lightbox-in">
    <img alt="">
    <figcaption><span class="gd-lightbox-opis"></span> <span class="gd-lightbox-nr"></span></figcaption>
  </figure>
  <button class="gd-lightbox-x" type="button" aria-label="Zamknij">×</button>
  <button class="gd-lightbox-wstecz" type="button" aria-label="Poprzednie zdjęcie"><span aria-hidden="true">←</span></button>
  <button class="gd-lightbox-dalej" type="button" aria-label="Następne zdjęcie"><span aria-hidden="true">→</span></button>
</dialog>`;

const sciezka = join(root, 'galeria.html');
const html = await readFile(sciezka, 'utf8');
const re = /<!-- @galeria -->[\s\S]*?<!-- \/@galeria -->/;
if (!re.test(html)) { console.warn('! galeria.html: brak znacznika @galeria'); process.exit(0); }
// Przełącznik edycji stoi w hero (na filmie, w pierwszym ekranie) – osobny znacznik @galeria-nav.
const reNav = /<!-- @galeria-nav -->[\s\S]*?<!-- \/@galeria-nav -->/;
let nowy = html.replace(re, `<!-- @galeria -->\n${blok}\n<!-- /@galeria -->`);
if (reNav.test(nowy)) nowy = nowy.replace(reNav, `<!-- @galeria-nav -->\n${przelacznik}\n  <!-- /@galeria-nav -->`);
else console.warn('! galeria.html: brak znacznika @galeria-nav');
await writeFile(sciezka, nowy);
console.log(`✓ galeria.html – edycje: ${edycje.length}`);
