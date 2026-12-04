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

// Tła wideo: wczytaj dopiero na szerszym ekranie i bez ograniczonego ruchu – inaczej zostaje kadr (poster).
(function () {
  var vids = document.querySelectorAll(".gd-media video[data-src]");
  if (!vids.length) return;
  var spokoj = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var waski = window.matchMedia("(max-width: 720px)").matches;
  var oszczedny = navigator.connection && navigator.connection.saveData;
  if (spokoj || waski || oszczedny) return;
  vids.forEach(function (v) {
    v.autoplay = true;
    v.src = v.getAttribute("data-src");
    v.play().catch(function () {});
  });
})();
