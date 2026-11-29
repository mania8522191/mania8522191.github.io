/* Start-up: language buttons, routing, no saving the artwork, arrow keys */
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
  if (onArt(t) || (t instanceof Element && t.querySelector('img'))) e.preventDefault();   // a link around a picture
});
addEventListener('keydown', (e) => {
  if (zvInWin(e) || (view !== 'work' && view !== 'item' && view !== 'book') || e.altKey || e.metaKey || e.ctrlKey) return;
  const k = view === 'work' ? 'wk' : view === 'book' ? 'bk' : 'it';
  if (e.key === 'ArrowRight') go($(`#${k}-next`).getAttribute('href'));
  if (e.key === 'ArrowLeft') go($(`#${k}-prev`).getAttribute('href'));
});
route();
