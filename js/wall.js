/* Works wall: categories, year headers and bar, sort menu, the cover layout */
/* ---------- cover wall: masonry; wide works span two columns so every cover shows its art at a similar
   scale, tall ones keep one full column, nothing is cropped, and later covers fill any hole ---------- */
const wall = $('#wall');
/* a cover: a picture that links on, with its words over it on hover (under it on touch screens); it flies in from
   a direction of its own, new on every visit. The wall's works, and a collection's pieces on its work page.
   `pics`: [src, width, height] of one picture, or of three dealt as a hand of cards (a collection on the wall), or
   of characters cut out (look 'cut': dealt the same way, bare, see workCover; or as `deal` lays them out). look
   'clear': one picture see-through round its art, bare too, on a round light (artLight). */
function makeCover(href, pics, pos, eager, look, deal) {
  const cut = look === 'cut', fan = (cut || pics.length > 1) && handOf(pics, eager, cut, deal);
  const r = fan ? fan.r : pics[0][1] / pics[0][2], a = el('a', 'cover');
  a.href = href;
  a.dataset.rv = 'fly';
  a.dataset.d = `${(Math.random() * 0.22).toFixed(2)}s`;
  a.dataset.r = r.toFixed(4);
  if (look) a.dataset.look = look;   // the wall sizes a see-through round picture and cut-out characters for what shows of them
  if (fan) a.dataset.cw = fan.cw.toFixed(4);   // a card's (mean) share of the hand's width: the wall sizes the hand by its cards
  if (fan && fan.ch) a.dataset.ch = fan.ch.toFixed(4);   // and a card's area in that width squared: by their area
  a.style.cssText = `--ar:${r.toFixed(4)};--pos:${pos}`;
  const ang = Math.random() * Math.PI * 2, dist = (150 + Math.random() * 150) * (innerWidth < 700 ? 0.55 : 1);
  a.style.setProperty('--fx', `${Math.round(Math.cos(ang) * dist)}px`);
  a.style.setProperty('--fy', `${Math.round(Math.sin(ang) * dist)}px`);
  a.style.setProperty('--fr', `${(Math.random() * 24 - 12).toFixed(1)}deg`);
  const art = fan ? `<span class="frame mask fan${cut ? ' cut' : ''}" style="--cw:${fan.cwp}">${fan.cards}` : `<span class="frame mask${look === 'clear' ? ' clear' : ''}">${picTag(pics[0], eager)}`;
  a.innerHTML = `${art}<span class="ov" aria-hidden="true"><span class="ov-t"></span><span class="ov-m"></span></span></span><span class="cap" aria-hidden="true"><span class="cap-t"></span><span class="cap-m"></span></span>`;
  if (look === 'clear') { const img = a.querySelector('img'); img.before(artLight(img, LIT.round)); }
  return a;
}
/* a picture [src, width, height] as an img tag */
function picTag([s, W, H], eager) {
  return `<img src="${s}" width="${W}" height="${H}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
}
/* pictures dealt as a hand of cards (dealCards), each on a card of its own shape: the cards (each with its width as a
   share of the hand's, --cw; a .frame.fan's --cw is cwp, their mean share), the hand's width / height (r), that mean
   share as a number (cw) and, for cards, a card's area in that mean width squared (ch).
   A collection's cover on the works wall, a multi-picture post's on Home, the catalog's on the goods page; and
   characters cut out (cut, dealFigures: each its own width, an even share of it as cw; each on a round light, the
   lights under them all, one size: LIT.fig times as wide as the tallest character is tall) */
function handOf(pics, eager, cut, deal) {
  const fan = cut ? dealFigures(pics.map(([, W, H]) => [W, H]), deal) : dealCards(pics.map(([, W, H]) => W / H)), pct = (v) => `${(v * 100).toFixed(2)}%`;
  const order = pics.map((p, k) => k).sort((a, b) => (fan.cards[a].z ?? a) - (fan.cards[b].z ?? b));   // the one lying at the bottom first
  const cards = order.map((k) => {
    const p = pics[k], c = fan.cards[k];
    return `<span class="fan-c" data-k="${k}" style="left:${pct(c.l)};top:${pct(c.t)};--r:${c.r.toFixed(1)}deg;--ca:${(p[1] / p[2]).toFixed(4)}${c.w ? `;--cw:${pct(c.w)}` : ''}">${picTag(p, eager)}</span>`;
  }).join('');
  const d = cut ? LIT.fig * Math.max(...fan.cards.map((c) => c.h)) : 0;   // the lights' size, as for the tallest
  const lights = cut ? fan.cards.map((c) => `<span class="fan-l" style="left:${pct(c.l + c.w / 2 - d / fan.r / 2)};top:${pct(c.t + c.h / 2 - d / 2)};width:${pct(d / fan.r)};height:${pct(d)}"></span>`).join('') : '';
  return { r: fan.r, cw: fan.cw, cwp: pct(fan.cw), ch: fan.ch, cards: lights + cards };
}
/* cards dealt loosely, from left to right and top to bottom: each a bit right of and below the one before and over
   it (the last in front), each at a slight turn of its own that grows from left to right, with a little chance in
   every step and turn so they never lie quite even (new on every page load, like the wall). Every card keeps its
   picture's shape and all are one size, one area (the user's word: at one width an upright card stood far bigger than
   wide ones), so an upright picture is a narrower, taller card; the steps go between the cards' middles, a third of
   their widths. Returns the box around them (width / height), the cards' mean width (cw), a card's area in that width
   squared (ch: the wall sizes the hand by it), and each card's width (w), top left corner before it turns (l, t) and
   its turn in degrees (r): fractions of that box. as: each card's width / height. */
function dealCards(as) {
  const rs = as.map(Math.sqrt), rm = rs.reduce((s, v) => s + v, 0) / rs.length, wobble = (m) => (Math.random() * 2 - 1) * m;
  const ws = rs.map((v) => v / rm), hs = ws.map((w, k) => w / as[k]), hm = hs.reduce((s, h) => s + h, 0) / hs.length;   // one area, the mean width 1
  let mx = ws[0] / 2;
  const cards = ws.map((w, k) => {
    if (k) mx += ((ws[k - 1] + w) / 2) * (0.34 + wobble(0.07));
    return { w, h: hs[k], mx, my: hm / 2 + k * hm * (0.09 + wobble(0.04)), r: -8 + k * 7 + wobble(3) };
  });
  const xs = [], ys = [];
  for (const c of cards) {   // each card's corners, turned about its middle
    const t = c.r * Math.PI / 180, s = Math.sin(t), co = Math.cos(t);
    for (const [px, py] of [[-c.w / 2, -c.h / 2], [c.w / 2, -c.h / 2], [-c.w / 2, c.h / 2], [c.w / 2, c.h / 2]]) {
      xs.push(c.mx + px * co - py * s);
      ys.push(c.my + px * s + py * co);
    }
  }
  const x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0;
  return { r: W / H, cw: 1 / W, ch: 1 / (rm * rm), cards: cards.map((c) => ({ w: c.w / W, l: (c.mx - c.w / 2 - x0) / W, t: (c.my - c.h / 2 - y0) / H, r: c.r })) };
}
/* characters cut out (a work's "cut", tools/cover_cutouts.py), dealt like the cards: all of them in order from left to
   right, each a little lower than the one before and over it (the last in front), overlapping it by about a third,
   at a slight turn that goes from left to right across them, with a little chance in every step and turn (new on
   every page load). They keep their sizes to each other. sizes: [width, height] of each. Or laid out by their
   outlines, the same every time (deal: [middle x, middle y, turn, z] of each, x and y in heights of the tallest; z,
   which lies on which, 0 at the bottom: tools/deal_cutouts.py). Returns the box round them (width / height), their
   mean width (cw) and each one's width and height (w, h), top left corner before it turns (l, t), turn in degrees (r)
   and z: fractions of that box. */
function dealFigures(sizes, deal) {
  const n = sizes.length, top = Math.max(...sizes.map(([, h]) => h)), wobble = (m) => (Math.random() * 2 - 1) * m;
  const ws = sizes.map(([w]) => w / top), hs = sizes.map(([, h]) => h / top);
  let mx = ws[0] / 2;
  const figs = deal ? deal.map(([x, y, r, z], k) => ({ w: ws[k], h: hs[k], mx: x, my: y, r, z })) : ws.map((w, k) => {
    if (k) mx += ((ws[k - 1] + w) / 2) * (0.66 + wobble(0.05));
    const bottom = 1 + (n > 1 ? (k / (n - 1)) * 0.1 : 0) + wobble(0.012);
    return { w, h: hs[k], mx, my: bottom - hs[k] / 2, r: (n > 1 ? -6 + (12 * k) / (n - 1) : 0) + wobble(2), z: k };
  });
  const xs = [], ys = [];
  for (const f of figs) {   // each one's corners, turned about its middle
    const t = f.r * Math.PI / 180, s = Math.sin(t), co = Math.cos(t);
    for (const [px, py] of [[-f.w / 2, -f.h / 2], [f.w / 2, -f.h / 2], [-f.w / 2, f.h / 2], [f.w / 2, f.h / 2]]) {
      xs.push(f.mx + px * co - py * s);
      ys.push(f.my + px * s + py * co);
    }
  }
  const x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0;
  return { r: W / H, cw: ws.reduce((s, w) => s + w, 0) / n / W,
    cards: figs.map((f) => ({ w: f.w / W, h: f.h / H, l: (f.mx - f.w / 2 - x0) / W, t: (f.my - f.h / 2 - y0) / H, r: f.r, z: f.z })) };
}
/* a collection on the wall shows three of its pieces, any of them whatever its shape, a new pick on every page load,
   in number order along the deal (the last in front) */
function coverPieces(w) {
  const pool = w.dims.map((d, n) => n);
  for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
  return pool.length >= 3 ? pool.slice(0, 3).sort((a, b) => a - b) : pool.slice(0, 1);
}
function coverText(a, t, meta, label) {
  a.querySelector('.ov-t').textContent = a.querySelector('.cap-t').textContent = t;
  a.querySelector('.ov-m').textContent = a.querySelector('.cap-m').textContent = meta;
  a.setAttribute('aria-label', label);
}
/* a work's cover, on the wall and on a tag's page: its first picture (bare when see-through round its art, "clear");
   a collection's three pieces dealt as cards; a work with its characters cut out ("cut"), all of them dealt bare, in
   order, and so a work whose see-through pictures go side by side ("clear" and "side": 全衣装, the user's word) its
   pictures */
function workCover(w, eager) {
  const picks = w.pieces ? coverPieces(w) : [0], figs = coverFigs(w);
  const pics = figs || picks.map((n) => [src(w.id, n), w.dims[n][0], w.dims[n][1]]);
  const a = makeCover(pagePath('w-' + w.id), pics, w.pos, eager, figs ? 'cut' : w.clear ? 'clear' : '', w.deal);
  a.dataset.n = picks[picks.length - 1];   // the picture in front: the page morph lands on its piece (js/router.js; cut out, cutMorph)
  a.dataset.date = madeOn(w);   // finished: the wall's order and its year headers
  if (w.row) a.dataset.row = w.row;   // works that go side by side (buildUnits)
  return a;
}
/* the figures a cover deals bare, one for each picture in their order: a work's characters cut out ("cut", pictures of
   their own in img/cut/), or the pictures themselves of a work whose see-through pictures go side by side, all one
   width as on its page. [src, width, height] each, or null */
function coverFigs(w) {
  if (w.cut) return w.cut.map(([W, H], k) => [`/img/cut/${w.id}_${k + 1}.webp`, W, H]);
  return w.clear && w.side ? w.dims.map(([W, H], n) => [src(w.id, n), 1000, Math.round((1000 * H) / W)]) : null;
}
WORKS.forEach((w) => {
  const a = workCover(w, false);
  a.id = 'c-' + w.id;
  a.dataset.cat = w.cat;
  fillCover(a, w);
  wall.appendChild(a);
});
/* a work cover's words; again on a language change (a collection's title is in three languages) */
function fillCover(a, w) {
  const meta = `${dot(madeOn(w))}${w.dims.length > 1 ? ' · ' + tr('cover.pages', { n: w.dims.length }) : ''}${w.yt ? ' · ' + tr('cover.video') : ''}`;
  coverText(a, L(w.t), meta, `${L(w.t)} (${dot(madeOn(w))})`);
}
/* Collage layout on a tight skeleton. Two lanes on wide screens (one on narrow ones), each two columns
   wide: a wide work fills a lane; single-column works go side by side with the next one in date order,
   so every cover keeps its whole picture and detail reads at one scale. Units go strictly in date order
   (newest or oldest first, as chosen), top left first, each into the shorter lane.
   On top of that, chance decides each cover's exact size (86-100% of its slot), its offset in the slot,
   the gaps, a small stagger between partners, an occasional tuck over the cover above or spill toward the
   next lane, and a slight tilt that straightens on hover. Touch screens get no overlaps, because their
   titles sit under the pictures. A new seed per page load gives a new arrangement; it stays put while
   browsing, so a cover is where you left it. */
const WALL_SEED = (Math.random() * 2 ** 32) >>> 0;
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* the wall shows one category at a time (Fan Art / Original Art); the other category's covers are hidden */
const allCovers = [...wall.querySelectorAll('.cover')].sort((a, b) => byMade(WORKS[byId[a.id.slice(2)]], WORKS[byId[b.id.slice(2)]]));
let wallOrder = [], wallCat = '', wallSort = 'new';   // wallSort: 'new' newest first, 'old' oldest first
let wallUnits = null;
/* the wall doubles as the timeline: a header opens every year, and the year bar above jumps between them */
let YEARS = [];   // in wall order
const yearHead = new Map();
const yearsIn = $('#years-in'), yearsBar = $('#years'), yearsProg = $('#years-prog');
/* show one category on the wall; returns whether it changed */
const nsfwBox = $('#nsfw');
function setCat(cat) {
  if (!CAT_LIST[cat] && cat !== 'nsfw') cat = 'fan';
  if (cat === wallCat) return false;
  wallCat = cat;
  indexWall();
  return true;
}
/* newest first or oldest first; returns whether it changed */
function setSort(dir) {
  if (dir === wallSort || (dir !== 'new' && dir !== 'old')) return false;
  wallSort = dir;
  if (wallCat) indexWall(); else sortText();
  return true;
}
/* a SORT pill and its menu (works wall, art books): open / close, newest or oldest first, Esc and arrow keys;
   the tap that closes it does not also open what is underneath. Returns the function that writes its words. */
function sortControl(box, onPick) {
  const btn = box.querySelector('.sortx-btn'), menu = box.querySelector('.sortx-menu');
  const open = (on) => {
    box.classList.toggle('open', on);
    btn.setAttribute('aria-expanded', String(on));
    if (on) menu.querySelector('[aria-checked="true"]').focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => open(!box.classList.contains('open')));
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-sort]');
    if (!b) return;
    open(false);
    btn.focus({ preventScroll: true });
    onPick(b.dataset.sort);
  });
  document.addEventListener('click', (e) => {
    if (!box.classList.contains('open') || box.contains(e.target)) return;
    open(false);
    e.preventDefault(); e.stopPropagation();
  }, true);
  addEventListener('keydown', (e) => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') { open(false); btn.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const opts = [...menu.querySelectorAll('button')], k = opts.indexOf(document.activeElement);
      opts[(k + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus();
    }
  });
  /* current order on the pill; each option shows which way its years run (a: earliest, b: latest) */
  return (dir, a, b) => {
    box.dataset.dir = dir;
    menu.querySelectorAll('button[data-sort]').forEach((x) => {
      x.setAttribute('aria-checked', String(x.dataset.sort === dir));
      x.querySelector('.sortx-hint').textContent = x.dataset.sort === 'new' ? `${b} → ${a}` : `${a} → ${b}`;
    });
    const v = tr(dir === 'new' ? 'sort.new' : 'sort.old');
    box.querySelector('.sortx-v').textContent = v;
    btn.setAttribute('aria-label', tr('sort.label', { v }));
  };
}
/* a timeline's bar (the art books', the goods'): a button scrolls to its year; the one in view lights up in the
   bar, and the gold line shows how far down the list you are. headings: each button's key to its heading, in
   the order shown. Returns the update, to call when the list is shown or laid out again */
function timelineNavigation(bar, list, headings) {
  const nav = bar.querySelector('.years-in');
  const progress = bar.querySelector('.years-prog i');
  nav.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const heading = headings.get(button.dataset.y);
    const top = heading.getBoundingClientRect().top + scrollY - $('.site-head').offsetHeight - bar.offsetHeight - 14;
    scrollTo({ top, behavior: CALM ? 'auto' : 'smooth' });
  });
  let frame = 0;
  function update() {
    frame = 0;
    if (!bar.offsetHeight || !headings.size) return;
    const line = bar.getBoundingClientRect().bottom + 48;
    let current;
    for (const [key, heading] of headings) {
      if (current && heading.getBoundingClientRect().top > line) break;
      current = key;
    }
    for (const button of nav.querySelectorAll('button')) {
      const on = String(button.dataset.y === current);
      if (button.getAttribute('aria-current') === on) continue;
      button.setAttribute('aria-current', on);
      if (on === 'true' && nav.scrollWidth > nav.clientWidth) {
        nav.scrollTo({ left: nav.scrollLeft + button.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - button.offsetWidth) / 2, behavior: CALM ? 'auto' : 'smooth' });
      }
    }
    const rect = list.getBoundingClientRect();
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, (line - rect.top) / rect.height)).toFixed(4)})`;
  }
  const schedule = () => { if (!frame && bar.offsetHeight) frame = requestAnimationFrame(update); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  return update;
}
/* after a re-sort the year buttons slide from where they were to their new places */
const yearSpots = (bar) => new Map([...bar.querySelectorAll('button')].map((y) => [y.dataset.y, y.getBoundingClientRect().left]));
function slideYears(bar, was) {
  if (CALM) return;
  bar.querySelectorAll('button').forEach((y, i) => {
    const dx = (was.get(y.dataset.y) ?? y.getBoundingClientRect().left) - y.getBoundingClientRect().left;
    if (Math.abs(dx) > 1) y.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 750, delay: i * 25, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  });
}
const worksSortText = sortControl($('#sort'), (dir) => {
  const was = yearSpots(yearsIn);
  if (!setSort(dir)) return;
  const els = prime(wall);   // the covers fly back in, in the new order
  layoutWall();
  watch(els);
  slideYears(yearsIn, was);
  const top = wall.getBoundingClientRect().top + scrollY - $('.site-head').offsetHeight - yearsBar.offsetHeight - 14;
  if (scrollY > top + 4) scrollTo({ top, behavior: CALM ? 'auto' : 'smooth' });   // start of the wall in its new order
});
function sortText() {
  const { a, b } = catVars();
  worksSortText(wallSort, a, b);
}
/* the character buttons (js/tag.js), on Fan Art only. Switched to, they rise in with the covers as the year bar and
   the wall make room; switched away, they sink and fade as the bar closes up over them (the user asked for the way
   out too). Switched again half way, they turn back from where they are. While the row is shorter than its buttons
   they show only down to the bar, which hides the rest (on a phone the row is three lines, taller than the bar) */
