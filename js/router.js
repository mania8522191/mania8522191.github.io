/* Page changes: routing by the address's path, the category curtain, page morphs, the nav underline */
/* ---------- pages by path (their names and paths: pagePath in js/core.js, which lists them): / (the carousel), the
   wall and its works, a tag's works, the art books, the goods, /event, /game, /about (the profile and the contacts),
   /fans (the fan photos and the board; /board/admin: the board's review page) and a fan photo's. A link inside the site
   changes the page without loading it again (go, js/main.js); Cloudflare answers every such path with index.html, and
   404.html sends a visitor back here when GitHub is reached without it ---------- */
let view = null, lastWork = null, lastPiece = -1, lastItem = null, lastFan = null;
/* where each page was scrolled when it was left (by its address), to come back to it there. The site places the page
   itself on every change, so the browser's own scroll restoration is off: on Back it scrolled the page being left
   first, under the picture about to go back into its list, and then the list was not where it had been */
const leftAt = new Map();
let shownAt = null;   // the address of the page on screen
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
/* back to a list (or a collection's grid) from one of its pages: just where it was left, so the picture goes back
   into its place; if it does not show there (another page was opened since), it comes to the middle of the screen */
function backTo(e) {
  const y = leftAt.get(location.pathname);
  if (y != null) scrollTo(0, y);
  if (!onScreen(e)) e.scrollIntoView({ block: 'center' });
}
function parse() {
  let h = pageName(location.pathname);
  if (oldName(location.pathname.replace(/^\/+|\/+$/g, ''))) history.replaceState(history.state, '', pagePath(h) + location.search);   // from before the categories' folders
  /* an address from before (#w-<id>), or the page 404.html sent here (?p=<path>): that page, under its path */
  const q = new URLSearchParams(location.search), sent = q.get('p'), old = location.hash.slice(1);
  if (sent || old) {
    h = sent ? pageName(sent) : old;
    q.delete('p');
    const rest = q.toString();
    history.replaceState(history.state, '', pagePath(h) + (rest ? '?' + rest : ''));
  }
  try { h = decodeURIComponent(h); } catch (e) { /* malformed shared URL: fall back to the home page */ }
  const catalog = CATALOGS.find((c) => h === 'g-' + catalogSlug(c) || h === 'w-' + c.id);
  if (catalog) {
    if (h.startsWith('w-')) {
      h = 'g-' + catalogSlug(catalog);
      history.replaceState(history.state, '', pagePath(h) + location.search);
    }
    return { h, next: 'catalog', catalog };
  }
  if (h === 'about' || h === 'fans' || h === 'goods' || h === 'game' || h === 'event') return { h, next: h, idx: -1 };
  if (h in PAGE_PARTS) return { h, next: PAGE_PARTS[h], idx: -1, part: h };   // an old page, now a part of one: there
  if (h === 'board-admin') return { h, next: 'fans', idx: -1 };
  if (h.startsWith('fp-') && byFan.has(h.split('/')[0])) {   // a fan photo or a set (js/fanphotos.js)
    const id = h.split('/')[0];
    if (h !== id) {   // a set's photo, which had a page of its own till 2026-12-08: its set's now
      h = id;
      history.replaceState(history.state, '', pagePath(h) + location.search);
    }
    return { h, next: 'fan', idx: byFan.get(id) };
  }
  if (h === 'work' || h === 'timeline') {   // the wall's own address (and #timeline, an old one): Fan Art, its first page, at
    h = 'fanart';   // Fan Art's address (the user: 不用 /illustrations 這個網址, 2026-12-13)
    history.replaceState(history.state, '', pagePath(h) + location.search);
  }
  if (h === 'fanart' || h === 'original' || h === 'nsfw') return { h, next: 'works', idx: -1, cat: h === 'fanart' ? 'fan' : h };
  if (h.startsWith('w-')) {
    if (h.slice(2) in MOVED) { history.replaceState(history.state, '', pagePath('w-' + MOVED[h.slice(2)]) + location.search); return parse(); }   // now a collection's piece
    const [id, pn] = h.slice(2).split('/'), n = Number(pn);
    if (id in byId) {
      const w = WORKS[byId[id]];
      return { h, next: 'work', idx: byId[id], piece: w.pieces && Number.isInteger(n) && n >= 1 && n <= w.dims.length ? n - 1 : -1 };
    }
  }
  if (h.startsWith('t-') && tagWorks(h.slice(2)).length) return { h, next: 'tag', idx: -1, tag: h.slice(2) };
  if (h.startsWith('g-') && h.slice(2) in bySlug) return { h, next: 'item', idx: bySlug[h.slice(2)] };
  if (h === 'artbook') return { h, next: 'artbook', idx: -1 };
  if (h.startsWith('ab-') && h.slice(3) in byBook) return { h, next: 'book', idx: byBook[h.slice(3)] };
  if (h !== 'home') history.replaceState(history.state, '', '/' + location.search);   // an address with no page: Home, under its own
  return { h: 'home', next: 'home', idx: -1 };
}

