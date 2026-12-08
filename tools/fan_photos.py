"""Fan Photos (/fans, above the board): photos of my goods taken by the people who bought them, shown the way the
works are. Each one on the wall is a photo, or a set of them (one car, one share) dealt on its cover like a
collection. A photo is turned upright by its camera data and put in sRGB colours (phones often take photos in
Display P3, which looks dull on a page without its colour profile), then saved as a new picture with none of that data
(where and when it was taken):

  img/fans/<id>_<n>.webp     photo n (from 1) on its page: long side 1200
  img/fans/z/<id>_<n>.webp   full size for the picture window, when bigger (never shrunk)
  img/fans/av/<handle>.webp  the picture of the X account whose post the photos come from (--avatar)

A new one goes first (the newest) into FAN_PHOTOS in js/data.js, its id fp-<the next number>; its page is
/fans/<that number>.

usage: python tools/fan_photos.py <photo> [--to ID | --replace ID/N] [--title NAME] [--by NAME] [--url URL]
                                  [--goods SLUG[,SLUG ...]] [--date YYYY-MM-DD] [--type KIND]
                                  [--blur L,T,R,B[/L,T,R,B ...]]
                                  [--post URL [--posted YYYY-MM-DD] [--name NAME] [--avatar PICTURE]] [--save]
                                  [--out DIR]
       python tools/fan_photos.py --post URL [--posted …] [--name …] [--avatar …] [--save]
       python tools/fan_photos.py --remove ID [--save]

  --to ID         the photo joins that one as its next photo: a set
  --replace ID/N  make that one's photo N (from 1) anew from <photo> (to blur something, say)
  --title         its name, shown instead of its number (No.04): whose photos they are, say @icchy_hsym
  --by            who took it, shown on its page (left out: no name; the same as its name: shown once)
  --url           their post; the name links to it
  --goods         the goods in it, by their slugs in js/data.js GOODS; each links to its page
  --date          the day it was shared (left out: no date)
  --type          what it is, shown by the day: a kind with words in js/i18n.js, "fans.type.<kind>" in all three
                  languages (itasha: 痛車, a car wrapped in the art); a new kind's words go there first
                  (with --to or --replace, any of these six given change that one's)
  --blur          blur boxes of the photo past reading (a number plate, an address, a face): left, top, right,
                  bottom in its own pixels as it stands upright; several joined by /. Each is blurred inside a round
                  patch over it that fades out far past it, with no edge (blur)
  --post URL      the post on X the photo is one of the pictures of: its page shows the post under the photos, its
                  author as its title (their picture, name and handle, its day by the handle, linked to the post), its
                  words, its photos side by side as a catalog's pages are shown, all of one height; the day and name
                  as they were when it was added (they are not read again). Give these once, with the post's first
                  photo, or later with no photo (the second form: on every set with that post): --posted (its day),
                  --name (its author's name on X), --avatar (their picture on X, square, made 168 px; in the second form --blur blurs it,
                  as a photo's plates are). Its words go straight into js/data.js, the post's "text" (lines joined by
                  \\n)
  --save          write it into js/data.js (without it: only the pictures, to look at first)
  --remove ID     take one off the wall, all its photos; with --save its entry too
  --out DIR       write the pictures under DIR instead of the site, to try it out
"""
import io
import math
import os
import re
import sys

import numpy as np
from PIL import Image, ImageCms, ImageFilter, ImageOps

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C   # noqa: E402


def srgb(im, icc):
    """The photo in sRGB, the colours a page shows a picture in when it has no colour profile."""
    im = im if im.mode == 'CMYK' else im.convert('RGB')
    if icc:
        try:
            return ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'),
                                             outputMode='RGB')
        except ImageCms.PyCMSError:   # a profile that does not fit the photo: taken as it is
            pass
    return im.convert('RGB')


KEYS = ['id', 't', 'd', 'type', 'pics', 'by', 'url', 'goods', 'posts']   # an entry's words in js/data.js, in this order
POST_KEYS = ['url', 'name', 'av', 'd', 'pics', 'text']   # and a post's
AV = 168   # an X account's picture, px square: shown 56 px wide, sharp at three pixels to a point
CORE, FADE, STEPS = 0.9, 1.3, 8   # the full blur's ellipse, in the box's width and height; its fade, in that; steps