let charsMove = null, charsOut = false;
function charsShow(show, move) {
  const row = $('#fan-chars');
  if (show === (!row.hidden && !charsOut)) return;   // so already, or on the way
  const cs = charsMove && getComputedStyle(row);
  const now = cs && { height: cs.height, marginTop: cs.marginTop, opacity: cs.opacity, transform: cs.transform };   // (read before it stops)
  if (charsMove) { charsMove.onfinish = null; charsMove.cancel(); charsMove = null; }
  charsOut = false;
  if (!move) { row.hidden = !show; return; }
  row.hidden = false;   // (on the way out: till it has gone)
  const clipPath = `inset(-12px -40px -${parseFloat(getComputedStyle(yearsBar).marginTop) || 0}px -40px)`;
  const full = { height: `${row.offsetHeight}px`, marginTop: getComputedStyle(row).marginTop, opacity: 1, transform: 'none', clipPath };
  const gone = { height: '0px', marginTop: '0px', opacity: 0, transform: 'translateY(14px)', clipPath };
  charsMove = row.animate([now ? { ...now, clipPath } : show ? gone : full, show ? full : gone], { duration: show ? 800 : 500, easing: 'cubic-bezier(.16,1,.3,1)' });
  charsOut = !show;
  charsMove.onfinish = () => {
    charsMove = null;
    if (charsOut) { charsOut = false; row.hidden = true; }
  };
}
/* the covers of the category in date order, with their year headers and year bar */
function indexWall() {
  wallOrder = allCovers.filter((c) => c.dataset.cat === wallCat);
  if (wallSort === 'old') wallOrder.reverse();
  allCovers.forEach((c) => { c.hidden = c.dataset.cat !== wallCat; });
  const nsfw = wallCat === 'nsfw';   // no wall, year bar or sort menu: the blurred previews and the album link instead
  wall.hidden = yearsBar.hidden = nsfw;
  nsfwBox.hidden = !nsfw;
  charsShow(wallCat === 'fan', view === 'works' && !CALM);   // (a switch on the wall itself moves; arriving, it is just so)
  YEARS = [...new Set(wallOrder.map((c) => c.dataset.date.slice(0, 4)))];
  yearHead.forEach((hd) => hd.remove());
  yearHead.clear();
  yearsIn.replaceChildren();
  YEARS.forEach((y) => {
    const hd = el('div', 'wall-year'); hd.dataset.y = y; hd.dataset.rv = 'year'; hd.setAttribute('aria-hidden', 'true');
    hd.append(el('span', 'wy-n', y), el('span', 'wy-line'), el('span', 'wy-c'));
    wall.appendChild(hd); yearHead.set(y, hd);
    const b = el('button', '', y); b.type = 'button'; b.dataset.y = y;
    yearsIn.appendChild(b);
  });
  wallUnits = null;
  yearNow = '';
  yearText();
  catText();
  sortText();
}
/* {n} works between {a} and {b} for the category on the wall */
function catVars() {
  const list = CAT_LIST[wallCat] || CAT_LIST.fan, ys = list.map((w) => madeOn(w).slice(0, 4)).sort();
  return { n: list.length, a: ys[0], b: ys[ys.length - 1] };
}
function catText() {
  const sub = $('#works-sub');
  sub.dataset.i18n = wallCat === 'nsfw' ? 'nsfw.sub' : 'works.sub';
  sub.textContent = tr(sub.dataset.i18n, catVars());
  $('#cats').querySelectorAll('a').forEach((a) => {
    a.setAttribute('aria-current', String(a.dataset.cat === (wallCat || 'fan')));
    if (CAT_LIST[a.dataset.cat]) a.querySelector('.cats-n').textContent = CAT_LIST[a.dataset.cat].length;
  });
}
function yearText() {
  yearHead.forEach((hd, y) => {
    const n = wallOrder.filter((c) => c.dataset.date.startsWith(y)).length;
    hd.querySelector('.wy-c').textContent = LANG === 'en' && n === 1 ? '1 work' : tr('wall.count', { n });
  });
  yearsIn.querySelectorAll('button').forEach((b) => b.setAttribute('aria-label', tr('years.go', { y: b.dataset.y })));
}
yearsIn.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const head = $('.site-head').offsetHeight, bar = yearsBar.offsetHeight;
  const top = yearHead.get(b.dataset.y).getBoundingClientRect().top + scrollY - head - bar - 14;
  scrollTo({ top, behavior: CALM ? 'auto' : 'smooth' });
});
let yearsRaf = 0, yearNow = '';
function yearsUpdate() {
  yearsRaf = 0;
  if (VIEWS.works.hidden || wall.hidden) return;
  const line = yearsBar.getBoundingClientRect().bottom + 48;
  let cur = YEARS[0];
  for (const y of YEARS) { if (yearHead.get(y).getBoundingClientRect().top <= line) cur = y; else break; }
  if (cur !== yearNow) {
    yearNow = cur;
    yearsIn.querySelectorAll('button').forEach((b) => {
      const on = b.dataset.y === cur;
      b.setAttribute('aria-current', String(on));
      if (on && yearsIn.scrollWidth > yearsIn.clientWidth) yearsIn.scrollTo({ left: b.offsetLeft - (yearsIn.clientWidth - b.offsetWidth) / 2, behavior: CALM ? 'auto' : 'smooth' });
    });
  }
  const wr = wall.getBoundingClientRect();
  yearsProg.style.transform = `scaleX(${Math.min(1, Math.max(0, (line - wr.top) / wr.height)).toFixed(4)})`;
}
addEventListener('scroll', () => { if (!yearsRaf) yearsRaf = requestAnimationFrame(yearsUpdate); }, { passive: true });
/* units in date order, for a wall of `lanes` lanes: a wide work alone (and a collection's hand of cards, sized in
   collage() so that its cards come out about as big as the covers around them), and a square or nearly square one (SOLO).
   With two lanes, works that go together (the same "row" in js/data.js, one after another: the four outfits of 2023,
   the user's word) stand side by side in one row across both lanes, each a column wide, as upright ones were in pairs
   before; upright works (width / height from LONG up to SOLO[0]) go three abreast across both (a row) where three of
   a year come one after another, and one or two left over have a lane each. Otherwise (one lane, or a long
   work) a single-column work goes beside the next single-column one of the same year. When that one is far taller or
   shorter, the closest in height among the next few takes its place, so a long work is not left beside a short one;
   if even that is far shorter, the works after it stack under the short one */
