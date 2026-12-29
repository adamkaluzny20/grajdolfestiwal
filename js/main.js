// Grajdół 2027 – drobne skrypty strony. Bez bibliotek; strona działa też bez JS.

// Napisy w języku strony (pl / en / uk – atrybut lang na <html>).
var GD_JEZYK = (document.documentElement.lang || 'pl').slice(0, 2);
var GD_TT = {
  pl: { email: 'Wpisz poprawny adres e-mail.', atrapa: 'Newsletter rusza już niedługo – zapisy jeszcze nie działają, Twój adres nigdzie nie trafił. Do tego czasu zajrzyj na nasz Instagram.', zapis: 'Zapisuję…', dzieki: 'Dzięki! Sprawdź skrzynkę i potwierdź zapis.', blad: 'Nie udało się zapisać. Spróbuj za chwilę albo napisz do nas.' },
  en: { email: 'Please enter a valid e-mail address.', atrapa: 'Our newsletter is launching soon – sign-ups are not open yet and your address was not sent anywhere. Until then, follow us on Instagram.', zapis: 'Signing you up…', dzieki: 'Thanks! Check your inbox and confirm your subscription.', blad: 'Something went wrong. Try again in a moment or write to us.' },
  uk: { email: 'Введи правильну адресу e-mail.', atrapa: 'Розсилка стартує незабаром – підписка ще не працює, твою адресу нікуди не надіслано. А поки зазирни в наш Instagram.', zapis: 'Підписую…', dzieki: 'Дякуємо! Перевір пошту й підтвердь підписку.', blad: 'Не вдалося підписатися. Спробуй трохи згодом або напиши нам.' },
};
var GD_T = GD_TT[GD_JEZYK] || GD_TT.pl;

// Tła wideo: na telefonie pionowa wersja (data-src-m), na komputerze pozioma (data-src).
// Przy ograniczonym ruchu i oszczędzaniu danych zostaje sam kadr (poster).
(function () {
  var vids = document.querySelectorAll(".gd-media video[data-src]");
  if (!vids.length) return;
  var spokoj = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var oszczedny = navigator.connection && navigator.connection.saveData;
  // „Zatrzymaj ruch” w menu dostępności (klasa dost-ruch na <html>) – też tylko kadr
  if (spokoj || oszczedny || document.documentElement.classList.contains("dost-ruch")) return;
  var telefon = window.matchMedia("(max-width: 720px)").matches;
  vids.forEach(function (v) {
    var src = (telefon && v.getAttribute("data-src-m")) || v.getAttribute("data-src");
    v.autoplay = true;
    v.src = src;
    v.play().catch(function () {});
  });
})();

// --- Newsletter: okienko w prawym dolnym rogu ---------------------------------
// Pokazuje się po 15 s albo po przewinięciu połowy strony; po zamknięciu wraca za 30 dni,
// po zapisie już nie wraca. Bez adresu MailerLite (data-akcja) okienko samo się nie pokazuje;
// otwarte przyciskiem (data-newsletter-otworz) niczego nie wysyła – mówi tylko, że zapisy ruszą wkrótce.
(function () {
  const okno = document.querySelector('.gd-newsletter');
  if (!okno) return;
  const akcja = (okno.dataset.akcja || '').trim();
  const atrapa = !/^https:\/\/[a-z0-9.-]*mailerlite\.com\//.test(akcja);
  const KLUCZ = 'gd-newsletter';
  const DNI_30 = 30 * 24 * 3600 * 1000;
  const stan = () => { try { return JSON.parse(localStorage.getItem(KLUCZ)) || {}; } catch (e) { return {}; } };
  const zapamietaj = (v) => { try { localStorage.setItem(KLUCZ, JSON.stringify(v)); } catch (e) {} };
  const form = okno.querySelector('form');
  const info = okno.querySelector('.gd-newsletter-stan');
  const pole = okno.querySelector('input[type=email]');
  if (!atrapa) form.action = akcja;
  let poprzedniFokus = null;

  function pokaz(zFokusem) {
    if (!okno.hidden) return;
    okno.hidden = false;
    requestAnimationFrame(() => okno.classList.add('is-widoczne'));
    if (zFokusem) { poprzedniFokus = document.activeElement; pole.focus(); }
  }
  function zamknij() {
    okno.classList.remove('is-widoczne');
    okno.hidden = true;
    const s = stan();
    if (!s.zapisany) zapamietaj({ zamkniete: Date.now() });
    if (poprzedniFokus && document.contains(poprzedniFokus)) poprzedniFokus.focus();
    poprzedniFokus = null;
  }
  okno.querySelector('.gd-newsletter-x').addEventListener('click', zamknij);
  okno.addEventListener('keydown', (e) => { if (e.key === 'Escape') zamknij(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-newsletter-otworz]');
    if (b) { e.preventDefault(); pokaz(true); }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!pole.checkValidity()) { info.textContent = GD_T.email; pole.focus(); return; }
    if (atrapa) {
      form.reset();
      info.textContent = GD_T.atrapa;
      return;
    }
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    info.textContent = GD_T.zapis;
    try {
      const r = await fetch(akcja, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.success === false) throw new Error();
      zapamietaj({ zapisany: true });
      form.reset();
      info.textContent = GD_T.dzieki;
    } catch (err) {
      info.textContent = GD_T.blad;
    } finally {
      btn.disabled = false;
    }
  });

  const s = stan();
  if (atrapa || s.zapisany || (s.zamkniete && Date.now() - s.zamkniete < DNI_30)) return;
  const start = () => { window.removeEventListener('scroll', naScroll); pokaz(false); };
  const naScroll = () => { if (window.scrollY > (document.documentElement.scrollHeight - innerHeight) / 2) start(); };
  window.addEventListener('scroll', naScroll, { passive: true });
  setTimeout(start, 15000);
})();

