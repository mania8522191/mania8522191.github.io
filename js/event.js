/* Events: the conventions I take part in (EVENTS in js/data.js); the next one is also on the home page */
/* ---------- the events page: the ones to come, nearest first, then the past ones, latest first. An event counts
   as coming until its last day is over, so it moves across by itself. ---------- */
const evToday = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const evNext = () => EVENTS.filter((e) => e.to >= evToday()).sort((a, b) => a.from.localeCompare(b.from));
const evPast = () => EVENTS.filter((e) => e.to < evToday()).sort((a, b) => b.from.localeCompare(a.from));
const evDays = (e) => (e.from === e.to ? dot(e.from) : `${dot(e.from)} – ${dot(e.from.slice(0, 4) === e.to.slice(0, 4) ? e.to.slice(5) : e.to)}`);   // 2027.02.19 – 02.21
const evPlace = (e) => `${e.venue[LANG]} · ${e.city[LANG]}`;
function evRows(ul, list, coming) {
  ul.replaceChildren(...list.map((e) => {
    const li = el('li', 'ev');
    li.append(el('span', 'ev-n', e.name), el('span', 'ev-d', evDays(e)), el('span', 'ev-p'));
    if (coming) li.append(el('span', 'ev-c'), evCal());
    li._ev = e;
    return li;
  }));
  ul.closest('section').hidden = !list.length;   // nothing to come (or nothing past yet): no heading either
}
evRows($('#ev-next'), evNext(), true);
evRows($('#ev-past'), evPast());
/* the words that change with the language: the places, the countdowns and the calendar's, and the next event under
   the name on the home page */
function eventText() {
  document.querySelectorAll('.ev').forEach((li) => {
    li.querySelector('.ev-p').textContent = evPlace(li._ev);
    if (!li.querySelector('.ev-c')) return;
    evCount(li._ev, li.querySelector('.ev-c'));
    evCalText(li);
  });
}
function heroEventText() {
  const e = evNext()[0], a = $('#hero-ev');
  a.hidden = !e;
  if (!e) return;
  a.querySelector('.hero-ev-n').textContent = e.name;
  a.querySelector('.hero-ev-d').textContent = evDays(e);
  a.querySelector('.hero-ev-p').textContent = evPlace(e);
  const c = evCount(e, a.querySelector('.hero-ev-c'));
  a.setAttribute('aria-label', tr('ev.hero', { n: e.name, d: evDays(e), p: evPlace(e), c }));
}

/* ---------- the countdown: "還有 75 天", its number on flip cards as on a station's departure board; the day before
   "明天開始", then "進行中". Each time Home or the events page comes on screen the cards turn over from 0 again
   (after the intro, where the pill rises at 1.3 s, or once the curtain has lifted) ---------- */
const evLeft = (e) => Math.max(0, Math.round((new Date(e.from + 'T00:00') - new Date(evToday() + 'T00:00')) / 864e5));   // days until it begins
function evCount(e, box) {
  const n = evLeft(e), key = n > 1 ? 'ev.left' : n ? 'ev.left1' : 'ev.now';
  const [pre, post] = tr(key, { n: '\u0000' }).split('\u0000');
  const old = box.querySelector('.fl-n'), cards = old && old.dataset.n === String(n) ? old : flipCards(n);   // a new language: the same cards
  cards.classList.toggle('lead', !pre.trim());
  const shown = el('span', 'ev-cv');
  shown.setAttribute('aria-hidden', 'true');
  shown.append(...(post === undefined ? [pre] : [pre.trimEnd(), cards, post.trimStart()]));
  box.replaceChildren(el('span', 'vh', tr(key, { n })), shown);
  return tr(key, { n });
}
/* a card: its top half and bottom half, and the two flaps that turn (css/event.css .fl). Made showing its digit */
function flipCards(n) {
  const box = el('span', 'fl-n');
  box.dataset.n = n;
  for (const d of String(n)) {
    const c = el('span', 'fl');
    c.dataset.to = d;
    for (const k of ['fl-u', 'fl-d', 'fl-a', 'fl-b']) { const s = el('span', k); s.append(el('i', '', d)); c.append(s); }
    box.append(c);
  }
  return box;
}
/* from 0 up to its digit: the top flap folds down onto the next digit's top half, then the next digit's bottom flap
   falls over the old one; each turn slower than the one before, the cards a little after one another. A newer run
   calls off an older one */
