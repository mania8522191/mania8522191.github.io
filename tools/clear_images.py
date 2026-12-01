"""Make a work's page pictures see-through: the same picture, framed the same, but with nothing round the art (the
2026 chibi works, the 2025 round one). It is drawn again from the PSD layer that holds the art on a see-through
ground, found in the picture as it is on the site (its scale and place, by matching), so no edge is cut by hand.

usage: python tools/clear_images.py <work id> <n> <source> [<source> ...] [--save] [--out DIR]

  n        the picture: 0 the first (img/<id>.webp), 1 the second (img/<id>_p1.webp), ...
  source   <psd>:<layer>          the whole layer, e.g. 202508/03/3.psd:Layer28
           <psd>:<layer>#k/m      only its k-th character of m (left to right, told apart as tools/cover_cutouts.py
                                  does), e.g. 202602/12/12.psd:Layer76#3/6
           Several sources: the picture is that many even bands side by side (a collage of the characters), each
           found and drawn from its own source, left to right.

The picture's full size (img/z/) is made too when the work has one, and the page copy from it. Each band is checked:
drawn again on white it must look like the picture there, or the tool stops.

  --save     write "clear": true into the work in js/data.js (its pictures get no box behind them on the site)
  --out DIR  write under DIR instead of the site, to try it out

Needs psd-tools and numpy.
"""
import os
import sys

import numpy as np
from PIL import Image
from psd_tools import PSDImage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C   # noqa: E402
from cover_cutouts import characters   # noqa: E402

SMALL = 160     # the first search: on copies this many px long
MATCH = 6.0     # drawn again on white, a band may differ from the picture by this much on average (0-255), no more


def gray(im):
    return np.asarray(im.convert('L'), dtype=np.float32) / 255.0


def on_white(rgba):
    bg = Image.new('RGBA', rgba.size, (255, 255, 255, 255))
    bg.alpha_composite(rgba)
    return bg.convert('RGB')


def ssd(I, T):
    """The squared difference of T at every place inside I, by FFT."""
    H, W = I.shape
    h, w = T.shape
    fh, fw = H + h, W + w
    corr = np.fft.irfft2(np.fft.rfft2(I, s=(fh, fw)) * np.fft.rfft2(T[::-1, ::-1], s=(fh, fw)), s=(fh, fw))[h - 1:H, w - 1:W]
    ii = np.pad(np.cumsum(np.cumsum(I * I, 0), 1), ((1, 0), (1, 0)))
    return (T * T).sum() - 2 * corr + (ii[h:, w:] - ii[:-h, w:] - ii[h:, :-w] + ii[:-h, :-w])


def scaled(src, s, box=None):
    """The source (RGBA) scaled by s, or only the part of it in box (source px), with the box's corner."""
    if box:
        x0, y0, x1, y1 = (max(0, int(box[0])), max(0, int(box[1])), min(src.width, int(box[2]) + 1), min(src.height, int(box[3]) + 1))
        src = src.crop((x0, y0, x1, y1))
    else:
        x0 = y0 = 0
    out = src.convert('RGBa').resize((max(1, round(src.width * s)), max(1, round(src.height * s))), Image.LANCZOS).convert('RGBA')
    return out, x0 * s, y0 * s


def draw(src, size, s, x, y):
    """The picture's window of the source scaled by s, see-through round the art: its pixel (u, v) is the scaled
    source's (u + x, v + y), to a fraction of a pixel (thin lines doubled by half a pixel would show)."""
    w, h = size
    bx0, by0, bx1, by1 = x / s, y / s, (x + w) / s, (y + h) / s
    cx0, cy0 = int(np.floor(bx0)) - 4, int(np.floor(by0)) - 4
    cx1, cy1 = int(np.ceil(bx1)) + 4, int(np.ceil(by1)) + 4
    part = Image.new('RGBA', (cx1 - cx0, cy1 - cy0), (0, 0, 0, 0))   # (past the canvas: nothing)
    part.paste(src.crop((max(0, cx0), max(0, cy0), min(src.width, cx1), min(src.height, cy1))), (max(0, cx0) - cx0, max(0, cy0) - cy0))
    return part.convert('RGBa').resize(size, Image.LANCZOS, box=(bx0 - cx0, by0 - cy0, bx1 - cx0, by1 - cy0)).convert('RGBA')


def differs(src, pic, s, x, y):
    """How much the source drawn there on white differs from the picture, on average (0-255)."""
    return float(np.abs(np.asarray(on_white(draw(src, pic.size, s, x, y)), dtype=np.float32) - np.asarray(pic, dtype=np.float32)).mean())


