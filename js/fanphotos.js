/* Fan Photos (/fans, above the board): photos of my goods taken by the people who bought them, picked and added by me
   (FAN_PHOTOS in js/data.js, made with tools/fan_photos.py), newest first, shown the way the works are: covers on a
   collage like the works wall's (js/wall.js), a set of them (one car, one share) dealt as a hand of cards like a
   collection. A cover opens its page, /fans/<no.> (the number in its id): the photo, or a set's photos as covers
   on a collage like a collection's, with no words on them (no numbers: the user's word). Its title is the account
   whose photos they are (by: @icchy_hsym), under it as a subtitle what it is (type: 痛車), each in the font of its
   place (the user's word, 2026-12-09: 標題跟副標互換, 字體也要交換); with no account its title is what it is, else
   its number. Then whichever else is known: the month it was shared, how many photos, the goods in it (linked to their
   pages); under them the post on X they come from, when they are its pictures (fanPost). A click on a photo
   opens it in a picture window with the set's others (js/lightbox.js ZV_SETS.fan, .fanpost); a set's photo has no
   page of its own (till 2026-12-08 it had, /fans/<no.>/<n>: the user wanted the window straight away). */
const byFan = new Map(FAN_PHOTOS.map((p, i) => [p.id, i]));
const fanNo = (p) => no2(Number(p.id.slice(3)));   // fp-004: No.04, /fans/04
const fanType = (p) => p.type && tr('fans.type.' + p.type);   // what it is, in the language shown: 痛車
const fanTitle = (p) => fanType(p) || `No.${fanNo(p)}`;   // its kind when known, else its number
const fanHead = (p) => p.by || fanTitle(p);   // its title: whose photos they are (their account), else its kind or number
const fanSub = (p) => (p.by && fanType(p)) || '';   // its subtitle, under an account: its kind
const fanSrc = (p, n) => `/img/fans/${p.id}_${n + 1}.webp`;
const fanMonth = (d) => dot(d.slice(0, 7));   // a day shown to its month, 2023.03 (the user's word, 2026-12-09: 日期顯示到月份就好)
const fanAlt = (p) => (p.by ? tr('fans.alt', { n: p.by }) : tr('fans.altAnon'));
const fanWall = $('#fan-wall');
const FAN_SEED = (WALL_SEED ^ 0xc2b2ae35) >>> 0, FAN_SET_SEED = (WALL_SEED ^ 0x27d4eb2f) >>> 0;   // arrangements of their own, kept while browsing like the wall's

/* a cover like a work's: the photo, or a set's photos dealt as cards (a pair both, more three of them: coverPieces),
   its words with a subtitle under its title (.ov-s, .cap-s: css/fanphotos.css). No year on it: the collage keeps them
   in the order they were added */
