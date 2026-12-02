"""Cut a work's characters out of their PSD for its cover on the works wall (the 2026 chibi works): there they stand
dealt like a collection's cards, all of them, in order, with nothing round them (js/wall.js).

usage: python tools/cover_cutouts.py <work id> <psd>:<layer name> <count> [--save] [--out DIR]
       python tools/cover_cutouts.py <work id> <picture> [<picture> ...] [--save] [--out DIR]

The layer holds the characters side by side on a see-through ground (the PSD's other layers are the backgrounds), e.g.
  python tools/cover_cutouts.py 140064972 202602/12/12.psd:Layer76 6 --save
Its parts that hang together are found; the count biggest are the characters, left to right. Every other part goes
with the character nearest to it (a card held out beside one); a tiny one only when it lies right by a character's
own lines, else it is a stray mark and is dropped (unseen on the PSD's white ground, plain on the site's dark one).
Or each character on a see-through picture of its own (PNG), given in order, its stray marks dropped the same way:
  python tools/cover_cutouts.py 137292428 202602/others/RE/12.png 202602/others/RE/13.png 202602/others/RE/14.png 202602/others/RE/15.png --save

  img/cut/<id>_<k>.webp   each character, see-through round it (k from 1, left to right), all at one scale: the
                          tallest is 900 px

  --save     write "cut" ([[w, h], ...]: each character's size) into the work in js/data.js
  --out DIR  write under DIR instead of the site, to try it out

Files of an earlier run with more characters are removed. Needs psd-tools and numpy.
"""
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from psd_tools import PSDImage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C   # noqa: E402

TALL = 900      # the tallest character, in px (a figure on the wall is at most about 400 px tall, twice that on a sharp screen)
Q = 88
STEP = 4        # parts are found on a copy this many times smaller
SPECK = 50      # a part smaller than this (px of that copy) is a stray mark ...
NEAR = 10       # ... unless a character's own part is this near it (px of that copy)
GROW = 3        # a character's own parts, grown this much (px of that copy), take in its soft edge


def parts(mask):
    """The parts of a mask that hang together (side by side, not only corner to corner): a label for each pixel
    (0: none) and each part's area and box (x0, y0, x1, y1), the label minus 1 as index."""
    lab = mask.astype(np.int32)   # 1: not labelled yet
    W = mask.shape[1]
    todo, k, nxt = np.flatnonzero(lab.ravel() == 1), 0, 2
    while True:
        while k < len(todo) and lab.flat[todo[k]] != 1:
            k += 1
        if k == len(todo):
            break
        y, x = divmod(int(todo[k]), W)
        img = Image.fromarray(lab, 'I')
        ImageDraw.floodfill(img, (x, y), nxt, thresh=0)
        lab = np.asarray(img).copy()
        nxt += 1
    lab = np.where(lab > 1, lab - 1, 0)
    out = []
    for c in range(1, nxt - 1):
        ys, xs = np.nonzero(lab == c)
        out.append((len(xs), (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)))
    return lab, out


def gap(a, b):
    """How far apart two boxes are (0 when they touch or overlap)."""
    dx = max(0, max(a[0], b[0]) - min(a[2], b[2]))
    dy = max(0, max(a[1], b[1]) - min(a[3], b[3]))
    return (dx * dx + dy * dy) ** 0.5


def characters(im, count):
    """Each character's mask on the layer (full size), left to right."""
    small = im.getchannel('A').resize((max(1, im.width // STEP), max(1, im.height // STEP)), Image.BOX)
    lab, info = parts(np.asarray(small) > 8)
    if len(info) < count:
        sys.exit(f'only {len(info)} parts in the layer, not {count} characters')
    big = sorted(range(len(info)), key=lambda c: -info[c][0])[:count]
    big.sort(key=lambda c: info[c][1][0])   # left to right
    own = {c: [c] for c in big}
    for c, (area, (x0, y0, x1, y1)) in enumerate(info):
        if c in big:
            continue
        wy, wx = max(0, y0 - NEAR), max(0, x0 - NEAR)
        round_it = lab[wy:y1 + NEAR, wx:x1 + NEAR]
        py, px = np.nonzero(round_it == c + 1)
        far = {}   # how near each character's own lines come to it, those right by it
        for b in big:
            by, bx = np.nonzero(round_it == b + 1)
            if len(bx):
                far[b] = np.sqrt(((px[:, None] - bx[None, :]) ** 2 + (py[:, None] - by[None, :]) ** 2).min())
        if far:
            own[min(far, key=far.get)].append(c)
        elif area >= SPECK:
            own[min(big, key=lambda b: gap(info[c][1], info[b][1]))].append(c)
    cores = [np.isin(lab, [c + 1 for c in own[b]]) for b in big]
    masks = []
    for i, core in enumerate(cores):
        grown = Image.fromarray((core * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * GROW + 1))
        keep = np.asarray(grown) > 0
        for j, other in enumerate(cores):   # not into another character's own parts
            if j != i:
                keep &= ~other
        masks.append(np.asarray(Image.fromarray((keep * 255).astype(np.uint8)).resize(im.size, Image.NEAREST)) > 0)
    return masks


def main(argv):
    out = C.out_root(argv)
    save = C.flag(argv, '--save')
    if len(argv) == 3 and '.psd:' in argv[1]:   # one layer, the characters side by side
        wid, (path, layer), count = argv[0], argv[1].split('.psd:'), int(argv[2])
        psd = PSDImage.open(path + '.psd')
        found = [x for x in psd.descendants() if x.kind == 'pixel' and x.name == layer]
        if len(found) != 1:
            sys.exit(f'{path}.psd: {len(found)} pixel layers are named "{layer}"')
        layers = [(found[0].topil().convert('RGBA'), count)]
    elif len(argv) >= 2 and not any('.psd' in a for a in argv[1:]):   # a see-through picture for each character
        wid, count = argv[0], len(argv) - 1
        layers = [(Image.open(p).convert('RGBA'), 1) for p in argv[1:]]
    else:
        C.usage(__doc__)
    if save and not C.find(C.load('WORKS'), 'id', wid):
        sys.exit(f'{wid} is not a work in js/data.js')
    cuts = []
    for im, n in layers:
        alpha = np.asarray(im.getchannel('A'))
        for m in characters(im, n):
            a = np.where(m, alpha, 0).astype(np.uint8)
            ys, xs = np.nonzero(a)
            box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
            one = im.copy()
            one.putalpha(Image.fromarray(a))
            cuts.append(one.crop(box))
    s = min(1, TALL / max(c.height for c in cuts))   # one scale for all: they keep their sizes to each other
    sizes = []
    for k, c in enumerate(cuts, 1):
        small = c.convert('RGBa').resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS).convert('RGBA')
        n = C.save_webp(small, os.path.join(out, 'img', 'cut', f'{wid}_{k}.webp'), Q, alpha_quality=100)
        sizes.append(list(small.size))
        print(f'{k}: {c.width}x{c.height} -> {small.width}x{small.height} {n / 1e3:.0f} KB')
    d = os.path.join(out, 'img', 'cut')   # an earlier run with more characters
    for f in os.listdir(d):
        m = re.fullmatch(re.escape(wid) + r'_(\d+)\.webp', f)
        if m and int(m.group(1)) > count:
            os.remove(os.path.join(d, f))
            print('removed', os.path.join('img', 'cut', f))
    print('"cut":', sizes)
    if save:
        works = C.load('WORKS')
        C.find(works, 'id', wid)['cut'] = sizes
        C.save('WORKS', works)


if __name__ == '__main__':
    main(sys.argv[1:])
