"""Lay a cut-out cover's characters by their outlines (a work's "cut", tools/cover_cutouts.py), for full figures that a
row would pile on each other (the ブルアカ ネグリジェ series): as close together as they go, taking little room, with
none lying over another's face or halo. Without this the wall deals them in a row, new on every page load (js/wall.js
dealFigures); with it they lie the same way every time.

usage: python tools/deal_cutouts.py <work id> --keep <k>:<x0>,<y0>,<x1>,<y1> [--keep ...] [--aspect LO,HI]
                                    [--loose N] [--seed N] [--preview FILE] [--save]

  --keep     a part of character k (from 1) that nothing may lie over: a box in fractions of its own picture
             (img/cut/<id>_<k>.webp), e.g. its face and halo. Give as many as needed, for each character.
  --aspect   the cover's width / height it should keep within (default 0.9,1.7); outside it costs more
  --loose    how much the characters should keep off each other besides (default 0.5: some overlap is fine)
  --seed     another start for the search (default 1), for another layout
  --preview  draw the layout to this picture file, the kept boxes outlined
  --save     write "deal" into the work in js/data.js: per character [middle x, middle y (in heights of the tallest),
             turn (degrees clockwise), z (0 lies at the bottom)]

The search tries many layouts, from random ones, moving the characters (their outlines, not their boxes), turning them
a little and changing which lies on which, and keeps the cheapest: the room the cover takes, plus how much the
characters cover each other, plus (dearly) any kept part covered.
"""
import math
import os
import random
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C   # noqa: E402

TOP = 100               # the tallest character while searching, px
TURNS = (-8, -4, 0, 4, 8)
RUNS, STEPS = 16, 6000
KEEP_COST, HIDE_COST, HIDE_OK = 60.0, 4.0, 0.3   # covering a kept part; one character more than 30% under others


def shapes_of(figs, keep):
    """Per character, per turn: its outline (mask), its kept parts (mask) and its box's corners about its middle, at
    the search's scale. Turns as PIL does them (anticlockwise)."""
    s = TOP / max(f.height for f in figs)
    out = []
    for k, f in enumerate(figs, 1):
        sm = f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.BOX)
        kept = Image.new('L', sm.size, 0)
        for x0, y0, x1, y1 in keep.get(k, []):
            ImageDraw.Draw(kept).rectangle([x0 * sm.width, y0 * sm.height, x1 * sm.width, y1 * sm.height], fill=255)
        per = {}
        for t in TURNS:
            m = np.asarray(sm.getchannel('A').rotate(t, resample=Image.BILINEAR, expand=True)) > 40
            kp = np.asarray(kept.rotate(t, resample=Image.NEAREST, expand=True)) > 0
            w, h, c, si = sm.width / 2, sm.height / 2, math.cos(math.radians(t)), math.sin(math.radians(t))
            per[t] = (m, kp, [(px * c + py * si, -px * si + py * c) for px, py in ((-w, -h), (w, -h), (-w, h), (w, h))])
        out.append(per)
    return out


def search(shapes, aspect, loose, seed):
    n = len(shapes)
    areas = [shapes[i][0][0].sum() for i in range(n)]
    lo, hi = aspect
    rnd = random.Random(seed)

    def cost(st):
        P = []
        for i in range(n):
            m, kp, corners = shapes[i][st['t'][i]]
            P.append((m, kp, int(round(st['x'][i] - m.shape[1] / 2)), int(round(st['y'][i] - m.shape[0] / 2)), corners))
        xs = [st['x'][i] + cx for i in range(n) for cx, _ in P[i][4]]
        ys = [st['y'][i] + cy for i in range(n) for _, cy in P[i][4]]
        W, H = max(xs) - min(xs), max(ys) - min(ys)
        a = W / H
        off = (lo / a - 1) if a < lo else (a / hi - 1) if a > hi else 0
        over = kept = 0.0
        under = [0.0] * n
        for i in range(n):
            mi, ki, xi, yi, _ = P[i]
            for j in range(i + 1, n):
                mj, kj, xj, yj, _ = P[j]
                x0, y0 = max(xi, xj), max(yi, yj)
                x1, y1 = min(xi + mi.shape[1], xj + mj.shape[1]), min(yi + mi.shape[0], yj + mj.shape[0])
                if x1 <= x0 or y1 <= y0:
                    continue
                si = (slice(y0 - yi, y1 - yi), slice(x0 - xi, x1 - xi))
                sj = (slice(y0 - yj, y1 - yj), slice(x0 - xj, x1 - xj))
                o = (mi[si] & mj[sj]).sum()
                over += o
                if st['z'][i] > st['z'][j]:
                    kept += (mi[si] & kj[sj]).sum(); under[j] += o
                else:
                    kept += (mj[sj] & ki[si]).sum(); under[i] += o
        hide = sum(max(0.0, under[i] / areas[i] - HIDE_OK) for i in range(n))
        return W * H * (1 + 3 * off * off) + loose * over + KEEP_COST * kept + HIDE_COST * hide * TOP * TOP, kept

    best = None
    for _ in range(RUNS):
        st = {'x': [rnd.uniform(0, 2.5 * TOP) for _ in range(n)], 'y': [rnd.uniform(0, 2 * TOP) for _ in range(n)],
              't': [rnd.choice(TURNS) for _ in range(n)], 'z': rnd.sample(range(n), n)}
        cur = cost(st)[0]
        T0 = 0.05 * cur
        for it in range(STEPS):
            T = T0 * (1 - it / STEPS) + 1e-3
            new = {k: list(v) for k, v in st.items()}
            r, i = rnd.random(), rnd.randrange(n)
            if r < 0.7:
                step = TOP * (0.4 * (1 - it / STEPS) + 0.03)
                new['x'][i] += rnd.gauss(0, step); new['y'][i] += rnd.gauss(0, step)
            elif r < 0.85:
                new['t'][i] = rnd.choice(TURNS)
            else:
                j = rnd.randrange(n); new['z'][i], new['z'][j] = new['z'][j], new['z'][i]
            c = cost(new)[0]
            if c < cur or rnd.random() < math.exp(-(c - cur) / T):
                st, cur = new, c
                if best is None or c < best[0]:
                    best = (c, {k: list(v) for k, v in st.items()})
    return best[1], cost(best[1])[1]


