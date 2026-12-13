"""Check PNG, embedded lossless PDF and independently rasterized A4 output."""
import json
import math
import sys
from pathlib import Path

import fitz
import numpy as np
from PIL import Image

SCALE = 300 / 25.4
SHAPE = (2480, 3508, 3)


def pixels(image):
    return np.frombuffer(image.samples, dtype=np.uint8).reshape(image.height, image.width, 3)


def load(path):
    if path.suffix == '.png':
        with Image.open(path) as image:
            assert all(abs(x - 300) < .02 for x in image.info['dpi'])
            assert image.convert('RGBA').getextrema()[3] == (255, 255)
            data = np.asarray(image.convert('RGB'))
            assert data.shape == SHAPE
            return data
    with fitz.open(path) as pdf:
        assert len(pdf) == 1
        page = pdf[0]
        assert abs(page.rect.width * 25.4 / 72 - 297) < .01
        assert abs(page.rect.height * 25.4 / 72 - 210) < .01
        image, = page.get_images()
        embedded = pixels(fitz.Pixmap(pdf, image[0]))
        assert np.array_equal(embedded, load(path.with_suffix('.png')))
        raster = pixels(page.get_pixmap(dpi=300, alpha=False))
        assert raster.shape == (2481, 3508, 3)
        return raster


def check(folder, reference=None):
    layout = json.loads((folder / 'layout.json').read_text())
    if reference:
        assert layout == json.loads((reference / 'layout.json').read_text())
    for name, spec in layout.items():
        assert (spec['PW'], spec['PH'], spec['count']) == (297, 210, 10)
        assert len(spec['cards']) == 4
        if name == 'dense':
            assert [c['x'] for c in spec['cards']] == [39, 94, 149, 204]
        for ext in ('png', 'pdf'):
            filename = lambda on: f"{name}-{'on' if on else 'off'}.{ext}"
            off, on = (load(folder / filename(s)) for s in (False, True))
            marks = np.any(on != off, axis=2)
            assert marks.any()
            for card in spec['cards']:
                x, y, w, h = (card[k] for k in ('x', 'y', 'w', 'h'))
                assert (y, w, h) == (62, 54, 86)
                rows = slice(math.ceil(y*SCALE), math.floor((y+h)*SCALE))
                cols = slice(math.ceil(x*SCALE), math.floor((x+w)*SCALE))
                assert not marks[rows, cols].any(), (name, ext, card)
                assert np.std(off[rows, cols]) > 3, 'blank print'
            # Long corner extensions exist at both ends of both axes.
            for edge in (marks[:, :36], marks[:, -36:], marks[:36], marks[-36:]):
                assert edge.any()
            zones = []
            for y in (62, 148):
                for a, b in zip(spec['cards'], spec['cards'][1:]):
                    left, right = a['x'] + a['w'] + .25, b['x'] - .25
                    roi = (slice(round(y*SCALE)-3, round(y*SCALE)+4),
                           slice(math.floor(left*SCALE), math.ceil(right*SCALE)))
                    assert marks[roi].any(), (name, ext, y, left)
                    if name == 'dense' and b['x'] == 204:
                        zones.append(roi)
            print(name, ext, 'guide pixels', marks.sum(), 'inside cards 0',
                  'recovered segments', [int(marks[z].sum()) for z in zones])
            if reference:
                assert np.array_equal(off, load(reference / filename(False)))
                old = load(reference / filename(True))
                changed = np.any(on != old, axis=2)
                for z in zones:
                    assert np.array_equal(off[z], old[z]) and changed[z].any()
                    changed[z] = False
                assert not changed.any(), 'unexpected difference outside the missing marks'


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O to keep checks enabled')
    check(*map(Path, sys.argv[1:]))
