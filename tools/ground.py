"""What's underfoot, and how rough it is: pictures and their relief for the pavements, paths, kerbs, asphalt and grass.

    python3 tools/ground.py [sheet.jpg]       writes assets/ground/*.webp

Paving, slabs and kerbstones are painted here. The asphalt, grass and fallen leaves start from the Poly Haven
photographs already in assets/materials (CC0). A name ending in -n is the relief that goes with a picture.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, zoom, label
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'assets/ground'; OUT.mkdir(exist_ok=True); R = np.random.default_rng(1996)

def noise(h, w, cells, octaves=4):
    """Cloudy noise that repeats without a seam, from -1 to 1."""
    out = np.zeros((h, w)); amp = 1
    for o in range(octaves):
        a, b = max(1, round(cells * h / max(h, w))) * 2 ** o, max(1, round(cells * w / max(h, w))) * 2 ** o
        if a > h or b > w: break
        g = R.normal(size=(a, b)); g = np.pad(g, 3, mode='wrap'); z = zoom(g, (h / a, w / b), order=3, mode='grid-constant', grid_mode=True); k, m = round(3 * h / a), round(3 * w / b); out += amp * z[k:k + h, m:m + w]; amp *= .55
    return out / np.abs(out).max()
def relief(h, metres, strength=1):
    """Height in metres to the usual blue picture; `metres` is how wide the picture is on the ground."""
    px = metres / h.shape[1]; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2 / px * strength; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2 / px * strength
    n = np.dstack([-gx, gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return (n * 127.5 + 127.5).clip(0, 255).astype(np.uint8)
def save(name, a, q=82): Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(OUT / f'{name}.webp', quality=q, method=6)
def tone(base, light): return np.array(base, float)[None, None] * light[..., None]
def blocks(N, metres, w, d, joint, bond, bevel):
    """Rows of blocks: for every pixel, how far it is in from the edge of its block, and which block that is."""
    c = (np.arange(N) + .5) / N * metres; x, y = np.meshgrid(c, c); row = np.floor(y / d).astype(int); xs = x + (row % 2) * w * bond; col = np.floor(xs / w).astype(int) % round(metres / w)
    u, v = xs % w, y % d; wob = noise(N, N, 60, 2) * joint * .35
    e = np.minimum(np.minimum(u, w - u), np.minimum(v, d - v)) - joint / 2 + wob; top = np.clip(e / bevel, 0, 1); return top * (2 - top), row * 1000 + col, u / w - .5, v / d - .5
def each(ids, make): k, inv = np.unique(ids, return_inverse=True); return make(len(k))[inv.reshape(ids.shape)]

# Small concrete blocks, the kind on every main street: 20 by 10
N = 1024; top, ids, u, v = blocks(N, 2, .2, .1, .005, .5, .009); grit = R.normal(size=(N, N)); cloud = noise(N, N, 5)
h = top * .0065 + each(ids, lambda n: R.normal(0, .0009, n)) + (each(ids, lambda n: R.normal(0, .010, n)) * u * .2 + each(ids, lambda n: R.normal(0, .010, n)) * v * .1) + blur(grit, .8, mode='wrap') * .0005
light = (.60 + .40 * top) * (1 + each(ids, lambda n: R.normal(0, .055, n))) * (1 + .07 * cloud) * (1 + .045 * grit); moss = np.clip(1 - top * 1.4, 0, 1) * np.clip(noise(N, N, 9) * 2 + .1, 0, 1)
a = tone([168, 164, 156], light); a += (tone([84, 92, 58], np.ones((N, N))) - a) * (moss * .75)[..., None]; save('paving', a); save('paving-n', relief(h, 2), 88)

# Old concrete slabs, half a metre square, laid by hand and lifted by the frost since
top, ids, u, v = blocks(N, 2, .5, .5, .014, 0, .016); grit = R.normal(size=(N, N)); pits = np.clip(blur(R.normal(size=(N, N)), 1.6, mode='wrap') * 9 - 2.6, 0, 1)
crack = np.zeros((N, N)); wob = noise(N, N, 9, 5); tile = np.unique(ids)
for k in R.permutation(16)[:5]:
    t = R.uniform(0, np.pi); here = ids == tile[k]; crack = np.maximum(crack, here * np.clip(1 - np.abs(u * np.cos(t) + v * np.sin(t) + R.uniform(-.2, .2) + wob * .13) * R.uniform(60, 110), 0, 1))
h = top * .011 + each(ids, lambda n: R.normal(0, .002, n)) + each(ids, lambda n: R.normal(0, .016, n)) * u * .5 + each(ids, lambda n: R.normal(0, .016, n)) * v * .5 - crack * .006 - pits * .0022 + blur(grit, .9, mode='wrap') * .0006 + noise(N, N, 14) * .0012
light = (.52 + .48 * top) * (1 + each(ids, lambda n: R.normal(0, .06, n))) * (1 + .09 * noise(N, N, 6)) * (1 + .05 * grit) * (1 - .45 * crack) * (1 - .22 * pits)
a = tone([172, 167, 154], light); moss = np.clip(1 - top * 1.25, 0, 1) * np.clip(noise(N, N, 7) * 2.2 + .5, 0, 1); a += (tone([92, 98, 60], .85 + .3 * R.random((N, N))) - a) * (moss * .85)[..., None]; save('slab', a); save('slab-n', relief(h, 2), 88)

# Kerbstones a metre long. Across the picture: along the kerb. Up it: from the road, up the face, over the top. Plain in the lower half, whitewashed in the upper
W, H = 1024, 512
def stones(white):
    c = (np.arange(W) + .5) / W * 2; y = np.linspace(1, 0, H // 2)[:, None]; j = np.minimum(c % 1, 1 - c % 1)[None] + noise(H // 2, W, 40, 2) * .002; gap = np.clip((j - .004) / .010, 0, 1); grit = R.normal(size=(H // 2, W)); n = noise(H // 2, W, 12)
    edge = np.exp(-((y - .5) / .05) ** 2); chip = np.clip((noise(H // 2, W, 34, 3) - .30) * 7, 0, 1) * edge; h = gap * .012 - chip * .010 + blur(grit, .9, mode='wrap') * .0006 + n * .0010
    light = (.45 + .55 * gap) * (1 + .08 * n) * (1 + .055 * grit) * (1 + np.where(c < 1, .035, -.035)[None]) * (.80 + .2 * np.clip(y * 3.2, 0, 1)); a = tone([158, 155, 148], light)
    if white: worn = np.clip(noise(H // 2, W, 20, 5) * 1.7 + 1.15 - chip * 2 - .7 * np.clip(1 - y * 5, 0, 1), 0, 1) * gap; a += (tone([224, 223, 214], .97 + .03 * grit) - a) * (worn * .86)[..., None]
    dirt = np.clip(1 - y * 6, 0, 1) * .45; a += (np.array([74, 68, 58.]) - a) * dirt[..., None]; return a, h
(w, wh), (p, ph) = stones(True), stones(False); save('kerb', np.vstack([w, p])); save('kerb-n', np.vstack([relief(wh, 2), relief(ph, 2)]), 88)

# Relief for the photographs: stones stand up, cracks go down
def photo(n, size): return np.asarray(Image.open(ROOT / f'assets/materials/{n}.jpg').convert('RGB').resize((size, size), Image.LANCZOS), float)
g = photo('asphalt_02', 1024).mean(2); fine = g - blur(g, 9, mode='wrap'); deep = np.clip((58 - blur(g, 1.2, mode='wrap')) / 30, 0, 1); save('asphalt-n', relief(fine * .00005 - deep * .010, 6, 1.7), 70)
g = photo('grass_ground', 512).mean(2); save('grass-n', relief(blur(g - blur(g, 7, mode='wrap'), .6, mode='wrap') * .0018 + noise(512, 512, 22) * .016, 6.1), 78)

# Fallen leaves, cut out one by one, thick along the foot of a kerb and thinning out into the road
a = photo('leaves_forest_ground', 1024)[:512]; lum = a.mean(2); sat = a.max(2) - a.min(2); leaf = blur(((lum > 118) | (sat > 92)).astype(float), 1.1) > .55; ids, n = label(leaf); size = np.bincount(ids.ravel()); size[0] = 0
row = np.bincount(ids.ravel(), weights=np.repeat(np.arange(512), 1024)) / np.maximum(1, np.bincount(ids.ravel())); keep = (size > 90) & (size < 5200) & (R.random(n + 1) < np.clip((row / 512) ** 1.7 * 1.05, 0, 1)); alpha = blur(keep[ids].astype(float), .8)
Image.fromarray(np.dstack([a * 1.05, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(OUT / 'litter.webp', quality=80, method=6)

# Bare earth and grit: a farm track, and (ragged at both edges) what a road without a kerb crumbles into
g = photo('grass_ground', 512).mean(2, keepdims=True); n = noise(512, 512, 7); grit = blur(R.normal(size=(512, 512)), .7, mode='wrap'); stone = np.clip(blur(R.normal(size=(512, 512)), 1.7, mode='wrap') * 10 - 1.7, 0, 1)
a = np.array([124, 110, 90.]) * (g / g.mean()) ** .5 * (1 + .12 * n + .10 * grit)[..., None]; a += (np.array([158, 152, 142.]) - a) * (stone * .7)[..., None]; save('dirt', a); save('dirt-n', relief(stone * .012 + grit * .003 + n * .02, 3), 80)
b = np.tile(a, (1, 2, 1))[:256]; y = np.linspace(0, 1, 256)[:, None]; rag = noise(256, 1024, 26, 5); alpha = np.clip((np.minimum(y / .30, (1 - y) / .30) - .5 + rag * .75) * 5, 0, 1); Image.fromarray(np.dstack([b, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(OUT / 'verge.webp', quality=78, method=6)
for f in sorted(OUT.glob('*.webp')): print(f.name, f.stat().st_size // 1024, 'KB')
if len(sys.argv) > 1:
    S = Image.new('RGB', (2100, 1400), '#444')
    for i, n in enumerate(['paving', 'slab', 'kerb', 'paving-n', 'slab-n', 'kerb-n', 'asphalt-n', 'verge', 'litter']): im = Image.open(OUT / f'{n}.webp'); im = im.crop((0, 0, 640, min(im.height, 420))); S.paste(im, (i % 3 * 700, i // 3 * 460), im if im.mode == 'RGBA' else None)
    S.save(sys.argv[1], quality=90)