function fanCover(p, i) {
  const picks = p.pics.length === 2 ? [0, 1] : coverPieces({ dims: p.pics });
  const a = makeCover(pagePath(p.id), picks.map((n) => [fanSrc(p, n), p.pics[n][0], p.pics[n][1]]), 'center', i < 4);
  a.querySelector('.ov-t').after(el('span', 'ov-s'));
  a.querySelector('.cap-t').after(el('span', 'cap-s'));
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
/* a cover's title (their account), under it its subtitle (its kind), then the month and how many photos (whichever are known) */
const fanMeta = (p) => [p.d && fanMonth(p.d), p.pics.length > 1 && tr('cover.pages', { n: p.pics.length })].filter(Boolean).join(' · ');
function fansText() {
  fanWall.querySelectorAll('.cover').forEach((a) => {
    const p = FAN_PHOTOS[byFan.get(a.id.slice(3))];
    coverText(a, fanHead(p), fanMeta(p), `${fanTitle(p)} · ${fanAlt(p)}`);
    a.querySelector('.ov-s').textContent = a.querySelector('.cap-s').textContent = fanSub(p);
  });
  fanFit();
}
/* the wall keeps to one room, its covers as big as lets all of them stay in it, smaller as more come (the user's word,
   2026-12-11: 所有照片固定放在一個範圍裡, 以後再新增照片的話就逐漸把所有封面縮小): a screen's height under the header
   (.fan-room, css/fanphotos.css; the screen with its bars shown, which does not change as a phone's bars come and go).
   On touch screens a cover's words sit under it and would not fit so small a cover: there the wall is as it was (the
   user's word, 2026-12-11, shown it one screen high with no words under the covers: 手機維持現在) */
const fanRoom = el('div', 'fan-room');
fanRoom.setAttribute('aria-hidden', 'true');
fanWall.before(fanRoom);
const fanTouch = matchMedia('(hover: none)');
function layoutFans() {
  if (VIEWS.fans.hidden || !fanWall.clientWidth) return;
  const order = [...fanWall.querySelectorAll('.cover')];
  if (fanTouch.matches) collage(fanWall, order, null, FAN_SEED, null);
  else collageFit(fanWall, order, FAN_SEED, fanRoom.offsetHeight);
  fanFit();
}
/* a cover's words over it, on so small a cover: its title (the account) on one line, a long one shrunk to fit, and its
   subtitle (the kind) never bigger than that (--t: css/fanphotos.css) */
function fanFit() {
  fanWall.querySelectorAll('.ov-t').forEach((t) => {
    t._fitMin = 11;
    fitLine(t);
    t.parentElement.style.setProperty('--t', t.style.fontSize || '');
  });
}

/* ---------- a page: a photo's, or a set's (its photos on a collage, as a collection's pieces are on its page) ---------- */
function renderFan(i) {
  const p = FAN_PHOTOS[i], set = p.pics.length > 1, box = $('#fn-imgs');
  box.removeAttribute('style');   // a collage's height
  box.className = set ? 'pc-wall' : 'proj-imgs';
  if (set) box.replaceChildren(...p.pics.map((d, n) => fanSetCover(p, n)));
  else {
    const [W, H] = p.pics[0], r = W / H, img = el('img');
    img.src = fanSrc(p, 0);
    img.width = W; img.height = H;
    img.decoding = 'async';
    img.style.aspectRatio = `${W} / ${H}`;
    img.style.width = `min(100%, ${W}px, calc((100vh - 150px) * ${r.toFixed(4)}))`;
    img.style.width = `min(100%, ${W}px, calc((100svh - 150px) * ${r.toFixed(4)}))`;
    box.replaceChildren(img);
  }
  /* the posts on X the photos come from */
  const posts = p.posts || [];
  $('#fn-post').hidden = !posts.length;
  $('#fn-posts').replaceChildren(...posts.map((x, k) => fanPost(p, x, k)));
  fanNear(i).forEach(([k, j]) => { $(`#fn-${k}`).href = pagePath(FAN_PHOTOS[j].id); });
  fanText(i);
  layoutFanSet();
}
/* a post on X that photos of a set are the pictures of (posts in js/data.js: tools/fan_photos.py --post; k: its number
   there), laid out as a post (the user's words): at its head its author as X shows them, their picture, name and handle
   (linked to their page on X), and its month by the handle (linked to the post; no reposts or likes); its words, plain
   text; its photos as a catalog's pages are shown (strip, js/core.js), all of one height, a click opening them in a
   picture window, the arrows right under them. The head and the words take the widest photo's width (--col) */
/* a post's pictures as [src, dims], in their order on X (its pics: photo j of the post at j - 1): one of the set's
   photos (its number), a picture of the post's own ([w, h(, full w, h)]: shown under the post only, not among the
   set's photos at the top, the user's word, 2026-12-09: 底下補上那3張 不用放到上面), or none (null: left out) */
const fanPostPics = (p, x) => x.pics.flatMap((v, j) => (v === null ? []
  : typeof v === 'number' ? [[fanSrc(p, v - 1), p.pics[v - 1]]]
    : [[`/img/fans/post/${x.url.split('/').pop()}_${j + 1}.webp`, v]]));
function fanPost(p, x, k) {
  const who = x.url.split('/')[3], box = el('article', 'fn-x'), head = el('header', 'fn-head'), id = el('div', 'fn-id');
  const link = (cls, href, ...kids) => { const a = el('a', cls); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.append(...kids); return a; };
  if (x.av) {   // their picture on X (tools/fan_photos.py --avatar): only a picture, no frame, no link (the user's word, 2026-12-09)
    const im = el('img', 'fn-av');
    im.src = `/img/fans/av/${who}.webp`; im.width = im.height = 96; im.alt = ''; im.decoding = 'async';
    head.append(im);
  }
  const h = el('h2', 'tl-h fn-nm'), meta = el('p', 'fn-meta');
  h.append(link('', `https://x.com/${who}`, x.name || `@${who}`));
  if (x.name) meta.append(link('', `https://x.com/${who}`, `@${who}`));
  if (x.d) {   // (its words: fanText)
    const t = el('time', '', dot(x.d));   // to its day (the user's word, 2026-12-09: 貼文這邊的日期 可以顯示日)
    t.dateTime = x.d;
    if (x.name) { const s = el('span', 'fn-sep', '·'); s.setAttribute('aria-hidden', 'true'); meta.append(s); }
    meta.append(link('fn-when', x.url, t));
  }
  id.append(h);
  if (meta.childNodes.length) id.append(meta);
  head.append(id);
  box.append(head);
  if (x.text) box.append(el('p', 'fn-words', x.text));   // its words in their lines, all plain text: no links (the user's word)
  const pics = fanPostPics(p, x), as = pics.map(([, [W, H]]) => W / H), km = Math.sqrt(Math.max(...as));
  const ks = as.map((a) => a / km);   // one height (the user's word): the widest as wide as at one area, upright ones narrower
  box.style.setProperty('--km', km.toFixed(4));
  const row = el('div', 'cat-strip fn-strip');
  row.tabIndex = 0; row.setAttribute('role', 'region');
  row.dataset.i18nAria = 'fans.strip'; row.setAttribute('aria-label', tr('fans.strip'));
  row.style.cssText = `--k0:${ks[0].toFixed(4)};--kn:${ks[ks.length - 1].toFixed(4)};--km:${km.toFixed(4)}`;
  row.append(...pics.map(([src, [W, H]], j) => {
    const im = el('img');
    im.src = src; im.width = W; im.height = H; im.alt = ''; im.decoding = 'async'; im.draggable = false;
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
/* a set's photo on its collage: a cover like the wall's with no words (no numbers: the user's word), a button opening
   the photo in a picture window (fanOpen) */
function fanSetCover(p, n) {
  const [W, H] = p.pics[n], a = makeCover('', [[fanSrc(p, n), W, H]], 'center', n < 4);
  a.removeAttribute('href');
  a.querySelectorAll('.ov, .cap').forEach((s) => s.remove());
  a.setAttribute('role', 'button');
  a.tabIndex = 0;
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
/* previous / next of the page shown: the wall's order */
const fanNear = (i) => [['prev', (i - 1 + FAN_PHOTOS.length) % FAN_PHOTOS.length], ['next', (i + 1) % FAN_PHOTOS.length]];
/* the words on a page; again on a language change */
function fanText(i) {
  const p = FAN_PHOTOS[i];
  const title = $('#fn-title');   // its title: who took it (their account), linked to their post when there is one
  if (p.by && p.url) {
    const a = el('a', '', p.by);
    a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
    title.replaceChildren(a);
  } else title.textContent = fanHead(p);
  fitLine(title);
  const sub = $('#fn-sub');   // its subtitle, under an account: what it is
  sub.textContent = fanSub(p);
  sub.hidden = !sub.textContent;
  $('#fn-date').hidden = !p.d;
  $('#fn-date').textContent = p.d ? tr('fans.shared', { d: fanMonth(p.d) }) : '';
  fanNear(i).forEach(([k, j]) => { $(`#fn-${k}-t`).textContent = fanHead(FAN_PHOTOS[j]); });
  const pages = $('#fn-pages');
  pages.textContent = p.pics.length > 1 ? pagesText(p.pics.length) : '';
  pages.hidden = !pages.textContent;
  linkLine($('#fn-goods'), tr('fans.goods'), (p.goods || []).map((s) => GOODS[bySlug[s]]).filter(Boolean).map((g) => [L(g.name), pagePath('g-' + g.slug)]));
  const box = $('#fn-imgs');
  if (box.classList.contains('pc-wall')) {   // a set's covers: words only for a reader, which photo it is
    box.querySelectorAll('.cover').forEach((a) => a.setAttribute('aria-label', `${fanAlt(p)} (${+a.dataset.n + 1} / ${p.pics.length})`));
  } else box.querySelector('img').alt = fanAlt(p);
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
/* the picture window: the page's photos (key: its id); a post's photos (fanPostZv, key "<id>/<the post's number in its
   posts>") */
function fanZvPic(p, src, [W, H, ZW], no) {
  return {
    src, zsrc: ZW ? src.replace('/img/fans/', '/img/fans/z/') : null, w: W, h: H, zw: ZW || W,
    no, cap: [fanHead(p), fanSub(p)].filter(Boolean).join(' · '), alt: fanAlt(p),
  };
}
function fanZv(id) {
  const p = FAN_PHOTOS[byFan.get(id)];
  return p.pics.map((d, n) => fanZvPic(p, fanSrc(p, n), d, `${n + 1} / ${p.pics.length}`));
}
function fanPostZv(key) {
  const [id, k] = key.split('/'), p = FAN_PHOTOS[byFan.get(id)], pics = fanPostPics(p, p.posts[+k]);
  return pics.map(([src, d], j) => fanZvPic(p, src, d, `${j + 1} / ${pics.length}`));
}
/* the photo, or a set's photo on its collage (a click, Enter or Space): in a picture window, the set's others a step away */
function fanOpen(e) {
  const c = e.target.closest('.cover'), im = c ? c.querySelector('img') : e.target.closest('img');
  if (im) zvOpen('fan', c ? +c.dataset.n : 0, im);
}
$('#fn-imgs').addEventListener('click', fanOpen);
$('#fn-imgs').addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.cover')) { e.preventDefault(); fanOpen(e); }
});
