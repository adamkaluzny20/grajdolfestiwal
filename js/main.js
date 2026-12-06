// Grajdół 2027 – drobne skrypty strony. Bez bibliotek; strona działa też bez JS.

(function () {
  // Licznik dni do festiwalu (liczy się sam, codziennie inny).
  var box = document.querySelector('[data-countdown]');
  if (box) {
    var target = new Date(box.getAttribute('data-countdown'));
    var days = Math.ceil((target - new Date()) / 86400000);
    var num = box.querySelector('[data-countdown-days]');
    var label = box.querySelector('[data-countdown-label]');
    if (days > 1) {
      num.textContent = days;
      label.textContent = 'dni do festiwalu';
      box.hidden = false;
    } else if (days === 1) {
      num.textContent = '1';
      label.textContent = 'dzień do festiwalu';
      box.hidden = false;
    } else if (days > -5) {
      num.textContent = '';
      label.textContent = 'Grajdół trwa – widzimy się na górze!';
      box.hidden = false;
    }
  }

  // Bieżący rok w stopce.
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();

// Tła wideo: na telefonie pionowa wersja (data-src-m), na komputerze pozioma (data-src).
// Przy ograniczonym ruchu i oszczędzaniu danych zostaje sam kadr (poster).
(function () {
  var vids = document.querySelectorAll(".gd-media video[data-src]");
  if (!vids.length) return;
  var spokoj = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var oszczedny = navigator.connection && navigator.connection.saveData;
  if (spokoj || oszczedny) return;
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
// po zapisie już nie wraca. Bez adresu MailerLite (data-akcja) okienko działa jako ATRAPA:
// wygląda tak samo, ale niczego nie wysyła ani nie zapamiętuje adresu – mówi tylko, że zapisy ruszą wkrótce.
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
    if (!pole.checkValidity()) { info.textContent = 'Wpisz poprawny adres e-mail.'; pole.focus(); return; }
    if (atrapa) {
      form.reset();
      info.textContent = 'Newsletter rusza już niedługo – zapisy jeszcze nie działają, Twój adres nigdzie nie trafił. Do tego czasu zajrzyj na nasz Instagram.';
      return;
    }
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    info.textContent = 'Zapisuję…';
    try {
      const r = await fetch(akcja, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.success === false) throw new Error();
      zapamietaj({ zapisany: true });
      form.reset();
      info.textContent = 'Dzięki! Sprawdź skrzynkę i potwierdź zapis.';
    } catch (err) {
      info.textContent = 'Nie udało się zapisać. Spróbuj za chwilę albo napisz do nas.';
    } finally {
      btn.disabled = false;
    }
  });

  const s = stan();
  if (s.zapisany || (s.zamkniete && Date.now() - s.zamkniete < DNI_30)) return;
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
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-otwarte')) ustaw(false, true);
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-otwarte') && !nav.contains(e.target) && !btn.contains(e.target)) ustaw(false);
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) ustaw(false); });
  waski.addEventListener('change', function () { if (!waski.matches) ustaw(false); });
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