/* the parts of the site, as the menu has them: moving inside one (a list, its pages, and back) keeps it as it is; come
   to it from another part, or on arriving, it starts as at first: Fan Art, newest first, the first screenshot, the
   photo (the user asked for this). An address that names a category (#original) still opens on it */
const PART = { work: 'works', tag: 'works', book: 'artbook', catalog: 'goods', item: 'goods', fan: 'fans' };
const partOf = (v) => PART[v] || v;
function startOver(next) {
  const p = partOf(next);
  if (p === 'works') { setSort('new'); charFold(); }   // (the category: in apply)
  else if (p === 'artbook' && abSort !== 'new') { abSort = 'new'; if (abBuilt) renderBooks(); }
  else if (p === 'goods' && goodsOrder !== 'new') { goodsOrder = 'new'; if (goodsHeadings.size) renderGoods(); }
  else if (p === 'game') { if (shotAt) showShot(0, false); deckTrack.scrollLeft = 0; }
  else if (p === 'about' && aboutPlush) { aboutPlush = false; paintAbout(); }
}

/* swap the DOM to the requested view, then start watching its reveal elements */
function apply({ h, next, idx, cat, piece = -1, tag, catalog, part }) {
  const from = view, fromPiece = lastPiece;
  if (from === 'item' && next !== 'item') itemClose(true);
  stopWorkVideo();
  zvPage(next);   // another part of the site: the picture windows close
  const same = from === next;
  const anew = from === null || partOf(from) !== partOf(next);
  if (anew) startOver(next);
  for (const [k, v] of Object.entries(VIEWS)) v.hidden = k !== next;
  document.querySelectorAll('.nav a, .m-nav a').forEach((a) => {
    a.toggleAttribute('aria-current', a.dataset.v.split(' ').includes(next));
    if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page');
  });
  document.querySelectorAll('.nav-top').forEach((b) => b.classList.toggle('on', b.dataset.v.split(' ').includes(next)));
  moveInk(from === null);
  const root = VIEWS[next];
  if (!same) { root.style.animation = 'none'; void root.offsetWidth; root.style.animation = ''; }
  const behavior = same && !CALM ? 'smooth' : 'auto';
  let els;
  if (next === 'work') {
    /* back from a piece's page to its collection: the grid as it was left, that piece's tile in view (backTo) */
    const back = from === 'work' && lastWork === WORKS[idx].id && piece < 0 && fromPiece >= 0;
    renderWork(idx, piece); lastWork = WORKS[idx].id; lastPiece = piece;
    const tile = back && $(`#wk-imgs [data-n="${fromPiece}"]`);
    if (tile) { backTo(tile); els = [...pending(root), ...prime($('#wk-imgs'))]; } else { scrollTo(0, 0); els = prime(root); }
  } else if (next === 'tag') {
    /* back from one of its works: the page as it was left, that work's cover in view (backTo); another tag (from a
       work page's tags): a new page, from the top */
    const again = tag === tagNow;
    if (!again) renderTag(tag);
    layoutTag();
    const cover = again && from === 'work' && lastWork && document.getElementById('tc-' + lastWork);
    if (cover) { backTo(cover); els = pending(root); } else { scrollTo(0, 0); els = same ? pending(root) : prime(root); }
  } else if (next === 'item') {
    renderItem(idx); lastItem = GOODS[idx].slug; scrollTo(0, 0); els = prime(root);
  } else if (next === 'works') {
    /* #fanart / #original pick the category; back from a work page shows that work's category */
    const switched = setCat(cat || (anew ? 'fan' : from === 'work' && lastWork ? WORKS[byId[lastWork]].cat : wallCat));
    layoutWall();
    const cover = from === 'work' && lastWork && document.getElementById('c-' + lastWork);
    if (cover && !cover.hidden) { backTo(cover); els = pending(root); }
    else {
      scrollTo({ top: 0, behavior });
      els = !same ? prime(root) : switched ? [...pending(root), ...prime(wall), ...prime(nsfwBox)] : pending(root);   // a new category flies in
    }
  } else if (next === 'book') {
    renderBook(idx); lastBook = BOOKS[idx].slug; scrollTo(0, 0); els = prime(root);
  } else if (next === 'artbook') {
    if (!abBuilt) renderBooks();
    const card = from === 'book' && lastBook && document.getElementById('abc-' + lastBook);
    if (card) { backTo(card); els = pending(root); }
    else { scrollTo({ top: 0, behavior }); els = same ? pending(root) : prime(root); }
    abYearsUpdate();
  } else if (next === 'catalog') {
    /* back from one of its goods: the page as it was left, that goods' card in view (backTo) */
    const back = from === 'item' && lastItem && GOODS[bySlug[lastItem]].ev === catalog.ev;
    renderCatalog(catalog, !back);
    const card = back && document.getElementById('gc-' + lastItem);
    if (card) { backTo(card); els = pending(root); } else { scrollTo(0, 0); els = same ? pending(root) : prime(root); }
  } else if (next === 'goods') {
    if (!goodsHeadings.size) renderGoods();
    const card = from === 'catalog' ? catalogCards.get(currentCatalog.ev) : from === 'item' && lastItem && goodsList.querySelector('#gc-' + lastItem);
    if (card) { backTo(card); els = pending(root); }
    else { scrollTo({ top: 0, behavior }); els = same ? pending(root) : prime(root); }
  } else if (next === 'fans') {
    boardShow(h === 'board-admin');   // (the board's review page: the board alone)
    fansWall();
    layoutFans();
    /* back from one of its pages: the wall as it was left, that cover in view (backTo) */
    const cover = from === 'fan' && lastFan && document.getElementById('fc-' + lastFan);
    if (cover) { backTo(cover); els = pending(root); }
    else { scrollTo({ top: 0, behavior }); els = same ? pending(root) : prime(root); }
  } else if (next === 'fan') {
    renderFan(idx); lastFan = FAN_PHOTOS[idx].id;
    scrollTo(0, 0); els = prime(root);
  } else {
    scrollTo({ top: 0, behavior }); els = same ? pending(root) : prime(root);
  }
  if (next === 'goods') goodsYearsUpdate();
  view = next;
  syncViewText(true);
  document.dispatchEvent(new Event('portfolio-view'));
  evenIntros();
  if (part) toPart(part);   // (once the intros have their height)
  if (next === 'about') preloadAbout();
  if (next === 'home') heroPick();
  heroPlay();   // the carousel moves on only while the home page is shown
  snsShow(next === 'home');   // and the corner buttons for the latest videos and posts are there
  watch(els);
  parallax();
  if (titleBox.has(next)) titleBox.get(next).prepend(backBtn);
  backBtn.hidden = !titleBox.has(next);
  backBtn.title = tr('nav.back');   // (its words, in case the language changed while it was out of the page)
  backBtn.setAttribute('aria-label', backBtn.title);
  backFit();
}
/* the part of a page its address named (an old page merged into it: PAGE_PARTS in js/core.js): its title under the
   header (scroll-margin-top). Again once the words are in their own fonts, if that moved it and it was not scrolled */
