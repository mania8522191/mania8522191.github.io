/* Shared helpers: lookups, DOM shortcuts, the page views, cssUrl */
/* hover looks only for a mouse (css: :where(html:not(.touch)) inside @media (hover:hover) and (pointer:fine)). A
   Samsung tablet with an S Pen tells the page it can hover, so a finger lit things there (the user, 2026-12-13:
   還是一樣，samsung tab s8，chrome; 用筆也要移除，行動版都不保留懸停特效). So the page goes by what is used: a finger or pen marks it touch, a mouse unmarks it;
   a touch screen starts marked until a mouse moves. */
/* A phone or tablet (a touch screen that is not a Windows or Chromebook laptop) never gets hover looks: its pen
   hovering over the screen can pass for a mouse. NO_HOVER: the page behaves as on a screen that can't hover;
   hoverBy(e): a pointer event from a real mouse. */
const HANDHELD = navigator.maxTouchPoints > 0 && !/Windows NT|CrOS/.test(navigator.userAgent);
const NO_HOVER = HANDHELD || matchMedia('(hover: none)').matches;
const hoverBy = (e) => e.pointerType === 'mouse' && !HANDHELD;
const inputBy = (e) => document.documentElement.classList.toggle('touch', !hoverBy(e));
if (navigator.maxTouchPoints > 0) document.documentElement.classList.add('touch');
if (HANDHELD) document.documentElement.classList.add('handheld');   // css: what a screen that can't hover gets
addEventListener('pointerover', inputBy, { capture: true, passive: true });
addEventListener('pointerdown', inputBy, { capture: true, passive: true });
const byId = Object.fromEntries(WORKS.map((w, i) => [w.id, i]));
/* when a work was finished: its year and month (ym), or, for one without (most older works), the month it went up
   on pixiv. The wall, its year headers and a work's previous / next go by it, latest first. */
const madeOn = (w) => (w.ym ? w.ym.replace('.', '-') : w.d.slice(0, 7));
const byMade = (a, b) => madeOn(b).localeCompare(madeOn(a)) || b.d.localeCompare(a.d) || b.id.localeCompare(a.id);
const CAT_LIST = { fan: WORKS.filter((w) => w.cat === 'fan').sort(byMade), original: WORKS.filter((w) => w.cat === 'original').sort(byMade) };   // Fan Art (pixiv fan works) / Original Art
const bySlug = Object.fromEntries(GOODS.map((g, i) => [g.slug, i]));
const byBook = Object.fromEntries(BOOKS.map((b, i) => [b.slug, i]));
const evName = (ev) => `Fancy Frontier ${ev.slice(2)}`;   // an event's full name ("FF47")
const $ = (s) => document.querySelector(s);
const dot = (d) => d.replaceAll('-', '.');
const src = (id, n) => `/img/${id}${n ? '_p' + n : ''}.webp`;
/* a round light behind a see-through picture's art (--lit), as wide as this many times the art is tall: a cut-out
   character's (a work's characters all on lights of one size, as for the tallest of them); a round picture's, bigger,
   as the picture covers the light's middle */
const LIT = { fig: 1.2, round: 1.4 };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const VIEWS = { home: $('#v-home'), works: $('#v-works'), work: $('#v-work'), tag: $('#v-tag'), goods: $('#v-goods'), catalog: $('#v-catalog'), item: $('#v-item'), artbook: $('#v-artbook'), book: $('#v-book'), game: $('#v-game'), event: $('#v-event'), about: $('#v-about'), fans: $('#v-fans'), fan: $('#v-fan') };

/* a page's cross-links, a line of them after its words ("這張插畫做成了周邊：A、B"); hidden when there are none.
   links: [words, address, words before it (optional)]. Each is a link inside words (.peek), with its window */
