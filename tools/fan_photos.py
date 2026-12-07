"""Fan Photos (/fans, above the board): photos of my goods taken by the people who bought them, shown the way the
works are. Each one on the wall is a photo, or a set of them (one car, one share) dealt on its cover like a
collection. A photo is turned upright by its camera data and put in sRGB colours (phones often take photos in
Display P3, which looks dull on a page without its colour profile), then saved as a new picture with none of that data
(where and when it was taken):

  img/fans/<id>_<n>.webp     photo n (from 1) on its page: long side 1200
  img/fans/z/<id>_<n>.webp   full size for the picture window, when bigger (never shrunk)

A new one goes first (the newest) into FAN_PHOTOS in js/data.js, its id fp-<the next number>; its page is
/fans/<that number>.

usage: python tools/fan_photos.py <photo> [--to ID | --replace ID/N] [--by NAME] [--url URL] [--goods SLUG[,SLUG ...]]
                                  [--date YYYY-MM-DD] [--blur L,T,R,B[/L,T,R,B ...]] [--save] [--out DIR]
       python tools/fan_photos.py --remove ID [--save]

  --to ID         the photo joins that one as its next photo: a set
  --replace ID/N  make that one's photo N (from 1) anew from <photo> (to blur something, say)
  --by            who took it, shown on its page (left out: no name)
  --url           their post; the name links to it
  --goods         the goods in it, by their slugs in js/data.js GOODS; each links to its page
  --date          the day it was shared (left out: no date)
                  (with --to or --replace, any of these four given change that one's)
  --blur          blur boxes of the photo past reading (a number plate, an address, a face): left, top, right,
                  bottom in its own pixels as it stands upright; several joined by /
  --save          write it into js/data.js (without it: only the pictures, to look at first)
  --remove ID     take one off the wall, all its photos; with --save its entry too
  --out DIR       write the pictures under DIR instead of the site, to try it out
"""
import io
import os
import re
import sys

from PIL import Image, ImageCms, ImageDraw, ImageFilter, ImageOps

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


def blur(im, boxes):
    """Each box (left, top, right, bottom) blurred past reading, a sixth of its longer side, with a soft edge just
    outside it."""
    for l, t, r, b in boxes:
        k = max(8, round(max(r - l, b - t) / 6))
        L, T = max(0, l - 3 * k), max(0, t - 3 * k)
        part = im.crop((L, T, min(im.width, r + 3 * k), min(im.height, b + 3 * k)))
        mask = Image.new('L', part.size)
        ImageDraw.Draw(mask).rectangle((l - L - k // 3, t - T - k // 3, r - L + k // 3, b - T + k // 3), fill=255)
        im.paste(part.filter(ImageFilter.GaussianBlur(k)), (L, T), mask.filter(ImageFilter.GaussianBlur(k / 6)))
    return im


def picture(out, pid, n, zoom=False):
    """Photo n (from 1) of one: on its page, or its full size."""
    return os.path.join(out, 'img', 'fans', 'z' if zoom else '', f'{pid}_{n}.webp')


def main(argv):
    out = C.out_root(argv)
    save = C.flag(argv, '--save')
    gone, redo, to = C.option(argv, '--remove'), C.option(argv, '--replace'), C.option(argv, '--to')
    by, url, goods = C.option(argv, '--by'), C.option(argv, '--url'), C.option(argv, '--goods')
    date, boxes = C.option(argv, '--date'), C.option(argv, '--blur')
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
    if len(argv) != 1 or (redo and to):
        C.usage(__doc__)
    if date and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date):
        sys.exit('--date: YYYY-MM-DD')
    if boxes and not re.fullmatch(r'\d+,\d+,\d+,\d+(/\d+,\d+,\d+,\d+)*', boxes):
        sys.exit('--blur: left,top,right,bottom in the photo\'s pixels, several joined by /')
    boxes = [tuple(int(v) for v in b.split(',')) for b in boxes.split('/')] if boxes else []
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
    words = {k: v for k, v in {'d': date, 'by': by, 'url': url, 'goods': slugs}.items() if v}
    if item:   # its place, and its words unless given anew
        pics = list(item['pics'])
        if redo:
            pics[n - 1] = size
        else:
            pics.append(size)
        entry = {**item, 'pics': pics, **words}
        photos[photos.index(item)] = entry
    else:
        entry = {k: v for k, v in {'id': pid, 'd': date, 'pics': [size], 'by': by, 'url': url, 'goods': slugs}.items() if v}
        photos.insert(0, entry)
    print('entry:', entry)
    if save:
        C.save('FAN_PHOTOS', photos)


if __name__ == '__main__':
    main(sys.argv[1:])
