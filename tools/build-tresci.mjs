// Wstawia teksty z panelu Pages CMS do stron:
//   - content/strony/<strona>.json → elementy z atrybutem data-cms="sekcja.pole" w <strona>.html,
//     listy (kalendarium, FAQ) w kontenerach z data-cms-lista, a tytuł i opisy strony do <head>;
//   - content/bilety.json → blok przełącznika w js/sprzedaz.js i lista biletów bez JS (data-sprzedaz-lista).
// Uruchamia go GitHub Action po każdym zapisie w panelu. Ręcznie: node tools/build-tresci.mjs
//
// Nowe pole: dodaj data-cms="sekcja.pole" w HTML, wartość w content/strony/<strona>.json i opis pola w .pages.yml.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { obraz, sprzataj, sciezka } from './obrazy.mjs';
import { JEZYKI, AKTYWNE, NAPISY, katalogStron, czyStrona, sciezkiDlaJezyka } from './jezyki.mjs';

// bieżący język (pętla na dole): napisy wstawiane przez szablony list
let T = NAPISY.pl;

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
const get = (o, path) => path.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
// HTML z edytora (pola „Treść”, odpowiedzi FAQ); zwykły tekst – nawet z nawiasami <> – zawsze jest escapowany.
const czyHtml = (s) => /<\/?(p|a|strong|em|b|i|u|s|br|span|ul|ol|li|h[1-6]|blockquote)(\s[^>]*)?\/?>/i.test(s);
let ostrzezenia = 0;
const uwaga = (m) => { ostrzezenia++; console.warn(`! ${m}`); };

// Treść z edytora: bez skryptów i zdarzeń, linki w stylu strony.
function bezpieczny(html) {
  let h = String(html)
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\shref="\s*javascript:[^"]*"/gi, ' href="#"')
    .replace(/<a (?![^>]*\bclass=)/g, '<a class="gd-link" ');
  // edytor zapisuje wszystko w jednej linii – bloki w osobnych liniach czyta się łatwiej
  if (!h.includes('\n')) h = h.replace(/<\/(p|h3|h4|ul|ol|blockquote)>(?=<)/g, '</$1>\n');
  return h;
}
// W akapicie, nagłówku czy pytaniu nie może być drugiego akapitu: zdejmujemy <p>, kolejne łączymy <br>.
const wJednejLinii = (h) => h.trim().replace(/^<p>/, '').replace(/<\/p>$/, '').replace(/<\/p>\s*<p>/g, '<br>');

// Koniec elementu otwartego w `start` (liczy zagnieżdżone elementy o tej samej nazwie).
function zakres(html, start) {
  const otw = html.slice(start).match(/^<([a-zA-Z0-9]+)[^>]*>/);
  const tag = otw[1].toLowerCase(), openEnd = start + otw[0].length;
  const re = new RegExp(`<(/?)${tag}(?=[\\s>/])[^>]*>`, 'gi');
  re.lastIndex = openEnd;
  let glebokosc = 1, m;
  while ((m = re.exec(html))) {
    glebokosc += m[1] ? -1 : 1;
    if (glebokosc === 0) return { tag, openEnd, closeStart: m.index };
  }
  throw new Error(`nie zamknięty <${tag}> @${start}`);
}
// Końce linii jak w pliku (na Windowsie git zamienia je na CRLF).
const jakPlik = (stary, nowy) => (stary.includes('\r\n') ? nowy.replace(/\r?\n/g, '\r\n') : nowy.replace(/\r\n/g, '\n'));
// Teksty z panelu i z plików JSON zawsze z samym \n (inaczej na serwerze GitHuba w HTML zostają znaki \r).
const bezCR = (k, v) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n') : v);
const wciecie = (html, pos) => html.slice(html.lastIndexOf('\n', pos) + 1, pos).match(/^\s*/)[0];

