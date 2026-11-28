"""Turns the clean receipt renders into JPGs. Receipts marked `photo` in truth.json are made to
look like phone photos: on a surface, rotated, slightly skewed, shaded, noisy and soft.
   python3 dev/photo.py"""
import json, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

root = Path(__file__).resolve().parent.parent / 'data' / 'receipts'
truth = json.loads((root / 'truth.json').read_text())
SURFACE = {'desk': (120, 92, 66), 'table': (168, 170, 172), 'hand': (196, 160, 136), 'crumpled': (60, 64, 70)}

def phone_photo(img, preset, seed):
    rnd = random.Random(seed)
    img = img.convert('RGB')
    if preset == 'crumpled':  # folds: a few light/dark bands across the paper
        d = ImageDraw.Draw(img, 'RGBA')
        for _ in range(4):
            y = rnd.randint(0, img.height)
            d.rectangle([0, y, img.width, y + rnd.randint(6, 18)], fill=(0, 0, 0, rnd.randint(10, 28)))
    w, h = img.size
    canvas = Image.new('RGB', (int(w * 1.35), int(h * 1.3)), SURFACE[preset])
    # surface texture
    noise = Image.effect_noise(canvas.size, 18).convert('RGB')
    canvas = Image.blend(canvas, noise, 0.08)
    angle = rnd.uniform(-5, 5)
    rot = img.rotate(angle, expand=True, resample=Image.BICUBIC, fillcolor=SURFACE[preset])
    mask = Image.new('L', img.size, 255).rotate(angle, expand=True)
    shadow = Image.new('RGB', rot.size, (20, 20, 20))
    ox, oy = (canvas.width - rot.width) // 2, (canvas.height - rot.height) // 2
    canvas.paste(shadow, (ox + 14, oy + 18), mask.filter(ImageFilter.GaussianBlur(14)))
    canvas.paste(rot, (ox, oy), mask)
    # perspective: the top is a little narrower than the bottom
    W, H = canvas.size
    k = rnd.uniform(0.03, 0.06) * W
    coeffs = find_coeffs([(k, 0), (W - k, 0), (W, H), (0, H)], [(0, 0), (W, 0), (W, H), (0, H)])
    canvas = canvas.transform((W, H), Image.PERSPECTIVE, coeffs, Image.BICUBIC)
    # uneven light: darker towards one corner
    grad = Image.linear_gradient('L').resize((W, H)).rotate(rnd.choice([30, 135, 220]), expand=False)
    canvas = Image.composite(canvas, ImageEnhance.Brightness(canvas).enhance(0.72), grad)
    canvas = canvas.filter(ImageFilter.GaussianBlur(0.9))
    canvas = Image.blend(canvas, Image.effect_noise((W, H), 30).convert('RGB'), 0.05)
    canvas.thumbnail((1400, 1400))
    return canvas

def find_coeffs(pa, pb):
    import numpy as np
    m = []
    for (x, y), (X, Y) in zip(pa, pb):
        m.append([x, y, 1, 0, 0, 0, -X * x, -X * y]); m.append([0, 0, 0, x, y, 1, -Y * x, -Y * y])
    A = np.array(m, dtype=float); B = np.array(pb, dtype=float).reshape(8)
    return np.linalg.solve(A, B).tolist()

for i, r in enumerate(truth):
    png = root / f"{r['id']}.png"
    img = Image.open(png)
    out = phone_photo(img, r['photo'], i) if r['photo'] else img.convert('RGB')
    out.save(root / r['file'], quality=82 if r['photo'] else 90)
    png.unlink()
print('done:', len(truth), 'jpg,', sum(1 for r in truth if r['photo']), 'as phone photos')
