/* Fan Photos (/fans, above the board): photos of my goods taken by the people who bought them, picked and added by me
   (FAN_PHOTOS in js/data.js, made with tools/fan_photos.py), newest first, shown the way the works are: covers on a
   collage like the works wall's (js/wall.js), a set of them (one car, one share) dealt as a hand of cards like a
   collection. A cover opens its page, /fans/<no.> (the number in its id): the photo, or a set's photos as covers
   on a collage like a collection's, each with a page of its own, /fans/<no.>/<n>. The words, whichever are
   known: who took it (linked to their post), the day it was shared, the goods in it (linked to their pages); under
   them the post on X they come from, when they are its pictures (fanPost). A click on a photo on its page opens it in a
   picture window (js/lightbox.js ZV_SETS.fan, .fanpost). */
const byFan = new Map(FAN_PHOTOS.map((p, i) => [p.id, i]));
const fanNo = (p) => no2(Number(p.id.slice(3)));   // fp-004: No.04, /fans/04
const fanTitle = (p) => p.t || `No.${fanNo(p)}`;   // its name when it has one (whose photos they are: fp-004 @icchy_hsym), else its number
const fanSrc = (p, n) => `/img/fans/${p.id}_${n + 1}.webp`;
const fanAlt = (p) => (p.by ? tr('fans.alt', { n: p.by }) : tr('fans.altAnon'));
const fanWall = $('#fan-wall');
const FAN_SEED = (WALL_SEED ^ 0xc2b2ae35) >>> 0, FAN_SET_SEED = (WALL_SEED ^ 0x27d4eb2f) >>> 0;   // arrangements of their own, kept while browsing like the wall's

/* a cover like a work's: the photo, or a set's photos dealt as cards (a pair both, more three of them: coverPieces).
   No year on it: the collage keeps them in the order they were added */
function fanCover(p, i) {
  const picks = p.pics.length === 2 ? [0, 1] : coverPieces({ dims: p.pics });
  const a = makeCover(pagePath(p.id), picks.map((n) => [fanSrc(p, n), p.pics[n][0], p.pics[n][1]]), 'center', i < 4);
  a.id = 'fc-' + p.id;
  a.dataset.n = picks[picks.length - 1];   // the photo in front: the page morph lands on it (js/router.js)
  a.dataset.date = '';
  return a;
}
/* the wall's covers, made once (like the works wall's, dealt anew on every page load) */
function fansWall() {
  $('#fp-empty').hidden = FAN_PHOTOS.length > 0;
  if (fanWall.children.length) return;
  fanWall.append(...FAN_PHOTOS.map(fanCover));
  fansText();
}
/* under a cover's name: who (unless that is its name), the day, how many photos (whichever are known) */
const fanMeta = (p) => [p.by !== p.t && p.by, p.d && dot(p.d), p.pics.length > 1 && tr('cover.pages', { n: p.pics.length })].filter(Boolean).join(' · ');
function fansText() {
  fanWall.querySelectorAll('.cover').forEach((a) => {
    const p = FAN_PHOTOS[byFan.get(a.id.slice(3))];
    coverText(a, fanTitle(p), fanMeta(p), `${fanTitle(p)} · ${fanAlt(p)}`);
  });
}
function layoutFans() {
  if (VIEWS.fans.hidden || !fanWall.clientWidth) return;
  const order = [...fanWall.querySelectorAll('.cover')];
  collage(fanWall, order, null, FAN_SEED, null);
}

/* ---------- a page: a photo's, a set's (its photos on a collage, each a link to its own page) or a set's photo's
   (piece), as a work's, a collection's and a piece's are ---------- */
