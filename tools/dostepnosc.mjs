// Menu dostępności (przycisk w nagłówku + rozwijany panel). Wstawia je tools/sync-partials.mjs
// do nagłówka każdej strony; działanie: js/dostepnosc.js, wygląd i tryby: css/style.css (sekcja „Dostępność”).
// Ustawienia zapamiętuje przeglądarka (localStorage „grajdol-dostepnosc”) i nakłada je już w <head>.

export const TEKSTY = {
  pl: {
    przycisk: 'Ułatwienia dostępu', tytul: 'ułatwienia dostępu',
    tekst: 'Wielkość tekstu', mniejszy: 'Mniejszy tekst', wiekszy: 'Większy tekst',
    kontrast: 'Kontrast', kNormalny: 'Zwykły', kJasny: 'Wysoki – jasny', kCiemny: 'Wysoki – ciemny',
    czcionka: 'Czytelna czcionka', odstepy: 'Większe odstępy w tekście', linki: 'Podkreśl linki', ruch: 'Zatrzymaj ruch (wideo i animacje)',
    reset: 'Przywróć domyślne', zamknij: 'Zamknij',
  },
  en: {
    przycisk: 'Accessibility options', tytul: 'accessibility',
    tekst: 'Text size', mniejszy: 'Smaller text', wiekszy: 'Larger text',
    kontrast: 'Contrast', kNormalny: 'Default', kJasny: 'High – light', kCiemny: 'High – dark',
    czcionka: 'Readable font', odstepy: 'Wider text spacing', linki: 'Underline links', ruch: 'Stop motion (video and animations)',
    reset: 'Reset to default', zamknij: 'Close',
  },
  uk: {
    przycisk: 'Доступність', tytul: 'доступність',
    tekst: 'Розмір тексту', mniejszy: 'Менший текст', wiekszy: 'Більший текст',
    kontrast: 'Контраст', kNormalny: 'Звичайний', kJasny: 'Високий – світлий', kCiemny: 'Високий – темний',
    czcionka: 'Читабельний шрифт', odstepy: 'Більші інтервали в тексті', linki: 'Підкреслити посилання', ruch: 'Зупинити рух (відео й анімації)',
    reset: 'Скинути налаштування', zamknij: 'Закрити',
  },
};

// Ikona: postać w kole (międzynarodowy symbol dostępności)
const IKONA = '<svg class="gd-dost-ikona" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="6.6" r="1.7" fill="currentColor"/><path d="M6.5 9.2l5.5 1.2 5.5-1.2M12 10.4v4.2M12 14.6l-2.6 4.6M12 14.6l2.6 4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function menuDostepnosci(j) {
  const t = TEKSTY[j.kod] || TEKSTY.pl;
  const przelacznik = (klucz, napis) => `<li><button type="button" class="gd-dost-opcja" data-dost="${klucz}" aria-pressed="false">${napis}</button></li>`;
  return `<div class="gd-dost" data-dost-menu>
      <button class="gd-dost-btn" type="button" aria-expanded="false" aria-controls="gd-dost-panel">${IKONA}<span class="gd-sr">${t.przycisk}</span></button>
      <div class="gd-dost-panel" id="gd-dost-panel" role="region" aria-label="${t.przycisk}" hidden>
        <div class="gd-dost-gora">
          <p class="gd-dost-tytul" aria-hidden="true">${t.tytul}</p>
          <button class="gd-dost-x" type="button" data-dost-zamknij aria-label="${t.zamknij}"><span aria-hidden="true">×</span></button>
        </div>
        <div class="gd-dost-grupa" role="group" aria-labelledby="gd-dost-tekst">
          <p class="gd-dost-etykieta" id="gd-dost-tekst">${t.tekst}</p>
          <div class="gd-dost-skala">
            <button type="button" class="gd-dost-opcja" data-dost-tekst="-1" aria-label="${t.mniejszy}"><span aria-hidden="true">A−</span></button>
            <output class="gd-dost-wartosc" data-dost-wartosc aria-live="polite">100%</output>
            <button type="button" class="gd-dost-opcja" data-dost-tekst="1" aria-label="${t.wiekszy}"><span aria-hidden="true">A+</span></button>
          </div>
        </div>
        <div class="gd-dost-grupa" role="radiogroup" aria-labelledby="gd-dost-kontrast">
          <p class="gd-dost-etykieta" id="gd-dost-kontrast">${t.kontrast}</p>
          <div class="gd-dost-kontrasty">
            <button type="button" class="gd-dost-opcja" role="radio" data-dost-kontrast="" aria-checked="true">${t.kNormalny}</button>
            <button type="button" class="gd-dost-opcja gd-dost-k-jasny" role="radio" data-dost-kontrast="jasny" aria-checked="false">${t.kJasny}</button>
            <button type="button" class="gd-dost-opcja gd-dost-k-ciemny" role="radio" data-dost-kontrast="ciemny" aria-checked="false">${t.kCiemny}</button>
          </div>
        </div>
        <ul class="gd-dost-lista">
          ${przelacznik('czcionka', t.czcionka)}
          ${przelacznik('odstepy', t.odstepy)}
          ${przelacznik('linki', t.linki)}
          ${przelacznik('ruch', t.ruch)}
        </ul>
        <button type="button" class="gd-dost-reset" data-dost-reset>${t.reset}</button>
      </div>
    </div>`;
}

// Do <head>: nakłada zapamiętane ustawienia przed narysowaniem strony (bez mignięcia).
export const GLOWA = `<script>try{var d=JSON.parse(localStorage.getItem('grajdol-dostepnosc')||'{}'),c=document.documentElement.classList;if(d.tekst)c.add('dost-tekst-'+d.tekst);if(d.kontrast)c.add('dost-kontrast-'+d.kontrast);['czcionka','odstepy','linki','ruch'].forEach(function(k){if(d[k])c.add('dost-'+k)})}catch(e){}</script>
<script src="js/dostepnosc.js" defer></script>`;