function linkLine(box, words, links) {
  while (box.children.length > links.length) {
    const last = box.lastElementChild;
    last.previousSibling.remove();
    last.remove();
  }
  links.forEach(([t, href, pre], k) => {
    let a = box.children[k];
    if (!a) { a = el('a', 'peek'); a.append(''); box.append(document.createTextNode(''), a); }
    a.previousSibling.data = (k ? tr('list.sep') : words) + (pre || '');
    a.firstChild.data = t;
    a.href = href;
    a.classList.remove('open');   // (the page shown again, or another in its place: its windows closed)
    peekSet(a);
  });
  box.hidden = !links.length;
}
/* a link inside words (.peek, css/base.css): its window holds what it goes to, a goods' first cut-out, a book (in 3D)
   or the game's picture. The picture loads when it is first wanted (peekLoad: a
   mouse coming onto its line, or a first tap), not with the page */
/* the window's inside for an address (null: it has none). A book shows as the 3D book of the art books' list (js/book3d.js,
   the user's: 「圖一顯示的縮圖改成圖二」), drawn once its cover loads */
function peekPop(href) {
  const n = pageName(href), book = n.startsWith('ab-') && BOOKS[byBook[n.slice(3)]];
  const pic = n.startsWith('g-') ? `/img/goods-${n.slice(2)}-1.webp` : n === 'game' ? '/img/game-cover.webp' : '';
  if (!book && !pic) return null;
  const pop = el('span', 'pop');
  pop.setAttribute('aria-hidden', 'true');
  pop.dataset.for = n;
  if (book) { pop.classList.add('pop-bk'); pop.append(b3Make(book, false)); return pop; }
  const img = el('img');
  img.alt = '';
  img.dataset.src = pic;
  img.classList.toggle('gm', n === 'game');
  pop.append(img);
  return pop;
}
function peekSet(a) {
  const href = a.getAttribute('href'), old = a.querySelector('.pop');
  if (old && old.dataset.for === pageName(href)) return;
  if (old) old.remove();
  const pop = peekPop(href);
  if (pop) a.append(pop);
}
const peekLoad = (line) => {
  line.querySelectorAll('.pop img:not([src])').forEach((i) => {
    i.decoding = 'async';
    i.src = i.dataset.src;
    i.decode().then(() => i.classList.add('loaded'), () => {});   // it fades in once it can be drawn
  });
  line.querySelectorAll('.pop .b3:not(.loaded)').forEach((b) => b3Load(b).then(() => b.classList.add('loaded')));
};
/* placed as it opens: under the words when the header leaves no room above them, and moved in from a side of the
   screen (--px), its tail staying at the words. Its size is css/base.css's (--pw, --ph): a closed one has none */
function peekPlace(a) {
  if (!a.querySelector('.pop')) return;
  peekLoad(a.parentElement);
  const s = getComputedStyle(a), pw = parseFloat(s.getPropertyValue('--pw')), ph = parseFloat(s.getPropertyValue('--ph'));
  const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, w = document.documentElement.clientWidth, m = 12;
  a.classList.toggle('below', r.top - ph - 16 < $('.site-head').getBoundingClientRect().bottom + m);
  a.style.setProperty('--px', `${Math.round(Math.max(m - (cx - pw / 2), Math.min(0, w - m - (cx + pw / 2))))}px`);
}
document.addEventListener('pointerover', (e) => {
  if (!hoverBy(e) || !(e.target instanceof Element)) return;
  const a = e.target.closest('.peek');
  if (a) peekPlace(a);
  else if (e.target.querySelector(':scope > .peek')) peekLoad(e.target);   // onto a line: its pictures start coming
});
document.addEventListener('focusin', (e) => { const a = e.target instanceof Element && e.target.closest('.peek'); if (a) peekPlace(a); });

/* a line of words that stays on one line (a page's title, a book's name): when it is too long for its line, its font
   shrinks to fit (down to a floor). Measured again when the line's width changes, and once more fonts have come */