function toPart(part) {
  const go = () => $('#' + part).scrollIntoView({ block: 'start' });
  go();
  const y = scrollY;
  document.fonts.ready.then(() => { if (scrollY === y) go(); });
}

/* the browser tab's title, which bookmarks and the history keep too: the page's own name (its title, or the menu's word
   for it), then the site's; Home keeps the site's own. Other sites' link previews of a work, a book or goods get the
   same names (tools/share_pages.py) */
const SITE_TITLE = document.title, TAB_HEADS = { work: '#wk-title', tag: '#tag-h', book: '#bk-title', catalog: '#catalog-title', item: '#it-title' };
const TAB_WORDS = { fan: 'Fan Art', original: 'Original Art', nsfw: 'NSFW', artbook: 'Art Books', goods: 'Goods', event: 'Event', game: 'Game', about: 'About', fans: 'Fans' };
function tabTitle() {
  const fan = () => ['Fan Photos', $('#fn-title').textContent, !$('#fn-sub').hidden && $('#fn-sub').textContent].filter(Boolean).join(' ');   // whose they are, then its kind
  const name = view === 'works' ? TAB_WORDS[wallCat] : view === 'fan' ? fan() : TAB_HEADS[view] ? $(TAB_HEADS[view]).textContent : TAB_WORDS[view];
  document.title = name ? `${name}｜mania8522191` : SITE_TITLE;
}
document.addEventListener('portfolio-view', tabTitle);
document.addEventListener('portfolio-language', tabTitle);

