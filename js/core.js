/* Shared helpers: lookups, DOM shortcuts, the page views, cssUrl */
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
   links: [words, address] */
function linkLine(box, words, links) {
  while (box.children.length > links.length) {
    const last = box.lastElementChild;
    last.previousSibling.remove();
    last.remove();
  }
  links.forEach(([t, href], k) => {
    let a = box.children[k];
    if (!a) { a = el('a'); box.append(document.createTextNode(''), a); }
    a.previousSibling.data = k ? tr('list.sep') : words;
    a.textContent = t;
    a.href = href;
  });
  box.hidden = !links.length;
}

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

/* ---------- addresses: every page has a path, in folders as the menu has them (the user's scheme, 2026-11-28; works in
   their category's folder since 2026-12-06):
     /illustrations (its categories /illustrations/fanart, /originalart, /nsfw; a tag's page /illustrations/tags/<tag>);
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
  const [base, piece] = h.split('/');   // a collection's piece: 'w-<id>/<n>'; a set's photo: 'fp-<no.>/<n>'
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