def blur(im, boxes):
    """Each box (left, top, right, bottom) blurred past reading, round and with no edge anywhere (the user's word:
    round, feathered till no line shows): fully blurred inside an ellipse over the middle of the box (CORE times its
    width and height), then fading out smoothly over FADE times that again, past the box, whose corners lie in the
    fade still well blurred. The blur itself grows toward the middle, from the photo as it is through STEPS of it,
    each blended into the next, so it never meets the sharp photo at a line. Full: a sixth of the box's longer side.
    Outside the patch every pixel stays as it was."""
    for l, t, r, b in boxes:
        k = max(8, round(max(r - l, b - t) / 6))
        cx, cy, ax, ay = (l + r) / 2, (t + b) / 2, (r - l) / 2 * CORE, (b - t) / 2 * CORE
        ex, ey, pad = ax * (1 + FADE), ay * (1 + FADE), 3 * k   # the patch's end, and room round it for the blur
        L, T = max(0, math.floor(cx - ex - pad)), max(0, math.floor(cy - ey - pad))
        R, B = min(im.width, math.ceil(cx + ex + pad)), min(im.height, math.ceil(cy + ey + pad))
        part = im.crop((L, T, R, B))
        y, x = np.mgrid[T:B, L:R]
        d = np.hypot((x + 0.5 - cx) / ax, (y + 0.5 - cy) / ay)   # 1 on the ellipse
        f = np.clip((1 + FADE - d) / FADE, 0, 1)
        m = f * f * f * (f * (f * 6 - 15) + 10)   # how blurred: 1 inside it, 0 at the patch's end, smooth all the way
        out = np.asarray(part, dtype=np.float32)
        for i in range(1, STEPS + 1):
            step = np.asarray(part.filter(ImageFilter.GaussianBlur(k * i / STEPS)), dtype=np.float32)
            w = np.clip(m * STEPS - (i - 1), 0, 1)[..., None]
            out = out * (1 - w) + step * w
        im.paste(Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)), (L, T))
    return im


def picture(out, pid, n, zoom=False):
    """Photo n (from 1) of one: on its page, or its full size."""
    return os.path.join(out, 'img', 'fans', 'z' if zoom else '', f'{pid}_{n}.webp')


def avatar(path, out, who, boxes=()):
    """An X account's picture (who: the handle in its posts' address), its middle square at AV px, in sRGB; boxes of
    it blurred (a number plate: blur)."""
    with Image.open(path) as src:
        im = blur(srgb(ImageOps.exif_transpose(src), src.info.get('icc_profile')), boxes)
    s = min(im.size)
    l, t = (im.width - s) // 2, (im.height - s) // 2
    kb = C.save_webp(im.crop((l, t, l + s, t + s)).resize((AV, AV), Image.LANCZOS), os.path.join(out, 'img', 'fans', 'av', f'{who}.webp'), C.PAGE_Q) / 1024
    print(f'img/fans/av/{who}.webp: {AV}x{AV} {kb:.1f} KB')


def ordered(d, keys):
    return {k: d[k] for k in sorted(d, key=lambda k: keys.index(k) if k in keys else len(keys))}