function buildUnits(order, lanes) {
  const items = order.map((el) => {
    const r = +el.dataset.r, hand = 'cw' in el.dataset, up = lanes === 2 && !hand && r >= LONG && r < SOLO[0];
    const solo = up || (!hand && r >= SOLO[0] && r < SOLO[1]);   // at SOLO_AREA, in a row or a lane of its own
    return { el, r, up, solo, wide: r >= SOLO[1] || hand || solo, y: el.dataset.date.slice(0, 4), set: el.dataset.row };
  });
  const units = [], used = new Set();
  const fits = (c, y) => c.y === y && !c.wide;   // single-column, same year
  for (let k = 0; k < items.length; k++) {
    if (used.has(k)) continue;
    const a = items[k];
    let n = 1;
    while (lanes === 2 && a.set && k + n < items.length && items[k + n].set === a.set) n++;
    if (n > 1) {   // works that go together, side by side
      units.push({ a, row: items.slice(k, k + n), set: true });
      for (let j = 1; j < n; j++) used.add(k + j);
      continue;
    }
    const row = items.slice(k, k + 3);
    if (row.length === 3 && row.every((c) => c.up && c.y === a.y)) {   // three upright ones in a row
      units.push({ a, row });
      used.add(k + 1).add(k + 2);
      continue;
    }
    if (a.wide) { units.push({ a }); continue; }
    let pick = -1, pickQ = Infinity;
    for (let j = k + 1, n = 0; j < items.length && n < 3; j++) {
      if (used.has(j)) continue;
      if (!fits(items[j], a.y)) break;   // never past a wide work or into the next year
      n++;
      const q = Math.max(a.r, items[j].r) / Math.min(a.r, items[j].r);   // how much taller one is than the other
      if (pick < 0 || q < pickQ - 0.25) { pick = j; pickQ = q; }
      if (pickQ < 1.5) break;   // close enough: keep the date order
    }
    if (pick < 0) { units.push({ a, b: null, pair: true }); continue; }
    used.add(pick);
    const u = { a, b: items[pick], pair: true };
    if (pickQ > 1.8) {   // still a long one beside a short one: fill the short side's column with the next works
      let room = Math.abs(1 / a.r - 1 / u.b.r);   // the height left beside the long one, in column widths
      const more = [];
      for (let j = Math.max(k, pick) + 1; j < items.length && room > 0.6; j++) {
        if (used.has(j)) continue;
        const c = items[j];
        if (!fits(c, a.y) || 1 / c.r > room + 0.3) break;
        used.add(j);
        more.push(c);
        room -= 1 / c.r + 0.1;
      }
      if (more.length) u[a.r < u.b.r ? 'sb' : 'sa'] = more;   // under whichever of the two is shorter
    }
    units.push(u);
  }
  units.lanes = lanes;
  return units;
}
function placeCover(el, x, y, tilt) {
  el.style.left = `${Math.round(x)}px`;
  el.style.top = `${Math.round(y)}px`;
  el.style.setProperty('--tilt', `${tilt ? tilt.toFixed(2) : 0}deg`);
}
function layoutWall() {
  if (VIEWS.works.hidden || !wall.clientWidth) return;
  wallUnits = collage(wall, wallOrder, wallUnits, WALL_SEED, yearHead);
  yearNow = '';
  yearsUpdate();
}
/* covers of about one size. A picture across a lane (a wide one) comes out at about twice a column's width squared; in
   a column of its own (a pair's) an upright one would have two thirds of that (a 2:3 one), a square one half. So with
   two lanes, upright and square pictures come at that area, SOLO_AREA: a square or nearly square one (width / height
   from SOLO[0] up to SOLO[1]) with a lane to itself, upright ones three abreast across both lanes (buildUnits), one or
   two left over each with a lane to itself. Long ones (under LONG) keep to a column: they are big enough there. On a
   phone (one lane) upright ones still go two abreast. A see-through picture shows only its art (a round one its disc,
   π/4 of its box): that much wider again (ROUND). Cut-out characters (a hand with no cards round them) go across their
   lane like a wide picture. A hand of cards (a collection, a set of fan photos) is as wide as makes each card about as
   big as such a cover, at SOLO_AREA: within its lane. Cards of wide pictures (photos) need far more than a lane for
   that; with two lanes, when theirs is too narrow by more than SPAN, the hand goes across the wall like a row of one,
   under what is above it in both lanes (when they are far apart, the next cover that keeps to a lane goes first, into
   the shorter one, so no hole is left above the hand). Upright ones always keep to their lane, at a little less when
   need be. */