// --- Menu: hamburger na węższych ekranach -------------------------------------
// Bez JS menu zostaje przewijanym rzędem pod logo; klasa ma-js włącza hamburger (CSS).
(function () {
  var btn = document.querySelector('.hp-menu-btn');
  var nav = document.getElementById('hp-nav');
  if (!btn || !nav) return;
  document.documentElement.classList.add('ma-js');
  btn.hidden = false;
  var waski = window.matchMedia('(max-width: 1240px)');
  function ustaw(otwarte, wrocFokus) {
    btn.setAttribute('aria-expanded', otwarte ? 'true' : 'false');
    nav.classList.toggle('is-otwarte', otwarte);
    if (otwarte) { var a = nav.querySelector('a'); if (a) a.focus(); }
    else if (wrocFokus) btn.focus();
  }
  btn.addEventListener('click', function () { ustaw(btn.getAttribute('aria-expanded') !== 'true'); });
  // faza capture: gdy w menu rozwinięte są ułatwienia dostępu, Escape zwija najpierw tylko je (js/dostepnosc.js)
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-otwarte') && !nav.querySelector('.gd-dost.is-otwarte')) ustaw(false, true);
  }, true);
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-otwarte') && !nav.contains(e.target) && !btn.contains(e.target)) ustaw(false);
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) ustaw(false); });
  waski.addEventListener('change', function () { if (!waski.matches) ustaw(false); });

  // Telefon: języki i ułatwienia dostępu przechodzą z paska do rozwijanego menu (klasa .menu-zbiorcze na <html>).
  // W trybie startowym (html.zaslona) menu jest schowane, więc zostają w pasku.
  var telefon = window.matchMedia('(max-width: 760px)');
  var dodatki = ['.gd-jezyki', '.gd-dost'].map(function (s) { return document.querySelector('.hp-header ' + s); }).filter(Boolean);
  function przenies() {
    var doMenu = telefon.matches && !document.documentElement.classList.contains('zaslona');
    if (doMenu) dodatki.forEach(function (d) { nav.appendChild(d); });
    else nav.after.apply(nav, dodatki);
    document.documentElement.classList.toggle('menu-zbiorcze', doMenu);
  }
  przenies();
  telefon.addEventListener('change', przenies);
})();

// --- Aktualności: wpis otwiera się w okienku na stronie głównej -----------------
// Adres index.html#wpis-<adres> otwiera wpis od razu (stare linki do aktualnosci/… tu przekierowują).
(function () {
  var okna = document.querySelectorAll('dialog.gd-wpis');
  if (!okna.length || typeof HTMLDialogElement !== 'function') return;
  document.documentElement.classList.add('ma-wpisy');
  var skad = null;
  function otworz(id, zrodlo) {
    var d = document.getElementById(id);
    if (!d || d.tagName !== 'DIALOG' || d.open) return false;
    skad = zrodlo || null;
    d.showModal();
    d.scrollTop = 0;
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    return true;
  }
  okna.forEach(function (d) {
    d.addEventListener('close', function () {
      if (location.hash === '#' + d.id) history.replaceState(null, '', location.pathname + location.search + '#aktualnosci');
      if (skad && document.contains(skad)) skad.focus();
      skad = null;
    });
    // klik w tło (poza treścią) zamyka
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#wpis-"]');
    if (!a) return;
    if (otworz(a.getAttribute('href').slice(1), a)) e.preventDefault();
  });
  function zAdresu() { var h = location.hash.slice(1); if (h.indexOf('wpis-') === 0) otworz(h); }
  window.addEventListener('hashchange', zAdresu);
  zAdresu();
})();

