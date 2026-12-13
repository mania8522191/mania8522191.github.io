/* Start-up: language buttons, routing, no saving the artwork, arrow keys and swipes, the slide to the next page, the share button */
document.addEventListener('click', (e) => { const b = e.target.closest('.lang button'); if (b) setLang(b.dataset.lang); });
applyStatic();
setTimeout(() => document.documentElement.classList.remove('intro'), 3400);
addEventListener('popstate', route);   // Back and Forward, and an old address with # typed in
/* a link to one of the site's pages changes the page in place (go, js/router.js); files (pictures, downloads), other
   sites, new tabs and clicks with a key held go on as usual. The page on screen again: drawn again (Home: a new pick) */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.origin !== location.origin) return;
  if (/\.[a-z0-9]+$/i.test(a.pathname) || a.pathname.startsWith('/cdn-cgi/')) return;
  e.preventDefault();   // (an old-style link, #w-<id>, goes to its page's path; the address's ?… stays, as it did)
  const to = (a.hash && a.pathname === location.pathname ? pagePath(a.hash) : a.pathname) + (a.search || location.search);
  if (to === location.pathname + location.search) route();
  else go(to);
});
/* the artwork can't be saved from the right-click (or long-press) menu, or dragged out of the page;
   a picture under an overlay counts too: the titles on the wall, the NSFW labels, the play buttons, the lightbox, the 3D books */
const ART = 'img, .frame, .nsfw-pic, .tl-card, .zv-stage, .b3';
const onArt = (t) => t instanceof Element && !!t.closest(ART);
document.addEventListener('contextmenu', (e) => { if (onArt(e.target)) e.preventDefault(); });
document.addEventListener('dragstart', (e) => {
  const t = e.target;
  if (onArt(t) || (t instanceof Element && t.querySelector('img') && !t.matches('.peek'))) e.preventDefault();   // a link around a picture (not a link inside words: its window's picture is not dragged with it)
});
addEventListener('keydown', (e) => {
  if (zvInWin(e) || (view !== 'work' && view !== 'item' && view !== 'book') || e.altKey || e.metaKey || e.ctrlKey) return;
  const k = view === 'work' ? 'wk' : view === 'book' ? 'bk' : 'it';
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !sliding) slideTo($(`#${k}-${e.key === 'ArrowRight' ? 'next' : 'prev'}`), e.key === 'ArrowRight');
});
/* on a phone a work's, a book's or an item's page follows a finger sideways; let go past about a quarter of the
   screen, or flicked, it slides away and the next comes in from the other side (to the left the next one, to the right
   the one before, as the arrow keys); not so far, it springs back. Not from the screen's edges (the phone's own back
   gesture), nor on what scrolls sideways itself, a picture window or a catalog page that is out */
const SWIPE = { work: 'wk', book: 'bk', item: 'it' };
let sw = null, swUntil = 0;
const sideways = (t, root) => {
  for (let n = t; n && n !== root; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true;
  return false;
};
document.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch' || !e.isPrimary || sw || !SWIPE[view] || document.documentElement.classList.contains('menu-open')) return;
  const root = VIEWS[view], t = e.target;
  if (!root.contains(t) || e.clientX < 24 || e.clientX > innerWidth - 24 || t.closest('.zw') || sideways(t, root)) return;
  if (view === 'item' && itGd.classList.contains('open')) return;
  sw = { id: e.pointerId, root, x: e.clientX, y: e.clientY, px: e.clientX, pt: e.timeStamp, v: 0, on: false };
});
document.addEventListener('pointermove', (e) => {
  if (!sw || e.pointerId !== sw.id || sw.busy) return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
  if (!sw.on) {
    if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) { sw = null; return; }   // a scroll: the page's own
    if (Math.abs(dx) < 12) return;
    sw.on = true;
  }
  if (e.timeStamp > sw.pt) sw.v = (e.clientX - sw.px) / (e.timeStamp - sw.pt);   // px a ms, for a flick
  sw.px = e.clientX; sw.pt = e.timeStamp;
  if (CALM) return;
  sw.root.style.transition = 'none';
  sw.root.style.transform = `translateX(${dx * 0.9}px)`;
  sw.root.style.opacity = 1 - Math.min(Math.abs(dx) / innerWidth, 1) * 0.45;
});
function swipeEnd(e) {
  if (!sw || e.pointerId !== sw.id || sw.busy) return;
  const s = sw, root = s.root, dx = e.clientX - s.x, fwd = dx < 0;
  if (!s.on) { sw = null; return; }
  swUntil = e.timeStamp + 400;   // the click a lifted finger may still send: nothing
  const link = $(`#${SWIPE[view]}-${fwd ? 'next' : 'prev'}`);
  const far = Math.abs(dx) > innerWidth * 0.28 || (Math.abs(dx) > 40 && Math.abs(s.v) > 0.45 && (s.v < 0) === fwd);
  if (e.type !== 'pointerup' || !far || !link.getAttribute('href') || sliding) {   // back to its place
    s.busy = true;
    root.style.transition = 'transform .45s var(--ease-out), opacity .45s var(--ease-out)';
    root.style.transform = root.style.opacity = '';
    setTimeout(() => { root.style.transition = ''; sw = null; }, CALM ? 0 : 460);
    return;
  }
  s.busy = true;
  slideTo(link, fwd, () => { sw = null; }, true);
}
document.addEventListener('pointerup', swipeEnd);
document.addEventListener('pointercancel', swipeEnd);
document.addEventListener('click', (e) => { if (e.timeStamp < swUntil) { e.preventDefault(); e.stopPropagation(); } }, true);
/* to the one before or after (the ← → under a work's, a book's, an item's or a fan set's page, the arrow keys, a
   swipe's end): the page slides away to that side, fading, and the other comes in from the other side, as a swipe
   has it on a phone (the user: 按這兩個按鈕切換時要做補間動畫特效, 2026-12-13). Thrown by a finger, it flies off the
   screen from where the finger left it; from its place, it goes as far as the next one comes (a third of the screen),
   so it is still seen going as it fades, with no empty screen between the two. The next one stays scrolled where this
   one was, not back at the top (the user: 點擊時頁面不要跳回最上方，保持原來位置, 2026-12-13); a shorter page as far down as it goes */