/* category switch: the curtain covers the page, the new page is put in place underneath, the curtain lifts */
const curtainEl = $('#curtain');
const CUR_NAME = { home: 'HOME', works: 'WORK', artbook: 'ART BOOK', goods: 'GOODS', event: 'EVENT', game: 'GAME', about: 'ABOUT', fans: 'FANS' };
const TOP_VIEWS = new Set(['home', 'works', 'artbook', 'goods', 'event', 'game', 'about', 'fans']);
let curtainBusy = false;
function curtainTo(r) {
  curtainBusy = true;
  const shown = location.pathname;   // the address this curtain is for
  const key = r.next;
  $('#curtain-t').replaceChildren(...[...CUR_NAME[key]].map((ch, i) => { const sp = el('span', '', ch === ' ' ? '\u00a0' : ch); sp.style.setProperty('--i', i); return sp; }));
  $('#curtain-s').textContent = tr('cur.' + key);
  curtainEl.classList.remove('cur-in', 'cur-out');
  curtainEl.hidden = false;
  void curtainEl.offsetWidth;
  curtainEl.classList.add('cur-in');   // not 'in': that name is the page's 1400px content container
  setTimeout(() => {
    apply(r);
    setTimeout(() => {
      curtainEl.classList.add('cur-out');
      setTimeout(() => {
        curtainEl.hidden = true;
        curtainEl.classList.remove('cur-in', 'cur-out');
        curtainBusy = false;
        if (location.pathname !== shown) route();   // another tab was chosen while the curtain was up
      }, 700);
    }, 400);
  }, 540);
}
const navEl = $('.nav'), navInk = el('span', 'nav-ink');
navInk.setAttribute('aria-hidden', 'true');
navEl.appendChild(navInk);
navEl.classList.add('has-ink');
function moveInk(instant) {
  const a = navEl.querySelector('a[aria-current="page"]');
  if (!a) { navInk.style.opacity = '0'; return; }
  const g = a.closest('.nav-grp'), at = g ? g.querySelector('.nav-lbl') : a;   // a page of Work or About: under that name
  if (instant) navInk.style.transition = 'none';
  navInk.style.opacity = '1';
  navInk.style.width = `${at.offsetWidth}px`;
  navInk.style.transform = `translateX(${g ? g.offsetLeft + at.offsetLeft : a.offsetLeft}px)`;
  if (instant) { void navInk.offsetWidth; navInk.style.transition = ''; }
}
addEventListener('resize', () => moveInk(true));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveInk(true));

/* ---------- the back button, at the top left of the page's title: the page before, as the browser's Back, while
   there is one in this visit (each page's place in the visit is kept in its history entry, so a reload keeps it too);
   arrived straight on a page (a shared link), the page above it instead, in its place (a work: its category on the
   wall; a collection's piece: the collection; a tag: the wall; an item: its catalog, or the goods; a catalog: the
   goods; an art book: the art books; a fan photo or a set: Fan Photos). A work's page (or a piece's), an art book's,
   an item's and a fan set's always go to the page above, never back to the one the ← → under the pages came from (the
   user: work的上一頁按鈕 是要連到 work總覽, then 畫冊、周邊、粉絲照片頁的上一頁，也改成直接回到列表, 2026-12-13/14):
   back in the history to it when the visit came from there, past the pages of its kind gone through (sibling), so it
   is just as it was left; otherwise in this page's place. Only on the pages inside a part ---------- */
