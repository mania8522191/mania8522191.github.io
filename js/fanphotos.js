/* Fan Photos (/fan-photos): photos of my goods taken by the people who bought them, picked and added by me
   (FAN_PHOTOS in js/data.js, made with tools/fan_photos.py), newest first, in columns that keep each photo's shape.
   Under each, whichever are known: who took it (linked to their post when there is one), the goods in it (to their
   pages) and the day it was shared; none known, no words.
   A click opens it in the picture window (js/lightbox.js ZV_SETS.fans), where the arrows go through all of them. */
const fpSrc = (p) => `/img/fans/${p.id}.webp`;
const fpGoods = (p) => (p.goods || []).map((s) => GOODS.find((g) => g.slug === s)).filter(Boolean);
function fansShow() {
  const wall = $('#fp-wall');
  $('#fp-empty').hidden = FAN_PHOTOS.length > 0;
  wall.replaceChildren(...FAN_PHOTOS.map((p, i) => {
    const fig = el('figure', 'fp-card'), btn = el('button', 'fp-pic'), img = el('img');
    btn.type = 'button';
    img.src = fpSrc(p);
    img.width = p.pic[0]; img.height = p.pic[1];
    img.loading = i < 6 ? 'eager' : 'lazy';
    img.decoding = 'async';
    btn.append(img);
    btn.addEventListener('click', () => zvOpen('fans', i, img));
    fig.dataset.rv = 'up';
    fig.append(btn, el('figcaption', 'fp-cap'));
    return fig;
  }));
  fansText();
  watch(prime(wall));
}
/* the words under each photo, and its description, in the language shown */
function fansText() {
  [...$('#fp-wall').children].forEach((fig, i) => {
    const p = FAN_PHOTOS[i], bits = [];
    if (p.by && p.url) {
      const a = el('a', '', p.by);
      a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
      bits.push(a);
    } else if (p.by) bits.push(el('span', 'fp-by', p.by));
    for (const g of fpGoods(p)) {
      const a = el('a', '', L(g.name));
      a.href = pagePath('g-' + g.slug);
      bits.push(a);
    }
    if (p.d) bits.push(el('time', '', dot(p.d)));
    const cap = fig.querySelector('.fp-cap');
    cap.replaceChildren(...bits.flatMap((b, k) => (k ? [' · ', b] : [b])));
    cap.hidden = !bits.length;
    fig.querySelector('img').alt = p.by ? tr('fans.alt', { n: p.by }) : tr('fans.altAnon');
  });
}
/* the picture window's set: every photo, newest first */
function fansItems() {
  return FAN_PHOTOS.map((p, n) => ({
    src: fpSrc(p), zsrc: p.pic[2] ? `/img/fans/z/${p.id}.webp` : null, w: p.pic[0], h: p.pic[1], zw: p.pic[2] || p.pic[0],
    no: `${n + 1} / ${FAN_PHOTOS.length}`,
    cap: [p.by, ...fpGoods(p).map((g) => L(g.name))].filter(Boolean).join(' · ') || tr('cur.fanphotos'),
    alt: p.by ? tr('fans.alt', { n: p.by }) : tr('fans.altAnon'),
  }));
}