def draw(figs, st, keep, path):
    """The layout drawn with the characters' own pictures (the tallest 600 px), the kept boxes outlined."""
    n, B = len(figs), 6
    tall = max(f.height for f in figs)
    sc = TOP / tall * B
    put = []
    for i, f in enumerate(figs):
        big = f.resize((round(f.width * sc), round(f.height * sc)), Image.LANCZOS).rotate(st['t'][i], resample=Image.BICUBIC, expand=True)
        put.append((big, st['x'][i] * B - big.width / 2, st['y'][i] * B - big.height / 2))
    x0, y0 = min(p[1] for p in put) - 40, min(p[2] for p in put) - 40
    W, H = int(max(p[1] + p[0].width for p in put) - x0 + 40), int(max(p[2] + p[0].height for p in put) - y0 + 40)
    canvas = Image.new('RGBA', (W, H), (11, 11, 11, 255))
    for i in sorted(range(n), key=lambda i: st['z'][i]):
        big, x, y = put[i]
        canvas.alpha_composite(big, (int(x - x0), int(y - y0)))
    d = ImageDraw.Draw(canvas)
    for i, f in enumerate(figs):
        w, h = f.width * sc, f.height * sc
        cx, cy = st['x'][i] * B - x0, st['y'][i] * B - y0
        c, si = math.cos(math.radians(st['t'][i])), math.sin(math.radians(st['t'][i]))
        for bx0, by0, bx1, by1 in keep.get(i + 1, []):
            pts = [((x - 0.5) * w, (y - 0.5) * h) for x, y in ((bx0, by0), (bx1, by0), (bx1, by1), (bx0, by1))]
            d.polygon([(cx + px * c + py * si, cy - px * si + py * c) for px, py in pts], outline=(208, 166, 90, 255))
    canvas.convert('RGB').save(path)


def main(argv):
    save = C.flag(argv, '--save')
    preview = C.option(argv, '--preview')
    aspect = tuple(float(v) for v in C.option(argv, '--aspect', '0.9,1.7').split(','))
    loose = float(C.option(argv, '--loose', '0.5'))
    seed = int(C.option(argv, '--seed', '1'))
    keep = {}
    while '--keep' in argv:
        k, _, box = C.option(argv, '--keep').partition(':')
        keep.setdefault(int(k), []).append(tuple(float(v) for v in box.split(',')))
    if len(argv) != 1:
        C.usage(__doc__)
    wid = argv[0]
    w = C.find(C.load('WORKS'), 'id', wid)
    if not w or not w.get('cut'):
        sys.exit(f'{wid} has no cut-out cover ("cut") in js/data.js: make it with tools/cover_cutouts.py first')
    figs = [Image.open(os.path.join(C.ROOT, 'img', 'cut', f'{wid}_{k}.webp')).convert('RGBA') for k in range(1, len(w['cut']) + 1)]
    st, kept = search(shapes_of(figs, keep), aspect, loose, seed)
    if kept:
        print(f'  note: kept parts still covered by {kept:.0f} px (of the search\'s copy); try another --seed or --aspect')
    deal = [[round(st['x'][i] / TOP, 4), round(st['y'][i] / TOP, 4), -st['t'][i], st['z'][i]] for i in range(len(figs))]
    print('"deal":', deal)
    if preview:
        draw(figs, st, keep, preview)
        print('drawn to', preview)
    if save:
        works = C.load('WORKS')
        C.find(works, 'id', wid)['deal'] = deal
        C.save('WORKS', works)


if __name__ == '__main__':
    main(sys.argv[1:])
