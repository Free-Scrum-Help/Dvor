"""Trees, bushes, hedges and flowers.

    python3 tools/plants.py [sheet.jpg]      writes town/plants.z and town/leaves.webp

The shapes are grown here. The leaves are cut from pictures the game already has (assets/materials/autumn_foliage.png,
station_thuja.png, bark_brown_01.jpg); the birch bark and the flowers are painted. Each plant comes twice: to stand next
to, and, with `-far` on the end of its name, to see down the street. A hedge is one metre long, to be set end to end.
"""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, str(Path(__file__).resolve().parent))
import shapes as M
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'town'; OUT.mkdir(exist_ok=True); R = np.random.default_rng(1067)
MAT = ROOT / 'assets/materials'

# ---- the picture: four by two big squares, the last one cut in four ------------------------------------------------
N = 512; sheet = Image.new('RGBA', (N * 4, N * 2), (0, 0, 0, 0))
leaf = Image.open(MAT / 'autumn_foliage.png').convert('RGBA'); thuja = Image.open(MAT / 'station_thuja.png').convert('RGBA')
def shade(im, f):
    a = np.asarray(im).astype(float) / 255; rgb = a[..., :3]; rgb = f(rgb); return Image.fromarray((np.dstack([rgb.clip(0, 1), a[..., 3]]) * 255).astype(np.uint8), 'RGBA')
def toward(red, bright=1.0, keep=.45):
    """Recolour: `red` is how far from green (0) to orange (1) the leaves have gone."""
    def f(c):
        l = c @ [.3, .59, .11]; was = np.clip((c[..., 0] - c[..., 1]) / (c.max(2) + .05) * 1.6 + .35, 0, 1); t = np.clip(red + (was - .5) * keep, 0, 1)[..., None]
        a, b, d = np.array([.50, .66, .24]), np.array([.98, .84, .30]), np.array([1.04, .58, .26]); m = np.where(t < .5, a + (b - a) * t * 2, b + (d - b) * (t * 2 - 1)); return l[..., None] * 1.55 * m * bright
    return f
def heap(im, count, size, spread, seed=0, fill=False):
    """Many small copies of a spray of leaves, laid over one another."""
    r = np.random.default_rng(seed); out = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    spots = [(r.uniform(-1, 1), r.uniform(-1, 1)) for _ in range(count * 3)]; spots = [p for p in spots if fill or math.hypot(*p) < 1][:count]; spots.sort(key=lambda p: -math.hypot(*p))
    for i, (x, y) in enumerate(spots):
        k = int(size * N * r.uniform(.8, 1.2)); q = im.resize((k, k), Image.LANCZOS).rotate(r.uniform(0, 360), resample=Image.BICUBIC); v = .62 + .5 * i / len(spots); q = shade(q, lambda c: c * v)
        X, Y = int(N / 2 + x * spread * N / 2 - k / 2), int(N / 2 + y * spread * N / 2 - k / 2); layer = Image.new('RGBA', (N, N), (0, 0, 0, 0)); layer.paste(q, (X, Y), q); out = Image.alpha_composite(out, layer)
    return out
def put(im, i, j): sheet.paste(im.resize((N, N), Image.LANCZOS) if im.size != (N, N) else im, (i * N, j * N))
put(shade(leaf, lambda c: (c * .72 + (c @ [.3, .59, .11])[..., None] * [.26, .30, .18]) * .94), 0, 0)                                                  # maple
put(heap(shade(leaf, toward(.13, .92)), 9, .62, .48, 3), 1, 0)                                   # linden: green going yellow
put(heap(shade(leaf, toward(.34, .98, .34)), 26, .26, .74, 5), 2, 0)                       # birch and poplar: small and yellow
put(heap(shade(leaf, toward(.05, .92, .35)), 30, .36, .66, 7), 3, 0)                        # lilac and shrubs: still green
put(heap(shade(leaf, toward(.02, .80, .22)), 210, .25, 1.0, 9, True), 0, 1)                  # hedge: no way through
rowan = heap(shade(leaf, toward(.60, .88, .4)), 20, .34, .66, 11); d = ImageDraw.Draw(rowan); r = np.random.default_rng(12)
for _ in range(15):
    x, y = N / 2 + r.normal(0, N * .18), N / 2 + r.normal(0, N * .18)
    for _ in range(26): a, b, k = x + r.normal(0, 13), y + r.normal(0, 9), r.uniform(4, 6); c = r.uniform(.7, 1.1); d.ellipse([a - k, b - k, a + k, b + k], fill=(int(190 * c), int(38 * c), int(24 * c), 255)); d.ellipse([a - k * .5, b - k * .6, a, b - k * .1], fill=(236, 120, 90, 255))
