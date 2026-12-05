/* Work page */
/* ---------- single work page. A collection ("pieces": true, each page a piece of its own) shows its finished pieces
   as covers on a collage like the works wall's; each piece has a page of its own (#w-<id>/<n>) with its other
   versions ("alt") and its sketch ("sk") beside it, where it has them ---------- */
function renderWork(i, piece = -1) {
  const w = WORKS[i], one = w.pieces && piece >= 0, px = one && w.px && w.px[piece];   // px: a piece posted on pixiv by itself
  $('#wk-lab').textContent = w.lab;
  $('#wk-ym').textContent = w.ym;
  $('#wk-ym').hidden = !w.ym;
  $('#wk-link').href = 'https://www.pixiv.net/artworks/' + (px || w.id);
  $('#wk-link-li').hidden = !px && (w.cat !== 'fan' || !/^\d+$/.test(w.id));   // the original pieces, and fan pieces not posted there (f-…), are not on pixiv
  $('#wk-all-li').hidden = !one;   // a piece's page: back to the whole collection
  $('#wk-all').href = pagePath('w-' + w.id);

  const tags = $('#wk-tags');   // each opens its tag's page: every work with it (js/tag.js)
  tags.replaceChildren(...w.tags.map((t) => { const li = el('li'), a = el('a', '', '#' + t); a.href = tagHref(t); li.append(a); return li; }));

  const box = $('#wk-imgs');
  box.removeAttribute('style');   // a collage's height, a piece page's columns
  box.className = !w.pieces ? 'proj-imgs' : one ? 'pc-pair' : 'pc-wall';
  box.classList.toggle('clear', !!w.clear);   // pictures see-through round the art: no box behind them
  box.classList.toggle('lit', !!(w.cut || w.clear));   // each on a round light (artLight): a cut-out work's, a round one's
  box.classList.toggle('side', !!w.side && !w.pieces);   // pictures that go together side by side, their processes too ("side")
  if (w.side) box.style.setProperty('--n', w.dims.length);
  if (one) {
    box.replaceChildren(...pieceFigs(w, piece));
    box.style.setProperty('--cols', Math.min(2, box.children.length));
  } else if (w.pieces) box.replaceChildren(...w.dims.map(([W, H], n) => pieceCover(w, n, W, H)));
  else box.replaceChildren(...w.dims.flatMap(([W, H], n) => {
    const img = document.createElement('img');
    const r = W / H;
    img.src = src(w.id, n);
    img.width = W; img.height = H;
    img.loading = n < 2 || w.cut ? 'eager' : 'lazy';   // a cut-out cover's pictures: all, to go back into it (js/router.js cutMorph)
    img.decoding = 'async';
    if (n && !w.side) img.dataset.rv = 'up';   // (side by side: they come together)
    img.style.aspectRatio = `${W} / ${H}`;
    if (r < 0.5) {
      img.style.width = `min(100%, 760px, ${W}px)`;
    } else {
      img.style.width = `min(100%, ${W}px, calc((100vh - 150px) * ${r.toFixed(4)}))`;
      img.style.width = `min(100%, ${W}px, calc((100svh - 150px) * ${r.toFixed(4)}))`;
    }
    if (!w.cut && !w.clear) return img;
    const l = artLight(img, w.cut ? (LIT.fig * Math.max(...w.cut.map(([, h]) => h))) / w.cut[n][1] : LIT.round);   // a cut-out work's: one size, as for its tallest character
    l.style.setProperty('--i', n + 1);   // in its picture's place: its row, or its column side by side (css/works.css)
    return [img, l];
  }));

  /* process timelapse: a thumbnail card that opens YouTube (artifact pages cannot embed players);
     the self-hosted copy swaps in the YouTube player on click */
  $('#wk-tl').hidden = $('#wk-tl-li').hidden = !w.yt;
  if (w.yt) {
    const url = `https://www.youtube.com/watch?v=${w.yt.id}`;
    const card = el('a', 'tl-card');
    card.href = url; card.target = '_blank'; card.rel = 'noopener';
    const im = el('img');
    im.src = `/img/yt/${w.yt.id}.webp`; im.width = 1280; im.height = 720; im.alt = ''; im.loading = 'lazy';
    card.append(im, el('span', 'tl-play'), el('span', 'tl-dur', w.yt.dur));
    if (window.SELF_HOSTED) ytInline(card, w.yt.id, w.yt.t);
    $('#wk-tl-box').replaceChildren(card);
    $('#wk-tl-title').textContent = w.yt.t;
    $('#wk-tl-link').href = url;
  } else {
    $('#wk-tl-box').replaceChildren();
  }

  /* the process: its stages one by one (steps), and the process animations the artist made for this piece */
  $('#wk-proc').hidden = !w.proc && !w.steps;
  $('#wk-proc-box').classList.toggle('side', !!w.side);
  $('#wk-proc-box').replaceChildren(...stepsMake(w), ...(w.proc || []).map(([f, W, H]) => {
    const im = el('img'); im.src = `/img/proc/${f}`; im.width = W; im.height = H; im.loading = 'lazy'; im.decoding = 'async';
    if (W > H * 1.2) im.className = 'wide';
    return im;
  }));

  /* previous / next: on a piece's page, the collection's other pieces; otherwise they stay inside Fan Art or
     Original Art and follow the wall's order */
  $('#wk-prev .lbl').textContent = one ? '← Previous Piece' : '← Previous Project';
  $('#wk-next .lbl').textContent = one ? 'Next Piece →' : 'Next Project →';
  if (one) {
    const m = w.dims.length, p = (piece - 1 + m) % m, nx = (piece + 1) % m;
    $('#wk-prev').href = pagePath(`w-${w.id}/${p + 1}`); $('#wk-prev-t').textContent = `No.${no2(p + 1)}`;
    $('#wk-next').href = pagePath(`w-${w.id}/${nx + 1}`); $('#wk-next-t').textContent = `No.${no2(nx + 1)}`;
  } else {
    const list = wallSort === 'old' ? [...CAT_LIST[w.cat]].reverse() : CAT_LIST[w.cat], k = list.indexOf(w);
    $('#wk-prev').href = pagePath('w-' + list[(k - 1 + list.length) % list.length].id);
    $('#wk-next').href = pagePath('w-' + list[(k + 1) % list.length].id);
  }
  workText(i, piece);
}
/* a round light behind a see-through picture's art (css/works.css .art-lit), k times as wide as the art is tall (LIT).
   It goes in a box as tall as the picture with its middle at the picture's (the cover's frame, the picture's row on
   its page), centred on the art, and shows once the picture has come */