def main(argv):
    out = C.out_root(argv)
    save = C.flag(argv, '--save')
    gone, redo, to = C.option(argv, '--remove'), C.option(argv, '--replace'), C.option(argv, '--to')
    title, by, url, goods = C.option(argv, '--title'), C.option(argv, '--by'), C.option(argv, '--url'), C.option(argv, '--goods')
    date, kind, boxes = C.option(argv, '--date'), C.option(argv, '--type'), C.option(argv, '--blur')
    post, posted = C.option(argv, '--post'), C.option(argv, '--posted')
    name, av = C.option(argv, '--name'), C.option(argv, '--avatar')
    photos = C.load('FAN_PHOTOS')
    if gone:
        p = C.find(photos, 'id', gone)
        if not p:
            sys.exit(f'{gone} is not in FAN_PHOTOS')
        for n in range(1, len(p['pics']) + 1):
            for zoom in (False, True):
                f = picture(out, gone, n, zoom)
                if os.path.exists(f):
                    os.remove(f)
                    print('removed', os.path.relpath(f, out))
        if save:
            photos.remove(p)
            C.save('FAN_PHOTOS', photos)
        return
    who = post and re.fullmatch(r'https://(?:x|twitter)\.com/(\w+)/status/\d+', post)
    if post and not who:
        sys.exit("--post: the post's address on X, https://x.com/<name>/status/<number>")
    if not post and any(v is not None for v in (posted, name, av)):
        sys.exit('--posted, --name and --avatar go with --post')
    if posted and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', posted):
        sys.exit('--posted: YYYY-MM-DD')
    if av and not os.path.isfile(av):
        sys.exit(f'--avatar: no picture {av}')
    info = {k: v for k, v in {'name': name, 'av': True if av else None, 'd': posted}.items() if v is not None}   # the post's words given
    if boxes and not re.fullmatch(r'\d+,\d+,\d+,\d+(/\d+,\d+,\d+,\d+)*', boxes):
        sys.exit('--blur: left,top,right,bottom in the photo\'s pixels, several joined by /')
    boxes = [tuple(int(v) for v in b.split(',')) for b in boxes.split('/')] if boxes else []
    if post and not argv and not (redo or to):   # no photo: only the post's words, on every set with it
        sets = [p for p in photos if any(x['url'] == post for x in p.get('posts', []))]
        if not sets:
            sys.exit(f'--post: no photos are of {post} yet (give it with the first of them)')
        if boxes and not av:
            sys.exit('--blur: with no photo, it blurs the --avatar picture')
        if av:
            avatar(av, out, who[1], boxes)
        for p in sets:
            p['posts'] = [ordered({**x, **info}, POST_KEYS) if x['url'] == post else x for x in p['posts']]
            print('entry:', p)
        if save:
            C.save('FAN_PHOTOS', photos)
        return
    if len(argv) != 1 or (redo and to):
        C.usage(__doc__)
    if date and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date):
        sys.exit('--date: YYYY-MM-DD')
    with open(os.path.join(C.ROOT, 'js', 'i18n.js'), encoding='utf-8') as f:
        kinds = set(re.findall(r'"fans\.type\.(\w+)"', f.read()))
    if kind and kind not in kinds:
        sys.exit(f'--type: no kind "{kind}" in js/i18n.js (there: {", ".join(sorted(kinds))}); give it words there first')
    slugs = [s for s in (goods or '').split(',') if s]
    known = {g['slug'] for g in C.load('GOODS')}
    for s in slugs:
        if s not in known:
            sys.exit(f'--goods: no goods "{s}" in js/data.js')
    if redo:
        m = re.fullmatch(r'(fp-\d+)/(\d+)', redo)
        item = m and C.find(photos, 'id', m[1])
        if not item or not 1 <= int(m[2]) <= len(item['pics']):
            sys.exit(f'--replace: no photo {redo} (ID/N, N from 1)')
        pid, n = item['id'], int(m[2])
    elif to:
        item = C.find(photos, 'id', to)
        if not item:
            sys.exit(f'--to: {to} is not in FAN_PHOTOS')
        pid, n = to, len(item['pics']) + 1
    else:
        item, n = None, 1
        pid = 'fp-%03d' % (max([int(p['id'][3:]) for p in photos] + [0]) + 1)
    with Image.open(argv[0]) as src:   # upright, in sRGB; a new picture, so none of the camera's data goes with it
        im = srgb(ImageOps.exif_transpose(src), src.info.get('icc_profile'))
    for l, t, r, b in boxes:
        if not (l < r <= im.width and t < b <= im.height):
            sys.exit(f'--blur: {l},{t},{r},{b} is not inside the photo ({im.width}x{im.height})')
    im = blur(im, boxes)
    page = C.fit_long(im, C.PAGE_LONG)
    kb = C.save_webp(page, picture(out, pid, n), C.PAGE_Q) // 1024
    size, msg = [page.width, page.height], f'{pid}/{n}: page {page.width}x{page.height} {kb} KB'
    if im.size != page.size:
        mb = C.save_webp(im, picture(out, pid, n, True), C.ZOOM_Q, method=4) / 1e6
        size += [im.width, im.height]
        msg += f' | zoom {im.width}x{im.height} {mb:.1f} MB'
    elif os.path.exists(picture(out, pid, n, True)):   # made anew from a smaller photo: no full size any more
        os.remove(picture(out, pid, n, True))
    print(msg)
    words = {k: v for k, v in {'t': title, 'd': date, 'type': kind, 'by': by, 'url': url, 'goods': slugs}.items() if v}
    if item:   # its place, and its words unless given anew
        pics = list(item['pics'])
        if redo:
            pics[n - 1] = size
        else:
            pics.append(size)
        entry = {**item, 'pics': pics, **words}
    else:
        entry = {'id': pid, 'pics': [size], **words}
    if post:   # the post it is a picture of: its photos (numbers from 1), and its words when given
        if av:
            avatar(av, out, who[1])
        posts = list(entry.get('posts', []))
        old = next((x for x in posts if x['url'] == post), {})
        new = ordered({**{k: v for k, v in old.items() if k != 'pics'}, 'url': post, **info, 'pics': sorted(set(old.get('pics', [])) | {n})}, POST_KEYS)
        if old:
            posts[posts.index(old)] = new
        else:
            posts.append(new)
        entry['posts'] = posts
    entry = ordered(entry, KEYS)
    if item:
        photos[photos.index(item)] = entry
    else:
        photos.insert(0, entry)
    print('entry:', entry)
    if save:
        C.save('FAN_PHOTOS', photos)


if __name__ == '__main__':
    sys.stdout.reconfigure(errors='backslashreplace')   # a name the console's code page lacks (いっちー's ー) still prints
    main(sys.argv[1:])