const backBtn = el('button', 'ring-btn back');
backBtn.type = 'button';
backBtn.dataset.i18nAria = backBtn.dataset.i18nTitle = 'nav.back';
backBtn.setAttribute('aria-label', tr('nav.back'));
backBtn.title = tr('nav.back');
backBtn.innerHTML = '<svg aria-hidden="true"><use href="#go-ret"/></svg>';   // (a round button, css/base.css)
/* the pages inside a part have it (a work, a tag, an art book, the catalog, an item), not the parts the menu opens
   (the user asked): their title (first heading) in a box as wide as its words, and the one button moves into the shown
   page's */
const BACK_ON = ['work', 'tag', 'book', 'catalog', 'item', 'fan'];
const titleBox = new Map();
for (const k of BACK_ON) {
  const t = VIEWS[k].querySelector('h1, h2'), box = el('div', 'ttl');
  t.before(box);
  box.append(t);
  titleBox.set(k, box);
}
/* the button keeps to where the title's words start: its first line's (a title that wraps, or that fills the line
   and shrinks to fit, is wider than its words); no room left of them (a long title on a phone): above them instead.
   The room is measured on the page as laid out, without a transform: a page sliding in from the side (← →, a swipe:
   js/main.js) would have it, and the button would stay left of the words, off the screen, once the page is in place */
function backFit() {
  const box = backBtn.parentElement;
  if (!box || !box.offsetWidth) return;
  const words = document.createRange();
  words.selectNodeContents(box.querySelector('h1, h2'));
  const line = [...words.getClientRects()].find((r) => r.width);
  const x = line ? Math.max(0, line.left - box.getBoundingClientRect().left) : 0;
  let left = 0;
  for (let e = box; e; e = e.offsetParent) left += e.offsetLeft;
  box.style.setProperty('--back-x', `${x.toFixed(1)}px`);
  box.classList.toggle('tight', left + x < backBtn.offsetWidth + 24);   // (it sits that far left of the words)
}
addEventListener('resize', backFit);
if (window.ResizeObserver) new ResizeObserver(backFit).observe(document.body);
let visitAt = -1, goingUp = false;   // this page's place in the visit (0: the first)
function upFrom() {
  const r = parse();
  if (r.next === 'work') return r.piece >= 0 ? 'w-' + WORKS[r.idx].id : WORKS[r.idx].cat === 'original' ? 'original' : 'fanart';
  if (r.next === 'tag') return 'fanart';
  if (r.next === 'item') {
    const catalog = catalogByEvent.get(GOODS[r.idx].ev);
    return catalog ? 'g-' + catalogSlug(catalog) : 'goods';
  }
  if (r.next === 'catalog') return 'goods';
  if (r.next === 'book') return 'artbook';
  if (r.next === 'fan') return 'fans';
  return 'home';   // (not reached: the button is only on the pages inside a part)
}
/* the pages a page's ← → step through (by their names), which its back button climbs past; none for a tag or a catalog */
function sibling() {
  if (view === 'work') return lastPiece < 0 ? (n) => /^w-[^/]+$/.test(n) : (n) => n.startsWith(`w-${lastWork}/`);   // the works, or the collection's pieces
  if (view === 'book') return (n) => n.startsWith('ab-');
  if (view === 'item') return (n) => GOODS.some((g) => 'g-' + g.slug === n);   // (not a catalog, g-<event>-catalog)
  if (view === 'fan') return (n) => /^fp-\d+$/.test(n);
  return null;
}
backBtn.addEventListener('click', () => {
  const up = pagePath(upFrom()), near = sibling();
  if (near) {
    let k = visitAt - 1;
    while (k >= 0 && trail[k] && near(pageName(trail[k]))) k--;
    if (k >= 0 && trail[k] === up) { history.go(k - visitAt); return; }
  } else if (visitAt > 0) { history.back(); return; }
  goingUp = true;   // in place of this entry: going on pressing it climbs, and never back down
  history.replaceState(null, '', up + location.search);
  route();
});
/* the address of each page of the visit so far, by its place in it (kept in the tab's sessionStorage, for a reload) */
let trail = [];
try { trail = JSON.parse(sessionStorage.getItem('trail')) || []; } catch (e) { /* none kept */ }