function artLight(img, k) {
  const l = el('span', 'art-lit');
  const put = () => {
    const b = artOf(img);
    if (!b) return;
    const d = k * b.h, dx = ((b.x + b.w / 2 - 0.5) * (img.naturalWidth / img.naturalHeight)) / d;   // the art off the middle, in the light's widths
    l.style.top = `${((b.y + b.h / 2) * 100).toFixed(2)}%`;
    l.style.height = `${(d * 100).toFixed(2)}%`;
    l.style.translate = `calc(-50% + ${(dx * 100).toFixed(2)}%) -50%`;
    l.classList.add('on');
  };
  if (img.complete && img.naturalWidth) put(); else img.addEventListener('load', put, { once: true });
  return l;
}
/* a collection's piece on its collage: a cover like the wall's, linking to the piece's page */
function pieceCover(w, n, W, H) {
  const a = makeCover(pagePath(`w-${w.id}/${n + 1}`), [[src(w.id, n), W, H]], w.pos, n < 4);
  a.dataset.n = n;
  a.dataset.date = madeOn(w);   // one date for them all: the collage pairs them in order
  return a;
}
const PIECE_SEED = (WALL_SEED ^ 0x9e3779b9) >>> 0;   // an arrangement of its own, kept while browsing like the wall's
function layoutPieces() {
  const box = $('#wk-imgs');
  if (VIEWS.work.hidden || !box.classList.contains('pc-wall') || !box.clientWidth) return;
  const order = [...box.querySelectorAll('.cover')];
  collage(box, order, null, PIECE_SEED, null);
}
addEventListener('resize', () => requestAnimationFrame(layoutPieces));
if (document.fonts) document.fonts.ready.then(layoutPieces);
/* the pictures on a piece's page: the finished one, its other versions, its sketch */
function pieceImgs(w, n) {
  const sk = w.sk && w.sk[n];
  return [
    { k: 'final', src: src(w.id, n), d: w.dims[n] },
    ...((w.alt && w.alt[n]) || []).map((d, j) => ({ k: 'alt', j: j + 1, src: `/img/${w.id}_a${n}_${j + 1}.webp`, d })),
    ...(sk ? [{ k: 'sketch', src: `/img/${w.id}_s${n}.webp`, d: sk }] : []),
  ];
}
/* a piece's page: its pictures, each with its caption (written by workText) */
function pieceFigs(w, n) {
  return pieceImgs(w, n).map((p, j) => {
    const f = el('figure', 'pc-fig'), img = el('img');
    img.src = p.src;
    [img.width, img.height] = p.d;
    img.decoding = 'async';
    if (j) f.dataset.rv = 'up';
    f.append(el('figcaption', 'pc-cap'), img);
    return f;
  });
}
/* the words on a work page; also run on a language switch so the images and the video player stay put */
function workText(i, piece = -1) {
  const w = WORKS[i], t = L(w.t), one = w.pieces && piece >= 0;
  $('#wk-title').textContent = t;
  fitLine($('#wk-title'));
  $('#wk-date').textContent = tr(w.cat === 'original' ? 'wk.made' : 'wk.posted', { d: dot(w.d) });
  $('#wk-pages').textContent = one ? `No.${no2(piece + 1)} / ${no2(w.dims.length)}` : pagesText(w.dims.length);
  if (!one) {   // the names of the works before and after this one (a piece's page shows the pieces' numbers)
    for (const k of ['prev', 'next']) $(`#wk-${k}-t`).textContent = L(WORKS[byId[pageName($(`#wk-${k}`).getAttribute('href')).slice(2)]].t);   // href: #w-<id>
  }
  const box = $('#wk-imgs');
  if (one) {   // a piece's page: each picture's caption and description
    const figs = box.querySelectorAll('.pc-fig');
    pieceImgs(w, piece).forEach((p, j) => {
      figs[j].querySelector('.pc-cap').textContent = tr('wk.' + p.k, { n: p.j });
      figs[j].querySelector('img').alt = tr(`wk.${p.k}Alt`, { t, n: piece + 1, k: p.j });
    });
  } else if (w.pieces) {   // a collection's covers: the piece's number, and how many pictures its page has
    box.querySelectorAll('.cover').forEach((a) => {
      const n = +a.dataset.n, m = pieceImgs(w, n).length;
      coverText(a, `No.${no2(n + 1)}`, `${dot(madeOn(w))}${m > 1 ? ' · ' + tr('cover.pages', { n: m }) : ''}`, tr('wk.finalAlt', { t, n: n + 1 }));
    });
    layoutPieces();   // after the words: on touch screens they sit under the pictures and add to the covers' height
  } else {
    box.querySelectorAll('img').forEach((img, n) => { img.alt = w.dims.length > 1 ? tr('wk.imgAlt', { t, n: n + 1, m: w.dims.length }) : t; });
  }
  /* cross-link: the goods made from this piece */
  linkLine($('#wk-goods'), tr('wk.madeGoods'), GOODS.filter((g) => g.works?.includes(w.id)).map((g) => [L(g.name), pagePath('g-' + g.slug)]));

  const procs = $('#wk-proc-box').querySelectorAll(':scope > img');   // the animations (the steps have their own words)
  procs.forEach((im, n) => { im.alt = tr('proc.alt', { t }) + (procs.length > 1 ? ` (${n + 1}/${procs.length})` : ''); });
  stepsText(t);
  const card = $('#wk-tl-box .tl-card');
  if (card) card.setAttribute('aria-label', tr('tl.play', { t: w.yt.t }));
}
/* a YouTube card that plays here, in its own place, when clicked (the work page's timelapse; the home page's latest
   videos open YouTube instead). Changing page only hides a view, so a player still going is put back to its card
   then: no sound left playing on a page you have left. */
