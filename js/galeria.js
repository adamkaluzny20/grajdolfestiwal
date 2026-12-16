// Galeria: przełączanie edycji, aftermovie z YouTube po kliknięciu, powiększanie zdjęć.
// Bez JS wszystkie edycje są pod sobą, zdjęcia otwierają się jako pliki, a filmy na YouTube.
(function () {
  var galeria = document.querySelector('[data-galeria]');
  if (!galeria) return;
  var edycje = [].slice.call(galeria.querySelectorAll('.gd-edycja'));
  var nav = document.querySelector('.gd-edycje-nav'); // przełącznik stoi w hero, nad galerią
  if (!edycje.length) return;
  galeria.classList.add('is-js');

  // --- pasek edycji: gdy przełącznik z hero zniknie pod menu, pod menu wysuwa się jego kopia ---
  var pasek = null;
  if (nav && "IntersectionObserver" in window) {
    pasek = document.createElement("div");
    pasek.className = "gd-edycje-pasek";
    var kopia = nav.cloneNode(true);
    kopia.setAttribute("aria-label", ({ en: "Choose an edition – top bar", uk: "Обери випуск – панель угорі" })[(document.documentElement.lang || "pl").slice(0, 2)] || "Wybierz edycję – pasek u góry");
    pasek.appendChild(kopia);
    document.body.appendChild(pasek);
    var obserwator = null;
    var obserwuj = function () {
      if (obserwator) obserwator.disconnect();
      var naglowek = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--naglowek"), 10) || 84;
      obserwator = new IntersectionObserver(function (wpisy) {
        var w = wpisy[0];
        var pokazany = !w.isIntersecting && w.boundingClientRect.top < naglowek;
        pasek.classList.toggle("is-widoczny", pokazany);
        if (pokazany) pasek.removeAttribute("inert"); else pasek.setAttribute("inert", "");
      }, { rootMargin: "-" + naglowek + "px 0px 0px 0px" });
      obserwator.observe(nav);
    };
    pasek.setAttribute("inert", "");
    obserwuj();
    window.addEventListener("resize", obserwuj);
  }

  // --- edycje ---------------------------------------------------------------
  function pokaz(rok, przewin) {
    var cel = document.getElementById('edycja-' + rok) || edycje[0];
    edycje.forEach(function (s) { s.hidden = s !== cel; });
    document.querySelectorAll('.gd-edycje-nav a').forEach(function (a) {
      if (a.getAttribute('data-edycja') === cel.id.slice(7)) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    if (przewin) {
      // przewiń do zdjęć wybranej edycji, pod przyklejone menu (--naglowek ustawia main.js)
      var naglowek = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--naglowek'), 10) || 84;
      if (pasek) naglowek += pasek.offsetHeight;
      window.scrollTo({ top: galeria.getBoundingClientRect().top + window.scrollY - naglowek - 16, behavior: 'smooth' });
    }
    return cel;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-edycja]');
    if (!a) return;
    e.preventDefault();
    var rok = a.getAttribute('data-edycja');
    history.replaceState(null, '', '#edycja-' + rok);
    pokaz(rok, true);
    if (!a.closest('.gd-edycje-nav')) { var akt = nav.querySelector('[aria-current]'); if (akt) akt.focus({ preventScroll: true }); }
  });
  var zAdresu = function () { var h = location.hash.match(/^#edycja-(\d{4})$/); return h ? h[1] : null; };
  pokaz(zAdresu() || '', false);
  window.addEventListener('hashchange', function () { var r = zAdresu(); if (r) pokaz(r, true); });

  // --- aftermovie: dopiero po kliknięciu ładuje się odtwarzacz (youtube-nocookie) ---
  galeria.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-yt]');
    if (!a) return;
    e.preventDefault();
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(a.getAttribute('data-yt')) + '?autoplay=1&rel=0';
    f.title = a.getAttribute('data-tytul') || 'Film z YouTube';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    a.replaceWith(f);
    f.focus();
  });

  // --- powiększanie zdjęć ------------------------------------------------------
  var okno = document.querySelector('.gd-lightbox');
  if (!okno || typeof okno.showModal !== 'function') return;
  var img = okno.querySelector('img');
  var nr = okno.querySelector('.gd-lightbox-nr');
  var lista = [], i = 0, skad = null;

  function ustaw(n) {
    i = (n + lista.length) % lista.length;
    var a = lista[i], miniatura = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = miniatura.alt;
    nr.textContent = (i + 1) + ' / ' + lista.length;
    [lista[(i + 1) % lista.length], lista[(i - 1 + lista.length) % lista.length]].forEach(function (s) { new Image().src = s.getAttribute('href'); });
  }
  galeria.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-lightbox]');
    if (!a) return;
    e.preventDefault();
    lista = [].slice.call(galeria.querySelectorAll('a[data-lightbox="' + a.getAttribute('data-lightbox') + '"]'));
    skad = a;
    ustaw(lista.indexOf(a));
    okno.showModal();
  });
  okno.querySelector('.gd-lightbox-x').addEventListener('click', function () { okno.close(); });
  okno.querySelector('.gd-lightbox-wstecz').addEventListener('click', function () { ustaw(i - 1); });
  okno.querySelector('.gd-lightbox-dalej').addEventListener('click', function () { ustaw(i + 1); });
  okno.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { ustaw(i + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { ustaw(i - 1); e.preventDefault(); }
  });
  okno.addEventListener('click', function (e) { if (e.target === okno || e.target.classList.contains('gd-lightbox-in')) okno.close(); });
  okno.addEventListener('close', function () { img.removeAttribute('src'); if (skad) skad.focus({ preventScroll: true }); });
  // przesuwanie palcem
  var x0 = null;
  okno.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') x0 = e.clientX; });
  okno.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) ustaw(dx < 0 ? i + 1 : i - 1);
  });
})();