function fitLine(el) {
  el.style.fontSize = '';
  const w = el.clientWidth, sw = el.scrollWidth;
  el._fitW = w;
  if (w && sw > w + 1) el.style.fontSize = `${Math.max(el._fitMin || 9, parseFloat(getComputedStyle(el).fontSize) * w / sw * 0.985).toFixed(2)}px`;
  if (el.parentElement && el.parentElement.classList.contains('ttl')) backFit();   // a page's title: the back button keeps to its words (a card's name may not be in the page yet)
}
const fitRO = 'ResizeObserver' in window
  ? new ResizeObserver((es) => es.forEach((e) => { if (e.target.clientWidth !== e.target._fitW) fitLine(e.target); }))   // a new width, not just a new font
  : null;
function fitWatch(el, min) {
  el.classList.add('fit');
  el._fitMin = min;
  fitLine(el);
  if (fitRO) fitRO.observe(el);
  return el;
}
if (!fitRO) addEventListener('resize', () => document.querySelectorAll('.fit').forEach(fitLine));
if (document.fonts) {   // measured again in the real font (a title's glyphs may come in a font file of their own, later)
  const refit = () => document.querySelectorAll('.fit').forEach(fitLine);
  document.fonts.ready.then(refit);
  document.fonts.addEventListener('loadingdone', refit);
}
/* the titles of the pages inside a part (a work, a book, a catalog, an item): one line, as wide as the line allows up
   to the one width they share (css/nav.css .ttl), a long one in a smaller font */
['#wk-title', '#bk-title', '#catalog-title', '#it-title', '#fn-title'].forEach((s) => fitWatch($(s), 9));

/* ---------- pictures side by side, one in the middle at a time (.cat-strip, css/goods.css): an event's catalog
   (js/goods.js), a fan photo's post on X (js/fanphotos.js). The mouse drags them left and right (a finger swipes them,
   a trackpad scrolls them), and each comes to rest in the middle (scroll snap); a drag of a fifth of a picture or more
   goes on to the next one. The arrows under them turn, and the count between shows the one in the middle. A picture
   clicked without being dragged opens (open: its number from 0, the picture); seen: the one in the middle, each time.
   Returns at() (the one in the middle, its count and arrows brought up to date), go(n) and stop() (a drag or a glide
   under way forgotten, for new pictures) ---------- */
function strip(box, count, prev, next, open, seen) {
  let drag = null, to = null;   // a drag of the mouse under way; where the pictures glide to after it (scrollLeft)
  const kids = () => box.children;
  const mid = (k) => { const r = k.getBoundingClientRect(), b = box.getBoundingClientRect(); return box.scrollLeft + r.left + r.width / 2 - b.left - b.width / 2; };   // the scrollLeft that puts it in the middle
  function at() {
    const ks = kids(), n = ks.length;
    let i = 0, best = Infinity;
    for (let k = 0; k < n; k++) { const d = Math.abs(mid(ks[k]) - box.scrollLeft); if (d < best) { best = d; i = k; } }
    if (n) seen?.(ks[i]);
    count.textContent = `${i + 1} / ${n}`;
    prev.disabled = i === 0;
    next.disabled = i >= n - 1;
    return i;
  }
  function go(i) {
    const ks = kids(), k = ks[Math.min(ks.length - 1, Math.max(0, i))];
    if (!k) return;
    seen?.(k);
    box.scrollTo({ left: mid(k), behavior: CALM ? 'auto' : 'smooth' });
  }
  box.addEventListener('pointerdown', (e) => {
    if (box.childElementCount > 1 && e.pointerType !== 'touch' && e.button === 0) drag = { x: e.clientX, left: box.scrollLeft, from: at(), id: e.pointerId, moved: false };
  });
  box.addEventListener('pointermove', (e) => {
    const d = drag;
    if (!d || e.pointerId !== d.id || (!d.moved && Math.abs(e.clientX - d.x) < 6)) return;
    if (!d.moved) {   // a drag, not a click: the pictures follow the mouse, unsnapped
      d.moved = true;
      to = null;   // (taken again while still gliding)
      box.setPointerCapture(d.id);
      box.classList.add('held');
    }
    box.scrollLeft = d.left - (e.clientX - d.x);
  });
  /* let go, the pictures glide to the one in the middle with snapping off, and it comes back once they are there: not
     at the first scrollend, which can be the drag's own last move, so that snapping came back as the glide began and
     the pictures jumped instead (it depended on how the mouse was let go) */
  function rest() {
    if (to === null || (drag && drag.moved) || Math.abs(box.scrollLeft - to) > 1) return;
    to = null;
    box.classList.remove('held');
  }
  box.addEventListener('scrollend', rest);
  const letGo = (e) => {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    drag = null;
    if (!d.moved) return;
    const ks = kids(), went = box.scrollLeft - d.left;
    let i = at();
    if (i === d.from && Math.abs(went) >= ks[i].offsetWidth / 5) i += Math.sign(went);
    i = Math.min(ks.length - 1, Math.max(0, i));
    const target = to = mid(ks[i]);
    go(i);
    rest();   // already there: no glide, no scrollend
    setTimeout(() => {   // a glide cut short by another scroll: snapping comes back all the same
      if (to !== target || (drag && drag.moved)) return;
      to = null;
      box.classList.remove('held');
    }, 1500);
  };
  box.addEventListener('pointerup', letGo);
  box.addEventListener('pointercancel', letGo);
  box.addEventListener('scroll', at, { passive: true });
  prev.addEventListener('click', () => go(at() - 1));
  next.addEventListener('click', () => go(at() + 1));
  box.addEventListener('click', (e) => {
    if (e.target.matches('img')) open([...kids()].indexOf(e.target), e.target);
  });
  return { at, go, stop() { drag = to = null; box.classList.remove('held'); } };
}

