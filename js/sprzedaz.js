/* =====================================================================
   SPRZEDAŻ BILETÓW – PRZEŁĄCZNIK
   Żeby zmienić stan sprzedaży na całej stronie, zmień tylko ten blok.
   ===================================================================== */
window.GRAJDOL_SPRZEDAZ = {
  // Ten blok nadpisuje tools/build-tresci.mjs danymi z content/bilety.json i content/<język>/bilety.json (panel: „Bilety i sprzedaż”).
  // 'wkrotce'   – sprzedaż jeszcze nie ruszyła, bez daty
  // 'zapowiedz' – znamy datę startu (dataStartu – osobno w każdym języku)
  // 'trwa'      – sprzedaż ruszyła: przyciski prowadzą do ekobiletu
  stan: "wkrotce",

  // np. '13 grudnia' – pokazywane w stanie 'zapowiedz'
  dataStartu: { pl: "13 grudnia", en: "13 December", uk: "13 грудня" },

  // Link do wydarzenia „Grajdół 2027” na ekobilet.pl – przyciski „Bilety” i „Kup bilet” prowadzą tu od razu (puste = przycisk nieaktywny)
  linkSprzedazy: "https://ekobilet.pl/karpatart/grajdol-festiwal-2027-65189/649016-bilety-na-festiwal",

  // Rodzaje biletów w każdym języku. cena: np. "250 zł" (puste = „wkrótce”).
  // link: osobny link do danej puli (puste = linkSprzedazy). widoczny: false chowa bilet.
  // makieta: "tekst" lub "parafraza" – opis tymczasowy, do podmiany (niewidoczny znacznik data-makieta).
  bilety: {
    pl: [
      { nazwa: "pierwsza pula", opis: "Dla Grajdołowych wyjadaczy.", cena: "", link: "", widoczny: true, makieta: "parafraza" },
      { nazwa: "karnet", opis: "Cały festiwal, w cenie nocleg na polu namiotowym przy Bacówce.", cena: "", link: "", widoczny: true },
      { nazwa: "bilet jednodniowy", opis: "Wstęp na jeden dzień festiwalu.", cena: "", link: "", widoczny: true, makieta: "tekst" },
      { nazwa: "bilet wieloosobowy", opis: "Jeden bilet dla kilku osób.", cena: "", link: "", widoczny: true, makieta: "tekst" },
      { nazwa: "bilet ulgowy", opis: "Dla dzieci i młodzieży.", cena: "", link: "", widoczny: true },
    ],
    en: [
      { nazwa: "first batch", opis: "For the seasoned Grajdół regulars.", cena: "", link: "", widoczny: true, makieta: "parafraza" },
      { nazwa: "festival pass", opis: "The whole festival, with a place at the campsite by the Bacówka included.", cena: "", link: "", widoczny: true },
      { nazwa: "single-day ticket", opis: "Entry for one day of the festival.", cena: "", link: "", widoczny: true, makieta: "tekst" },
      { nazwa: "group ticket", opis: "One ticket for several people.", cena: "", link: "", widoczny: true, makieta: "tekst" },
      { nazwa: "reduced ticket", opis: "For children and young people.", cena: "", link: "", widoczny: true },
    ],
    uk: [
      { nazwa: "перший пул", opis: "Для вірних грайдолівських бувалих.", cena: "", link: "", widoczny: true, makieta: "parafraza" },
      { nazwa: "карнет", opis: "Весь фестиваль, у вартість входить ночівля в наметовому таборі біля Бацувки.", cena: "", link: "", widoczny: true },
      { nazwa: "одноденний квиток", opis: "Вхід на один день фестивалю.", cena: "", link: "", widoczny: true, makieta: "tekst" },
      { nazwa: "груповий квиток", opis: "Один квиток для кількох осіб.", cena: "", link: "", widoczny: true, makieta: "tekst" },
      { nazwa: "пільговий квиток", opis: "Для дітей і молоді.", cena: "", link: "", widoczny: true },
    ],
  },
};
/* ===================== koniec przełącznika ========================== */

