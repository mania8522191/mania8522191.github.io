"""Make a work's process steps: the stages of the picture, one picture each, for its work page. There they take
turns like a GIF and start over, and a dot under them picks any stage (js/work.js); a click opens the stage shown at
full size.

usage: python tools/process_steps.py <work id> <stage> [<stage> ...] [--width N] [--crop L,T,R,B] [--under STAGE] [--p N]
                                     [--clear] [--save] [--out DIR]

A stage is
  a picture file (JPG, PNG, ...)                  e.g. 11/11-2.jpg
  a PSD as it was saved                           e.g. 11/11-2.psd
  layers of a PSD, each by itself on white        e.g. 02/02.psd:1-12   (the layers named 1 to 12, in that order)
                                                       11/11-2.psd:11   (the layer named 11)
                                                       x.psd:1,3,5-7
                                                       4-3.psd:Layer37,Layer42   (layers by their names)
                                                       01-P.psd:Set1/1-5   (the layers named 1 to 5 in the group
                                                                            Set1: names that other groups have too)
                                                       08-P.psd:1-5,5   (the finished one twice, for a count of 6)
  any of these turned, @ and degrees anticlockwise  e.g. 4.psd:Layer24(2),Layer31@90
                                                       (a picture begun on an upright canvas, turned later: its
                                                       first stages lie as the finished one does)
Give the stages in order, the finished picture last. They must all be the same size (a layer reaching past the
canvas is cut to it).

  img/steps/<id>_<k>.webp     on the work page: long side 1200 (k from 1)
  img/steps/z/<id>_<k>.webp   full size for the zoom view, never shrunk
  (img/steps/<id>_p<N>_<k>.webp with --p N)

  --width N    page copies N px wide instead: a long picture, scrolled through on its page like the finished one
               (e.g. --width 900, the width tools/work_images.py gives the finished picture)
  --crop L,T,R,B   every stage cut to this box of its canvas, in px (a canvas bigger than the picture as posted); a
               box reaching past the canvas is white there (a picture posted with a margin round the canvas)
  --under STAGE    a picture under every stage's layer instead of plain white (e.g. 01-P.psd:背景, the background
               layer the stages were drawn over)
  --p N       the process of the work's picture pN, for a work whose pictures have a process each (p1 the second
               picture, as in its file names; the first is p0, the default)
  --clear     every stage see-through round its art, the white ground taken away (tools/white_ground.py), for a work
               whose pictures are see-through ("clear")
  --save      write the work's "steps" in js/data.js: {"n": how many, "d": [W, H, ZW, ZH]}
               (no ZW, ZH when the full size is no bigger than the page one; "clear": true with --clear); for a work
               whose pictures have a process each, a list of these, the first picture's first
  --out DIR    write under DIR instead of the site, to try it out

Files of an earlier, longer run (k past the new count) are removed.
"""
import os
import re
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C   # noqa: E402


def layer_names(spec):
    """'1-3,7' -> ['1', '2', '3', '7']"""
    out = []
    for part in spec.split(','):
        m = re.fullmatch(r'(\d+)-(\d+)', part.strip())
        out += [str(k) for k in range(int(m.group(1)), int(m.group(2)) + 1)] if m else [part.strip()]
    return out


def groups_of(layer):
    """the names of the groups a layer is in, the outermost first"""
    out, g = [], layer.parent
    while g is not None and g.kind == 'group':
        out.insert(0, g.name)
        g = g.parent
    return out


def psd_stages(path, spec):
    """[(name, picture)]: the picture as saved (RGB), or each layer by itself on a see-through canvas (RGBA)"""
    from psd_tools import PSDImage
    psd = PSDImage.open(path)
    if spec is None:   # the picture as saved (Photoshop's own copy of it, else drawn from the layers)
        return [(os.path.basename(path), (psd.topil() or psd.composite()).convert('RGB'))]
    W, H = psd.size
    group, _, names = spec.rpartition('/')   # Set1/1-5: in the group Set1 (Outer/Set1: in Set1, in Outer)
    group = group.split('/') if group else []
    layers = [x for x in psd.descendants() if x.kind == 'pixel' and groups_of(x)[len(groups_of(x)) - len(group):] == group]
    out = []
    for name in layer_names(names):
        found = [x for x in layers if x.name == name]
        if len(found) != 1:
            sys.exit(f'{path}: {len(found)} pixel layers are named "{name}"' + (f' in {"/".join(group)}' if group else ''))
        layer = found[0]
        if layer.opacity != 255 or layer.blend_mode.name != 'NORMAL':
            print(f'  note: {path} layer {name} has opacity {layer.opacity}, blend {layer.blend_mode.name}; taken as it is')
        on = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        on.paste(layer.topil().convert('RGBA'), (layer.left, layer.top))   # cut to the canvas
        out.append((f'{os.path.basename(path)}:{"/".join(group + [name])}', on))
    return out