const ytPlaying = new Map();   // player -> its card
function ytInline(card, id, t) {
  card.addEventListener('click', (e) => {
    e.preventDefault();
    const f = el('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    f.title = t;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    card.replaceWith(f);
    ytPlaying.set(f, card);
    bgmSync();
  });
}
function stopWorkVideo() {
  if (!ytPlaying.size) return;
  ytPlaying.forEach((card, f) => f.replaceWith(card));
  ytPlaying.clear();
  bgmSync();
}

/* ---------- a work's process, step by step ("steps" in js/data.js: the stages of the picture, made by
   tools/process_steps.py; a list of them for a work whose pictures have a process each, one player each, in the
   pictures' order; see-through stages, "clear", go bare on a round light like the pictures). Like the artist's
   process GIFs, the stages take turns and start over, the finished picture staying longer before they do. Under them,
   the stages' numbers in a row (01, 02, ...) over a fine line (a long picture's stay at the foot of the screen while
   it is scrolled through). Gold runs along the line at an even pace, and each turn comes as it gets under the next
   number. From the last one it does not run back: its tail runs on after it, its spark goes out there, and it comes
   out again at the first. A number shows its stage, which then stays a while before the turns go on. They hold still
   while the visitor is on the numbers, and turn only while the pictures are on screen in a visible tab, never for
   visitors who prefer less motion. A click on the picture opens the stage shown in a window, where zooming gets the
   full size (js/lightbox.js). ---------- */
const STEP_MS = 1500;     // each stage, as long as a frame of the artist's process GIFs
const STEP_END = 4500;    // the last (the finished picture), three stages' time, before they start over
const STEP_STAY = 6500;   // a stage picked with its number, before the turns go on (the home carousel's time for a work)
const STEP_IN = 500;      // the gold coming under a picked stage's number, while the stage fades in
const wkSteps = [];       // the players on the work page: { j: which process, frame: the pictures' box, pics, dots, at, run, picked, hold, seen, nav, fill }
const stepSets = (w) => (w.steps ? [].concat(w.steps) : []);   // a work's processes, the first picture's first
const stepSrc = (id, j, k) => `/img/steps/${id}${j ? '_p' + j : ''}_${k + 1}.webp`;   // process j's stage k (both from 0)
const stepsTitle = (t, j, m) => (m > 1 ? `${t} (${j + 1}/${m})` : t);   // what the words call process j of m
const stepsIO = 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((e) => {
    const p = wkSteps.find((q) => q.frame === e.target);
    if (p) { p.seen = e.isIntersecting; stepsPlay(p); }
  }))
  : null;