const SOLO = [0.8, 1.4], LONG = 0.45, SOLO_AREA = 2, ROUND = Math.sqrt(4 / Math.PI), SPAN = 1.2;
const wallGap = (W) => (W >= 1000 ? 26 : W >= 600 ? 18 : 12);
/* place the covers of `order` on `box`, the same way everywhere: the wall (with its year headers, `heads`) and a
   collection's pieces (no headers). `units`: the grouping made before (buildUnits), if made for as many lanes; returns
   the one used. `size`: covers made smaller than the wall's own, at a column's width of `size` px, in as many lanes as
   are each at least two such columns wide (with more than two lanes no rows, and wide cards across two of them):
   collageFit */
function collage(box, order, units, seed, heads, size) {
  const rand = seeded(seed);
  const W = box.clientWidth;
  const gap = wallGap(W);
  const lanes = size ? Math.max(1, Math.floor((W + gap) / (2 * size + 2 * gap))) : W >= 680 ? 2 : 1;
  const laneW = (W - (lanes - 1) * gap) / lanes;
  const slot = (laneW - gap) / 2;   // half a lane: a pair's places
  const colW = size || slot, laneU = size ? 2 * size + gap : laneW;   // the sizes covers are made at: a column's, a lane's
  const touch = matchMedia('(hover: none)').matches;
  if (!units || units.lanes !== lanes) units = buildUnits(order, lanes);
  const big = (c) => colW * Math.sqrt(SOLO_AREA * c.r) * (c.el.dataset.look === 'clear' ? ROUND : 1) * (0.96 + rand() * 0.08);   // at SOLO_AREA
  const plan = units.map((u) => {
    const { look, cw: card, ch } = u.a.el.dataset;
    const hand = card && look !== 'cut' ? (colW * Math.sqrt(SOLO_AREA / (+ch || 1)) * (0.96 + rand() * 0.08)) / card : 0;   // its cards at SOLO_AREA
    const span = lanes > 1 && +ch < 1 && hand > laneU * SPAN;   // wide cards: across two lanes (of two: the wall), one far too narrow
    const p = { u, span, row: u.row || (span && lanes === 2 ? [u.a] : null), wa: u.row ? 0 : u.pair ? colW * (0.9 + rand() * 0.1)
      : u.a.solo ? Math.min(laneU, big(u.a))
      : look === 'cut' ? laneU * (0.94 + rand() * 0.06)
      : hand ? Math.min(span ? 2 * laneU - gap : laneU, hand) : laneU * (0.86 + rand() * 0.14) };
    if (u.row) {   // never wider together than the wall holds with a gap between them and at either end
      const ws = u.row.map(u.set ? () => colW * (0.9 + rand() * 0.1) : big), fit = Math.min(1, (W - gap * (ws.length + 1)) / ws.reduce((s, w) => s + w, 0));
      p.wr = ws.map((w) => w * fit);
      u.row.forEach((c, i) => { c.el.style.width = `${Math.round(p.wr[i])}px`; });
    } else if (p.row) p.wr = [p.wa];
    if (u.b) p.wb = colW * (0.9 + rand() * 0.1);
    p.ex = u.sa || u.sb || [];
    p.we = p.ex.map(() => colW * (0.9 + rand() * 0.1));
    if (!u.row) u.a.el.style.width = `${Math.round(p.wa)}px`;   // (a hand across the wall too)
    if (u.b) u.b.el.style.width = `${Math.round(p.wb)}px`;
    p.ex.forEach((c, i) => { c.el.style.width = `${Math.round(p.we[i])}px`; });
    return p;
  });
  const h = new Map(order.map((el) => [el, el.offsetHeight]));   // one layout pass for every cover
  const laneH = new Array(lanes).fill(0);
  const tilt = () => (rand() < 0.5 ? (rand() - 0.5) * 2 : 0);
  const fresh = new Array(lanes).fill(true);   // nothing placed in this lane since the last year header
  const perYear = new Map(), yearOf = (p) => p.u.a.el.dataset.date.slice(0, 4);
  plan.forEach((p) => { const y = yearOf(p); perYear.set(y, (perYear.get(y) || 0) + 1); });
  let z = 1, curYear = '';
  for (let k = 0; k < plan.length; k++) {
    let p = plan[k];
    const nx = plan[k + 1];   // a hand across the wall, the lanes far apart: the next cover of its year in a lane first
    if (p.span && lanes === 2 && !p.waited && nx && !nx.row && yearOf(nx) === yearOf(p) && Math.abs(laneH[0] - laneH[1]) > gap * 3) {
      p.waited = true;
      [plan[k], plan[k + 1]] = [nx, p];
      p = nx;
    }
    const yr = yearOf(p);
    const hd = yr !== curYear && heads && heads.get(yr);
    curYear = yr;
    if (hd) {
      const top = k === 0 ? 0 : Math.max(...laneH) + gap * 2.6;
      hd.style.top = `${Math.round(top)}px`;
      laneH.fill(top + hd.offsetHeight + gap * 1.1);
      fresh.fill(true);
    }
    if (p.row) {   // across the wall, spaced by chance: each one under what is above it in the lanes it reaches into
      const ws = p.wr, room = Math.max(0, W - ws.reduce((s, w) => s + w, 0) - gap * (ws.length - 1));
      const share = [0, ...ws].map(() => 0.4 + rand()), sum = share.reduce((s, v) => s + v, 0), low = [...laneH];
      const level = Math.max(...laneH);   // works that go together: on one line, under both lanes
      let x = (room * share[0]) / sum;
      p.row.forEach((c, i) => {
        const hit = laneH.map((v, L) => L).filter((L) => x < L * (laneW + gap) + laneW && x + ws[i] > L * (laneW + gap));
        const top = p.u.set ? level : Math.max(...hit.map((L) => laneH[L]));
        const y = top === 0 ? rand() * gap : top + gap * (0.55 + rand() * 0.9);
        placeCover(c.el, x, y, tilt());
        c.el.style.zIndex = String(++z);
        hit.forEach((L) => { low[L] = Math.max(low[L], y + h.get(c.el)); fresh[L] = false; });
        x += ws[i] + gap + (room * share[i + 1]) / sum;
      });
      low.forEach((b, L) => { laneH[L] = b; });
      continue;
    }
    if (p.span) {   // (more than two lanes) wide cards across two of them, the two whose taller one is the shortest
      let L = 0;
      for (let j = 1; j < lanes - 1; j++) if (Math.max(laneH[j], laneH[j + 1]) < Math.max(laneH[L], laneH[L + 1]) - 60) L = j;
      const top = Math.max(laneH[L], laneH[L + 1]), y = top === 0 ? rand() * gap : top + gap * (0.55 + rand() * 0.9);
      placeCover(p.u.a.el, L * (laneW + gap) + (2 * laneW + gap - p.wa) * rand(), y, tilt());
      p.u.a.el.style.zIndex = String(++z);
      laneH[L] = laneH[L + 1] = y + h.get(p.u.a.el);
      fresh[L] = fresh[L + 1] = false;
      continue;
    }
    let L = 0;
    if (lanes > 1 && k > 0) {   // the shortest lane, the leftmost of those about as short, so the order reads left to right
      const low = Math.min(...laneH);
      L = laneH.findIndex((v) => v <= low + 60);
    }
    /* the only unit of its year: centre it rather than leave a lane empty. Only under a year header, which levels the
       lanes first: without one (a tag's page) a centred cover reached into the other lane, over what was there */
    const lone = heads && lanes === 2 && perYear.get(yr) === 1;
    const x0 = lone ? (W - laneW) / 2 + (rand() - 0.5) * gap * 3 : L * (laneW + gap);
    const tuck = !touch && !fresh[L] && laneH[L] > 0 && rand() < 0.25 ? 8 + rand() * 14 : 0;   // never into a year header
    const y0 = laneH[L] === 0 ? rand() * gap : laneH[L] + (tuck ? -tuck : gap * (0.55 + rand() * 0.9));
    const { u } = p;
    let bottom;
    if (u.pair) {
      const ya = y0 + rand() * 24;
      const xa = u.b ? x0 + (slot - p.wa) * rand() : x0 + (laneW - p.wa) / 2 + (rand() - 0.5) * gap;   // a lone one sits mid-lane
      placeCover(u.a.el, xa, ya, tilt());
      let botA = ya + h.get(u.a.el), botB = botA;
      if (u.b) {
        const yb = y0 + rand() * 24, xb = x0 + slot + gap + (slot - p.wb) * rand();
        placeCover(u.b.el, xb, yb, tilt());
        botB = yb + h.get(u.b.el);
      }
      if (p.ex.length) {   // the works stacked under the short one, beside the long one
        const cx = u.sa ? x0 : x0 + slot + gap;
        let yy = u.sa ? botA : botB;
        p.ex.forEach((c, i) => {
          const y = yy + gap * (0.6 + rand() * 0.6);
          placeCover(c.el, cx + (slot - p.we[i]) * rand(), y, tilt());
          yy = y + h.get(c.el);
        });
        if (u.sa) botA = yy; else botB = yy;
      }
      bottom = Math.max(botA, botB);
    } else {
      const spill = !touch && lanes > 1 && !lone && rand() < 0.18 ? (L === 0 ? 1 : L === lanes - 1 || rand() < 0.5 ? -1 : 1) * (6 + rand() * 16) : 0;   // toward a lane beside it
      const xa = Math.min(W - p.wa, Math.max(0, x0 + (laneW - p.wa) * rand() + spill));
      placeCover(u.a.el, xa, y0, tilt());
      bottom = y0 + h.get(u.a.el);
    }
    u.a.el.style.zIndex = String(++z);
    if (u.b) u.b.el.style.zIndex = String(++z);
    p.ex.forEach((c) => { c.el.style.zIndex = String(++z); });
    laneH[L] = bottom;
    fresh[L] = false;
  }
  box.style.height = `${Math.ceil(Math.max(...laneH))}px`;
  return units;
}
/* the covers of `order` on `box` (as collage places them) as big as lets all of them stay within `room` px of height:
   the fan photos' wall (the user's word, 2026-12-11: 所有照片固定放在一個範圍裡, 以後再新增照片的話就逐漸把所有封面縮小).
   Never bigger than the wall's own; the more covers, the smaller all of them, in more lanes. Too many even at the
   smallest size (a square cover about 34 px wide): taller than the room */
function collageFit(box, order, seed, room) {
  const W = box.clientWidth, gap = wallGap(W), lanes = W >= 680 ? 2 : 1, full = ((W - (lanes - 1) * gap) / lanes - gap) / 2;
  const fits = (size) => { collage(box, order, null, seed, null, size); return parseFloat(box.style.height) <= room; };
  if (fits(full)) return;
  let lo = 24, hi = full;
  for (let k = 0; k < 14; k++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
  collage(box, order, null, seed, null, lo);
}
let wallRaf = 0;
addEventListener('resize', () => { cancelAnimationFrame(wallRaf); wallRaf = requestAnimationFrame(layoutWall); });
if (document.fonts) document.fonts.ready.then(layoutWall);
