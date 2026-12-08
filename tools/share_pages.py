"""Link previews of the site's own pages: what Facebook, LINE, Discord, X and the like show when someone shares the
address of a work, an art book, a goods item or a catalog (the user asked for them on 2026-12-06 and picked look A).

  img/share/<page>.jpg   1200 x 630: the page's art whole in the middle, on the site's dark ground with its soft light,
                         as img/share-og.jpg has the site's: one picture framed with a shadow, a collection's pieces
                         as a hand of cards, characters cut out on their round lights, as the works wall deals them.
                         No words on it: the sites write the title under it (X shows the picture alone)
  share/<path>.html      for every such page (and a collection's pieces, and a work's address from before 2026-12-06):
                         only the head tags the previews read (og:, twitter:), and a link on to the page itself

The site is one page (index.html) for every address, so its head tags are the site's. Cloudflare gives the sites'
link-preview crawlers (CRAWLERS) these pages instead, on the paths is_page() names: a Rewrite URL rule after the one
that gives every page path index.html (tools/README.md 分享預覽; `--rule` prints it). People always get index.html,
and other pages (Home, the lists, tags) keep the site's preview. tools/serve.py does the same on this computer.
The browser tab's title is the site's own doing (js/router.js tabTitle), in the same words.

usage: python tools/share_pages.py               write share/, make the pictures that are missing, remove old ones
       python tools/share_pages.py --redo w-<id>   make these pictures again (after a work's picture changed); --all: all
       python tools/share_pages.py --rule        print the Cloudflare rule's expression
tools/build.py runs the first every time it builds, so a new, renamed or renumbered page gets its preview.
The addresses are worked out as js/core.js addresses() does: keep the two in step.
"""
import hashlib
import html
import json
import math
import os
import re
import sys

from PIL import Image, ImageFilter

try:
    import numpy as np   # only to make the pictures: tools/build.py writes share/ without it
except ImportError:
    np = None

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C   # noqa: E402

SITE = 'https://mania8522191.com'
NAME = 'mania8522191'
W, H = 1200, 630            # the picture
BOX = (1080, 550)           # the art at most this big, in its middle
BG = 11.0                   # the site's dark ground (#0b0b0b)
LIT_FIG, LIT_ROUND = 1.2, 1.4   # js/core.js LIT: a cut-out character's round light, a see-through round picture's
CAT_DIR = {'fan': 'illustrations/fanart', 'original': 'illustrations/originalart'}   # js/core.js CAT_DIR
CAT_NAME = {'fan': 'Fan Art', 'original': 'Original Art'}
PIC_DIR, PAGE_DIR = os.path.join(C.ROOT, 'img', 'share'), os.path.join(C.ROOT, 'share')
# the link-preview crawlers (in their user agent, in small letters); people's browsers, in-app ones included, carry none
# of these. Facebook's also reads for Messenger, Instagram, Threads, LINE and iMessage
CRAWLERS = ['facebookexternalhit', 'facebot', 'meta-externalfetcher', 'twitterbot', 'discordbot', 'telegrambot', 'slackbot',
            'linkedinbot', 'whatsapp', 'pinterestbot', 'kakaotalk-scrap', 'skypeuripreview', 'cardyb', 'mastodon/', 'iframely',
            'embedly', 'redditbot', 'snap url preview']
LISTS = ['/illustrations/fanart', '/illustrations/originalart', '/illustrations/nsfw', '/illustrations/fan-art', '/illustrations/original-art']


def is_page(path):
    """A page with a preview of its own, by its path alone (as the Cloudflare rule tells): a work's, a book's, goods'"""
    return (path.startswith(('/illustrations/', '/art-books/', '/goods/')) and not path.startswith('/illustrations/tags/')
            and path not in LISTS and '.' not in path and not path.endswith('/'))


