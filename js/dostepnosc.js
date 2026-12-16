// Menu dostępności: wielkość tekstu, kontrast, czytelna czcionka, odstępy, podkreślone linki, zatrzymanie ruchu.
// Ustawienia zapamiętuje przeglądarka (localStorage „grajdol-dostepnosc”); klasy dost-* na <html>
// nakłada już skrypt w <head> (bez mignięcia), a ten plik obsługuje panel. Wygląd: css/style.css.
(function () {
  var KLUCZ = 'grajdol-dostepnosc';
  var POZIOMY = [100, 115, 130, 150]; // wielkość tekstu w % (poziom 0–3)
  var root = document.documentElement;
  var menu = document.querySelector('[data-dost-menu]');
  if (!menu) return;
  var btn = menu.querySelector('.gd-dost-btn');
  var panel = menu.querySelector('.gd-dost-panel');

  var u;
  try { u = JSON.parse(localStorage.getItem(KLUCZ) || '{}'); } catch (e) { u = {}; }
  function zapisz() { try { localStorage.setItem(KLUCZ, JSON.stringify(u)); } catch (e) {} }

  function zastosuj() {
    var c = root.classList;
    for (var i = 1; i < POZIOMY.length; i++) c.toggle('dost-tekst-' + i, u.tekst === i);
    c.toggle('dost-kontrast-jasny', u.kontrast === 'jasny');
    c.toggle('dost-kontrast-ciemny', u.kontrast === 'ciemny');
    ['czcionka', 'odstepy', 'linki', 'ruch'].forEach(function (k) { c.toggle('dost-' + k, !!u[k]); });
    // stan przycisków dla czytników ekranu
    var w = menu.querySelector('[data-dost-wartosc]');
    if (w) w.textContent = POZIOMY[u.tekst || 0] + '%';
    menu.querySelector('[data-dost-tekst="-1"]').disabled = !u.tekst;
    menu.querySelector('[data-dost-tekst="1"]').disabled = (u.tekst || 0) >= POZIOMY.length - 1;
    menu.querySelectorAll('[data-dost-kontrast]').forEach(function (b) {
      var wybrany = (u.kontrast || '') === b.getAttribute('data-dost-kontrast');
      b.setAttribute('aria-checked', String(wybrany));
      b.tabIndex = wybrany ? 0 : -1;
    });
    menu.querySelectorAll('[data-dost]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(!!u[b.getAttribute('data-dost')]));
    });
    // zatrzymanie ruchu: pauza wszystkich filmów w tle
    if (u.ruch) document.querySelectorAll('video').forEach(function (v) { v.pause(); v.removeAttribute('autoplay'); });
  }

  function otworz(tak) {
    panel.hidden = !tak;
    btn.setAttribute('aria-expanded', String(tak));
    menu.classList.toggle('is-otwarte', tak);
    if (tak) { var p = panel.querySelector('button:not([disabled])'); if (p) p.focus(); }
  }

  btn.addEventListener('click', function () { otworz(panel.hidden); });
  menu.querySelector('[data-dost-zamknij]').addEventListener('click', function () { otworz(false); btn.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) { otworz(false); btn.focus(); }
  });
  document.addEventListener('click', function (e) { if (!panel.hidden && !menu.contains(e.target)) otworz(false); });

  menu.querySelectorAll('[data-dost-tekst]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = (u.tekst || 0) + Number(b.getAttribute('data-dost-tekst'));
      u.tekst = Math.max(0, Math.min(POZIOMY.length - 1, n)) || undefined;
      zapisz(); zastosuj();
    });
  });
  // kontrast: grupa przycisków-radio (strzałki przełączają jak w zwykłej grupie radio)
  var kontrasty = Array.prototype.slice.call(menu.querySelectorAll('[data-dost-kontrast]'));
  kontrasty.forEach(function (b, i) {
    b.addEventListener('click', function () { u.kontrast = b.getAttribute('data-dost-kontrast') || undefined; zapisz(); zastosuj(); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = kontrasty[(i + d + kontrasty.length) % kontrasty.length];
      n.focus(); n.click();
    });
  });
  menu.querySelectorAll('[data-dost]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-dost');
      u[k] = !u[k] || undefined;
      zapisz(); zastosuj();
    });
  });
  menu.querySelector('[data-dost-reset]').addEventListener('click', function () {
    var bylRuch = u.ruch;
    u = {}; zapisz(); zastosuj();
    if (bylRuch) location.reload(); // filmy w tle wracają po przeładowaniu
  });

  zastosuj();
})();