// --- Wysokość nagłówka w CSS (--naglowek): hero ma wypełniać ekran pod przyklejonym menu ---
(function () {
  var h = document.querySelector('.hp-header');
  if (!h) return;
  function ustaw() { document.documentElement.style.setProperty('--naglowek', h.offsetHeight + 'px'); }
  ustaw();
  if ('ResizeObserver' in window) new ResizeObserver(ustaw).observe(h);
  else window.addEventListener('resize', ustaw);
})();

// --- Menu u góry chowa się przy przewijaniu w dół, wraca przy przewijaniu w górę
//     albo gdy kursor podjedzie do samej góry ekranu (klasa .naglowek-schowany na <html>) ---
(function () {
  var h = document.querySelector('.hp-header');
  if (!h) return;
  var root = document.documentElement;
  var ostatni = window.scrollY;
  var nav = document.getElementById('hp-nav');
  function schowaj(tak) {
    // nie chowamy, gdy otwarte menu na telefonie albo fokus z klawiatury jest w nagłówku
    if (tak && ((nav && nav.classList.contains('is-otwarte')) || h.querySelector(':focus-visible'))) tak = false;
    root.classList.toggle('naglowek-schowany', tak);
  }
  function naScroll() {
    var y = window.scrollY, roznica = y - ostatni;
    if (y <= h.offsetHeight) schowaj(false);
    else if (roznica > 6) schowaj(true);
    else if (roznica < -6) schowaj(false);
    if (Math.abs(roznica) > 6 || y <= h.offsetHeight) ostatni = y;
  }
  window.addEventListener('scroll', naScroll, { passive: true });
  // kursor przy górnej krawędzi ekranu – menu wraca
  document.addEventListener('mousemove', function (e) {
    if (e.clientY < 70 && root.classList.contains('naglowek-schowany')) schowaj(false);
  }, { passive: true });
  h.addEventListener('focusin', function () { if (h.querySelector(':focus-visible')) schowaj(false); });
})();

// „Inne projekty”: strzałki przewijają pasek grafik; na końcach paska przygasają, a gdy wszystko się mieści – znikają
(function () {
  document.querySelectorAll('[data-projekty]').forEach(function (blok) {
    var pasek = blok.querySelector('.gd-projekty-pasek'), strzalki = blok.querySelector('.gd-projekty-strzalki');
    if (!pasek || !strzalki) return;
    var spokojnie = window.matchMedia('(prefers-reduced-motion: reduce)');
    function stan() {
      var max = pasek.scrollWidth - pasek.clientWidth;
      strzalki.hidden = max < 8;
      strzalki.querySelectorAll('button').forEach(function (b) {
        var koniec = b.dataset.kierunek < 0 ? pasek.scrollLeft < 8 : pasek.scrollLeft > max - 8;
        b.setAttribute('aria-disabled', koniec ? 'true' : 'false');
      });
    }
    strzalki.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      // w prawo: do pierwszej karty, której nie widać w całości; w lewo: o tyle samo wstecz
      var teraz = pasek.scrollLeft, szer = blok.clientWidth;
      var karty = Array.prototype.map.call(pasek.children, function (k) {
        var x = k.offsetLeft - pasek.children[0].offsetLeft;
        return { od: x, do: x + k.offsetWidth };
      });
      var cel = b.dataset.kierunek > 0
        ? karty.filter(function (k) { return k.od > teraz + 8 && k.do > teraz + szer + 8; })[0]
        : karty.filter(function (k) { return k.od >= teraz - szer - 8 && k.od < teraz - 8; })[0];
      if (!cel) cel = { od: b.dataset.kierunek > 0 ? pasek.scrollWidth : 0 };
      pasek.scrollTo({ left: cel.od, behavior: spokojnie.matches ? 'auto' : 'smooth' });
    });
    pasek.addEventListener('scroll', stan, { passive: true });
    window.addEventListener('resize', stan);
    window.addEventListener('load', stan);
    stan();
  });
})();