def rule():
    """The Cloudflare rule's expression (Rules → Rewrite URL; Path → Dynamic: concat("/share", http.request.uri.path, ".html"))"""
    p = 'http.request.uri.path'
    ua = ' or '.join(f'lower(http.user_agent) contains "{c}"' for c in CRAWLERS)
    return (f'(starts_with({p}, "/illustrations/") or starts_with({p}, "/art-books/") or starts_with({p}, "/goods/")) '
            f'and not starts_with({p}, "/illustrations/tags/") and not ({p} in {{{" ".join(json.dumps(x) for x in LISTS)}}}) '
            f'and not ({p} contains ".") and not ends_with({p}, "/") and ({ua})')


def crawler(agent):
    a = (agent or '').lower()
    return any(c in a for c in CRAWLERS)


# ---------- the pages (as js/core.js addresses() numbers them) ----------

def made_on(w):
    return w['ym'].replace('.', '-') if w.get('ym') else w['d'][:7]


def numbered(items, year, key, put):
    """by year (in the order the years first come), then oldest first: 01, 02…"""
    years = {}
    for x in items:
        years.setdefault(year(x), []).append(x)
    for y, xs in years.items():
        for k, x in enumerate(sorted(xs, key=key)):
            put(x, y, f'{k + 1:02d}')


def zh_words():
    """the site's Chinese words (js/i18n.js)"""
    s = open(os.path.join(C.ROOT, 'js', 'i18n.js'), encoding='utf-8').read()
    zh = s[s.index('"zh": {'):s.index('"en": {')]
    return {k: json.loads(f'"{v}"') for k, v in re.findall(r'^\s*"([\w.]+)": "((?:[^"\\]|\\.)*)",?\s*$', zh, re.M)}


def zh(v):
    return v['zh'] if isinstance(v, dict) else v


def ev_name(ev):
    return f'Fancy Frontier {ev[2:]}'   # js/core.js evName


def pages():
    """Every page with a preview of its own: {path: (picture, title, words, address)}; path and address without the
    slashes at either end (address: where the page is now, for a work's old path)"""
    works, books, goods, catalogs = C.load('WORKS'), C.load('BOOKS'), C.load('GOODS'), C.load('CATALOGS')
    t = zh_words()
    out = {}
    order = lambda w: (made_on(w), w['d'], w['id'])   # noqa: E731
    where = {}

    def work(w, y, no, path):
        what = f'{y} {CAT_NAME[w["cat"]]}'
        out[path] = ('w-' + w['id'], zh(w['t']), f'{what}｜{NAME} 的插畫作品集', path)
        where[w['id']] = path
        if w.get('pieces'):
            m = len(w['dims'])
            for n in range(1, m + 1):
                out[f'{path}/{n:02d}'] = ('w-' + w['id'], zh(w['t']), f'{what}・No.{n:02d} / {m:02d}｜{NAME} 的插畫作品集', f'{path}/{n:02d}')

    for cat, folder in CAT_DIR.items():
        numbered([w for w in works if w['cat'] == cat], lambda w: made_on(w)[:4], order, lambda w, y, no: work(w, y, no, f'{folder}/{y}/{no}'))

    def old(w, y, no):   # numbered with all categories together, before the categories had folders
        if w['id'] not in where:
            return
        now = out[where[w['id']]]
        out[f'illustrations/{y}/{no}'] = now
        if w.get('pieces'):
            for n in range(1, len(w['dims']) + 1):
                out[f'illustrations/{y}/{no}/{n:02d}'] = out[f'{where[w["id"]]}/{n:02d}']
    numbered(works, lambda w: made_on(w)[:4], order, old)

    def book(b, y, no):
        words = f'{ev_name(b["ev"])}・{t["bk.size." + b["size"]]}・{t["bk.pp"].format(n=b["pp"])}・{t["bk.print." + b["print"]]}｜{NAME} 的畫冊'
        out[f'art-books/{y}/{no}'] = ('ab-' + b['slug'], b['t'], words, f'art-books/{y}/{no}')
    numbered(books, lambda b: b['ym'][:4], lambda b: b['ym'], book)

    def ev_year(ev):
        c = next((c for c in catalogs if c['ev'] == ev), None)
        b = next((b for b in books if b['ev'] == ev), None)
        g = next((g for g in goods if g['ev'] == ev and g.get('year')), None)
        return (c['d'] if c else b['ym'] if b else str(g['year'] if g else '0000'))[:4]
    for ev in dict.fromkeys([g['ev'] for g in goods] + [c['ev'] for c in catalogs]):
        folder = f'goods/{ev_year(ev)}/{ev.lower()}'
        c = next((c for c in catalogs if c['ev'] == ev), None)
        if c:
            out[folder] = (f'g-{ev.lower()}-catalog', t['goods.catalog'].format(ev=ev), zh(c.get('debut')) or ev_name(ev), folder)
        for k, g in enumerate(sorted((g for g in goods if g['ev'] == ev), key=lambda g: g.get('pg', 0))):
            price = f'NT${g["price"]}{t["price.per"] if g.get("unit") else ""}' if g.get('price') else ''
            words = '・'.join(x for x in (zh(g.get('meta')), price) if x) + f'｜{ev_name(ev)}'
            out[f'{folder}/{k + 1:02d}'] = ('g-' + g['slug'], zh(g['name']), words, f'{folder}/{k + 1:02d}')
    return out