def find(src, pic):
    """Where the picture (RGB) is in the source scaled: (s, x, y), the picture's pixel (u, v) being the scaled source's
    (u + x, v + y). First over a wide range of scales on small copies, then finer at full size, last to a fraction of
    a pixel."""
    d = max(pic.size) / SMALL
    P = gray(pic.resize((max(1, round(pic.width / d)), max(1, round(pic.height / d))), Image.BOX))
    h, w = P.shape
    white = on_white(src)
    best = None
    for s in np.geomspace(0.05, 4, 120):
        k = s / d
        if src.width * k < 2 or src.height * k < 2:
            continue
        I = np.pad(gray(white.resize((max(1, round(src.width * k)), max(1, round(src.height * k))), Image.BOX)), ((h, h), (w, w)), constant_values=1.0)
        m = ssd(I, P)
        j = np.unravel_index(np.argmin(m), m.shape)
        if best is None or m[j] < best[0]:
            best = (m[j], s, (j[1] - w) * d, (j[0] - h) * d)
    _, s, x, y = best
    P, (h, w), pad = gray(pic), pic.size[::-1], 16
    for span, steps in ((0.05, 11), (0.01, 11)):   # finer and finer, on the part of the source the picture shows
        top = None
        for s2 in np.linspace(s * (1 - span), s * (1 + span), steps):
            x2, y2 = x * s2 / s, y * s2 / s
            part, px, py = scaled(src, s2, ((x2 - 2 * pad) / s2, (y2 - 2 * pad) / s2, (x2 + w + 2 * pad) / s2, (y2 + h + 2 * pad) / s2))
            cx, cy = int(round(x2)) - pad, int(round(y2)) - pad
            canvas = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
            canvas.paste(part, (int(round(px)) - cx, int(round(py)) - cy))
            m = ssd(gray(on_white(canvas)), P)
            j = np.unravel_index(np.argmin(m), m.shape)
            if top is None or m[j] < top[0]:
                top = (m[j], s2, cx + j[1], cy + j[0])
        _, s, x, y = top
    best = differs(src, pic, s, x, y)
    for step in (1.0, 0.5, 0.25):   # each in turn, finer: the scale (about the picture's middle), then the place
        for _ in range(2):
            for ds in (-3, -2, -1, 1, 2, 3):
                s2 = s * (1 + ds * step * 4e-4)
                k = s2 / s   # the picture's middle stays put
                x2, y2 = (x + w / 2) * k - w / 2, (y + h / 2) * k - h / 2
                e = differs(src, pic, s2, x2, y2)
                if e < best:
                    best, s, x, y = e, s2, x2, y2
            for dx, dy in ((-step, 0), (step, 0), (0, -step), (0, step)):
                e = differs(src, pic, s, x + dx, y + dy)
                if e < best:
                    best, x, y = e, x + dx, y + dy
    return s, x, y


def source(spec, cache={}):
    """The source of a spec as a see-through picture the size of its PSD's canvas."""
    if spec in cache:
        return cache[spec]
    path, _, rest = spec.partition('.psd:')
    layer, _, part = rest.partition('#')
    psd = PSDImage.open(path + '.psd')
    found = [x for x in psd.descendants() if x.kind == 'pixel' and x.name == layer]
    if len(found) != 1:
        sys.exit(f'{path}.psd: {len(found)} pixel layers are named "{layer}"')
    im = found[0].topil().convert('RGBA')
    if part:
        k, m = (int(v) for v in part.split('/'))
        im.putalpha(Image.fromarray(np.where(characters(im, m)[k - 1], np.asarray(im.getchannel('A')), 0).astype(np.uint8)))
    canvas = Image.new('RGBA', psd.size, (0, 0, 0, 0))
    canvas.paste(im, (found[0].left, found[0].top))
    cache[spec] = canvas
    return canvas


def main(argv):
    out = C.out_root(argv)
    save = C.flag(argv, '--save')
    if len(argv) < 3 or not all('.psd:' in a for a in argv[2:]):
        C.usage(__doc__)
    wid, n, specs = argv[0], int(argv[1]), argv[2:]
    w = C.find(C.load('WORKS'), 'id', wid)
    if not w or n >= len(w['dims']):
        sys.exit(f'{wid} has no picture {n} in js/data.js')
    name = f'{wid}{"_p" + str(n) if n else ""}.webp'
    big = len(w['dims'][n]) > 2 and w['dims'][n][2]   # it has a full size: match on that
    pic = C.open_rgb(os.path.join(C.ROOT, 'img', 'z' if big else '', name))
    W, H = pic.size
    edges = [round(W * k / len(specs)) for k in range(len(specs) + 1)]
    whole = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for k, spec in enumerate(specs):
        band = pic.crop((edges[k], 0, edges[k + 1], H))
        src = source(spec)
        s, x, y = find(src, band)
        drawn = draw(src, band.size, s, x, y)
        diff = differs(src, band, s, x, y)
        print(f'  band {k + 1}/{len(specs)} {spec}: scale {s:.5f}, at {x:.2f},{y:.2f}; differs by {diff:.1f}')
        if diff > MATCH:
            sys.exit(f'band {k + 1} does not match its source well enough ({diff:.1f} > {MATCH}): check the source and the band count')
        whole.paste(drawn, (edges[k], 0))
    if big:
        z = C.save_webp(whole, os.path.join(out, 'img', 'z', name), C.ZOOM_Q, method=4, alpha_quality=100)
        page = whole.convert('RGBa').resize(tuple(w['dims'][n][:2]), Image.LANCZOS).convert('RGBA')
        print(f'  img/z/{name}: {W}x{H} {z / 1e3:.0f} KB')
    else:
        page = whole
    p = C.save_webp(page, os.path.join(out, 'img', name), C.PAGE_Q, alpha_quality=100)
    print(f'  img/{name}: {page.width}x{page.height} {p / 1e3:.0f} KB')
    if save:
        works = C.load('WORKS')
        C.find(works, 'id', wid)['clear'] = True
        C.save('WORKS', works)


if __name__ == '__main__':
    main(sys.argv[1:])
