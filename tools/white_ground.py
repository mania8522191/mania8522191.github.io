"""Take the white ground away round a picture's art: the art as it was drawn on a white canvas (a flattened PSD layer,
a picture on white) made see-through round it. For a work whose pictures go bare on the site ("clear") when its art
was never on a layer of its own, e.g. 星街すいせい「全衣装」: tools/clear_images.py --white, tools/process_steps.py --clear.

What goes:
  - the canvas's white (exact white) that reaches the picture's edge;
  - white spots inside the art where the canvas shows through (between its parts, lace holes, strands of hair): the
    big ones, and smaller ones with little light art round them (a white spot in a white or light part, such as a
    highlight or the unpainted edge of a white stripe, stays);
  - near-white next to all that, a few px in (a faint stroke, the faint end of a soft edge);
  - faint bits on their own (marks too light to see on white, which would show on a dark page).
The art's soft rim, the px or two where it was blended with the white, is made part see-through: each pixel's alpha
and colour found from the solid art just inside it, so on a dark page no pale fringe is left, and on white it looks
as it did.

usage: python tools/white_ground.py <picture> <out.png> [--map MAP.png]

  picture   a picture on white, or a PSD's layer: <psd>:<layer> (on white)
  --map     what went, in colour: the ground dark grey, gaps magenta, near-white orange, faint bits cyan, the soft rim
            green; and the white spots that stay, yellow (to check it)

Needs numpy.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None

FAINT = 18           # near-white: at most this much darker than white (255 - its smallest channel)
RIM = 4              # ... next to the ground, it goes this many px in
GAP = 8.6e-5         # a white spot inside the art at least this big (a share of the picture) is the canvas showing through
LIGHT = 45           # art round a white spot this light, or lighter, makes it part of the art
LIGHT_SHARE = 0.25   # ... when at least this much of what is round it is
ISLAND = 24          # art on its own, lighter than this all over, goes (a faint mark)
SOLID = 0.9          # a rim pixel found this opaque, or more, stays solid
LIGHT_REF = 15       # art this close to white can't tell a rim pixel's alpha: it stays solid


def runs(mask):
    """The runs of True along the rows: (row, start, end), end exclusive, row by row, left to right."""
    H, W = mask.shape
    m = np.zeros((H, W + 2), np.int8)
    m[:, 1:-1] = mask
    d = np.diff(m, axis=1)
    r, s = np.nonzero(d == 1)
    _, e = np.nonzero(d == -1)
    return r, s, e


def parts(mask, eight=False):
    """The connected parts of a mask (4-connected; eight: 8-connected), found by its runs joined row to row:
    (r, s, e, the part of each run, how many parts)."""
    r, s, e = runs(mask)
    n = len(r)
    parent = list(range(n))

    def root(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    first = np.searchsorted(r, np.arange(mask.shape[0] + 1)).tolist()
    sl, el, k = s.tolist(), e.tolist(), 1 if eight else 0
    for y in range(1, mask.shape[0]):
        i, i1, j, j1 = first[y - 1], first[y], first[y], first[y + 1]
        while i < i1 and j < j1:
            if sl[i] < el[j] + k and sl[j] < el[i] + k:   # they share a column (or touch at a corner)
                a, b = root(i), root(j)
                if a != b:
                    parent[max(a, b)] = min(a, b)
            if el[i] < el[j]:
                i += 1
            else:
                j += 1
    if not n:
        return r, s, e, np.zeros(0, np.int64), 0
    _, part = np.unique(np.array([root(i) for i in range(n)]), return_inverse=True)
    return r, s, e, part, int(part.max()) + 1


def paint(shape, r, s, e, pick):
    """A mask of the runs picked."""
    H, W = shape
    r, s, e = r[pick], s[pick], e[pick]
    acc = np.bincount(r * W + s, minlength=H * W + 1) - np.bincount(r * W + e, minlength=H * W + 1)
    return (np.cumsum(acc[:-1]) > 0).reshape(H, W)


def grow(mask, px=1):
    """The mask grown by px all round (8-connected)."""
    im = Image.fromarray(mask.astype(np.uint8) * 255)
    for _ in range(px):
        im = im.filter(ImageFilter.MaxFilter(3))
    return np.asarray(im) > 0


def ground(dark):
    """The white ground: the white reaching the edge, and the white spots inside the art that are gaps.
    (mask, the gaps alone)"""
    H, W = dark.shape
    r, s, e, part, n = parts(dark == 0)
    size = np.bincount(part, weights=e - s, minlength=n)
    edge = np.zeros(n, bool)
    edge[part[(r == 0) | (r == H - 1) | (s == 0) | (e == W)]] = True
    gap = ~edge & (size >= GAP * H * W)
    check = np.nonzero(~edge & ~gap)[0]
    order = np.argsort(part, kind='stable')
    bounds = np.searchsorted(part[order], np.arange(n + 1))
    for k in check:   # a middling white spot: a gap unless the art round it is light
        idx = order[bounds[k]:bounds[k + 1]]
        rr, ss, ee = r[idx], s[idx], e[idx]
        y0, y1, x0, x1 = max(0, rr.min() - 4), min(H, rr.max() + 5), max(0, ss.min() - 4), min(W, ee.max() + 4)
        m = np.zeros((y1 - y0, x1 - x0), bool)
        for y, a, b in zip((rr - y0).tolist(), (ss - x0).tolist(), (ee - x0).tolist()):
            m[y, a:b] = True
        d = dark[y0:y1, x0:x1][grow(m, 3) & ~grow(m, 1)]   # what is round it, 2-3 px out
        d = d[d > 0]
        gap[k] = not (len(d) and (d < LIGHT).mean() >= LIGHT_SHARE)
    return paint((H, W), r, s, e, edge[part] | gap[part]), paint((H, W), r, s, e, gap[part])


def settle(out, rgb, rim, solid):
    """The rim pixels' alpha and colour: each one the blend of white with the solid neighbour (from out) that fits it
    best; found this opaque or more (SOLID), it stays as it is."""
    H, W = rim.shape
    ys, xs = np.nonzero(rim)
    c = rgb[ys, xs].astype(np.float32)
    wc = 255 - c
    best = np.full(len(ys), np.inf, np.float32)
    alpha = np.ones(len(ys), np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy == dx == 0:
                continue
            y2, x2 = np.clip(ys + dy, 0, H - 1), np.clip(xs + dx, 0, W - 1)
            wf = 255 - out[y2, x2, :3].astype(np.float32)
            den = (wf * wf).sum(1)
            a = np.where(den < LIGHT_REF ** 2, 1.0, np.clip((wc * wf).sum(1) / np.maximum(den, 1), 0, 1))
            res = ((a[:, None] * wf - wc) ** 2).sum(1)   # how far c is from a·f + (1 - a)·white
            better = solid[y2, x2] & (res < best)
            best[better], alpha[better] = res[better], a[better]
    alpha[alpha >= SOLID] = 1
    soft = alpha < 1
    a = alpha[soft, None]
    out[ys[soft], xs[soft], :3] = np.clip(np.round((c[soft] - (1 - a) * 255) / np.maximum(a, 1e-3)), 0, 255).astype(np.uint8)
    out[ys, xs, 3] = np.round(alpha * 255).astype(np.uint8)
    return soft.sum()


def cut_white(im, info=None):
    """The picture (on white) as RGBA, its white ground taken away. info: a dict, given the masks of what went."""
    rgb = np.asarray(im.convert('RGB'))
    H, W = rgb.shape[:2]
    dark = (255 - rgb.min(axis=2)).astype(np.uint8)   # how far from white
    bg, gaps = ground(dark)
    faint, near = dark <= FAINT, np.zeros_like(bg)
    for _ in range(RIM):   # near-white next to the ground
        more = grow(bg | near) & faint & ~bg & ~near
        if not more.any():
            break
        near |= more
    bg |= near
    r, s, e, part, n = parts(~bg, eight=True)   # the art's pieces: those faint all over go
    at = np.empty(2 * len(r), np.int64)
    at[0::2], at[1::2] = r * W + s, r * W + e
    run_max = np.maximum.reduceat(np.append(dark.ravel(), 0), at)[0::2]
    top = np.zeros(n, np.uint8)
    np.maximum.at(top, part, run_max)
    lone = paint((H, W), r, s, e, (top < ISLAND)[part])
    bg |= lone
    art = ~bg
    out = np.empty((H, W, 4), np.uint8)
    out[..., :3] = rgb
    out[..., 3] = art * np.uint8(255)
    g1 = grow(bg)
    d1 = art & g1
    d2 = art & ~d1 & grow(g1)
    settle(out, rgb, d2, art & ~d1 & ~d2)   # the second px in first, from the solid art inside it
    settle(out, rgb, d1, art & ~d1)         # then the outermost, from what is inside it (its foreground colour)
    if info is not None:
        info.update(ground=bg & ~gaps & ~near & ~lone, gaps=gaps, near=near, lone=lone, rim=art & (out[..., 3] < 255),
                    kept=art & (dark == 0))
    return Image.fromarray(out, 'RGBA')


def source(spec):
    """A picture file, or a PSD's layer (<psd>:<layer>) on a white canvas of its size."""
    if '.psd:' not in spec:
        return Image.open(spec).convert('RGB')
    from psd_tools import PSDImage
    path, _, name = spec.partition('.psd:')
    psd = PSDImage.open(path + '.psd')
    found = [x for x in psd.descendants() if x.kind == 'pixel' and x.name == name]
    if len(found) != 1:
        sys.exit(f'{path}.psd: {len(found)} pixel layers are named "{name}"')
    canvas = Image.new('RGBA', psd.size, (255, 255, 255, 255))
    canvas.alpha_composite(found[0].topil().convert('RGBA'), (max(0, found[0].left), max(0, found[0].top)),
                           (max(0, -found[0].left), max(0, -found[0].top)))
    return canvas.convert('RGB')


def main(argv):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import common as C
    to_map = C.option(argv, '--map')
    if len(argv) != 2:
        C.usage(__doc__)
    im = source(argv[0])
    info = {}
    out = cut_white(im, info)
    out.save(argv[1])
    a = np.asarray(out)[..., 3]
    print(f'  {argv[1]}: {out.width}x{out.height}; see-through {(a == 0).mean():.1%}, part see-through {((a > 0) & (a < 255)).mean():.2%}')
    if to_map:
        m = np.asarray(im.convert('RGB')).copy()
        for k, col in (('ground', (40, 40, 40)), ('gaps', (255, 0, 255)), ('near', (255, 140, 0)), ('lone', (0, 220, 255)), ('rim', (0, 200, 0)), ('kept', (255, 230, 0))):
            m[info[k]] = col
        Image.fromarray(m).save(to_map)


if __name__ == '__main__':
    main(sys.argv[1:])