(function () {
  var S = window.GRAJDOL_SPRZEDAZ;
  // Wersja językowa strony: teksty biletów i data startu są osobne dla każdego języka (panel: „Bilety i sprzedaż (EN)” itd.)
  var lang = (document.documentElement.lang || 'pl').slice(0, 2);
  var jezyk = function (v) { return v && typeof v === 'object' && !Array.isArray(v) ? (v[lang] != null ? v[lang] : v.pl) : v; };
  var dataStartu = jezyk(S.dataStartu) || '';
  var bilety = jezyk(S.bilety) || [];
  var TT = {
    pl: { wkrotce: 'Sprzedaż biletów ruszy już wkrótce – pierwsza pula dla Grajdołowych wyjadaczy.', zapowiedz: function (d) { return 'Sprzedaż biletów rusza ' + d + ' – pierwsza pula dla Grajdołowych wyjadaczy.'; }, trwa: 'Sprzedaż biletów trwa – bilety kupisz na ekobilet.pl.',
      nWkrotce: 'bilety już wkrótce', nZapowiedz: function (d) { return 'sprzedaż rusza ' + d; }, nTrwa: 'kup bilet', kupBilet: 'Kup bilet', sprawdz: 'sprawdź cenę', od: 'od ', wkr: 'wkrótce', kup: 'Kup', cta: 'Przejdź do sprzedaży na ekobilet.pl' },
    en: { wkrotce: 'Ticket sales start soon – the first pool is for Grajdół regulars.', zapowiedz: function (d) { return 'Ticket sales start on ' + d + ' – the first pool is for Grajdół regulars.'; }, trwa: 'Tickets are on sale – buy them at ekobilet.pl.',
      nWkrotce: 'tickets coming soon', nZapowiedz: function (d) { return 'sales start ' + d; }, nTrwa: 'buy a ticket', kupBilet: 'Buy a ticket', sprawdz: 'check the price', od: 'from ', wkr: 'coming soon', kup: 'Buy', cta: 'Go to ticket sales on ekobilet.pl' },
    uk: { wkrotce: 'Продаж квитків стартує незабаром – перший пул для постійних гостей Grajdół.', zapowiedz: function (d) { return 'Продаж квитків стартує ' + d + ' – перший пул для постійних гостей Grajdół.'; }, trwa: 'Квитки вже в продажу – купуй на ekobilet.pl.',
      nWkrotce: 'квитки незабаром', nZapowiedz: function (d) { return 'продаж стартує ' + d; }, nTrwa: 'купити квиток', kupBilet: 'Купити квиток', sprawdz: 'перевір ціну', od: 'з ', wkr: 'незабаром', kup: 'Купити', cta: 'Перейти до продажу на ekobilet.pl' },
  };
  var T = TT[lang] || TT.pl;
  var trwa = S.stan === 'trwa' && !!S.linkSprzedazy;
  var stan = trwa ? 'trwa' : (S.stan === 'zapowiedz' ? 'zapowiedz' : 'wkrotce');

  var teksty = { wkrotce: T.wkrotce, zapowiedz: T.zapowiedz(dataStartu), trwa: T.trwa };
  var naglowki = { wkrotce: T.nWkrotce, zapowiedz: T.nZapowiedz(dataStartu), trwa: T.nTrwa };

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
    if (trwa) { a.textContent = T.kupBilet; a.hidden = false; }
    else if (a.hasAttribute('data-tylko-gdy-trwa')) { a.hidden = true; }
  });

  // Lista biletów (Edycja 2027)
  var lista = document.querySelector('[data-sprzedaz-lista]');
  if (lista) {
    lista.innerHTML = '';
    bilety.filter(function (b) { return b.widoczny !== false; }).forEach(function (b) {
      var li = el('li', 'pg-ticket');
      li.appendChild(el('h3', '', b.nazwa));
      var op = el('p', '', b.opis); if (b.makieta) op.setAttribute('data-makieta', b.makieta); li.appendChild(op);
      var cena = trwa ? (b.cena || T.sprawdz) : (stan === 'zapowiedz' ? T.od + dataStartu : T.wkr);
      li.appendChild(el('span', 'pg-ticket-price', cena));
      if (trwa) {
        var a = el('a', 'gd-btn gd-btn-band', T.kup);
        a.href = b.link || S.linkSprzedazy;
        li.appendChild(a);
      }
      lista.appendChild(li);
    });
  }

  // Główny przycisk pod listą biletów
  document.querySelectorAll('[data-sprzedaz-cta]').forEach(function (a) {
    if (trwa) { a.href = S.linkSprzedazy; a.textContent = T.cta; }
    // przed startem sprzedaży przycisk otwiera okienko newslettera (data-newsletter-otworz w HTML)
    if (trwa) a.removeAttribute('data-newsletter-otworz');
  });
})();