/* ---------- addresses: every page has a path, in folders as the menu has them (the user's scheme, 2026-11-28; works in
   their category's folder since 2026-12-06):
     /illustrations/fanart, /originalart, /nsfw: the wall's categories (Fan Art its first page: /illustrations itself
       goes there, the user's 不用 /illustrations 這個網址, 2026-12-13); a tag's page /illustrations/tags/<tag>;
       a work in its category's folder, /illustrations/fanart/<year>/<no.> (or /originalart/…): the category's works of
       that year numbered from the oldest, 01 up (the wall's dates); a collection's piece one folder further,
       /illustrations/fanart/<year>/<no.>/<piece>
     /art-books, a book /art-books/<year>/<no.> (numbered the same way)
     /goods, an event's catalog /goods/<year>/<event>, its goods /goods/<year>/<event>/<no.> in the catalog's order
     /event /game /about (the profile, then the contacts)
     /fans (the fan photos, then the board; the board's review page /board/admin), a fan photo (or a set of them)
       /fans/<no.>, the number in its id; a set's photo one folder further, /fans/<no.>/<n>
   The code names a page the short way, as the old addresses with # did ('w-<id>', 't-<tag>', 'ab-<slug>', 'g-<slug>',
   'goods', 'about'…): pagePath gives its path, pageName the other way. An old address with # still opens its page and
   takes the new form (js/router.js), and so does one from before the categories' folders or the merged pages
   (oldName). A new work dated before others of its year (in its category) moves their numbers on ---------- */
const PAGE_SECTIONS = { home: '', work: 'illustrations', fanart: 'illustrations/fanart', original: 'illustrations/originalart',
  nsfw: 'illustrations/nsfw', artbook: 'art-books', goods: 'goods', event: 'event', game: 'game', about: 'about',
  fans: 'fans', 'board-admin': 'board/admin', timeline: 'illustrations' };
/* the parts of a page that were pages of their own till the user merged them into it (2026-12-08): the name opens the
   page there (js/router.js), under the page's address */