// --- szablony list ------------------------------------------------------------
const STATUSY = { nadchodzace: 'Nadchodzące', trwa: 'Trwa', zakonczone: 'Zakończone' };
const PINEZKA = '<svg class="gd-wyd-pin" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>';
const LISTY = {
  faq: (items, i) => items.map((f) =>
    `${i}<details class="gd-faq"><summary>${esc(f.pytanie)}</summary>${blok(f.odpowiedz)}</details>`).join('\n'),
  // dokumenty: plik PDF z panelu i/lub podstrona; bez obu – znacznik „wkrótce”
  dokumenty: (items, i) => items.map((d) => {
    const plik = d.plik ? sciezka(d.plik) : '';
    let mb = '';
    if (plik) { try { const kb = statSync(join(root, plik)).size / 1024; mb = ` (${kb < 1000 ? `${Math.max(1, Math.round(kb))} KB` : `${(kb / 1024).toFixed(1)} MB`})`; } catch { uwaga(`dokumenty: nie ma pliku ${plik}`); } }
    const linki = [
      d.strona ? `<a class="gd-btn gd-btn-band gd-btn-maly" href="${escAttr(d.strona)}">${T.czytajDok}<span class="gd-sr">: ${esc(d.nazwa)}</span></a>` : '',
      plik ? `<a class="gd-btn gd-btn-primary gd-btn-maly" href="${escAttr(plik)}" download>${T.pobierzPdf}${mb}<span class="gd-sr">: ${esc(d.nazwa)}</span></a>` : '',
    ].filter(Boolean).join(' ');
    return `${i}<li${d.kotwica ? ` id="${escAttr(d.kotwica)}"` : ''}>
${i}  <div><h2>${esc(d.nazwa)}</h2>${d.opis ? `<p>${esc(d.opis)}</p>` : ''}</div>
${i}  <div class="gd-dok-linki">${linki || `<span class="gd-tag">${T.wkrotce}</span>`}</div>
${i}</li>`;
  }).join('\n'),
  // karta: data, tytuł, opis, stopka z miejscem i „Zobacz →” (status tylko jako klasa is-…)
  kalendarium: (items, i) => items.map((e) => {
    const st = STATUSY[e.status] ? e.status : 'nadchodzace';
    // link „bilety” = przycisk „Kup bilet” do ekobiletu (adres wstawia bilety() niżej)
    const klasa = `gd-btn ${st === 'zakonczone' ? 'gd-btn-secondary' : 'gd-btn-primary'} gd-btn-maly`;
    const cta = !e.link ? ''
      : e.link.trim() === 'bilety' ? `<a class="${klasa}" href="#" data-sprzedaz-przycisk>${T.kupBilet}</a>`
      : `<a class="${klasa}" href="${escAttr(e.link)}">${T.zobacz} <span aria-hidden="true">→</span></a>`;
    return `${i}<li class="gd-wyd is-${st}">
${i}  <div class="gd-wyd-top">
${i}    <p class="gd-wyd-data">${esc(e.data)}</p>
${i}  </div>
${i}  <h3 class="gd-wyd-tytul">${esc(e.tytul)}</h3>
${e.opis ? `${i}  <p class="gd-wyd-opis">${esc(e.opis)}</p>\n` : ''}${i}  <div class="gd-wyd-stopka">
${i}    <p class="gd-wyd-miejsce">${e.miejsce ? `${PINEZKA}<span>${esc(e.miejsce)}</span>` : ''}</p>
${cta ? `${i}    ${cta}\n` : ''}${i}  </div>
${i}</li>`;
  }).join('\n'),
};
// Odpowiedź z edytora: jeden akapit → <p>…</p>, kilka → jak w edytorze.
function blok(v) {
  const s = String(v ?? '');
  if (!czyHtml(s)) return `<p>${esc(s)}</p>`;
  const h = bezpieczny(s).trim();
  const akapity = (h.match(/<p[\s>]/g) || []).length;
  if (akapity === 0) return `<p>${h}</p>`;
  return akapity === 1 && /^<p>[\s\S]*<\/p>$/.test(h) ? h : h.replace(/\n/g, '');
}