let sliding = false;
function slideTo(a, fwd, after, thrown) {
  const to = a.pathname + (a.search || location.search), root = VIEWS[view];
  const turn = () => {
    const y = scrollY;
    if (to === location.pathname + location.search) route(); else go(to);
    scrollTo(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
  };
  if (CALM) { turn(); if (after) after(); return; }
  sliding = true;
  root.style.transition = 'transform .22s var(--ease-out), opacity .22s linear';
  root.style.transform = `translateX(${(fwd ? -1 : 1) * (thrown ? 1 : 0.3) * innerWidth}px)`;
  root.style.opacity = '0';
  setTimeout(() => {
    turn();
    root.style.transition = 'none';
    root.style.transform = `translateX(${(fwd ? 0.3 : -0.3) * innerWidth}px)`;
    void root.offsetWidth;
    root.style.transition = 'transform .42s var(--ease-out), opacity .42s var(--ease-out)';
    root.style.transform = root.style.opacity = '';
    setTimeout(() => { root.style.transition = ''; sliding = false; if (after) after(); }, 440);
  }, 220);
}
document.addEventListener('click', (e) => {
  const a = e.target instanceof Element ? e.target.closest('.proj-nav a[href]') : null;
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();   // (not the page change of every link, js/main.js above)
  if (!sliding) slideTo(a, a.classList.contains('next'));
}, true);
/* a link inside words (.peek, js/core.js): a finger's first tap opens its window and stays on the page, a tap on the
   window or the words again goes, a tap anywhere else closes it (the user's 改成乙, 2026-12-12). A mouse's click and
   the keyboard go at once (a mouse has opened it by coming over it) */
let pressBy = '';
document.addEventListener('pointerdown', (e) => { pressBy = e.pointerType; }, true);
document.addEventListener('click', (e) => {
  if (e.defaultPrevented) return;   // (the end of a swipe)
  const a = e.target instanceof Element ? e.target.closest('.peek') : null;
  const first = !!a && pressBy !== 'mouse' && e.detail > 0 && !a.classList.contains('open') && !!a.querySelector('.pop');
  document.querySelectorAll('.peek.open').forEach((o) => o.classList.remove('open'));
  if (!first) return;
  e.preventDefault();
  e.stopPropagation();
  peekPlace(a);
  a.classList.add('open');
}, true);
addEventListener('popstate', () => document.querySelectorAll('.peek.open').forEach((o) => o.classList.remove('open')));
/* the share button on a work's, a book's, a catalog's and an item's page: a phone's own share sheet (LINE, IG, X…);
   on a computer the page's address is copied, and a gold bubble over the button says so (css/works.css .share-tip) */
const PHONE = matchMedia('(hover: none) and (pointer: coarse)');
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch (_) { /* no permission, or an older browser */ }
  const t = el('textarea');
  t.value = s; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(t);
  t.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (_) { /* nothing more to try */ }
  t.remove();
  return ok;
}
function shareTip(b, key) {
  document.querySelectorAll('.share-tip').forEach((t) => t.remove());
  const r = b.getBoundingClientRect(), t = el('span', 'share-tip', tr(key));
  t.style.left = `${r.left + r.width / 2 + scrollX}px`;
  t.style.top = `${r.top - 10 + scrollY}px`;
  t.setAttribute('aria-hidden', 'true');
  document.body.append(t);
  setTimeout(() => t.remove(), 2300);
  const said = $('#said');   // for a screen reader
  said.textContent = '';
  setTimeout(() => { said.textContent = tr(key); }, 60);
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.share-btn');
  if (!b) return;
  const url = location.origin + location.pathname;
  if (PHONE.matches && navigator.share) {
    try { await navigator.share({ title: document.title, url }); return; } catch (err) { if (err.name === 'AbortError') return; }   // (closed: nothing)
  }
  shareTip(b, (await copyText(url)) ? 'share.copied' : 'share.failed');
});
route();
