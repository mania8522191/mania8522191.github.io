"""Make a work's process steps: the stages of the picture, one picture each, for its work page. There they take
turns like a GIF and start over, and a dot under them picks any stage (js/work.js); a click opens the stage shown at
full size.

usage: python tools/process_steps.py <work id> <stage> [<stage> ...] [--width N] [--crop L,T,R,B] [--save] [--out DIR]

A stage is
  a picture file (JPG, PNG, ...)                  e.g. 11/11-2.jpg
  a PSD as it was saved                           e.g. 11/11-2.psd
  layers of a PSD, each by itself on white        e.g. 02/02.psd:1-12   (the layers named 1 to 12, in that order)
                                                       11/11-2.psd:11   (the layer named 11)
                                                       x.psd:1,3,5-7
                                                       4-3.psd:Layer37,Layer42   (layers by their names)
  any of these turned, @ and degrees anticlockwise  e.g. 4.psd:Layer24(2),Layer31@90
                                                       (a picture begun on an upright canvas, turned later: its
                                                       first stages lie as the finished one does)
Give the stages in order, the finished picture last. They must all be the same size (a layer reaching past the
canvas is cut to it).

  img/steps/<id>_<k>.webp     on the work page: long side 1200 (k from 1)
  img/steps/z/<id>_<k>.webp   full size for the zoom view, never shrunk

  --width N    page copies N px wide instead: a long picture, scrolled through on its page like the finished one
               (e.g. --width 900, the width tools/work_images.py gives the finished picture)
  --crop L,T,R,B   every stage cut to this box of its canvas, in px (a canvas bigger than the picture as posted)
  --save      write the work's "steps" in js/data.js: {"n": how many, "d": [W, H, ZW, ZH]}
               (no ZW, ZH when the full size is no bigger than the page one)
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


def psd_stages(path, spec):
    from psd_tools import PSDImage
    psd = PSDImage.open(path)
    if spec is None:   # the picture as saved (Photoshop's own copy of it, else drawn from the layers)
        return [(os.path.basename(path), (psd.topil() or psd.composite()).convert('RGB'))]
    W, H = psd.size
    layers = [x for x in psd.descendants() if x.kind == 'pixel']
    out = []
    for name in layer_names(spec):
        found = [x for x in layers if x.name == name]
        if len(found) != 1:
            sys.exit(f'{path}: {len(found)} pixel layers are named "{name}"')
        layer = found[0]
        if layer.opacity != 255 or layer.blend_mode.name != 'NORMAL':
            print(f'  note: {path} layer {name} has opacity {layer.opacity}, blend {layer.blend_mode.name}; taken as it is')
        on = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        on.paste(layer.topil().convert('RGBA'), (layer.left, layer.top))   # cut to the canvas
        white = Image.new('RGBA', (W, H), (255, 255, 255, 255))
        white.alpha_composite(on)
        out.append((f'{os.path.basename(path)}:{name}', white.convert('RGB')))
    return out


def stages_of(args):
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
        out += [(f'{name}@{deg}', im.rotate(deg, expand=True)) for name, im in got] if deg else got
    sizes = {im.size for _, im in out}
    if len(sizes) != 1:
        sys.exit('the stages are not all the same size: ' + ', '.join(f'{n} {im.size}' for n, im in out))
    return out


def page_copy(im, width):
    """The copy on the work page: long side 1200, or `width` px wide (never enlarged)."""
    if width:
        return C.fit_width(im, width) if im.width > width else im.copy()
    return C.fit_long(im, C.PAGE_LONG)


def main(argv):
    out = C.out_root(argv)
    save = C.flag(argv, '--save')
    width = int(C.option(argv, '--width', 0))
    crop = C.option(argv, '--crop')
    if len(argv) < 2:
        C.usage(__doc__)
    wid, stages = argv[0], stages_of(argv[1:])
    if crop:
        box = tuple(int(v) for v in crop.split(','))
        stages = [(name, im.crop(box)) for name, im in stages]
    if save and not C.find(C.load('WORKS'), 'id', wid):
        sys.exit(f'{wid} is not a work in js/data.js')
    W, H = stages[0][1].size
    for k, (name, im) in enumerate(stages, 1):
        page = page_copy(im, width)
        p = C.save_webp(page, os.path.join(out, 'img', 'steps', f'{wid}_{k}.webp'), C.PAGE_Q)
        msg = f'{k:>2} {name}: page {page.width}x{page.height} {p / 1e3:.0f} KB'
        if W > page.width:
            z = C.save_webp(im, os.path.join(out, 'img', 'steps', 'z', f'{wid}_{k}.webp'), C.ZOOM_Q, method=4)
            msg += f' | zoom {W}x{H} {z / 1e6:.1f} MB'
        print(msg)
    for folder in ('', 'z'):   # an earlier run with more stages
        d = os.path.join(out, 'img', 'steps', folder)
        for f in os.listdir(d) if os.path.isdir(d) else []:
            m = re.fullmatch(re.escape(wid) + r'_(\d+)\.webp', f)
            if m and int(m.group(1)) > len(stages):
                os.remove(os.path.join(d, f))
                print('removed', os.path.join('img', 'steps', folder, f))
    page = page_copy(stages[0][1], width).size
    entry = {'n': len(stages), 'd': [*page, W, H] if W > page[0] else [*page]}
    print('"steps":', entry)
    if save:
        works = C.load('WORKS')
        C.find(works, 'id', wid)['steps'] = entry
        C.save('WORKS', works)


if __name__ == '__main__':
    main(sys.argv[1:])