# ---------- the pictures ----------

def img(path):
    with Image.open(os.path.join(C.ROOT, path)) as im:
        return im.convert('RGBA')


def page_pic(id_, n=0):
    return f'img/{id_}{"_p" + str(n) if n else ""}.webp'


def art(key):
    """What a page's picture shows: ('one', picture, see-through) / ('hand', pictures) / ('figs', pictures, deal)"""
    kind, name = key.split('-', 1)
    if kind == 'w':
        w = next(w for w in C.load('WORKS') if w['id'] == name)
        if w.get('cut'):   # its characters cut out (js/wall.js coverFigs)
            return 'figs', [img(f'img/cut/{w["id"]}_{k}.webp') for k in range(1, len(w['cut']) + 1)], w.get('deal')
        if w.get('clear') and w.get('side'):   # see-through pictures side by side, all one width, as on its page
            figs = []
            for n in range(len(w['dims'])):
                im = img(page_pic(w['id'], n))
                im = im.resize((1000, round(1000 * im.height / im.width)), Image.LANCZOS)
                figs.append(im.crop(im.getbbox()))
            return 'figs', figs, None
        if w.get('pieces'):   # a collection: its first three pieces as a hand of cards
            return 'hand', [img(page_pic(w['id'], n)) for n in range(min(3, len(w['dims'])))]
        return 'one', img(page_pic(w['id'])), bool(w.get('clear'))
    if kind == 'ab':   # an art book: its front cover, the half of the cover spread the 3D book shows in front
        b = next(b for b in C.load('BOOKS') if b['slug'] == name)
        spread = img(f'img/ab/z/{name}_p0.webp')
        half = spread.width // 2
        return 'one', spread.crop((0, 0, half, spread.height) if b.get('rtl') else (spread.width - half, 0, spread.width, spread.height)), False
    catalogs = C.load('CATALOGS')
    if name.endswith('-catalog'):   # a catalog: its first three pages as a hand of cards, as on the goods page
        c = next(c for c in catalogs if c['ev'].lower() + '-catalog' == name)
        return 'hand', [img(page_pic(c['id'], n)) for n in range(min(3, len(c['dims'])))]
    g = next(g for g in C.load('GOODS') if g['slug'] == name)   # goods: its page of the catalog, as its card has it
    c = next((c for c in catalogs if c['ev'] == g['ev']), None)
    if c and g.get('pg') is not None and g['pg'] < len(c['dims']):
        return 'one', img(page_pic(c['id'], g['pg'])), False
    return 'one', img(f'img/goods-{g["slug"]}-1.webp'), False


