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