put(rowan, 1, 1)
# a spruce bough: the evergreen picture squeezed into a long hanging fan
b = np.asarray(thuja.crop((60, 60, 452, 720)).resize((N, N), Image.LANCZOS)).astype(float); y, x = np.mgrid[0:N, 0:N] / (N - 1); t = np.clip(1 - y, 0, 1); ragged = .07 * np.sin(y * 74) + .05 * np.sin(y * 131 + 1) + .03 * np.sin(y * 211)
half = .44 * np.sin(np.clip(y * 1.05 + .03, 0, 1) * math.pi) ** .62 + ragged * .8; b[..., 3] *= (np.abs(x - .5) < half); b[..., :3] *= np.array([.80, .92, 1.0]) * (1.18 - .5 * np.exp(-((x - .5) / .05) ** 2))[..., None]; sheet.paste(Image.fromarray(b.clip(0, 255).astype(np.uint8), 'RGBA').resize((N // 2, N), Image.LANCZOS), (2 * N, N)); sheet.paste(shade(thuja.resize((N // 2, N), Image.LANCZOS), lambda c: c * [.62, .74, .80]), (2 * N + N // 2, N))
# bark, birch bark, two sorts of flowers
h = N // 2; bark = Image.open(MAT / 'bark_brown_01.jpg').convert('RGB').resize((h, h), Image.LANCZOS); bark = Image.fromarray((np.asarray(bark) * .80 + 24).clip(0, 255).astype(np.uint8)).convert('RGBA'); sheet.paste(bark, (3 * N, N))
w = Image.fromarray((np.dstack([np.full((h, h), v, float) for v in (214, 211, 202)]) + R.normal(0, 7, (h, h, 1))).clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(w)
for _ in range(130): x, y, k = R.uniform(0, h), R.uniform(0, h), R.exponential(16) + 4; d.line([(x, y), (x + k, y + R.normal(0, .8))], fill=tuple([int(R.uniform(45, 130))] * 3), width=int(R.integers(1, 3)))
for _ in range(9): x, y, k = R.uniform(0, h), R.uniform(0, h), R.uniform(9, 20); d.polygon([(x - k, y - k * .5), (x + k, y - k * .4), (x + k * .2, y + k * .7), (x - k * .3, y + k * .6)], fill=(38, 34, 32))
sheet.paste(w.filter(ImageFilter.GaussianBlur(.7)).convert('RGBA'), (3 * N + h, N))
def flowers(cols, seed, tall):
    r = np.random.default_rng(seed); im = Image.new('RGBA', (h * 2, h * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im); S = h * 2
    for i in range(150):
        x = r.uniform(.10, .90) * S; top = S * (1 - tall * r.uniform(.35, .8)); lean = r.normal(0, S * .04); g = r.uniform(.55, 1.05); c = (int(70 * g), int(98 * g), int(38 * g), 255); d.line([(x, S), (x + lean * .4, (S + top) / 2), (x + lean, top)], fill=c, width=3)
        for _ in range(3): t = r.uniform(.15, .8); X, Y = x + lean * t, S + (top - S) * t; a = r.choice([-1, 1]) * r.uniform(16, 34); d.polygon([(X, Y), (X + a * .5, Y - 15), (X + a, Y - 8), (X + a * .5, Y + 4)], fill=c)
    for i in range(120):
        x, y = r.uniform(.10, .90) * S, S * (1 - tall * r.uniform(.45, .96)); c = np.array(cols[r.integers(len(cols))]) * r.uniform(.72, 1.08); k = r.uniform(7, 13)
        for a in np.arange(0, 6.3, .7): X, Y = x + math.cos(a) * k * .62, y + math.sin(a) * k * .46; d.ellipse([X - k * .5, Y - k * .42, X + k * .5, Y + k * .42], fill=(*[int(min(255, v * (.82 + .3 * (math.sin(a) < 0)))) for v in c], 255))
        d.ellipse([x - k * .32, y - k * .26, x + k * .32, y + k * .26], fill=(*[int(v * .55) for v in (190, 130, 40)], 255))
    return im.resize((h, h), Image.LANCZOS)
sheet.paste(flowers([(206, 120, 40), (210, 160, 52), (176, 74, 38)], 21, .8), (3 * N, N + h)); sheet.paste(flowers([(166, 78, 122), (214, 210, 202), (122, 92, 150), (172, 60, 62)], 22, .95), (3 * N + h, N + h))
# Colour spreads out under the cut edges, so they don't show dark from far away
def bleed(im):
    a = np.asarray(im).astype(float); rgb, al = a[..., :3] * (a[..., 3:] > 90), (a[..., 3] > 90).astype(float); out, have = rgb.copy(), al.copy()
    for k in (2, 5, 12, 30, 70):
        from scipy.ndimage import gaussian_filter as g
        q = np.dstack([g(rgb[..., i], k) for i in range(3)]); v = g(al, k)[..., None]; fresh = (have[..., None] < .5) & (v > .004); out = np.where(fresh, q / np.maximum(v, .004), out); have = np.maximum(have, fresh[..., 0])
    return Image.fromarray(np.dstack([out.clip(0, 255), a[..., 3]]).astype(np.uint8), 'RGBA')
done = Image.new('RGBA', sheet.size)
for i in range(8): X, Y = i % 4 * N, i // 4 * N; done.paste(bleed(sheet.crop((X, Y, X + N, Y + N))), (X, Y))
done.save(OUT / 'leaves.webp', quality=78, alpha_quality=80, method=6, exact=True)
CELL = dict(maple=(0, 0, 1), linden=(1, 0, 1), birch=(2, 0, 1), bush=(3, 0, 1), hedge=(0, 1, 1), rowan=(1, 1, 1), spruce=(2, 1, 1), cone=(2, 1, 1), bark=(3, 1, .5), white=(3.5, 1, .5), warm=(3, 1.5, .5), mixed=(3.5, 1.5, .5))
def uv(cell, a, b):
    """a across, b up, 0 to 1, inside one square of the picture."""
    x, y, k = CELL[cell]; e = .012
    if cell in ('spruce', 'cone'): x, a = 2 + .5 * (cell == 'cone'), a * .5
    return ((x + (e + a * (1 - 2 * e)) * k) / 4, (y + (e + (1 - b) * (1 - 2 * e)) * k) / 2)

# ---- shapes ----------------------------------------------------------------------------------------------------
class Plant:
    """`k` is how much of the game's tint to take: all of it for leaves, none for wood."""
    def __init__(self): self.p, self.n, self.u, self.c, self.t, self.k = [], [], [], [], [], []
    def quad(self, P, N_, U, shade, tint):
        k = len(self.p); self.p += [np.array(q, float) for q in P]; self.n += [np.array(q, float) for q in N_]; self.u += U; self.k += [tint] * 4; self.c += [(s, s, s) for s in (shade if hasattr(shade, '__len__') else [shade] * 4)]; self.t += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
    def limb(self, pts, r0, r1, n=6, cell='bark'):
        pts = [np.array(q, float) for q in pts]; rows = []
        for i, q in enumerate(pts):
            d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]; d /= np.linalg.norm(d); s = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); s /= np.linalg.norm(s); t = np.cross(d, s); r = r0 + (r1 - r0) * i / (len(pts) - 1)
            rows.append([(q + (s * math.cos(a) + t * math.sin(a)) * r, s * math.cos(a) + t * math.sin(a)) for a in np.arange(n + 1) * 2 * math.pi / n])
        for i in range(len(rows) - 1):
            for j in range(n):
                A, B, C, D = rows[i][j + 1], rows[i][j], rows[i + 1][j], rows[i + 1][j + 1]; f = lambda j_, i_: uv(cell, j_ / n, (i_ % 2)); self.quad([A[0], B[0], C[0], D[0]], [A[1], B[1], C[1], D[1]], [f(j + 1, i), f(j, i), f(j, i + 1), f(j + 1, i + 1)], .9, 0)
    def card(self, at, size, out, cell, shade=1, spin=None, tall=1, flat=.35, mid=None):
        """A square of leaves at a place, turned roughly outwards, lit as part of a round crown."""
        at = np.array(at, float); o = (np.array(out, float) / (np.linalg.norm(out) or 1) + R.normal(0, flat, 3)) * (1, .38, 1); o /= np.linalg.norm(o) or 1; s = np.cross((0, 1, 0), o); s = s / np.linalg.norm(s) if np.linalg.norm(s) > .1 else np.array([1., 0, 0]); u = np.cross(o, s); a = R.normal(0, .45) if spin is None else spin; S = s * math.cos(a) + u * math.sin(a); U = u * math.cos(a) - s * math.sin(a); h = size / 2
        P = [at + S * i * h + U * j * h * tall for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; c = np.array(mid if mid is not None else at - np.array(out), float); Ns = []
        for q in P: v = q - c; v /= np.linalg.norm(v) or 1; v = v * .8 + np.array([0, .45, 0]); Ns.append(v / np.linalg.norm(v))
        self.quad(P, Ns, [uv(cell, *q) for q in ((0, 0), (1, 0), (1, 1), (0, 1))], shade, 1)
def crown(m, cell, mid, size, count, leaf, low=.55, egg=0, seed=0, lobes=6):
    """Leaves through an egg shape, most of them near the outside, darker inside and underneath. The egg has lumps on it: no tree is a ball."""
    r = np.random.default_rng(seed); g = (1 + 5 ** .5) / 2; r2 = np.random.default_rng(seed + 400); L = r2.normal(size=(lobes, 3)) * (1, .8, 1); L /= np.linalg.norm(L, axis=1, keepdims=True); big = r2.uniform(.75, 1.25, lobes)
    for i in range(count):
        y = 1 - 2 * (i + .5) / count; a = 2 * math.pi * i / g + r.normal(0, .25); k = math.sqrt(1 - y * y); d = np.array([math.cos(a) * k, y, math.sin(a) * k]); near = ((L @ d).clip(0, 1) ** 5 * big); k2 = near.max(); f = r.uniform(.52, 1.0) ** .6 * (.66 + .46 * k2); wide = 1 + egg * (-y) * .5
        q = np.array(mid) + d * f * np.array(size) * (wide, 1, wide); m.card(q, leaf * r.uniform(.75, 1.2), d, cell, (low + (1.06 - low) * (.6 * f + .4 * (y * .5 + .5)) + .10 * (k2 - .6)) * r.uniform(.88, 1.10), mid=np.array(mid) + L[near.argmax()] * np.array(size) * .35)
def boughs(m, trunk, mid, size, count, r0, cell='bark', seed=1, lift=.5):
    r = np.random.default_rng(seed)
    for i in range(count):
        a = i * 2.4 + r.normal(0, .3); f = (i + .5) / count; s = np.array([0, trunk[0] + (trunk[1] - trunk[0]) * f, 0]); e = np.array(mid) + np.array([math.cos(a) * size[0] * .78, (f - .5) * size[1] * 1.1, math.sin(a) * size[2] * .78]); k = (s + e) / 2 - np.array([0, lift * .35 * size[0] * .3, 0]); m.limb([s, k, e], r0 * (1 - f * .5), r0 * .22, 4, cell)
made = {}
def tree(name, height, cell, trunk, mid, size, leaves, leaf, far_leaf, wood='bark', bough=9, egg=0, low=.40, stems=1, seed=0, bare=0):
    m = Plant(); f = Plant(); r = np.random.default_rng(seed + 50)
    for i in range(stems):
        a = i * 2.3; o = .16 * (stems > 1); e = np.array([math.cos(a) * o * 6, 0, math.sin(a) * o * 6]) * (stems > 1); q = [np.array([math.cos(a) * o, -.25, math.sin(a) * o]), np.array([r.normal(0, .04) + math.cos(a) * o * 1.2, mid[1] * .45, r.normal(0, .04) + math.sin(a) * o * 1.2]), np.array([r.normal(0, .08), mid[1], r.normal(0, .08)]) + e, np.array([0, mid[1] + size[1] * .72, 0]) + e * 1.3]
        m.limb([q[0], q[0] * [1, 0, 1] + [0, .25, 0], *q[1:]], trunk * 1.35 if stems == 1 else trunk * .8, trunk * .16, 8 if stems == 1 else 5, wood); f.limb([q[0], q[2], q[3]], trunk * 1.1, trunk * .2, 4, wood)
    boughs(m, (mid[1] - size[1] * .75, mid[1] + size[1] * .45), mid, size, bough, trunk * .42, wood, seed); crown(m, cell, mid, size, leaves, leaf, low, egg, seed); crown(f, cell, mid, np.array(size) * .80, max(9, leaves // 9), far_leaf, low + .06, egg, seed + 9); made[name] = m; made[name + '-far'] = f
tree('maple', 8.5, 'maple', .17, (0, 5.6, 0), (2.9, 2.9, 2.9), 120, 1.75, 3.0, egg=.1, seed=1)
tree('linden', 10.5, 'linden', .20, (0, 6.5, 0), (2.9, 4.0, 2.9), 150, 1.75, 3.3, egg=.45, seed=2)
tree('birch', 12, 'birch', .13, (0, 7.6, 0), (2.1, 4.5, 2.1), 130, 1.45, 2.7, wood='white', bough=12, egg=.5, low=.55, seed=3)
tree('poplar', 17, 'birch', .26, (0, 9.6, 0), (1.9, 7.4, 1.9), 170, 1.8, 3.2, bough=16, egg=.25, low=.42, seed=4)
tree('rowan', 5.2, 'rowan', .09, (0, 3.7, 0), (1.7, 1.7, 1.7), 62, 1.25, 2.1, bough=7, seed=5)
tree('apple', 4, 'linden', .12, (0, 2.6, 0), (2.0, 1.35, 2.0), 62, 1.2, 2.1, bough=7, egg=-.1, stems=2, seed=6)
def spruce(name, H, rows, each, far=False):
    m = Plant(); m.limb([(0, -.2, 0), (0, H * .5, 0), (0, H * .97, 0)], .17, .02, 4 if far else 6)
    for i in range(3): a = i * math.pi / 3; d = np.array([math.cos(a), 0, math.sin(a)]) * 1.75; m.quad([-d + [0, .5, 0], d + [0, .5, 0], d + [0, H + .1, 0], -d + [0, H + .1, 0]], [(-d[0] * .6, .5, -d[2] * .6), (d[0] * .6, .5, d[2] * .6), (0, 1, 0), (0, 1, 0)], [uv('cone', *q) for q in ((0, 0), (1, 0), (1, 1), (0, 1))], [.5, .5, .95, .95], .35)
    for i in range(rows):
        t = (i + .5) / rows; y = .55 + t ** .92 * (H - .9); l = (1 - t) * 2.15 + .22
        for j in range(each):
            a = j * 2 * math.pi / each + i * 1.1 + R.normal(0, .15); L = l * R.uniform(.82, 1.12); d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]); w = L * (.62 if not far else .9); drop = -.52 + t * .55; A, B = np.array([0, y + .1, 0]), np.array([0, y + drop * L, 0]) + d * L
            n = lambda q: (lambda v: v / np.linalg.norm(v))(np.array([q[0], .5 * l, q[2]])); P = [A - s * w * .5, A + s * w * .5, B + s * w * .5 - [0, w * .22, 0], B - s * w * .5 - [0, w * .22, 0]]; m.quad(P, [n(A + d * .2)] * 2 + [n(B)] * 2, [uv('spruce', 0, 1), uv('spruce', 1, 1), uv('spruce', 1, 0), uv('spruce', 0, 0)], [.45, .45, 1.1, 1.1], .35)
    m.card((0, H - .25, 0), .8, (1, 0, 0), 'spruce', .95, math.pi * 0, 1.2, .01); made[name] = m
spruce('spruce', 9.5, 15, 8); spruce('spruce-far', 9.5, 7, 5, True)
def bush(name, cell, mid, size, leaves, leaf, stems, far_leaf, low=.42, seed=0):
    m, f = Plant(), Plant(); r = np.random.default_rng(seed)
    for i in range(stems): a = i * 2.4; e = np.array(mid) + np.array([math.cos(a) * size[0] * .6, size[1] * .3, math.sin(a) * size[2] * .6]); m.limb([(math.cos(a) * .1, -.1, math.sin(a) * .1), e * [.5, .6, .5], e], .028, .012, 3)
    crown(m, cell, mid, size, leaves, leaf, low, -.15, seed); crown(f, cell, mid, np.array(size) * .85, max(5, leaves // 6), far_leaf, low + .05, -.1, seed + 3); made[name] = m; made[name + '-far'] = f
bush('lilac', 'bush', (0, 1.45, 0), (1.25, 1.25, 1.25), 46, 1.05, 6, 1.7, seed=7); bush('shrub', 'bush', (0, .52, 0), (.66, .48, .66), 20, .68, 4, 1.05, seed=8); bush('barberry', 'rowan', (0, .6, 0), (.68, .56, .68), 20, .7, 4, 1.1, seed=9)
def hedge(name, far=False):
    """A metre of it, along X, 0.9 high and 0.7 deep. A dark middle stops you seeing through."""
    m = Plant(); H, D = .84, .30
    for z, n in ((D * .72, 1), (-D * .72, -1)): m.quad([(-.5 * n, -.1, z), (.5 * n, -.1, z), (.5 * n, H * .88, z), (-.5 * n, H * .88, z)], [(0, .2, n)] * 4, [uv('hedge', .2, .2), uv('hedge', .8, .2), uv('hedge', .8, .7), uv('hedge', .2, .7)], .42, 1)
    for z, n in ((D, 1), (-D, -1)):
        for i in range(1 if far else 3):
            x = 0 if far else (i - 1) * .34; w = 1.16 if far else .62
            P = [np.array([x - n * w / 2, -.06, z]), np.array([x + n * w / 2, -.06, z + n * R.uniform(0, .05)]), np.array([x + n * w / 2, H + .07, z - n * .05]), np.array([x - n * w / 2, H + .07, z - n * .03])]; a = R.uniform(0, .3); m.quad(P, [(0, .25, n), (0, .25, n), (0, .8, n * .8), (0, .8, n * .8)], [uv('hedge', a, .24), uv('hedge', a + .6, .24), uv('hedge', a + .6, .98), uv('hedge', a, .98)], [.58, .58, 1, 1], 1)
    for i in range(1 if far else 2): x = 0 if far else (i - .5) * .5; w = 1.16 if far else .74; a = R.uniform(0, .3); m.quad([(x - w / 2, H, D + .05), (x + w / 2, H + .02, D + .05), (x + w / 2, H, -D - .05), (x - w / 2, H + .03, -D - .05)], [(0, 1, .2)] * 2 + [(0, 1, -.2)] * 2, [uv('hedge', a, .2), uv('hedge', a + .6, .2), uv('hedge', a + .6, .8), uv('hedge', a, .8)], 1.08, 1)
    for x in ((-.5, .5) if not far else ()): s = 1 if x > 0 else -1; m.quad([(x, -.05, s * D), (x, -.05, -s * D), (x, H, -s * D), (x, H, s * D)], [(s, .3, 0)] * 4, [uv('hedge', .1, .1), uv('hedge', .6, .1), uv('hedge', .6, .9), uv('hedge', .1, .9)], .85, 1)
    made[name] = m
hedge('hedge'); hedge('hedge-far', True)
def clump(name, cell, size, n=3):
    m = Plant()
    for i in range(n): a = i * math.pi / n + .2; d = np.array([math.cos(a), 0, math.sin(a)]) * size / 2; m.quad([-d + [0, -.03, 0], d + [0, -.03, 0], d + [0, size * .8, 0], -d + [0, size * .8, 0]], [(0, 1, 0)] * 4, [uv(cell, 0, 0), uv(cell, 1, 0), uv(cell, 1, 1), uv(cell, 0, 1)], [.55, .55, 1.05, 1.05], .0)
    made[name] = m
clump('warm', 'warm', .62); clump('mixed', 'mixed', .74)
M.write(OUT, 'plants', made, linear=True)
if len(sys.argv) > 1: M.look(made, done, sys.argv[1], ['maple', 'linden', 'birch', 'poplar', 'spruce', 'rowan', 'apple', 'lilac', 'shrub', 'barberry', 'hedge', 'warm', 'mixed', 'linden-far', 'birch-far', 'hedge-far'])