def grid():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    return x + .5, y + .5


def ground():
    """the dark ground and its soft light: radial-gradient(44% 64% at 50% 50%, rgba(255,255,255,.075), transparent 74%)"""
    x, y = grid()
    t = np.sqrt(((x - W / 2) / (W * .44)) ** 2 + ((y - H / 2) / (H * .64)) ** 2)
    a = np.clip(1 - t / .74, 0, 1) * .075
    c = np.full((H, W, 3), BG, np.float32)
    return c + (255 - c) * a[..., None]


def light(c, cx, cy, d):
    """the site's --lit, d across: .15 white in the middle, .08 half way out, none at its edge"""
    x, y = grid()
    t = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / (d / 2)
    a = np.where(t < .5, .15 - .07 * t / .5, np.clip(.08 * (1 - (t - .5) / .5), 0, None))
    return c + (255 - c) * a[..., None]


def lay(c, im, cx, cy, turn=0.0):
    """an RGBA picture over the canvas, its middle at (cx, cy), turned clockwise by turn degrees"""
    if turn:
        im = im.rotate(-turn, Image.BICUBIC, expand=True)
    x0, y0 = round(cx - im.width / 2), round(cy - im.height / 2)
    a = np.asarray(im, np.float32)
    sx0, sy0 = max(0, -x0), max(0, -y0)
    sx1, sy1 = min(im.width, W - x0), min(im.height, H - y0)
    if sx1 <= sx0 or sy1 <= sy0:
        return c
    part = a[sy0:sy1, sx0:sx1]
    rgb, al = part[..., :3], part[..., 3:] / 255
    reg = c[y0 + sy0:y0 + sy1, x0 + sx0:x0 + sx1]
    c[y0 + sy0:y0 + sy1, x0 + sx0:x0 + sx1] = reg * (1 - al) + rgb * al
    return c


def framed(w, h, im, edge=.06):
    """a picture at w x h with a faint light line round its edge (outline: 1px rgba(255,255,255,.06), inside)"""
    pic = im.resize((w, h), Image.LANCZOS).convert('RGBA')
    a = np.asarray(pic, np.float32).copy()
    for sl in ((slice(0, 1), slice(None)), (slice(-1, None), slice(None)), (slice(None), slice(0, 1)), (slice(None), slice(-1, None))):
        a[sl + (slice(0, 3),)] += (255 - a[sl + (slice(0, 3),)]) * edge
    return Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8), 'RGBA')


def shadow(c, w, h, cx, cy, turn=0.0, dy=18, blur=22, dark=.65):
    """box-shadow 0 18px 44px rgba(0,0,0,.65) under a w x h card whose middle is at (cx, cy), turned"""
    m = Image.new('L', (w, h), round(255 * dark))
    if turn:
        m = m.rotate(-turn, Image.BICUBIC, expand=True)
    full = Image.new('L', (W, H), 0)
    full.paste(m, (round(cx - m.width / 2), round(cy + dy - m.height / 2)))
    s = np.asarray(full.filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255
    return c * (1 - s[..., None])


def turned_box(items):
    """the box round turned rectangles (middle x, middle y, w, h, turn): (x0, y0, width, height)"""
    xs, ys = [], []
    for mx, my, w, h, r in items:
        t = math.radians(r)
        s, co = math.sin(t), math.cos(t)
        for px, py in ((-w / 2, -h / 2), (w / 2, -h / 2), (-w / 2, h / 2), (w / 2, h / 2)):
            xs.append(mx + px * co - py * s)
            ys.append(my + px * s + py * co)
    return min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)