const PAGE_PARTS = { contact: 'about', board: 'fans' };
const CAT_DIR = { fan: 'illustrations/fanart', original: 'illustrations/originalart' };   // a work's folder, by its category
const two = (n) => String(n).padStart(2, '0');
let addressBook = null;   // every work's, book's, catalog's and goods' folder and number (made on first use, from the data)
function addresses() {
  if (addressBook) return addressBook;
  const to = new Map(), from = new Map(), old = new Map();
  const put = (name, path) => { to.set(name, path); from.set(path, name); };
  const numbered = (list, year, order, name, section, keep = put) => {   // by year, then oldest first: 01, 02…
    const years = new Map();
    for (const x of list) years.set(year(x), [...(years.get(year(x)) || []), x]);
    years.forEach((xs, y) => xs.sort(order).forEach((x, k) => keep(name(x), `${section}/${y}/${two(k + 1)}`)));
  };
  const workYear = (w) => madeOn(w).slice(0, 4), workOrder = (a, b) => madeOn(a).localeCompare(madeOn(b)) || a.d.localeCompare(b.d) || a.id.localeCompare(b.id);
  for (const cat in CAT_DIR) numbered(WORKS.filter((w) => w.cat === cat), workYear, workOrder, (w) => 'w-' + w.id, CAT_DIR[cat]);
  numbered(WORKS, workYear, workOrder, (w) => 'w-' + w.id, 'illustrations', (name, path) => old.set(path, name));   // as numbered before: all categories together
  numbered(BOOKS, (b) => b.ym.slice(0, 4), (a, b) => a.ym.localeCompare(b.ym), (b) => 'ab-' + b.slug, 'art-books');
  for (const p of FAN_PHOTOS) {   // a fan photo: its id's number (under /fan-photos till 2026-12-08)
    put(p.id, 'fans/' + two(Number(p.id.slice(3))));
    old.set('fan-photos/' + two(Number(p.id.slice(3))), p.id);
  }
  /* goods: their event's folder (its catalog's date, else its art book's), numbered in the catalog's order */
  const evYear = (ev) => (CATALOGS.find((c) => c.ev === ev)?.d || BOOKS.find((b) => b.ev === ev)?.ym || String(GOODS.find((g) => g.ev === ev && g.year)?.year || '0000')).slice(0, 4);
  for (const ev of new Set(GOODS.map((g) => g.ev).concat(CATALOGS.map((c) => c.ev)))) {
    const dir = `goods/${evYear(ev)}/${ev.toLowerCase()}`;
    if (CATALOGS.some((c) => c.ev === ev)) put(`g-${ev.toLowerCase()}-catalog`, dir);
    GOODS.filter((g) => g.ev === ev).sort((a, b) => (a.pg ?? 0) - (b.pg ?? 0)).forEach((g, k) => put('g-' + g.slug, `${dir}/${two(k + 1)}`));
  }
  return (addressBook = { to, from, old });
}
function pagePath(name) {
  const h = String(name).replace(/^#/, '');
  if (h in PAGE_SECTIONS) return '/' + PAGE_SECTIONS[h];
  if (h in PAGE_PARTS) return pagePath(PAGE_PARTS[h]);
  if (h.startsWith('t-')) return '/illustrations/tags/' + h.slice(2);   // (the tag already encoded)
  const [base, piece] = h.split('/');   // a collection's piece: 'w-<id>/<n>' (a set's photo, 'fp-<no.>/<n>', had a page till 2026-12-08: the router opens its set)
  const path = addresses().to.get(base);
  return path ? '/' + path + (piece ? '/' + two(piece) : '') : '/' + h;   // (an unknown page: the router shows Home)
}
function pageName(path) {
  const p = String(path).replace(/^\/+|\/+$/g, '');
  const section = Object.keys(PAGE_SECTIONS).find((k) => PAGE_SECTIONS[k] === p);
  if (section) return section;
  if (p.startsWith('illustrations/tags/')) return 't-' + p.slice('illustrations/tags/'.length);
  const { from } = addresses(), piece = /^(illustrations\/[a-z]+\/\d{4}\/\d+|fans\/\d+)\/(\d+)$/.exec(p);
  if (from.has(p)) return from.get(p);
  if (piece && from.has(piece[1])) return from.get(piece[1]) + '/' + Number(piece[2]);
  return oldName(p) || p || 'home';
}
/* an address from before the categories had folders (until 2026-12-06): a work /illustrations/<year>/<no.> (its year's
   works numbered with all categories together; a collection's piece one folder further), the categories
   /illustrations/fan-art and /original-art; from before the menu's pages were merged (until 2026-12-08): /profile,
   /contact, /board, /fan-photos and a fan photo /fan-photos/<no.> (a set's photo one folder further). Its page's name,
   or '' (path: without its slashes at either end) */
const OLD_SECTIONS = { 'illustrations/fan-art': 'fanart', 'illustrations/original-art': 'original', profile: 'about',
  contact: 'contact', board: 'board', 'fan-photos': 'fans' };
function oldName(p) {
  if (p in OLD_SECTIONS) return OLD_SECTIONS[p];
  const m = /^(illustrations\/\d{4}\/\d+|fan-photos\/\d+)(?:\/(\d+))?$/.exec(p), { old } = addresses();
  return m && old.has(m[1]) ? old.get(m[1]) + (m[2] ? '/' + Number(m[2]) : '') : '';
}
/* a picture's path from the data (img/…, as the files are named there), from the site's root */
const fromRoot = (p) => (/^(\/|[a-z]+:)/.test(p) ? p : '/' + p);

/* a url() for a CSS custom property, made absolute so it points at the same file whichever stylesheet uses it */
const cssUrl = (path) => `url("${new URL(path, location.origin + '/').href}")`;

/* ---------- a row of choices with one gold line under the chosen one (the categories over the wall, .cats; the
   languages, .lang): the line glides from the old choice to the new one, as the header's does (.nav-ink, js/router.js).
   It sits under the words, --ink-gap below them (padding left out), and finds its place again when the row or a
   choice changes size, or the row is shown (the user: 有底線的按鈕全都統一…金色底線…直接滑過去到點擊的分類, 2026-12-13) ---------- */
function inkRow(box, chosen) {
  const ink = el('span', 'ink');
  ink.setAttribute('aria-hidden', 'true');
  box.classList.add('has-ink');
  box.append(ink);
  let placed = false;
  const move = (to) => {
    if (to === true) placed = false;   // the row moved: there at once
    const c = to instanceof Element ? to : box.querySelector(chosen);
    if (!c || !c.offsetWidth) { if (!c) { ink.style.opacity = '0'; placed = false; } return; }   // hidden: placed when shown
    const s = getComputedStyle(c), gap = parseFloat(getComputedStyle(box).getPropertyValue('--ink-gap')) || 5;
    const pl = parseFloat(s.paddingLeft), pr = parseFloat(s.paddingRight), pb = parseFloat(s.paddingBottom);
    const y = c.offsetTop + c.offsetHeight - pb + gap;
    if (!placed && to instanceof Element) {   // no line yet (none chosen): it grows out from the middle of the one clicked
      ink.style.transition = 'none';
      ink.style.width = '0px';
      ink.style.transform = `translate(${c.offsetLeft + c.offsetWidth / 2}px,${y}px)`;
      ink.style.opacity = '1';
      void ink.offsetWidth;
      ink.style.transition = '';
      placed = true;
    }
    if (!placed) ink.style.transition = 'none';
    ink.style.width = `${c.offsetWidth - pl - pr}px`;
    ink.style.transform = `translate(${c.offsetLeft + pl}px,${y}px)`;
    ink.style.opacity = '1';
    if (!placed) { void ink.offsetWidth; ink.style.transition = ''; placed = true; }
  };
  new MutationObserver(move).observe(box, { subtree: true, attributes: true, attributeFilter: ['aria-current', 'aria-pressed'] });
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => move(true));
    ro.observe(box);
    [...box.children].forEach((c) => { if (c !== ink) ro.observe(c); });
  } else addEventListener('resize', () => move(true));
  if (document.fonts) document.fonts.ready.then(() => move(true));
  move();
  return move;   // move(a choice): the line to that one now, before it is chosen
}
document.querySelectorAll('.cats').forEach((b) => inkRow(b, 'a[aria-current="true"]'));
document.querySelectorAll('.lang').forEach((b) => inkRow(b, 'button[aria-pressed="true"]'));
