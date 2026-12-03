"""Add a photo to the Fan Photos page (/fan-photos): a photo of my goods taken by someone who bought them. It is turned
upright by its camera data and put in sRGB colours (phones often take photos in Display P3, which looks dull on a page
without its colour profile), then saved as a new picture with none of that data (where and when it was taken):

  img/fans/<id>.webp     on the page: long side 1200
  img/fans/z/<id>.webp   full size for the picture window, when bigger (never shrunk)

and goes first (the newest) into FAN_PHOTOS in js/data.js.

usage: python tools/fan_photos.py <photo> [--by NAME] [--url URL] [--goods SLUG[,SLUG ...]] [--date YYYY-MM-DD] [--save] [--out DIR]
       python tools/fan_photos.py --remove <id> [--save]

  --by      who took it, shown under it (left out: no name)
  --url     their post; the name links to it
  --goods   the goods in it, by their slugs in js/data.js GOODS; each links to its page
  --date    the day it was shared (left out: no date)
  --save    write it into js/data.js (without it: only the pictures, to look at first)
  --remove  take a photo off the page: its pictures, and with --save its entry
  --out DIR write the pictures under DIR instead of the site, to try it out
"""
import io
import os
import re
import sys

from PIL import Image, ImageCms, ImageOps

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


def main(argv):
    out = C.out_root(argv)
    save = C.flag(argv, '--save')
    gone = C.option(argv, '--remove')
    by, url, goods = C.option(argv, '--by'), C.option(argv, '--url'), C.option(argv, '--goods')
    date = C.option(argv, '--date')
    photos = C.load('FAN_PHOTOS')
    if gone:
        p = C.find(photos, 'id', gone)
        if not p:
            sys.exit(f'{gone} is not in FAN_PHOTOS')
        for d in ('', 'z'):
            f = os.path.join(out, 'img', 'fans', d, gone + '.webp')
            if os.path.exists(f):
                os.remove(f)
                print('removed', os.path.relpath(f, out))
        if save:
            photos.remove(p)
            C.save('FAN_PHOTOS', photos)
        return
    if len(argv) != 1:
        C.usage(__doc__)
    if date and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date):
        sys.exit('--date: YYYY-MM-DD')
    slugs = [s for s in (goods or '').split(',') if s]
    known = {g['slug'] for g in C.load('GOODS')}
    for s in slugs:
        if s not in known:
            sys.exit(f'--goods: no goods "{s}" in js/data.js')
    pid = 'fp-%03d' % (max([int(p['id'][3:]) for p in photos] + [0]) + 1)
    with Image.open(argv[0]) as src:   # upright, in sRGB; a new picture, so none of the camera's data goes with it
        im = srgb(ImageOps.exif_transpose(src), src.info.get('icc_profile'))
    page = C.fit_long(im, C.PAGE_LONG)
    kb = C.save_webp(page, os.path.join(out, 'img', 'fans', pid + '.webp'), C.PAGE_Q) // 1024
    pic, msg = [page.width, page.height], f'{pid}: page {page.width}x{page.height} {kb} KB'
    if im.size != page.size:
        mb = C.save_webp(im, os.path.join(out, 'img', 'fans', 'z', pid + '.webp'), C.ZOOM_Q, method=4) / 1e6
        pic += [im.width, im.height]
        msg += f' | zoom {im.width}x{im.height} {mb:.1f} MB'
    print(msg)
    entry = {'id': pid, 'd': date, 'pic': pic} if date else {'id': pid, 'pic': pic}
    if by:
        entry['by'] = by
    if url:
        entry['url'] = url
    if slugs:
        entry['goods'] = slugs
    print('entry:', entry)
    if save:
        C.save('FAN_PHOTOS', [entry, *photos])


if __name__ == '__main__':
    main(sys.argv[1:])