def deal_cards(aspects):
    """js/wall.js dealCards, without its chance: cards of one area (widths as the square root of width / height, their
    mean 1), each a third of their widths right of the one before and a little lower, turned from -8 degrees by 7 more
    each. Returns (middle x, middle y, w, h, turn) and the box"""
    rs = [math.sqrt(a) for a in aspects]
    ws = [r / (sum(rs) / len(rs)) for r in rs]
    hs = [w / a for w, a in zip(ws, aspects)]
    hm = sum(hs) / len(hs)
    cards, mx = [], ws[0] / 2
    for k, (w, h) in enumerate(zip(ws, hs)):
        if k:
            mx += (ws[k - 1] + w) / 2 * .34
        cards.append((mx, hm / 2 + k * hm * .09, w, h, -8 + k * 7))
    return cards, turned_box(cards)


def deal_figures(sizes, deal=None):
    """js/wall.js dealFigures, without its chance (or as `deal` lays them out): in heights of the tallest"""
    top = max(h for _, h in sizes)
    ws, hs, n = [w / top for w, _ in sizes], [h / top for _, h in sizes], len(sizes)
    if deal:
        figs = [(x, y, ws[k], hs[k], r) for k, (x, y, r, _) in enumerate(deal)]
    else:
        figs, mx = [], ws[0] / 2
        for k, w in enumerate(ws):
            if k:
                mx += (ws[k - 1] + w) / 2 * .66
            bottom = 1 + (k / (n - 1) * .1 if n > 1 else 0)
            figs.append((mx, bottom - hs[k] / 2, w, hs[k], -6 + 12 * k / (n - 1) if n > 1 else 0))
    return figs, turned_box(figs)


def picture(key):
    look = art(key)
    c = ground()
    if look[0] == 'one':
        _, im, clear = look
        if clear:   # see-through round its art: the art itself fills the space, on a round light
            im = im.crop(im.getbbox())
        s = min(BOX[0] / im.width, BOX[1] / im.height)
        w, h = round(im.width * s), round(im.height * s)
        if clear:
            c = light(c, W / 2, H / 2, LIT_ROUND * h)
            return lay(c, im.resize((w, h), Image.LANCZOS), W / 2, H / 2)
        c = shadow(c, w, h, W / 2, H / 2)
        return lay(c, framed(w, h, im), W / 2, H / 2)
    if look[0] == 'hand':
        ims = look[1]
        cards, (x0, y0, bw, bh) = deal_cards([im.width / im.height for im in ims])
        s = min(BOX[0] / bw, BOX[1] / bh)   # pixels for the cards' mean width
        ox, oy = W / 2 - bw * s / 2 - x0 * s, H / 2 - bh * s / 2 - y0 * s
        for im, (mx, my, cw, ch, r) in zip(ims, cards):
            w, h = round(cw * s), round(ch * s)
            c = shadow(c, w, h, ox + mx * s, oy + my * s, r)
            c = lay(c, framed(w, h, im), ox + mx * s, oy + my * s, r)
        return c
    _, ims, deal = look
    figs, (x0, y0, bw, bh) = deal_figures([(im.width, im.height) for im in ims], deal)
    s = min(BOX[0] / bw, BOX[1] / bh)   # pixels for the tallest one's height
    ox, oy = W / 2 - bw * s / 2 - x0 * s, H / 2 - bh * s / 2 - y0 * s
    d = LIT_FIG * max(f[3] for f in figs) * s   # the lights, all one size: as for the tallest
    for mx, my, *_ in figs:
        c = light(c, ox + mx * s, oy + my * s, d)
    lying = sorted(range(len(ims)), key=lambda k: deal[k][3] if deal else k)   # the one at the bottom first
    for k in lying:
        mx, my, fw, fh, r = figs[k]
        c = lay(c, ims[k].resize((round(fw * s), round(fh * s)), Image.LANCZOS), ox + mx * s, oy + my * s, r)
    return c


def make(key):
    if np is None:
        sys.exit('making the link preview pictures needs numpy: pip install numpy')
    c = picture(key)
    path = os.path.join(PIC_DIR, key + '.jpg')
    Image.fromarray(np.clip(c + .5, 0, 255).astype(np.uint8), 'RGB').save(path, 'JPEG', quality=88, optimize=True, progressive=True)
    return path


