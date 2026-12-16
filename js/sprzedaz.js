/* =====================================================================
   SPRZEDAŻ BILETÓW – PRZEŁĄCZNIK
   Żeby zmienić stan sprzedaży na całej stronie, zmień tylko ten blok.
   ===================================================================== */
window.GRAJDOL_SPRZEDAZ = {
  // Ten blok nadpisuje tools/build-tresci.mjs danymi z content/bilety.json (panel: „Bilety i sprzedaż”).
  // 'wkrotce'   – sprzedaż jeszcze nie ruszyła, bez daty
  // 'zapowiedz' – znamy datę startu (wpisz ją niżej w dataStartu)
  // 'trwa'      – sprzedaż ruszyła: przyciski prowadzą do ekobiletu
  stan: "wkrotce",

  // np. '13 grudnia' – pokazywane w stanie 'zapowiedz'
  dataStartu: "13 grudnia",

  // Link do wydarzenia „Grajdół 2027” na ekobilet.pl – przyciski „Bilety” i „Kup bilet” prowadzą tu od razu (puste = przycisk nieaktywny)
  linkSprzedazy: "https://ekobilet.pl/karpatart/grajdol-festiwal-2027-65189/649016-bilety-na-festiwal",

  // Rodzaje biletów. cena: np. "250 zł" (puste = „wkrótce”).
  // link: osobny link do danej puli (puste = linkSprzedazy). widoczny: false chowa bilet.
  // makieta: "tekst" lub "parafraza" – opis tymczasowy, do podmiany (niewidoczny znacznik data-makieta).
  bilety: [
    { nazwa: "pierwsza pula", opis: "Dla Grajdołowych wyjadaczy.", cena: "", link: "", widoczny: true, makieta: "parafraza" },
    { nazwa: "karnet", opis: "Cały festiwal, w cenie nocleg na polu namiotowym przy Bacówce.", cena: "", link: "", widoczny: true },
    { nazwa: "bilet jednodniowy", opis: "Wstęp na jeden dzień festiwalu.", cena: "", link: "", widoczny: true, makieta: "tekst" },
    { nazwa: "bilet wieloosobowy", opis: "Jeden bilet dla kilku osób.", cena: "", link: "", widoczny: true, makieta: "tekst" },
    { nazwa: "bilet ulgowy", opis: "Dla dzieci i młodzieży.", cena: "", link: "", widoczny: true },
  ],
};
/* ===================== koniec przełącznika ========================== */

(function () {
  var S = window.GRAJDOL_SPRZEDAZ;
  var trwa = S.stan === 'trwa' && !!S.linkSprzedazy;
  var stan = trwa ? 'trwa' : (S.stan === 'zapowiedz' ? 'zapowiedz' : 'wkrotce');

  var teksty = {
    wkrotce: 'Sprzedaż biletów ruszy już wkrótce – pierwsza pula dla Grajdołowych wyjadaczy.',
    zapowiedz: 'Sprzedaż biletów rusza ' + S.dataStartu + ' – pierwsza pula dla Grajdołowych wyjadaczy.',
    trwa: 'Sprzedaż biletów trwa – bilety kupisz na ekobilet.pl.',
  };
  var naglowki = { wkrotce: 'bilety już wkrótce', zapowiedz: 'sprzedaż rusza ' + S.dataStartu, trwa: 'kup bilet' };

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  // Zdania o sprzedaży w różnych miejscach strony
  document.querySelectorAll('[data-sprzedaz-tekst]').forEach(function (n) { n.textContent = teksty[stan]; });
  document.querySelectorAll('[data-sprzedaz-naglowek]').forEach(function (n) { n.textContent = naglowki[stan]; });

  // Przyciski „Bilety” / „Kup bilet” (menu, strona główna): zawsze prosto do ekobiletu, nigdy na podstronę.
  // Link wpisany w panelu działa od razu, niezależnie od stanu sprzedaży. Bez linku kliknięcie nic nie robi.
  document.querySelectorAll('[data-sprzedaz-przycisk]').forEach(function (a) {
    if (S.linkSprzedazy) { a.href = S.linkSprzedazy; a.removeAttribute('aria-disabled'); }
    else {
      a.setAttribute('aria-disabled', 'true');
      a.addEventListener('click', function (e) { e.preventDefault(); });
    }
    if (trwa) { a.textContent = 'Kup bilet'; a.hidden = false; }
    else if (a.hasAttribute('data-tylko-gdy-trwa')) { a.hidden = true; }
  });

  // Lista biletów (Edycja 2027)
  var lista = document.querySelector('[data-sprzedaz-lista]');
  if (lista) {
    lista.innerHTML = '';
    S.bilety.filter(function (b) { return b.widoczny !== false; }).forEach(function (b) {
      var li = el('li', 'pg-ticket');
      li.appendChild(el('h3', '', b.nazwa));
      var op = el('p', '', b.opis); if (b.makieta) op.setAttribute('data-makieta', b.makieta); li.appendChild(op);
      var cena = trwa ? (b.cena || 'sprawdź cenę') : (stan === 'zapowiedz' ? 'od ' + S.dataStartu : 'wkrótce');
      li.appendChild(el('span', 'pg-ticket-price', cena));
      if (trwa) {
        var a = el('a', 'gd-btn gd-btn-band', 'Kup');
        a.href = b.link || S.linkSprzedazy;
        li.appendChild(a);
      }
      lista.appendChild(li);
    });
  }

  // Główny przycisk pod listą biletów
  document.querySelectorAll('[data-sprzedaz-cta]').forEach(function (a) {
    if (trwa) { a.href = S.linkSprzedazy; a.textContent = 'Przejdź do sprzedaży na ekobilet.pl'; }
    // przed startem sprzedaży przycisk otwiera okienko newslettera (data-newsletter-otworz w HTML)
    if (trwa) a.removeAttribute('data-newsletter-otworz');
  });
})();
