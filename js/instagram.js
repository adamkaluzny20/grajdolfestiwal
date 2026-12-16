// Feed Instagrama Grajdołu przez Behold (https://behold.so).
// ID feedu ustawia się w panelu (Strona główna → Instagram → ID feedu).
// Bez ID albo przy błędzie sekcji nie widać (w HTML ma atrybut hidden).
(function () {
  const siatka = document.querySelector('.gd-insta-siatka');
  const idEl = document.querySelector('.gd-insta-id');
  if (!siatka || !idEl) return;
  const id = idEl.textContent.trim();
  if (!/^[A-Za-z0-9_-]+$/.test(id)) return;

  const ILE = 6; // darmowy plan Behold daje max 6 postów; siatka 3×2 (telefon 2×3)
  const skroc = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);

  function kafel(p) {
    const s = p.sizes || {};
    const zdj = (s.medium && s.medium.mediaUrl) || p.thumbnailUrl || (p.mediaType !== 'VIDEO' && p.mediaUrl);
    if (!zdj || !/^https:\/\//.test(p.permalink || '')) return null;
    const opis = (p.prunedCaption || p.caption || '').replace(/\s+/g, ' ').trim();
    const li = document.createElement('li');
    li.className = 'gd-insta-post';
    const a = document.createElement('a');
    a.href = p.permalink;
    a.target = '_blank';
    a.rel = 'noopener';
    var L = ({ en: ['Instagram post', ' (opens Instagram)'], uk: ['Допис в Instagram', ' (відкриває Instagram)'] })[(document.documentElement.lang || 'pl').slice(0, 2)] || ['Post na Instagramie', ' (otwiera Instagram)'];
    a.setAttribute('aria-label', (opis ? skroc(opis, 120) : L[0]) + L[1]);
    const img = document.createElement('img');
    img.src = zdj;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    a.appendChild(img);
    if (p.mediaType === 'VIDEO' || p.isReel || p.mediaType === 'CAROUSEL_ALBUM') {
      const z = document.createElement('span');
      z.className = 'gd-insta-znak';
      z.setAttribute('aria-hidden', 'true');
      z.textContent = p.mediaType === 'CAROUSEL_ALBUM' ? '❐' : '▶';
      a.appendChild(z);
    }
    if (opis) {
      const c = document.createElement('span');
      c.className = 'gd-insta-opis';
      c.setAttribute('aria-hidden', 'true');
      c.textContent = skroc(opis, 140);
      a.appendChild(c);
    }
    li.appendChild(a);
    return li;
  }

  fetch('https://feeds.behold.so/' + encodeURIComponent(id))
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d) => {
      const posty = Array.isArray(d) ? d : (d && d.posts) || [];
      const kafle = posty.map(kafel).filter(Boolean).slice(0, ILE);
      if (!kafle.length) return;
      kafle.forEach((k) => siatka.appendChild(k));
      siatka.closest('section').hidden = false;
    })
    .catch(() => {});
})();