function renderFan(i, piece = -1) {
  const p = FAN_PHOTOS[i], set = p.pics.length > 1, one = set && piece >= 0, box = $('#fn-imgs');
  $('#fn-all-li').hidden = !one;   // a set's photo: back to the whole set
  $('#fn-all').href = pagePath(p.id);
  box.removeAttribute('style');   // a collage's height
  box.className = set && !one ? 'pc-wall' : 'proj-imgs';
  if (set && !one) box.replaceChildren(...p.pics.map((d, n) => fanSetCover(p, n)));
  else {
    const n = one ? piece : 0, [W, H] = p.pics[n], r = W / H, img = el('img');
    img.src = fanSrc(p, n);
    img.width = W; img.height = H;
    img.decoding = 'async';
    img.style.aspectRatio = `${W} / ${H}`;
    img.style.width = `min(100%, ${W}px, calc((100vh - 150px) * ${r.toFixed(4)}))`;
    img.style.width = `min(100%, ${W}px, calc((100svh - 150px) * ${r.toFixed(4)}))`;
    box.replaceChildren(img);
  }
  /* previous / next: on a set's photo, the set's other photos; otherwise the wall's order */
  const m = one ? p.pics.length : FAN_PHOTOS.length, at = one ? piece : i;
  /* the post on X the photos come from (on a set's photo's page, the one it is in) */
  const posts = (p.posts || []).map((x, k) => [x, k]).filter(([x]) => !one || x.pics.includes(piece + 1));
  $('#fn-post').hidden = !posts.length;
  $('#fn-posts').replaceChildren(...posts.map(([x, k]) => fanPost(p, x, k)));
  [['prev', (at - 1 + m) % m], ['next', (at + 1) % m]].forEach(([k, j]) => {
    $(`#fn-${k}`).href = pagePath(one ? `${p.id}/${j + 1}` : FAN_PHOTOS[j].id);
    $(`#fn-${k}-t`).textContent = one ? `No.${no2(j + 1)}` : fanTitle(FAN_PHOTOS[j]);
  });
  fanText(i, piece);
}
/* a post on X that photos of a set are the pictures of (posts in js/data.js: tools/fan_photos.py --post; k: its number
   there), laid out as a post (the user's words): at its head its author as X shows them, their picture, name and handle
   (linked to their page on X), and its day by the handle (linked to the post; no reposts or likes); its words, plain
   text; its photos as a catalog's pages are shown (strip, js/core.js), all of one height, a click opening them in a
   picture window, the arrows right under them. The head and the words take the widest photo's width (--col) */
function fanPost(p, x, k) {
  const who = x.url.split('/')[3], box = el('article', 'fn-x'), head = el('header', 'fn-head'), id = el('div', 'fn-id');
  const link = (cls, href, ...kids) => { const a = el('a', cls); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.append(...kids); return a; };
  if (x.av) {   // their picture on X (tools/fan_photos.py --avatar): their page, as their name is (once, for a reader)
    const im = el('img', 'fn-av');
    im.src = `/img/fans/av/${who}.webp`; im.width = im.height = 96; im.alt = ''; im.decoding = 'async';
    const a = link('fn-av-a', `https://x.com/${who}`, im);
    a.tabIndex = -1; a.setAttribute('aria-hidden', 'true');
    head.append(a);
  }
  const h = el('h2', 'tl-h fn-nm'), meta = el('p', 'fn-meta');
  h.append(link('', `https://x.com/${who}`, x.name || `@${who}`));
  if (x.name) meta.append(link('', `https://x.com/${who}`, `@${who}`));
  if (x.d) {   // (its words: fanText)
    const t = el('time', '', dot(x.d));
    t.dateTime = x.d;
    if (x.name) { const s = el('span', 'fn-sep', '·'); s.setAttribute('aria-hidden', 'true'); meta.append(s); }
    meta.append(link('fn-when', x.url, t));
  }
  id.append(h);
  if (meta.childNodes.length) id.append(meta);
  head.append(id);
  box.append(head);
  if (x.text) box.append(el('p', 'fn-words', x.text));   // its words in their lines, all plain text: no links (the user's word)
  const as = x.pics.map((n) => p.pics[n - 1][0] / p.pics[n - 1][1]), km = Math.sqrt(Math.max(...as));
  const ks = as.map((a) => a / km);   // one height (the user's word): the widest as wide as at one area, upright ones narrower
  box.style.setProperty('--km', km.toFixed(4));
  const row = el('div', 'cat-strip fn-strip');
  row.tabIndex = 0; row.setAttribute('role', 'region');
  row.dataset.i18nAria = 'fans.strip'; row.setAttribute('aria-label', tr('fans.strip'));
  row.style.cssText = `--k0:${ks[0].toFixed(4)};--kn:${ks[ks.length - 1].toFixed(4)};--km:${km.toFixed(4)}`;
  row.append(...x.pics.map((n, j) => {
    const im = el('img'), [W, H] = p.pics[n - 1];
    im.src = fanSrc(p, n - 1); im.width = W; im.height = H; im.alt = ''; im.decoding = 'async'; im.draggable = false;
    if (j) im.loading = 'lazy';
    im.style.setProperty('--k', ks[j].toFixed(4));
    return im;
  }));
  const turn = el('div', 'cat-turn'), at = el('p', 'cat-at'), [back, on] = [['←', 'fans.prev'], ['→', 'fans.next']].map(([t, key]) => {
    const b = el('button', 'cat-btn', t);
    b.type = 'button'; b.dataset.i18nAria = key; b.setAttribute('aria-label', tr(key));
    return b;
  });
  turn.append(back, at, on);
  box.append(row, turn);
  strip(row, at, back, on, (i, img) => zvOpen('fanpost', i, img, k)).at();
  return box;
}
/* a set's photo on its collage: a cover like the wall's, linking to the photo's page */
function fanSetCover(p, n) {
  const [W, H] = p.pics[n], a = makeCover(pagePath(`${p.id}/${n + 1}`), [[fanSrc(p, n), W, H]], 'center', n < 4);
  a.dataset.n = n;
  a.dataset.date = '';
  return a;
}
function layoutFanSet() {
  const box = $('#fn-imgs');
  if (VIEWS.fan.hidden || !box.classList.contains('pc-wall') || !box.clientWidth) return;
  const order = [...box.querySelectorAll('.cover')];
  collage(box, order, null, FAN_SET_SEED, null);
}
addEventListener('resize', () => requestAnimationFrame(() => { layoutFans(); layoutFanSet(); }));
if (document.fonts) document.fonts.ready.then(() => { layoutFans(); layoutFanSet(); });
/* the words on a page; again on a language change */
function fanText(i, piece = -1) {
  const p = FAN_PHOTOS[i], one = p.pics.length > 1 && piece >= 0;
  $('#fn-title').textContent = fanTitle(p);
  fitLine($('#fn-title'));
  const by = $('#fn-by');   // who took it (unless that is its name): their post, when there is one
  by.hidden = !p.by || p.by === p.t;
  if (p.by && p.url) {
    const a = el('a', '', p.by);
    a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
    by.replaceChildren(a);
  } else by.textContent = p.by || '';
  $('#fn-date').hidden = !p.d;
  $('#fn-date').textContent = p.d ? tr('fans.shared', { d: dot(p.d) }) : '';
  const pages = $('#fn-pages');
  pages.textContent = one ? `No.${no2(piece + 1)} / ${no2(p.pics.length)}` : p.pics.length > 1 ? pagesText(p.pics.length) : '';
  pages.hidden = !pages.textContent;
  linkLine($('#fn-goods'), tr('fans.goods'), (p.goods || []).map((s) => GOODS[bySlug[s]]).filter(Boolean).map((g) => [L(g.name), pagePath('g-' + g.slug)]));
  const box = $('#fn-imgs');
  if (box.classList.contains('pc-wall')) {   // a set's covers: each photo's number
    box.querySelectorAll('.cover').forEach((a) => {
      const n = +a.dataset.n;
      coverText(a, `No.${no2(n + 1)}`, p.d ? dot(p.d) : '', `${fanAlt(p)} (${n + 1} / ${p.pics.length})`);
    });
    layoutFanSet();   // after the words: on touch screens they sit under the photos and add to the covers' height
  } else box.querySelector('img').alt = one ? `${fanAlt(p)} (${piece + 1} / ${p.pics.length})` : fanAlt(p);
  $('#fn-posts').querySelectorAll('.fn-strip').forEach((s) => {   // the post's photos
    const ims = s.querySelectorAll('img');
    ims.forEach((im, j) => { im.alt = `${fanAlt(p)} (${j + 1} / ${ims.length})`; });
  });
  $('#fn-posts').querySelectorAll('.fn-when').forEach((a) => a.setAttribute('aria-label', tr('x.post', { d: a.textContent })));   // its day: the post on X
}
/* the picture a page shares with its wall cover, for the page morph (js/router.js): the cover's photo in front, and on
   the page that photo (its tile on a set's collage) */