function flipRun(box, wait) {
  if (CALM) return;
  const run = (box._run = (box._run || 0) + 1), face = (c, k, v) => { c.querySelector(`.${k} i`).textContent = v; };
  [...box.children].forEach((c, i) => {
    const to = Number(c.dataset.to);
    ['fl-u', 'fl-d', 'fl-a', 'fl-b'].forEach((k) => face(c, k, 0));
    c.classList.remove('go');
    let t = wait + i * 160;
    for (let k = 1; k <= to; k++) {
      const half = (60 + 240 * (k / to) ** 2.4) / 2;
      setTimeout(() => {
        if (box._run !== run) return;
        face(c, 'fl-u', k); face(c, 'fl-a', k - 1); face(c, 'fl-b', k); face(c, 'fl-d', k - 1);
        c.style.setProperty('--t', `${half}ms`);
        c.classList.remove('go');
        void c.offsetWidth;
        c.classList.add('go');
      }, t);
      t += half * 2;
      setTimeout(() => { if (box._run === run) face(c, 'fl-d', k); }, t);
    }
  });
}
document.addEventListener('portfolio-view', () => {
  const box = view === 'home' ? $('#hero-ev .fl-n') : view === 'event' ? $('#ev-next .fl-n') : null;
  if (box) flipRun(box, document.documentElement.classList.contains('intro') ? 1900 : 900);
});

/* ---------- "add to calendar": a menu of two, Google Calendar's page for a new event, or a calendar file (.ics) that
   Apple's Calendar and Outlook open. The event's days (all day), its place, and this site's events page ---------- */
function evCal() {
  const box = el('div', 'ev-cal'), b = el('button', 'pill ev-cal-b'), m = el('div', 'ev-cal-m');
  b.type = 'button';
  b.setAttribute('aria-expanded', 'false');
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.8h17M8 3v4M16 3v4M12 12.6v5M9.5 15.1h5"/></svg>';
  b.append('');
  const g = el('a', 'ev-cal-g'), f = el('a', 'ev-cal-f');
  g.target = '_blank'; g.rel = 'noopener';
  m.hidden = true;
  m.append(g, f);
  box.append(b, m);
  return box;
}
const evYmd = (d) => d.replaceAll('-', '');
const evAfter = (d) => { const t = new Date(d + 'T12:00'); t.setDate(t.getDate() + 1); return `${t.getFullYear()}${two(t.getMonth() + 1)}${two(t.getDate())}`; };   // (an all-day event ends the day after)
function evCalText(li) {
  const e = li._ev, title = tr('ev.calTitle', { n: e.name }), place = evPlace(e), page = location.origin + '/event';
  setText(li.querySelector('.ev-cal-b'), tr('ev.cal'));
  const g = li.querySelector('.ev-cal-g'), f = li.querySelector('.ev-cal-f');
  g.textContent = tr('ev.calGoogle');   // no ↗ (4那個箭頭移除)
  g.href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${evYmd(e.from)}/${evAfter(e.to)}`, location: place, details: page });
  f.textContent = tr('ev.calFile');
  const esc = (s) => s.replace(/[\\;,]/g, (c) => '\\' + c), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  f.download = `${e.name.replace(/\W+/g, '-')}.ics`;
  f.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent([
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//mania8522191//events//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${evYmd(e.from)}-${e.name.toLowerCase().replace(/\W+/g, '-')}@mania8522191.com`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${evYmd(e.from)}`, `DTEND;VALUE=DATE:${evAfter(e.to)}`,
    `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`, `DESCRIPTION:${esc(page)}`, `URL:${page}`,
    'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'));
}
/* the menu opens under its button and closes on a second press, a press anywhere else (a choice too), or Escape */
function evCalShow(b, on) {
  const m = b.nextElementSibling;
  b.setAttribute('aria-expanded', String(on));
  clearTimeout(m._shut);
  if (on) { m.hidden = false; void m.offsetWidth; m.classList.add('on'); }
  else { m.classList.remove('on'); m._shut = setTimeout(() => { m.hidden = true; }, CALM ? 0 : 300); }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.ev-cal-b');
  document.querySelectorAll('.ev-cal-b[aria-expanded="true"]').forEach((o) => { if (o !== b) evCalShow(o, false); });
  if (b) evCalShow(b, b.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.querySelectorAll('.ev-cal-b[aria-expanded="true"]').forEach((o) => evCalShow(o, false));
});