/* the players for a work's processes (none without steps): each one's stages on top of each other, the line under them */
function stepsMake(w) {
  wkSteps.forEach((p) => p.run && p.run.cancel());
  wkSteps.length = 0;
  if (stepsIO) stepsIO.disconnect();
  return stepSets(w).map((set, j) => stepsPlayer(w, set, j));
}
function stepsPlayer(w, { n, d: [W, H], clear }, j) {
  const r = W / H;
  const box = el('div', r < 0.5 ? 'steps tall' : 'steps'), frame = el('div', clear ? 'steps-pics clear' : 'steps-pics'), dots = el('div', 'steps-dots');
  const nav = el('div', 'steps-nav'), line = el('span', 'steps-line'), fill = el('span', 'steps-fill');
  const p = { j, frame, pics: [], dots: [], at: 0, run: null, picked: false, hold: false, seen: !stepsIO, nav, fill };
  frame.style.aspectRatio = `${W} / ${H}`;
  if (r < 0.5) frame.style.width = `min(100%, 760px, ${W}px)`;   // a long picture: as wide as the finished one, scrolled through
  else {
    frame.style.width = `min(100%, ${W}px, calc((100vh - 200px) * ${r.toFixed(4)}))`;
    frame.style.width = `min(100%, ${W}px, calc((100svh - 200px) * ${r.toFixed(4)}))`;   // the whole of it on screen, the numbers too
  }
  dots.setAttribute('role', 'group');
  dots.style.setProperty('--n', n);
  for (let k = 0; k < n; k++) {
    const im = el('img'), dot = el('button', 'step-btn');
    im.src = stepSrc(w.id, j, k);
    im.width = W; im.height = H;
    im.loading = 'lazy'; im.decoding = 'async';
    dot.type = 'button';
    dot.append(el('b', '', no2(k + 1)));
    dot.addEventListener('click', () => stepsShow(p, k, true));
    p.pics.push(im);
    p.dots.push(dot);
  }
  frame.append(...p.pics);
  if (clear) frame.prepend(artLight(p.pics[n - 1], LIT.round));   // see-through stages ("clear"): on a round light, as the finished picture is
  line.append(fill);
  dots.append(line, ...p.dots);
  nav.append(dots);
  nav.addEventListener('pointerenter', () => { p.hold = true; stepsPlay(p); });
  nav.addEventListener('pointerleave', () => { p.hold = false; stepsPlay(p); });
  nav.addEventListener('focusin', (e) => { p.hold = e.target.matches(':focus-visible'); stepsPlay(p); });
  nav.addEventListener('focusout', () => { p.hold = false; stepsPlay(p); });
  box.append(frame, nav);
  wkSteps.push(p);
  stepsShow(p, 0, false);
  if (stepsIO) stepsIO.observe(frame);
  return box;
}
/* show stage k of player p (picked: chosen with its number) */
function stepsShow(p, k, picked) {
  p.pics.forEach((im, j) => { im.classList.toggle('on', j === k); im.setAttribute('aria-hidden', String(j !== k)); });
  p.dots.forEach((d, j) => d.setAttribute('aria-current', String(j === k)));
  p.at = k;
  p.picked = picked;
  stepsRun(p);
  stepsPlay(p);
}
/* the gold on the line while stage k is shown, the next turn coming when it ends:
   - on from under its number to under the next one, evenly;
   - the first: it comes out there (its spark fades in) as it sets off;
   - the last: it stays whole while the finished picture stays, then its tail runs on after it (gently, quickly)
     and its spark goes out there;
   - a picked stage: it comes to its number from where it was, then goes on slowly for as long as the stage stays */