def stages_of(args, under=None):
    """the stages, each a picture (RGB); a layer's on white, or on `under`"""
    out = []
    for a in args:
        turned = re.fullmatch(r'(.+)@(-?\d+)', a)   # x.psd:1-5@90: turned 90 degrees anticlockwise
        a, deg = (turned.group(1), int(turned.group(2))) if turned else (a, 0)
        path, _, spec = a.partition('.psd:') if '.psd:' in a else (a, '', None)
        if spec is not None:
            got = psd_stages(path + '.psd', spec)
        elif a.lower().endswith('.psd'):
            got = psd_stages(a, None)
        else:
            got = [(os.path.basename(a), C.open_rgb(a))]
        got = [(name, on_base(im, under)) for name, im in got]
        out += [(f'{name}@{deg}', im.rotate(deg, expand=True)) for name, im in got] if deg else got
    sizes = {im.size for _, im in out}
    if len(sizes) != 1:
        sys.exit('the stages are not all the same size: ' + ', '.join(f'{n} {im.size}' for n, im in out))
    return out


def on_base(im, under):
    """a layer (see-through round it) on white, or on the picture under the stages"""
    if im.mode != 'RGBA':
        return im
    if under is not None and under.size != im.size:
        sys.exit(f'the picture under the stages is {under.size}, a stage {im.size}')
    base = (under if under is not None else Image.new('RGB', im.size, (255, 255, 255))).convert('RGBA')
    base.alpha_composite(im)
    return base.convert('RGB')


def crop_white(im, box):
    """the box of the picture; white where it reaches past it"""
    out = Image.new('RGB', (box[2] - box[0], box[3] - box[1]), (255, 255, 255))
    out.paste(im, (-box[0], -box[1]))
    return out


def page_copy(im, width):
    """The copy on the work page: long side 1200, or `width` px wide (never enlarged); a see-through one scaled with
    its colours weighted by their alpha (no pale rim)."""
    clear = im.mode == 'RGBA'
    if clear:
        im = im.convert('RGBa')
    if width:
        out = C.fit_width(im, width) if im.width > width else im.copy()
    else:
        out = C.fit_long(im, C.PAGE_LONG)
    return out.convert('RGBA') if clear else out


def main(argv):
    out = C.out_root(argv)
    save = C.flag(argv, '--save')
    width = int(C.option(argv, '--width', 0))
    crop = C.option(argv, '--crop')
    under = C.option(argv, '--under')
    pic = int(C.option(argv, '--p', 0))
    clear = C.flag(argv, '--clear')
    if len(argv) < 2:
        C.usage(__doc__)
    if under:
        got = stages_of([under])
        if len(got) != 1:
            sys.exit('--under: one picture (one layer), not ' + str(len(got)))
        under = got[0][1]
    wid, stages = argv[0], stages_of(argv[1:], under)
    if crop:
        box = tuple(int(v) for v in crop.split(','))
        stages = [(name, crop_white(im, box)) for name, im in stages]
    if save:
        w = C.find(C.load('WORKS'), 'id', wid)
        if not w:
            sys.exit(f'{wid} is not a work in js/data.js')
        have = w.get('steps')
        have = have if isinstance(have, list) else [have] if have else []
        if pic > len(have) or pic >= len(w['dims']):
            sys.exit(f'--p {pic}: {wid} has {len(w["dims"])} pictures, and a process for the first {len(have)}; one at a time, in order')
    name = wid if not pic else f'{wid}_p{pic}'   # the files' names: <name>_<k>.webp
    W, H = stages[0][1].size
    see = {'alpha_quality': 100} if clear else {}   # (the edge of the art kept sharp)
    if clear:
        from white_ground import cut_white
    for k, (label, im) in enumerate(stages, 1):
        if clear:
            im = cut_white(im)   # (one at a time: they are big)
        page = page_copy(im, width)
        p = C.save_webp(page, os.path.join(out, 'img', 'steps', f'{name}_{k}.webp'), C.PAGE_Q, **see)
        msg = f'{k:>2} {label}: page {page.width}x{page.height} {p / 1e3:.0f} KB'
        if W > page.width:
            z = C.save_webp(im, os.path.join(out, 'img', 'steps', 'z', f'{name}_{k}.webp'), C.ZOOM_Q, method=4, **see)
            msg += f' | zoom {W}x{H} {z / 1e6:.1f} MB'
        print(msg)
    for folder in ('', 'z'):   # an earlier run with more stages
        d = os.path.join(out, 'img', 'steps', folder)
        for f in os.listdir(d) if os.path.isdir(d) else []:
            m = re.fullmatch(re.escape(name) + r'_(\d+)\.webp', f)
            if m and int(m.group(1)) > len(stages):
                os.remove(os.path.join(d, f))
                print('removed', os.path.join('img', 'steps', folder, f))
    page = page_copy(stages[0][1], width).size
    entry = {'n': len(stages), 'd': [*page, W, H] if W > page[0] else [*page]}
    if clear:
        entry['clear'] = True   # bare on the page, on a round light (js/work.js)
    print('"steps":', entry, f'(picture p{pic})' if pic else '')
    if save:
        works = C.load('WORKS')
        w = C.find(works, 'id', wid)
        have = w.get('steps')
        have = have if isinstance(have, list) else [have] if have else []
        have[pic:pic + 1] = [entry]
        w['steps'] = have if len(have) > 1 else have[0]   # one process: the entry itself
        C.save('WORKS', works)


if __name__ == '__main__':
    main(sys.argv[1:])