/* to another page of the site: a new entry in the history, then the page (route) */
function go(path) {
  history.pushState(null, '', path);
  route();
}

/* page change: cross-fade with the View Transitions API, and morph the clicked image into the next page */
function route() {
  if (curtainBusy) return;
  const st = history.state;
  if (shownAt !== null && shownAt !== location.pathname) leftAt.set(shownAt, scrollY);   // the page being left
  const r = parse();
  /* a new entry has no place yet: one after the page before (going up: the same place) */
  const placed = st && Number.isInteger(st.at);
  visitAt = placed ? st.at : goingUp ? Math.max(0, visitAt) : visitAt + 1;
  if (!placed && !goingUp) trail.length = visitAt;   // a new entry: the ones that were after it are gone
  goingUp = false;
  if (!history.state || history.state.at !== visitAt) history.replaceState({ ...(history.state || {}), at: visitAt }, '');
  shownAt = trail[visitAt] = location.pathname;   // (parse may have rewritten an old address)
  try { sessionStorage.setItem('trail', JSON.stringify(trail)); } catch (e) { /* kept for this page only */ }
  const from = view;
  if (from !== null && from !== r.next && !CALM && TOP_VIEWS.has(r.next) && !((from === 'work' || from === 'tag') && r.next === 'works') && !((from === 'item' || from === 'catalog') && r.next === 'goods') && !(from === 'book' && r.next === 'artbook') && !(from === 'fan' && r.next === 'fans')) { curtainTo(r); return; }
  /* inside a collection: between its grid and a piece's page, the picture morphs too */
  const hop = from === 'work' && r.next === 'work' && WORKS[r.idx].id === lastWork && (r.piece < 0) !== (lastPiece < 0);
  const fromPiece = lastPiece;
  if (from === null || (from === r.next && !hop) || !VT) { apply(r); return; }
  /* a work whose cover deals its pictures as figures (its characters cut out, one picture each, or the pictures
     themselves): they morph one by one (cutMorph) */
  const cw = from === 'work' ? WORKS[byId[lastWork]] : r.next === 'work' ? WORKS[r.idx] : null;
  if (cw && coverFigs(cw)?.length === cw.dims.length && (((from === 'works' || from === 'tag') && r.next === 'work') || (from === 'work' && (r.next === 'works' || r.next === 'tag')))) {
    cutMorph(cw, from === 'tag' || r.next === 'tag' ? 'tc' : 'c', r, from === 'work');
    return;
  }
  /* the picture a work page shares with its wall cover: the cover's picture in front (a collection's cover deals a
     random three, the last on top), and on the page its first one, or on a collection's page that same piece */
  const coverPic = (id, on = 'c') => [...document.querySelectorAll(`#${on}-${id} img`)].pop();   // on the wall, or a tag's page (tc)
  const pagePic = (id, on = 'c') => $(`#wk-imgs [data-n="${$(`#${on}-${id}`).dataset.n}"] img`) || $('#wk-imgs img');
  const pick = (fwd) => {
    if (hop) {
      const tile = $(`#wk-imgs [data-n="${r.piece < 0 ? fromPiece : r.piece}"] img`), big = $('#wk-imgs .pc-fig img');
      return r.piece >= 0 === fwd ? tile : big;   // to a piece: from its tile to its picture; back: the other way
    }
    if (from === 'fans' && r.next === 'fan') return fwd ? fanCoverPic(FAN_PHOTOS[r.idx].id) : fanPagePic(FAN_PHOTOS[r.idx].id);
    if (from === 'fan' && r.next === 'fans') return fwd ? fanPagePic(lastFan) : lastFan && fanCoverPic(lastFan);
    if (from === 'works' && r.next === 'work') return fwd ? coverPic(WORKS[r.idx].id) : pagePic(WORKS[r.idx].id);
    if ((from === 'catalog' || from === 'goods') && r.next === 'item') return fwd ? document.querySelector(`#gc-${GOODS[r.idx].slug} img`) : itemPic();
    if (from === 'work' && r.next === 'works') return fwd ? pagePic(lastWork) : lastWork && coverPic(lastWork);
    if (from === 'tag' && r.next === 'work') return fwd ? coverPic(WORKS[r.idx].id, 'tc') : pagePic(WORKS[r.idx].id, 'tc');
    if (from === 'work' && r.next === 'tag') return fwd ? pagePic(lastWork, $('#tc-' + lastWork) ? 'tc' : 'c') : coverPic(lastWork, 'tc');   // (a tag's page not made yet: the wall's cover says which piece)
    if (from === 'item' && (r.next === 'catalog' || r.next === 'goods')) return fwd ? itemPic() : lastItem && document.querySelector(`#gc-${lastItem} img`);
    if (from === 'artbook' && r.next === 'book') return fwd ? document.querySelector(`#abc-${BOOKS[r.idx].slug} .b3`) : document.querySelector('#bk-cover .b3');
    if (from === 'book' && r.next === 'artbook') return fwd ? document.querySelector('#bk-cover .b3') : lastBook && document.querySelector(`#abc-${lastBook} .b3`);
    return null;
  };
  const named = [];
  const a = pick(true);
  if (onScreen(a)) { a.style.viewTransitionName = 'shared'; named.push(a); }
  holdBars(true);
  const t = document.startViewTransition(async () => {
    apply(r);
    holdBars(true);
    if (!named.length) return;
    named[0].style.viewTransitionName = '';
    const b = pick(false);
    if (onScreen(b)) {
      b.style.viewTransitionName = 'shared'; named.push(b); showNow(b);
      const ready = b.decode ? b.decode() : b3Load(b);   // a picture, or a 3D book
      try { await Promise.race([ready, sleep(450)]); } catch (_) { /* show it as is */ }
    }
  });
  t.ready.catch(() => {});   // a newer page change can cut this one short; that is fine
  t.finished.catch(() => {}).finally(() => {
    named.forEach((n) => { n.style.viewTransitionName = ''; });
    holdBars(false);
    document.querySelectorAll('.rv-now').forEach((n) => n.classList.remove('rv-now'));
  });
}
/* a list's year bar held under the header (sticky) as the page changes: a snapshot of its own, so it stays put and
   fades while the page rises in or out under it (css/motion.css). In the page's snapshot it rose with the page, off
   the header, and the covers behind the header showed between them (the user saw it). Named for the page as it is:
   before the change for the page left, again once the new one is in place, and none after */
function holdBars(on) {
  document.querySelectorAll('.years').forEach((b) => {
    const held = on && b.offsetParent && b.getBoundingClientRect().top <= parseFloat(getComputedStyle(b).top) + 1;
    b.style.viewTransitionName = held ? 'years' : '';
  });
}
/* a work whose cover deals its pictures as figures (js/wall.js coverFigs): its characters cut out, its pictures those
   characters one each in the same order, or its pictures themselves. Going back from its page, every picture goes into
   its own place in the cover, wherever it is on the page (from off the screen too); going to the page, the first
   figure becomes the first picture (and any other then on the screen), the rest fade with the wall. on: the cover's
   prefix (c on the wall, tc on a tag's page) */
function cutMorph(w, on, r, back) {
  const cover = () => $(`#${on}-${w.id}`), pics = () => [...document.querySelectorAll('#wk-imgs > img')];
  const boxOf = (e, k) => (w.cut ? artBox(e, w.dims[k], w.cut[k]) : { x: 0, y: 0, w: 1, h: 1 });   // (a picture itself: all of it)
  const figs = () => [...cover().querySelectorAll('.fan-c')].sort((a, b) => a.dataset.k - b.dataset.k).map((c) => c.querySelector('img'));   // in their pictures' order, whichever lies on which
  const named = [], pairs = [], boxes = [];
  const name = (e, k) => { e.style.viewTransitionName = `fig-${k}`; e.style.viewTransitionClass = 'fig'; named.push(e); };
  const unname = (e) => { e.style.viewTransitionName = e.style.viewTransitionClass = ''; };
  const old = back ? pics() : figs();
  if (back) old.forEach((e, k) => { showNow(e); boxes[k] = boxOf(e, k); });   // the ones not come into view yet go too
  if (back || onScreen(cover())) old.forEach(name);
  holdBars(true);
  const t = document.startViewTransition(async () => {
    apply(r);
    holdBars(true);
    named.forEach(unname);
    if (!named.length || (back && !onScreen(cover()))) return;
    const now = back ? figs() : pics();
    now.forEach((e, k) => { if (back || onScreen(e)) { name(e, k); pairs.push(k); showNow(e); } });
    try { await Promise.race([Promise.all(pairs.map((k) => now[k].decode())), sleep(450)]); } catch (_) { /* show them as they are */ }
    if (!back) pairs.forEach((k) => { boxes[k] = boxOf(now[k], k); });
  });
  t.ready.then(() => cutKeys(pairs.map((k) => [k, boxes[k]]), back), () => {});
  t.finished.catch(() => {}).finally(() => {
    named.forEach(unname);
    holdBars(false);
    document.querySelectorAll('.rv-now').forEach((n) => n.classList.remove('rv-now'));
  });
}
/* a picture and its character as they morph: the picture's art stays on the character all the way. The picture's
   snapshot grows round the character's box, the character's sits on the picture's art, in step with the box that
   carries them both (its own animation, css/motion.css) */
function cutKeys(pairs, back) {
  const de = document.documentElement, pc = (v) => `${(v * 100).toFixed(3)}%`;
  const box = (x, y, w, h) => ({ left: pc(x), top: pc(y), width: pc(w), height: pc(h) });
  for (const [k, b] of pairs) {
    const g = document.getAnimations().find((a) => a.effect && a.effect.pseudoElement === `::view-transition-group(fig-${k})`);
    if (!g) continue;
    const timing = { duration: g.effect.getComputedTiming().duration, easing: (g.effect.getKeyframes()[0] || {}).easing || 'linear', fill: 'both' };
    const whole = box(0, 0, 1, 1), art = box(b.x, b.y, b.w, b.h), round = box(-b.x / b.w, -b.y / b.h, 1 / b.w, 1 / b.h);
    const pic = back ? [whole, round] : [round, whole], fig = back ? [art, whole] : [whole, art];
    [['old', back ? pic : fig], ['new', back ? fig : pic]].forEach(([side, keys]) => {
      const a = de.animate(keys, { ...timing, pseudoElement: `::view-transition-${side}(fig-${k})` });
      if (g.startTime !== null) a.startTime = g.startTime;
    });
  }
}
/* where a see-through picture's art is, as the box its character (cut to its art) fits: fractions of the picture;
   while the picture has not come, a fair guess (a character standing in the middle) */
function artBox(img, [pw, ph], [cw, ch]) {
  const b = artOf(img) || { x: 0.3, y: 0.1, w: 0.4, h: 0.8 }, wd = (b.h * (cw / ch)) / (pw / ph);   // as wide as the character's shape, about its middle
  return { x: b.x + (b.w - wd) / 2, y: b.y, w: wd, h: b.h };
}
/* the box round a see-through picture's art (fractions of the picture), read from its alpha once it has come (reading
   it also gets the picture ready to show) and kept on it; null before (also js/work.js artLight) */
function artOf(img) {
  if (!img._art && img.complete && img.naturalWidth) {
    try {
      const n = 256, m = Math.max(1, Math.round((n * img.naturalHeight) / img.naturalWidth)), cv = document.createElement('canvas');
      cv.width = n; cv.height = m;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, n, m);
      const d = cx.getImageData(0, 0, n, m).data;
      let x0 = n, y0 = m, x1 = -1, y1 = -1;
      for (let i = 3; i < d.length; i += 4) {
        if (d[i] < 25) continue;
        const p = (i - 3) / 4, x = p % n, y = (p - x) / n;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (x1 >= 0) img._art = { x: x0 / n, y: y0 / m, w: (x1 + 1 - x0) / n, h: (y1 + 1 - y0) / m };
    } catch (_) { /* not readable */ }
  }
  return img._art || null;
}