function stepsRun(p) {
  const { fill, at: k, picked } = p, last = p.pics.length - 1, pc = (j) => (j / Math.max(1, last)) * 100;
  const upTo = (x, o = 1) => ({ left: '0%', width: `${x}%`, opacity: o });   // the gold from the first number to x% of the line
  const now = fill.offsetParent ? { left: `${fill.offsetLeft}px`, width: `${fill.offsetWidth}px`, opacity: +getComputedStyle(fill).opacity } : upTo(pc(k));
  if (p.run) p.run.cancel();
  p.run = null;
  Object.assign(fill.style, upTo(pc(k)));
  if (CALM || last < 1) return;
  const ms = picked ? STEP_STAY : k === last ? STEP_END : STEP_MS, keys = [];
  if (picked) keys.push({ ...now, easing: 'cubic-bezier(.16,1,.3,1)' }, { ...upTo(pc(k)), offset: STEP_IN / ms });
  if (k < last) {
    if (!picked && !k) keys.push(upTo(0, 0), { ...upTo(pc(1) * 0.25), offset: 0.25 });   // coming out at the first number
    else if (!picked) keys.push(upTo(pc(k)));
    keys.push(upTo(pc(k + 1)));
  } else {   // the last: the tail runs on to it over the stage's last STEP_MS, then the spark goes out
    const o = (t) => 1 - t * (STEP_MS / ms);   // a share of STEP_MS, counted back from the end
    keys.push({ ...upTo(100), offset: o(1), easing: 'cubic-bezier(.65,0,.35,1)' }, { left: '100%', width: '0%', opacity: 1, offset: o(0.28) }, { left: '100%', width: '0%', opacity: 0 });
  }
  p.run = fill.animate(keys, { duration: ms, fill: 'forwards' });
  p.run.onfinish = () => stepsNext(p);
}
/* the gold goes on, unless something holds it: then it waits where it is (and its spark goes out) */
function stepsPlay(p) {
  const run = p.run;
  if (!run) return;
  const go = !p.hold && p.seen && !document.hidden && view === 'work';
  p.nav.classList.toggle('run', go);
  if (!go) { if (run.playState === 'running') run.pause(); }
  else if (run.playState === 'paused') run.play();
  else if (run.playState === 'finished') stepsNext(p);   // it got there while the next picture was on its way
}
/* the next stage, once its picture is here */
function stepsNext(p) {
  const k = (p.at + 1) % p.pics.length, im = p.pics[k];
  if (im.complete) stepsShow(p, k, false);
  else for (const t of ['load', 'error']) im.addEventListener(t, () => stepsPlay(p), { once: true });
}
document.addEventListener('visibilitychange', () => wkSteps.forEach(stepsPlay));
/* the words: what each stage shows, and each dot's name; again after a language change */
function stepsText(t) {
  wkSteps.forEach((p) => {
    const m = p.pics.length, tj = stepsTitle(t, p.j, wkSteps.length);
    p.pics.forEach((im, k) => { im.alt = tr('steps.alt', { t: tj, n: k + 1, m }); });
    p.dots.forEach((d, k) => d.setAttribute('aria-label', tr('steps.dot', { n: k + 1, m })));
    if (m) p.dots[0].parentElement.setAttribute('aria-label', tr('steps.dots'));
  });
}