// --- strony ------------------------------------------------------------------------
let odlozone = [];
function wypelnij(html, dane, strona) {
  // od końca, żeby pozycje się nie przesuwały
  const miejsca = [...html.matchAll(/<[a-zA-Z0-9]+(?:\s[^>]*?)?\sdata-cms(-lista)?="([^"]+)"[^>]*>/g)].reverse();
  for (const m of miejsca) {
    const [otwarcie, lista, klucz] = m;
    const v = get(dane, klucz);
    if (v === undefined) { uwaga(`${strona}: brak „${klucz}” w content/strony/${strona}.json`); continue; }
    const { tag, openEnd, closeStart } = zakres(html, m.index);
    let nowyOtw = otwarcie, srodek;
    if (lista) {
      const i = wciecie(html, m.index);
      const rodzaj = klucz.split('.').pop();
      // listę zdjęć wstawia potem media() (zdjęcia trzeba najpierw przeliczyć, a to trwa)
      if (rodzaj === 'zdjecia' || rodzaj === 'projekty') { odlozone.push({ klucz, v, i }); srodek = `\n${i}  <!--zdjecia:${klucz}-->\n${i}`; }
      else srodek = `\n${LISTY[rodzaj](v || [], i + '  ')}\n${i}`;
    } else if (v && typeof v === 'object') { // przycisk: napis + link
      srodek = esc(v.tekst);
      if (v.link) nowyOtw = otwarcie.replace(/\shref="[^"]*"/, ` href="${escAttr(v.link)}"`);
    } else if (czyHtml(String(v))) {
      srodek = tag === 'div' ? bezpieczny(v) : wJednejLinii(bezpieczny(v));
    } else {
      srodek = esc(v);
    }
    html = html.slice(0, m.index) + nowyOtw + srodek + html.slice(closeStart);
  }
  // tytuł i opisy w <head>
  const s = dane.strona || {};
  const podmien = (re, wartosc) => { if (wartosc != null) html = html.replace(re, (all, a, b) => `${a}${escAttr(wartosc)}${b}`); };
  podmien(/(<title>)[^<]*(<\/title>)/, s.tytul);
  podmien(/(<meta name="description" content=")[^"]*(">)/, s.opis);
  podmien(/(<meta property="og:title" content=")[^"]*(">)/, s.tytul_udostepnienia);
  podmien(/(<meta property="og:description" content=")[^"]*(">)/, s.opis_udostepnienia);
  return html;
}

// --- guziki naborów -----------------------------------------------------------------------
// <span data-cms-formularz="sekcja.karta"> → cały element zastępuje guzik: z linkiem z pola „formularz”
// (EN/UK: puste pole = link z wersji polskiej), a bez linku – nieaktywny „Coming soon”.
let danePL = null;
function formularze(html, dane, strona) {
  return html.replace(/<(a|span)\b[^>]*\sdata-cms-formularz="([^"]+)"[^>]*>[\s\S]*?<\/\1><!--\/formularz-->|<span data-cms-formularz="([^"]+)"><\/span>/g, (all, tag, k1, k2) => {
    const klucz = k1 || k2;
    const karta = get(dane, klucz);
    if (!karta) { uwaga(`${strona}: brak „${klucz}” w content/strony/${strona}.json`); return all; }
    let link = String(karta.formularz || get(danePL, klucz)?.formularz || '').trim();
    if (link && !/^https?:\/\//i.test(link)) link = /^[\w-]+(\.[\w-]+)+(\/|$)/.test(link) ? `https://${link}` : (uwaga(`${strona}: ${klucz}: to nie jest link: ${link}`), '');
    return link
      ? `<a class="gd-btn gd-btn-primary gd-btn-maly" data-cms-formularz="${klucz}" href="${escAttr(link)}">${T.formularz}<span class="gd-sr">: ${esc(karta.tytul)}</span></a><!--/formularz-->`
      : `<span class="gd-btn gd-btn-maly gd-btn-nieaktywny" data-cms-formularz="${klucz}"${T.formularzWkrotceLang ? ` lang="${T.formularzWkrotceLang}"` : ''}>${T.formularzWkrotce}</span><!--/formularz-->`;
  });
}

// --- zdjęcia i filmy z panelu ----------------------------------------------------------
// <div data-cms-zdjecie="sekcja.zdjecie" [data-cms-szer="2000"] [data-cms-brak="opis zaślepki"]>
//   → w środku <img> z lekką wersją zdjęcia (alt z „sekcja.zdjecie_opis”, chyba że element jest aria-hidden);
//     bez zdjęcia – zaślepka z data-cms-brak (albo nic).
// <video data-cms-wideo="sekcja"> → data-src = sekcja.wideo, data-src-m = sekcja.wideo_telefon,
//   poster = sekcja.wideo_kadr (zmniejszony do 1920 px).
// <div data-cms-lista="sekcja.zdjecia"> → lista zdjęć (szablon „zdjecia” niżej).
const wym = (v) => (v && v.w ? ` width="${v.w}" height="${v.h}"` : '');
async function media(html, dane, strona) {
  const zdj = [...html.matchAll(/<[a-zA-Z0-9]+(?:\s[^>]*?)?\sdata-cms-zdjecie="([^"]+)"[^>]*>/g)].reverse();
  for (const m of zdj) {
    const [otwarcie, klucz] = m;
    const v = get(dane, klucz);
    if (v === undefined) { uwaga(`${strona}: brak „${klucz}” w content/strony/${strona}.json`); continue; }
    const szer = Number((otwarcie.match(/\sdata-cms-szer="(\d+)"/) || [])[1]) || 2000;
    const brak = (otwarcie.match(/\sdata-cms-brak="([^"]*)"/) || [])[1];
    const ukryty = /\saria-hidden="true"/.test(otwarcie);
    const { openEnd, closeStart } = zakres(html, m.index);
    const i = wciecie(html, m.index);
    let srodek;
    const o = v ? await obraz(v, { folder: 'strony', szerokosci: [szer] }) : null;
    if (o) {
      const alt = ukryty ? '' : get(dane, `${klucz}_opis`) || '';
      srodek = `<img src="${escAttr(o.src)}" alt="${escAttr(alt)}"${wym(o)} loading="lazy" decoding="async">`;
    } else {
      srodek = brak ? `<div class="ph" role="img" aria-label="${brak}">${brak}</div>` : '';
    }
    // krótki element (jedna linia) zostaje w jednej linii
    const wielolinijkowy = html.slice(openEnd, closeStart).includes('\n');
    srodek = wielolinijkowy ? `\n${i}  ${srodek}\n${i}` : srodek;
    html = html.slice(0, openEnd) + srodek + html.slice(closeStart);
  }
  const wid = [...html.matchAll(/<video\b[^>]*?\sdata-cms-wideo="([^"]+)"[^>]*>/g)].reverse();
  for (const m of wid) {
    const [otwarcie, klucz] = m;
    const s = get(dane, klucz);
    if (!s || typeof s !== 'object') { uwaga(`${strona}: brak „${klucz}” (wideo) w content/strony/${strona}.json`); continue; }
    const kadr = s.wideo_kadr ? await obraz(s.wideo_kadr, { folder: 'strony', szerokosci: [1920] }) : null;
    const atr = { 'data-src': sciezka(s.wideo), 'data-src-m': sciezka(s.wideo_telefon), poster: kadr ? kadr.src : '' };
    let nowy = otwarcie;
    for (const [a, w] of Object.entries(atr)) {
      nowy = nowy.replace(new RegExp(`\\s${a}="[^"]*"`), '');
      if (w) nowy = nowy.replace(/\s*>$/, ` ${a}="${escAttr(w)}">`);
    }
    html = html.slice(0, m.index) + nowy + html.slice(m.index + otwarcie.length);
  }
  // obrazek do udostępniania (Facebook, Messenger…): pełny adres
  const og = get(dane, 'strona.obraz_udostepnienia');
  if (og) {
    const o = await obraz(og, { folder: 'strony', szerokosci: [1200] });
    const url = /^https?:/i.test(o.src) ? o.src : `${ADRES}/${o.src}`;
    html = html.replace(/(<meta property="og:image" content=")[^"]*(">)/, (all, a, b) => `${a}${escAttr(url)}${b}`);
  }
  return html;
}
const ADRES = 'https://www.grajdolfestiwal.pl';
// lista zdjęć (np. „tak było” na głównej): pierwsze szerokie, reszta miniatury
async function listaZdjec(items, i) {
  const out = [];
  for (const [n, z] of (items || []).entries()) {
    if (!z || !z.zdjecie) continue;
    const o = await obraz(z.zdjecie, { folder: 'strony', szerokosci: [n === 0 ? 1600 : 800] });
    out.push(`${i}<figure${n === 0 ? ' class="hp-g-wide"' : ''}><img src="${escAttr(o.src)}" alt="${escAttr(z.opis)}"${wym(o)} loading="lazy" decoding="async"></figure>`);
  }
  return out.join('\n');
}

// pasek projektów (Poznaj nas → „Inne projekty”): same grafiki, nazwa i opis są w alt
async function listaProjektow(items, i) {
  const out = [];
  for (const p of items || []) {
    if (!p || !p.zdjecie) continue;
    const o = await obraz(p.zdjecie, { folder: 'strony', szerokosci: [900] });
    const img = `<img src="${escAttr(o.src)}" alt="${escAttr([p.nazwa, p.opis].filter(Boolean).join(' – '))}"${wym(o)} loading="lazy" decoding="async">`;
    const link = String(p.link || '').trim();
    out.push(`${i}<li class="gd-projekt">${/^https?:\/\//i.test(link) ? `<a href="${escAttr(link)}">${img}</a>` : img}</li>`);
  }
  return out.join('\n');
}

// --- bilety --------------------------------------------------------------------------
// content/bilety.json – ustawienia sprzedaży (stan, link, zasłona) wspólne dla wszystkich języków
// oraz polskie teksty biletów; content/<język>/bilety.json – teksty biletów i data startu w danym języku.
async function bilety() {
  let B;
  try { B = JSON.parse(await readFile(join(root, 'content/bilety.json'), 'utf8'), bezCR); } catch { return; }
  const J = (s) => JSON.stringify(s ?? '');
  const wJezyku = {};
  for (const j of JEZYKI) {
    let D = B;
    if (j.kod !== 'pl') { try { D = JSON.parse(await readFile(join(root, j.tresci, 'bilety.json'), 'utf8'), bezCR); } catch { D = B; } }
    wJezyku[j.kod] = { dataStartu: D.dataStartu ?? B.dataStartu, bilety: D.bilety || B.bilety || [] };
  }
  const lista = (L) => L.map((b) => `      { nazwa: ${J(b.nazwa)}, opis: ${J(b.opis)}, cena: ${J(b.cena)}, link: ${J(b.link)}, widoczny: ${b.widoczny !== false}${b.makieta ? `, makieta: ${J(b.makieta)}` : ''} },`).join('\n');
  const konfig = `window.GRAJDOL_SPRZEDAZ = {
  // Ten blok nadpisuje tools/build-tresci.mjs danymi z content/bilety.json i content/<język>/bilety.json (panel: „Bilety i sprzedaż”).
  // 'wkrotce'   – sprzedaż jeszcze nie ruszyła, bez daty
  // 'zapowiedz' – znamy datę startu (dataStartu – osobno w każdym języku)
  // 'trwa'      – sprzedaż ruszyła: przyciski prowadzą do ekobiletu
  stan: ${J(B.stan || 'wkrotce')},

  // np. '13 grudnia' – pokazywane w stanie 'zapowiedz'
  dataStartu: { ${JEZYKI.map((j) => `${j.kod}: ${J(wJezyku[j.kod].dataStartu)}`).join(', ')} },

  // Link do wydarzenia „Grajdół 2027” na ekobilet.pl – przyciski „Bilety” i „Kup bilet” prowadzą tu od razu (puste = przycisk nieaktywny)
  linkSprzedazy: ${J(B.linkSprzedazy)},

  // Rodzaje biletów w każdym języku. cena: np. "250 zł" (puste = „wkrótce”).
  // link: osobny link do danej puli (puste = linkSprzedazy). widoczny: false chowa bilet.
  // makieta: "tekst" lub "parafraza" – opis tymczasowy, do podmiany (niewidoczny znacznik data-makieta).
  bilety: {
${JEZYKI.map((j) => `    ${j.kod}: [\n${lista(wJezyku[j.kod].bilety)}\n    ],`).join('\n')}
  },
};
`;
  const p = join(root, 'js/sprzedaz.js');
  const js = await readFile(p, 'utf8');
  const a = js.indexOf('window.GRAJDOL_SPRZEDAZ = {'), b = js.indexOf('/* ===================== koniec przełącznika');
  if (a < 0 || b < 0) uwaga('js/sprzedaz.js: brak bloku przełącznika');
  else await writeFile(p, jakPlik(js, js.slice(0, a) + konfig + js.slice(b)));

  const trwa = B.stan === 'trwa' && !!B.linkSprzedazy;
  const hrefBiletow = escAttr(B.linkSprzedazy || '#');
  // Przyciski „Bilety” / „Kup bilet” (data-sprzedaz-przycisk) prowadzą prosto do ekobiletu – link z panelu.
  // Bez linku: href="#" (js/sprzedaz.js blokuje kliknięcie). Partiale nagłówka też, bo sync-partials idzie po tym skrypcie.
  const przyciski = (s) => s.replace(/<a\b([^>]*?)\shref="[^"]*"([^>]*\sdata-sprzedaz-przycisk\b[^>]*)>/g, `<a$1 href="${hrefBiletow}"$2>`);
  for (const j of AKTYWNE) {
    const N = NAPISY[j.kod];
    const W = wJezyku[j.kod];
    // lista biletów widoczna bez JavaScriptu – tak samo jak buduje ją sprzedaz.js
    const cena = (b) => (trwa ? b.cena || N.sprawdzCene : B.stan === 'zapowiedz' ? N.od(W.dataStartu) : N.wkrotce);
    const fp = join(katalogStron(root, j), 'edycja-2027.html');
    const stary = await readFile(fp, 'utf8').catch(() => null);
    if (stary != null) {
      let html = stary;
      const m = html.match(/<ul[^>]*data-sprzedaz-lista[^>]*>/);
      if (m) {
        const { closeStart } = zakres(html, m.index);
        const i = wciecie(html, m.index) + '  ';
        const li = W.bilety.filter((b) => b.widoczny !== false).map((b) =>
          `${i}<li class="pg-ticket"><h3>${esc(b.nazwa)}</h3><p${b.makieta ? ` data-makieta="${escAttr(b.makieta)}"` : ''}>${esc(b.opis)}</p><span class="pg-ticket-price">${esc(cena(b))}</span>${trwa ? `<a class="gd-btn gd-btn-band" href="${escAttr(b.link || B.linkSprzedazy)}">${N.kup}</a>` : ''}</li>`).join('\n');
        html = html.slice(0, m.index + m[0].length) + `\n${li}\n${wciecie(html, m.index)}` + html.slice(closeStart);
        await writeFile(fp, jakPlik(stary, html));
      }
    }
    // Tryb startowy „tylko bilety”: klasa .zaslona na <html> chowa (CSS) wszystko z atrybutem data-zaslona.
    // Nic nie jest usuwane: odznaczenie pola w panelu odsłania stronę.
    const kat = katalogStron(root, j);
    const strony = (await readdir(kat)).filter(czyStrona).map((f) => join(kat, f));
    for (const fp2 of [...strony, join(root, j.partiale, 'header.html')]) {
      const st = await readFile(fp2, 'utf8').catch(() => null);
      if (st == null) continue;
      let html = przyciski(st);
      if (!fp2.includes('partials')) html = html.replace(/<html lang="([a-z-]+)"[^>]*>/, (m0, l) => (B.zaslona ? `<html lang="${l}" class="zaslona">` : `<html lang="${l}">`));
      if (html !== st) await writeFile(fp2, html);
    }
  }
  console.log('✓ bilety (js/sprzedaz.js, edycja-2027.html we wszystkich językach)');
  console.log(`✓ przyciski biletów → ${B.linkSprzedazy || '(brak linku – przycisk na razie nieaktywny)'}`);
  console.log(`✓ zasłona: ${B.zaslona ? 'włączona (widać tylko sprzedaż biletów)' : 'wyłączona'}`);
}

// --- start ------------------------------------------------------------------------------
for (const j of AKTYWNE) {
  T = NAPISY[j.kod];
  const katTresci = join(root, j.tresci, 'strony');
  const pliki = (await readdir(katTresci).catch(() => [])).filter((f) => f.endsWith('.json'));
  for (const f of pliki) {
    const strona = f.replace(/\.json$/, '');
    const nazwa = `${j.katalog ? j.katalog + '/' : ''}${strona}.html`;
    let dane;
    try { dane = JSON.parse(await readFile(join(katTresci, f), 'utf8'), bezCR); } catch (e) { uwaga(`${j.tresci}/strony/${f}: zły plik (${e.message})`); continue; }
    const p = join(katalogStron(root, j), `${strona}.html`);
    danePL = j.kod === 'pl' ? null : JSON.parse(await readFile(join(root, 'content/strony', f), 'utf8').catch(() => 'null'), bezCR);
    const html = await readFile(p, 'utf8').catch(() => null);
    if (html == null) { uwaga(`${j.tresci}/strony/${f}: nie ma strony ${nazwa}`); continue; }
    odlozone = [];
    let gotowy = await media(formularze(wypelnij(html, dane, strona), dane, strona), dane, strona);
    for (const { klucz, v, i } of odlozone) {
      const lista = await (klucz.endsWith('.projekty') ? listaProjektow : listaZdjec)(v, i + '  ');
      gotowy = gotowy.replace(`${i}  <!--zdjecia:${klucz}-->`, () => lista);
    }
    const nowy = jakPlik(html, sciezkiDlaJezyka(gotowy, j));
    if (nowy !== html) await writeFile(p, nowy);
    console.log(`✓ ${nazwa}${nowy === html ? ' (bez zmian)' : ''}`);
  }
}
// sprzątanie nieużywanych wersji zdjęć tylko po pełnym przebiegu (wszystkie języki)
if (AKTYWNE.length === JEZYKI.length) await sprzataj('strony');
await bilety();
if (ostrzezenia) console.warn(`${ostrzezenia} ostrzeżeń`);