const fanCoverPic = (id) => [...document.querySelectorAll(`#fc-${id} img`)].pop();
const fanPagePic = (id) => { const c = $('#fc-' + id); return (c && $(`#fn-imgs [data-n="${c.dataset.n}"] img`)) || $('#fn-imgs img'); };
/* the picture window: the photo on the page shown (key: its id, or "<id>/<n from 0>" for a set's photo); a post's
   photos (fanPostZv, key "<id>/<the post's number in its posts>") */
function fanZvPic(p, n, no) {
  const [W, H, ZW] = p.pics[n];
  return {
    src: fanSrc(p, n), zsrc: ZW ? fanSrc(p, n).replace('/img/fans/', '/img/fans/z/') : null, w: W, h: H, zw: ZW || W,
    no, cap: [fanTitle(p), p.by !== p.t && p.by].filter(Boolean).join(' · '), alt: fanAlt(p),
  };
}
function fanZv(key) {
  const [id, k] = key.split('/'), p = FAN_PHOTOS[byFan.get(id)], n = k == null ? 0 : +k;
  return [fanZvPic(p, n, `${n + 1} / ${p.pics.length}`)];
}
function fanPostZv(key) {
  const [id, k] = key.split('/'), p = FAN_PHOTOS[byFan.get(id)], { pics } = p.posts[+k];
  return pics.map((n, j) => fanZvPic(p, n - 1, `${j + 1} / ${pics.length}`));
}
$('#fn-imgs').addEventListener('click', (e) => {
  const im = e.target.closest('img');
  if (im && !im.closest('a')) zvOpen('fan', 0, im);   // a set's collage: each photo is a link to its own page
});