# ---------- the pages crawlers get ----------

def stub(path, key, title, words, address):
    e = lambda s: html.escape(s, quote=True)   # noqa: E731
    pic = os.path.join(PIC_DIR, key + '.jpg')
    v = hashlib.sha1(open(pic, 'rb').read()).hexdigest()[:8] if os.path.exists(pic) else ''
    url, image = f'{SITE}/{address}', f'{SITE}/img/share/{key}.jpg?v={v}'
    return f'''<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<!-- Made by tools/share_pages.py from js/data.js: the link preview of /{e(path)}, which Cloudflare gives the sites'
     preview crawlers instead of index.html (tools/README.md 分享預覽). Don't edit: run tools/build.py. -->
<title>{e(title)}｜{NAME}</title>
<meta name="description" content="{e(words)}">
<link rel="canonical" href="{e(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{NAME} Gallery">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(words)}">
<meta property="og:url" content="{e(url)}">
<meta property="og:image" content="{e(image)}">
<meta property="og:image:width" content="{W}">
<meta property="og:image:height" content="{H}">
<meta property="og:image:alt" content="{e(title)}">
<meta property="og:locale" content="zh_TW">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@{NAME}">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(words)}">
<meta name="twitter:image" content="{e(image)}">
<meta name="twitter:image:alt" content="{e(title)}">
<script>location.replace({json.dumps('/' + address)})</script>
</head>
<body><p><a href="/{e(address)}">{e(title)}</a></p></body>
</html>
'''


def update(check=False, redo=()):
    """Make the pictures that are missing (and those in redo), write share/, remove what no page uses. Returns what
    was (with check: would be) changed, as lines"""
    every = pages()
    keys = sorted({p[0] for p in every.values()})
    os.makedirs(PIC_DIR, exist_ok=True)
    done = []
    for key in keys:
        if key in redo or not os.path.exists(os.path.join(PIC_DIR, key + '.jpg')):
            done.append(f'img/share/{key}.jpg')
            if not check:
                make(key)
    for f in sorted(os.listdir(PIC_DIR)):
        if f[:-4] not in keys:
            done.append(f'img/share/{f} (removed)')
            if not check:
                os.remove(os.path.join(PIC_DIR, f))
    want = {os.path.normpath(os.path.join(PAGE_DIR, p + '.html')): stub(p, *every[p]) for p in every}
    for f, text in sorted(want.items()):
        old = open(f, encoding='utf-8').read() if os.path.exists(f) else None
        if old != text:
            done.append(os.path.relpath(f, C.ROOT).replace(os.sep, '/'))
            if not check:
                os.makedirs(os.path.dirname(f), exist_ok=True)
                open(f, 'w', encoding='utf-8', newline='').write(text)
    for d, _, fs in sorted(os.walk(PAGE_DIR), reverse=True) if os.path.isdir(PAGE_DIR) else ():   # the deepest first
        for f in fs:
            p = os.path.normpath(os.path.join(d, f))
            if p not in want:
                done.append(os.path.relpath(p, C.ROOT).replace(os.sep, '/') + ' (removed)')
                if not check:
                    os.remove(p)
        if not check and d != PAGE_DIR and not os.listdir(d):
            os.rmdir(d)
    return done


def main(argv):
    if '--rule' in argv:
        print(rule())
        return
    redo = set(pages()[p][0] for p in pages()) if '--all' in argv else set()
    if '--redo' in argv:
        redo |= set(argv[argv.index('--redo') + 1:])
    done = update(redo=redo)
    pics = sum(1 for d in done if d.startswith('img/share/') and not d.endswith('(removed)'))
    print(f'{len(pages())} pages with a preview of their own; {pics} pictures made, {len(done) - pics} other changes')
    for d in done:
        if not d.startswith('share/'):
            print('  ' + d)


if __name__ == '__main__':
    main(sys.argv[1:])
