"""What runs on the rails: a passenger coach, one half of an electric locomotive, an open wagon, a van and a tank wagon.

    python3 tools/rolling.py [sheet.jpg]        writes rail/*.z and rail/*.webp

All of it is made here from nothing: the shapes, and the paint. Sizes are those of ordinary Soviet-gauge stock. No real
running number, railway badge or maker's plate is on any of it. X across, Y up from the top of the rail, Z along, metres.
"""
import gzip, math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
sys.path.insert(0, str(Path(__file__).resolve().parent / 'people'))
from pack import pack, q16, n8
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'rail'; OUT.mkdir(exist_ok=True); R = np.random.default_rng(1435)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

# ---- shapes -------------------------------------------------------------------------------------------------------
class Mesh:
    def __init__(self): self.p, self.n, self.u, self.c, self.t = [], [], [], [], []
    def quad(self, a, b, c, d, uv=None, col=(1, 1, 1), normals=None):      # anticlockwise from outside
        P = [np.array(q, float) for q in (a, b, c, d)]; n = np.cross(P[1] - P[0], P[2] - P[0]); n = n if np.linalg.norm(n) > 1e-9 else np.cross(P[2] - P[0], P[3] - P[0]); n = n / (np.linalg.norm(n) or 1); k = len(self.p)
        for i, q in enumerate(P): self.p.append(q); self.n.append(n if normals is None else np.array(normals[i], float)); self.u.append(uv[i] if uv else NOISE(q, n)); self.c.append(col if not isinstance(col[0], (tuple, list)) else col[i])
        self.t += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
    def box(self, x, y, z, w, h, d, col=(1, 1, 1), skip='', uv=None):      # middle and size
        X, Y, Z = (x - w / 2, x + w / 2), (y - h / 2, y + h / 2), (z - d / 2, z + d / 2)
        F = {'r': [(1, 0, 1), (1, 0, 0), (1, 1, 0), (1, 1, 1)], 'l': [(0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)], 'u': [(0, 1, 1), (1, 1, 1), (1, 1, 0), (0, 1, 0)], 'd': [(0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)], 'f': [(0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)], 'b': [(1, 0, 0), (0, 0, 0), (0, 1, 0), (1, 1, 0)]}
        for k, f in F.items():
            if k not in skip: self.quad(*[(X[i], Y[j], Z[m]) for i, j, m in f], col=col, uv=uv)
    def tube(self, a, b, r, col=(1, 1, 1), n=8, ends=True, r2=None):       # a round bar from a to b
        a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a); s = np.cross(d, (0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0)); s /= np.linalg.norm(s); t = np.cross(d, s); r2 = r if r2 is None else r2
        for i in range(n):
            v = [s * math.cos(q) + t * math.sin(q) for q in (i * 2 * math.pi / n, (i + 1) * 2 * math.pi / n)]
            self.quad(a + v[1] * r, a + v[0] * r, b + v[0] * r2, b + v[1] * r2, col=col, normals=[v[1], v[0], v[0], v[1]])
            if ends: self.quad(a, a + v[0] * r, a + v[1] * r, a, col=col); self.quad(b, b + v[1] * r2, b + v[0] * r2, b, col=col)
    def skin(self, rows, uv, col=(1, 1, 1), close=False):                  # a surface through rows of points, lit smoothly
        G = np.array(rows, float); du = np.gradient(G, axis=0); dv = np.gradient(G, axis=1); N = np.cross(dv, du); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9
        for i in range(G.shape[0] - 1):
            for j in range(G.shape[1] - 1): k = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]; self.quad(*[G[q] for q in k], uv=[uv[a][b] for a, b in k], col=col, normals=[N[q] for q in k])
    def wall(self, side, x, y0, y1, z0, z1, holes, map, depth=.05, col=(1, 1, 1), pane=None):   # a flat side with windows let into it
        zs = sorted({z0, z1, *[q for h in holes for q in h[:2]]}); ys = sorted({y0, y1, *[q for h in holes for q in h[2:4]]}); P = lambda y, z, d=0: (side * (x - d), y, z); turn = lambda q: q if side < 0 else q[::-1]
        for a, b in zip(zs, zs[1:]):
            for c, d in zip(ys, ys[1:]):
                if any(h[0] <= a and b <= h[1] and h[2] <= c and d <= h[3] for h in holes): continue
                q = turn([(c, a), (c, b), (d, b), (d, a)]); self.quad(*[P(*k) for k in q], uv=[map(*k) for k in q], col=col)
        for h in holes:
            a, b, c, d = h[:4]; C = [(c, a), (c, b), (d, b), (d, a)]
            for i in range(4): p, q = C[i], C[(i + 1) % 4]; e = [P(*p), P(*q), P(*q, depth), P(*p, depth)]; self.quad(*(e if side < 0 else e[::-1]), col=(.20, .20, .21))
            if pane: q = turn(C); U = h[4]; u = {C[0]: (U[0], U[3]), C[1]: (U[2], U[3]), C[2]: (U[2], U[1]), C[3]: (U[0], U[1])}; pane.quad(*[P(*k, depth) for k in q], uv=[u[k] for k in q])
NOISE = lambda p, n: PLAIN(p, n)
def write(name, parts, **head):
    arrays, meta = {}, {}
    for k, m in parts.items():
        p = np.array(m.p); q, lo, size = q16(p); arrays[k + '.pos'] = np.column_stack([q, np.zeros(len(q), np.uint16)]).astype(np.uint16); arrays[k + '.nor'] = n8(np.array(m.n)); arrays[k + '.uv'] = np.round(np.clip(np.array(m.u), 0, 1) * 65535).astype(np.uint16); arrays[k + '.col'] = np.round(np.clip(np.array(m.c), 0, 1) ** (1 / 2.2) * 255).astype(np.uint8); arrays[k + '.tri'] = np.array(m.t, np.uint16 if len(p) < 65536 else np.uint32).ravel(); meta[k] = dict(lo=lo, size=size)
    f = OUT / (name + '.bin'); pack(f, dict(parts=meta, **head), arrays); raw = f.read_bytes(); f.unlink(); (OUT / (name + '.z')).write_bytes(gzip.compress(squeezed(raw), 9, mtime=0)); print(name, {k: len(m.t) for k, m in parts.items()}, (OUT / (name + '.z')).stat().st_size // 1024, 'KB')
def squeezed(raw):
    """Each column as steps from the number before, a byte at a time: what src/people.js unpack() undoes."""
    import json, struct
    n = struct.unpack('<I', raw[:4])[0]; h = json.loads(raw[4:4 + n]); body = raw[4 + n:]; out = [raw[:4 + n], struct.pack('<I', len(body))]
    for t, at, count, wide in sorted(h['arrays'].values(), key=lambda a: a[1]):
        v = np.frombuffer(body, t, count, at); w = wide if wide and count % wide == 0 else 1; b = v.dtype.itemsize; U = {1: np.uint8, 2: np.uint16, 4: np.uint32}[b]; M = v.view(U).reshape(-1, w).T.copy()
        if t != 'float32': M[:, 1:] = np.diff(M.astype(np.int64), axis=1).astype(U)
        q = M.ravel(); out += [((q >> (8 * k)) & 255).astype(np.uint8).tobytes() for k in range(b)]
    return b''.join(out)
DARK, IRON, STEEL = (.055, .053, .050), (.10, .092, .084), (.35, .34, .33)
def bogie(m, z, base=1.85, r=.475, wide=1.0):
    for e in (-1, 1):
        a = z + e * base / 2; m.tube((-1.05, r, a), (1.05, r, a), .085, DARK, 6, False)
        for s in (-1, 1): x = s * .79; m.tube((x - .065, r, a), (x + .065, r, a), r, IRON, 18); m.tube((x + s * .066, r, a), (x + s * .075, r, a), r * .78, DARK, 16); m.tube((s * .66, r, a), (s * .72, r, a), r + .028, STEEL, 18); m.box(s * 1.06, r, a, .22, .30, .34, DARK); m.tube((s * 1.17, r, a), (s * 1.20, r, a), .12, IRON, 8)
    for s in (-1, 1):
        x = s * 1.05; m.box(x, r + .22, z, .16, .17, base + .62, DARK); m.box(x, r - .02, z, .15, .30, base * .40, DARK)
        for e in (-1, 1): m.quad(*[(x + s * .081, y, z + e * k) for y, k in ((r + .14, base * .36), (r + .14, base * .20), (r - .16, base * .14), (r - .16, base * .20))][::-(s * e) or 1], col=DARK)
        for k in (-.2, 0, .2): m.tube((x, r - .12, z + k), (x, r + .28, z + k), .075, IRON, 7, False)
    m.box(0, r + .18, z, 2.0 * wide, .18, .42, DARK)
def coupler(m, z, s):
    m.box(0, 1.03, z + s * .25, .24, .26, .62, DARK); m.box(.05, 1.05, z + s * .60, .36, .30, .22, IRON); m.box(-.12, 1.05, z + s * .74, .13, .26, .16, IRON)
    m.tube((.42, 1.0, z), (.36, .62, z + s * .42), .026, DARK, 5, False)

# ---- paint ---------------------------------------------------------------------------------------------------------
def noise(h, w, cells, octaves=5):
    from scipy.ndimage import zoom
    out = np.zeros((h, w)); amp = 1
    for o in range(octaves):
        a, b = max(2, round(cells * h / w)) * 2 ** o, max(2, cells) * 2 ** o
        if a > h or b > w: break
        g = R.normal(size=(a + 3, b + 3)); z = zoom(g, (h / a, w / b), order=3)[:h, :w]; out += amp * z; amp *= .55
    return out / np.abs(out).max()
def streaks(h, w): return np.clip(np.cumsum(R.normal(size=(h, w)) * .0, 0) + np.repeat(noise(1 * 4, w, w // 7, 3)[:1], h, 0) * np.linspace(.2, 1, h)[:, None], -1, 1)
def relief(h, k=1.): gx = np.gradient(h, axis=1) * k; gy = np.gradient(h, axis=0) * k; n = np.dstack([-gx, gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return (n * 127.5 + 127.5).clip(0, 255).astype(np.uint8)
def grime(a, low=.5, rust=.25, top=.15):
    """Road dirt from the bottom, soot from the top, rain streaks and a little rust."""
    h, w = a.shape[:2]; y = np.linspace(0, 1, h)[:, None]; n = noise(h, w, 9); s = streaks(h, w); f = noise(h, w, 60, 3); d = np.clip((y - .62) * 2.2 + n * .28, 0, 1) * low + np.clip((.10 - y) * 7 + n * .3, 0, 1) * top + np.clip(s * .5 - .12, 0, 1) * .35; a = a + (np.array([88, 78, 66.]) - a) * np.clip(d, 0, .85)[..., None]
    r = np.clip((noise(h, w, 26) - .46) * 8, 0, 1) * rust; a = a + (np.array([104, 58, 36.]) - a) * r[..., None]; return a * (1 + .035 * f + .03 * R.normal(size=(h, w)))[..., None]
def save(name, a, normal): a = a.clip(0, 255).astype(np.uint8); Image.fromarray(a).save(OUT / f'{name}-c.webp', quality=80, method=6); Image.fromarray(normal).save(OUT / f'{name}-n.webp', quality=80, method=6); SHEET.append((name, a, normal))
SHEET = []
class Sheet:
    def __init__(self, W, H): self.W, self.H = W, H; self.a = np.full((H, W, 3), 128.); self.h = np.zeros((H, W)); self.hot = {}
    def put(self, name, x, y, a, h=None): q = a.shape; self.a[y:y + q[0], x:x + q[1]] = a[..., :3]; self.hot[name] = (x, y, q[1], q[0]); self.h[y:y + q[0], x:x + q[1]] = 0 if h is None else h
    def uv(self, name, u, v): x, y, w, h = self.hot[name]; return ((x + .5 + np.clip(u, 0, 1) * (w - 1)) / self.W, (y + .5 + np.clip(v, 0, 1) * (h - 1)) / self.H)
    def rect(self, name, a=0, b=0, c=1, d=1): return (*self.uv(name, a, b), *self.uv(name, c, d))
def paper(w, h, col): im = Image.new('RGB', (w, h), col); return im, ImageDraw.Draw(im)
def plain(s, name):
    """Where a bare bit of metal gets its picture from: its own flat size, laid on a patch of worn paint."""
    def f(p, n):
        a = np.abs(n); u, v = (p[2], p[1]) if a[0] >= max(a[1], a[2]) else (p[0], p[2]) if a[1] >= a[2] else (p[0], p[1]); return s.uv(name, .5 + .45 * math.sin(u * .9), .5 + .45 * math.sin(v * .9 + .4))
    return f

def coach():
    global PLAIN
    s = Sheet(2048, 1024); PX = 2048 / 12.0; H = int(2.42 * PX); im, d = paper(2048, H, '#2f679b'); Y = lambda y: (3.47 - y) * PX; X = lambda z: z * PX       # z from the end of the coach to the middle
    d.rectangle([0, Y(3.47), 2048, Y(3.36)], fill='#e6e7e2'); d.rectangle([0, Y(3.36), 2048, Y(2.14)], fill='#e9e9e4'); d.rectangle([0, Y(2.14), 2048, Y(2.02)], fill='#1d3f63'); d.rectangle([0, Y(1.30), 2048, Y(1.05)], fill='#274f78')
    h = np.zeros((H, 2048)); yy = np.arange(H); D = ImageDraw.Draw; hi = Image.new('L', (2048, H), 128); hd = D(hi)
    for y in np.arange(1.34, 2.0, .088): hd.rectangle([X(1.55), Y(y + .030), 2048, Y(y - .002)], fill=190)                       # the ribs along the lower side
    WIN = [(z - .60, z + .60, 2.20, 3.15) for z in (3.75, 5.60, 7.45, 9.30, 11.15)] + [(2.02, 2.56, 2.45, 3.12)]; DOOR = (.42, 1.20, 1.22, 3.25)
    for a, b, c, e in WIN: d.rounded_rectangle([X(a) - 13, Y(e) - 13, X(b) + 13, Y(c) + 13], 16, fill='#2b2d2f'); hd.rounded_rectangle([X(a) - 13, Y(e) - 13, X(b) + 13, Y(c) + 13], 16, fill=170)
    a, b, c, e = DOOR; d.rectangle([X(a) - 9, Y(e) - 9, X(b) + 9, Y(c) + 9], fill='#1b2f45'); d.rectangle([X(a), Y(e), X(b), Y(c)], fill='#2b5f92'); hd.rectangle([X(a), Y(e), X(b), Y(c)], fill=92); d.rounded_rectangle([X(a) + 24, Y(3.08), X(b) - 24, Y(2.30)], 10, fill='#1c2226'); d.rounded_rectangle([X(a) + 31, Y(3.08) + 7, X(b) - 31, Y(2.30) - 7], 8, fill='#57666b')
    for z in (a - .10, b + .10): d.line([X(z), Y(1.35), X(z), Y(2.55)], fill='#d9dad4', width=7); hd.line([X(z), Y(1.35), X(z), Y(2.55)], fill=220, width=7)
    d.rectangle([X(b) - 20, Y(2.05), X(b) - 8, Y(1.86)], fill='#d9dad4')
    for z in (1.55, 2.95, 12 - .01): d.line([X(z), 0, X(z), H], fill='#00000030', width=3); hd.line([X(z), 0, X(z), H], fill=96, width=3)
    for z in np.arange(.06, 12, .165): [d.ellipse([X(z) - 2, Y(y) - 2, X(z) + 2, Y(y) + 2], fill='#4b6f92') for y in (1.33,)]
    s.put('side', 0, 0, grime(np.asarray(im, float), .62, .10, .2), np.asarray(hi.filter(ImageFilter.GaussianBlur(1.6)), float) / 128 * 5.)
    im, d = paper(560, 580, '#2c6194'); d.rectangle([0, 0, 560, 150], fill='#d7d8d3'); d.rectangle([165, 120, 395, 560], fill='#15181b'); d.rounded_rectangle([200, 150, 360, 560], 8, fill='#2a5780'); d.rounded_rectangle([225, 180, 335, 330], 8, fill='#5d6b70'); d.rectangle([40, 380, 100, 410], fill='#c9cac4'); s.put('end', 0, 430, grime(np.asarray(im, float), .8, .22, .4))
    g = np.full((580, 560, 3), 0.) + np.array([150, 153, 152.]); hh = np.zeros((580, 560)); hh[:, ::70] = -3; hh = np.asarray(Image.fromarray(((hh + 4) * 30).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)), float) / 30; s.put('roof', 580, 430, grime(g, .1, .30, .5), hh)
    s.put('bare', 1160, 430, grime(np.full((270, 270, 3), 205.), .5, .2, .2))
    # behind the glass: a net curtain, drawn back, and the dark of the compartment
    for i in range(3):
        im, d = paper(250, 198, '#20272b'); d.rectangle([0, 96, 250, 198], fill='#171c1f')
        for k in range(0, 250, 9):
            if i == 2 or k < (78 if i else 110) or k > 250 - (96 if i else 60): d.rectangle([k, 0, k + 8, 166 + (k * 7 % 5)], fill=('#c9c6b8', '#b7b3a4', '#d3d0c4')[k // 9 % 3])
        d.rectangle([122, 0, 128, 198], fill='#3a3f42'); d.line([0, 60, 250, 60], fill='#3a3f42', width=5); s.put(f'pane{i}', 1160 + i * 262, 715, np.asarray(im.filter(ImageFilter.GaussianBlur(.8)), float))
    s.put('frost', 1160, 925, np.full((90, 130, 3), 152.)); save('coach', s.a, relief(s.h, .55)); PLAIN = plain(s, 'bare')
    m, g = Mesh(), Mesh(); HL = 11.98
    for side in (-1, 1):
        for end in (-1, 1):
            f = lambda y, z: s.uv('side', (HL - abs(z)) / 12.0, (3.47 - y) / 2.42); hs = []
            for i, (a, b, c, e) in enumerate(WIN): U = s.rect('frost') if i == 5 else s.rect(f'pane{(i * 2 + (side > 0) + end) % 3}'); z = sorted((end * (HL - a), end * (HL - b))); hs.append((z[0], z[1], c, e, U))
            m.wall(side, 1.552, 1.05, 3.30, *sorted((0, end * HL)), hs, f, .055, pane=g)
    prof = [(1.552, 3.30), (1.548, 3.44), (1.50, 3.66), (1.38, 3.86), (1.16, 4.04), (.84, 4.17), (.44, 4.25), (0, 4.28)]; prof += [(-x, y) for x, y in prof[-2::-1]]; zs = [-HL, -HL + .18, -HL + .6, -HL + 1.3, *np.linspace(-9, 9, 5), HL - 1.3, HL - .6, HL - .18, HL]; drop = {0: .34, 1: .20, 2: .07, 3: 0}
    rows, uv = [], []
    for i, z in enumerate(zs): k = drop.get(min(i, len(zs) - 1 - i), 0); rows.append([(x, 3.30 + (y - 3.30) * (1 - k), z) for x, y in prof]); uv.append([s.uv('roof', (z + HL) / 24 * 3 % 1 if 0 else .5 + .48 * math.sin(z * .6), j / (len(prof) - 1)) for j in range(len(prof))])
    m.skin(rows, uv, (.44, .45, .47))
    for e in (-1, 1):
        q = [(e * -1.552, 1.05), (e * 1.552, 1.05)]; pts = [(x, 3.30 + (y - 3.30) * .66) for x, y in prof]; c = (0, 2.4); ring = [(-1.552, 1.05), (1.552, 1.05), *pts]; U = lambda x, y: s.uv('end', .5 + x * e / 3.2, (4.1 - y) / 3.1)
        for a, b in zip(ring, ring[1:] + ring[:1]): t = [c, a, b] if e > 0 else [c, b, a]; m.quad(*[(x, y, e * HL) for x, y in (*t, t[0])], uv=[U(*k) for k in (*t, t[0])])
        for x in (-.60, .60): m.box(x, 2.35, e * (HL + .17), .16, 2.30, .34, (.03, .03, .032))
        m.box(0, 3.45, e * (HL + .17), 1.36, .16, .34, (.03, .03, .032)); m.box(0, 1.22, e * (HL + .17), 1.3, .10, .34, DARK)
        for x in (-1.28, 1.28): m.tube((x, 1.35, e * HL), (x, 1.35, e * (HL + .06)), .085, (.45, .02, .015), 10); m.box(x * 1.02, 2.6, e * (HL + .05), .04, 1.7, .04, STEEL)
        coupler(m, e * (HL - .05), e)
        for x in (-1, 1): m.box(x * 1.32, .82, e * (HL - .81), .34, .04, .72, IRON); m.box(x * 1.36, .52, e * (HL - .81), .30, .04, .68, IRON); [m.box(x * 1.36, .76, e * (HL - .81 + k), .26, .52, .03, IRON) for k in (-.34, .34)]
        bogie(m, e * 8.5, 2.4)
    for x in (-1, 1): m.box(x * 1.48, .98, 0, .12, .16, 23.8, DARK)
    m.box(0, .96, 0, 2.5, .12, 23.6, DARK, 'u')
    for x, z, w, h, d in ((.95, -2.6, .8, .62, 2.5), (-.95, -3.1, .75, .58, 1.6), (.9, 2.4, .9, .55, 1.3), (-.98, 2.8, .7, .66, 2.2), (-.7, .2, .6, .4, 1.1)): m.box(x, .90 - h / 2, z, w, h, d, IRON); m.box(x + math.copysign(w / 2 + .01, x), .90 - h / 2, z, .02, h * .8, d * .9, DARK)
    for z in (-10.2, -6.6, -2.2, 2.2, 6.6, 10.2): m.box(0, 4.30, z, .5, .14, .62, (.5, .5, .5))
    for x in (-1.25, 1.25): m.tube((x, 1.0 - .24, -7), (x, 1.0 - .24, 7), .03, DARK, 5, False)
    far = Mesh()
    for side in (-1, 1):
        for end in (-1, 1): far.wall(side, 1.552, 1.05, 3.30, *sorted((0, end * HL)), [], lambda y, z: s.uv('side', (HL - abs(z)) / 12.0, (3.47 - y) / 2.42)); z = [end * (HL - 2), end * (HL - 11.8)]; far.quad(*[(side * 1.56, y, q) for y, q in (((2.22, min(z)), (2.22, max(z)), (3.13, max(z)), (3.13, min(z))) if side < 0 else ((2.22, max(z)), (2.22, min(z)), (3.13, min(z)), (3.13, max(z))))], uv=None, col=(1, 1, 1)) if 0 else None
    far.skin([[(x, 3.30 + (y - 3.3), z) for x, y in prof[::2] + ([prof[-1]] if len(prof) % 2 == 0 else [])] for z in (-HL, HL)], [[s.uv('roof', .2 + .6 * i, j / 8) for j in range(len(prof[::2]))] for i in (0, 1)], (.44, .45, .47))
    for e in (-1, 1): q = [(-1.552, 1.05), (1.552, 1.05), (1.2, 4.05), (-1.2, 4.05)]; q = q if e > 0 else q[::-1]; far.quad(*[(x, y, e * HL) for x, y in q], uv=[s.uv('end', .5 + x * e / 3.2, (4.1 - y) / 3.1) for x, y in q]); far.box(0, .5, e * 8.5, 2.1, .75, 3.3, DARK)
    far.box(0, .78, 0, 2.3, .5, 7.5, DARK); write('coach', {'body': m, 'glass': g, 'body~': far}, L=24.54)

def loco():
    global PLAIN
    s = Sheet(2048, 1024); L0, L1 = -7.72, 6.92; PX = 2048 / (L1 - L0); H = int(2.55 * PX); im, d = paper(2048, H, '#2d5a3c'); X = lambda z: (z - L0) * PX; Y = lambda y: (3.55 - y) * PX; hi = Image.new('L', (2048, H), 128); hd = ImageDraw.Draw(hi)
    d.rectangle([0, Y(1.98), 2048, Y(1.80)], fill='#d8c96a'); d.rectangle([0, Y(1.28), 2048, Y(1.0)], fill='#8a2a22'); d.rectangle([0, Y(3.55), 2048, Y(3.42)], fill='#244a31')
    for z in np.arange(-6.9, 5, 1.95):                                                                                              # louvres
        a, b = z - .62, z + .62; d.rectangle([X(a), Y(3.34), X(b), Y(2.52)], fill='#1f3f2a'); hd.rectangle([X(a), Y(3.34), X(b), Y(2.52)], fill=116)
        for y in np.arange(2.56, 3.32, .066): d.line([X(a) + 5, Y(y), X(b) - 5, Y(y)], fill='#3c6e4c', width=4); hd.line([X(a) + 5, Y(y), X(b) - 5, Y(y)], fill=205, width=5)
    for z in np.arange(-5.92, 4.5, 1.95): d.ellipse([X(z) - 32, Y(2.9) - 32, X(z) + 32, Y(2.9) + 32], fill='#8f938c'); d.ellipse([X(z) - 25, Y(2.9) - 25, X(z) + 25, Y(2.9) + 25], fill='#22282a')
    for z in np.arange(L0 + .5, 5.2, .975): hd.line([X(z), 0, X(z), H], fill=104, width=3); d.line([X(z), 0, X(z), H], fill='#25492f', width=2)
    a, b = 5.02, 5.72; d.rectangle([X(a) - 6, Y(3.28), X(b) + 6, Y(1.22)], fill='#1c3826'); d.rectangle([X(a), Y(3.25), X(b), Y(1.25)], fill='#2f5e3f'); d.rounded_rectangle([X(a) + 16, Y(3.12), X(b) - 16, Y(2.48)], 8, fill='#22282a'); hd.rectangle([X(a), Y(3.25), X(b), Y(1.25)], fill=100)
    for z in (a - .1, b + .1): d.line([X(z), Y(1.3), X(z), Y(2.75)], fill='#d9dad4', width=6)
    s.put('side', 0, 0, grime(np.asarray(im, float), .8, .16, .5), np.asarray(hi.filter(ImageFilter.GaussianBlur(1.5)), float) / 128 * 5.)
    im, d = paper(640, 560, '#2d5a3c'); y = lambda v: (3.95 - v) * 560 / 2.95; d.rectangle([0, y(1.98), 640, y(1.80)], fill='#d8c96a'); d.polygon([(0, y(1.80)), (320, y(1.45)), (640, y(1.80)), (640, y(1.0)), (0, y(1.0))], fill='#8a2a22'); d.rectangle([250, y(1.76), 390, y(1.56)], fill='#e8e4d4'); d.text((262, y(1.75)), '0871', font=ImageFont.truetype(FONT, 42), fill='#222'); s.put('face', 0, 380, grime(np.asarray(im, float), .7, .15, .3))
    s.put('bare', 660, 380, grime(np.full((300, 300, 3), 205.), .5, .25, .2)); im, d = paper(300, 200, '#1d2427'); d.polygon([(0, 0), (160, 0), (60, 200), (0, 200)], fill='#39474d'); d.rectangle([0, 150, 300, 200], fill='#12171a'); s.put('pane', 980, 380, np.asarray(im.filter(ImageFilter.GaussianBlur(3)), float)); s.put('hot', 1300, 380, np.full((60, 60, 3), 250.))
    save('loco', s.a, relief(s.h, .5)); PLAIN = plain(s, 'bare'); GREEN = (.045, .13, .065)
    m, g = Mesh(), Mesh(); f = lambda yy, z: s.uv('side', (z - L0) / (L1 - L0), (3.55 - yy) / 2.55)
    for side in (-1, 1): m.wall(side, 1.58, 1.0, 3.42, L0, L1 - .35, [(5.98, 6.44, 2.36, 3.08, s.rect('pane'))], f, .05, pane=g)
    prof = [(1.58, 3.42), (1.55, 3.58), (1.42, 3.74), (1.15, 3.84), (.6, 3.90), (0, 3.92)]; prof += [(-x, q) for x, q in prof[-2::-1]]; m.skin([[(x, q, z) for x, q in prof] for z in (L0, -3, 2, L1 - .35)], [[s.uv('bare', .1 + i * .25, j / 11) for j in range(len(prof))] for i in range(4)], (.16, .18, .17))
    # the cab: each level is an outline across the nose, and the windscreens are let into it
    lev = [(1.0, 0), (1.98, 0), (2.12, -.03), (3.14, -.36), (3.42, -.45), (3.66, -.62), (3.86, -1.0)]; xs = (-1.58, -1.24, -.07, .07, 1.24, 1.58)
    def ring(i): yy, o = lev[i]; k = 1 if i < 5 else (.97, .80)[i - 5]; return [(x * k, yy, L1 + o - (.35 if abs(x) > 1.5 else 0) + (.05 if abs(x) < .1 else 0)) for x in xs]
    U = lambda p: s.uv('face', .5 + p[0] / 3.3, (3.95 - p[1]) / 2.95)
    for i in range(len(lev) - 1):
        a, b = ring(i), ring(i + 1)
        for j in range(5):
            q = [a[j], a[j + 1], b[j + 1], b[j]]
            if i == 2 and j in (1, 3):
                v = [np.array(k, float) for k in q]; c = sum(v) / 4; w = [c + (k - c) * .93 for k in v]; n = np.cross(v[1] - v[0], v[3] - v[0]); n /= np.linalg.norm(n); e = [k - n * .05 for k in w]
                for k in range(4): m.quad(v[k], v[(k + 1) % 4], w[(k + 1) % 4], w[k], uv=[U(t) for t in (v[k], v[(k + 1) % 4], w[(k + 1) % 4], w[k])]); m.quad(w[k], w[(k + 1) % 4], e[(k + 1) % 4], e[k], col=DARK)
                r = s.rect('pane'); g.quad(*e, uv=[(r[0], r[3]), (r[2], r[3]), (r[2], r[1]), (r[0], r[1])]); m.tube(e[0] * .5 + e[1] * .5 + n * .03, c + n * .0 + np.array([.18, .12, 0]), .014, DARK, 4, False)
            else: m.quad(*q, uv=[U(t) for t in q])
    top = ring(6); m.quad(top[0], top[5], (1.3, 3.86, L1 - 1.4), (-1.3, 3.86, L1 - 1.4), col=GREEN)
    m.tube((0, 3.60, L1 - .5), (0, 3.60, L1 - .22), .20, (.2, .2, .2), 14); g.tube((0, 3.60, L1 - .22), (0, 3.60, L1 - .20), .17, (1, 1, 1), 14)
    for x in (-1.12, 1.12):
        for yy, c in ((1.62, (.6, .58, .5)), (1.36, (.35, .01, .01))): m.tube((x, yy, L1 - .02), (x, yy, L1 + .09), .105, c, 12)
        m.box(x * .8, 2.06, L1 + .05, .9, .03, .03, STEEL)
    m.box(0, .98, L1 - .1, 2.9, .22, .30, (.30, .03, .025)); [m.quad((x - .52, .26, L1 + .30), (x + .52, .26, L1 + .30), (x + .52, .88, L1 + .05), (x - .52, .88, L1 + .05), col=(.30, .03, .025)) for x in (-.72, .72)]; coupler(m, L1, 1); coupler(m, L0, -1)
    m.quad((1.58, 1.0, L0), (-1.58, 1.0, L0), (-1.5, 3.8, L0), (1.5, 3.8, L0), col=GREEN); [m.box(x, 2.3, L0 - .12, .14, 2.2, .24, (.03, .03, .03)) for x in (-.5, .5)]
    for z in (-3.75, 3.35): bogie(m, z, 3.0, .625)
    for x in (-1, 1): m.box(x * 1.48, .92, -.4, .14, .18, 14.2, DARK)
    for x, z, w, h, e in ((.9, -.2, .9, .62, 2.0), (-.9, -.2, .9, .62, 2.0)): m.box(x, .58, z, w, h, e, IRON)
    for z, up in ((3.0, False), (-5.2, True)):                                                                                      # pantographs
        m.box(0, 4.06, z, 1.5, .07, 1.9, IRON); [m.tube((x, 3.88, z + k), (x, 4.03, z + k), .09, (.28, .10, .05), 8) for x in (-.65, .65) for k in (-.8, .8)]; hgt = 5.90 if up else 4.30; mid = (4.1 + hgt) / 2 + (.02 if up else 0); out = 1.45 if up else 1.0
        for x in (-.55, .55):
            for e in (-1, 1): m.tube((x, 4.10, z + e * .28), (x * .9, mid, z + e * out), .024, (.32, .03, .025), 5, False); m.tube((x * .9, mid, z + e * out), (x * .7, hgt - .06, z + e * .12), .02, (.32, .03, .025), 5, False)
        for e in (-1, 1): m.tube((-.95, hgt, z + e * .16), (.95, hgt, z + e * .16), .022, (.12, .12, .12), 5); m.tube((-.5, mid, z + e * out), (.5, mid, z + e * out), .02, (.32, .03, .025), 5, False)
    for z, w, h in ((-2.5, 1.9, .36), (-.3, 2.0, .30), (1.2, 1.2, .42)): m.box(0, 3.88 + h / 2, z, w, h, 1.5, (.2, .22, .21)); [m.box(0, 3.88 + h / 2, z + k, w + .03, h * .7, .05, DARK) for k in np.arange(-.6, .7, .2)]
    m.tube((.62, 4.25, -6.5), (.62, 4.25, 4.2), .022, (.5, .45, .4), 5, False); [m.tube((.62, 3.88, z), (.62, 4.25, z), .05, (.28, .10, .05), 7, False) for z in (-6.4, -3.6, -1.4, .5, 2.1, 4.1)]
    far = Mesh(); [far.wall(k, 1.58, 1.0, 3.42, L0, L1 - .35, [], f) for k in (-1, 1)]; far.quad((-1.45, 3.42, L1 - .35), (1.45, 3.42, L1 - .35), (1.45, 3.9, L1 - 1.2), (-1.45, 3.9, L1 - 1.2), col=(.16, .18, .17)); far.box(0, 3.66, -.6, 2.9, .5, 13.6, (.16, .18, .17), 'd')
    q = [(-1.58, 1.0, L1 - .1), (1.58, 1.0, L1 - .1), (1.58, 3.42, L1 - .38), (-1.58, 3.42, L1 - .38)]; far.quad(*q, uv=[U(t) for t in q]); far.quad((-1.1, 2.2, L1 - .17), (1.1, 2.2, L1 - .17), (1.1, 3.1, L1 - .28), (-1.1, 3.1, L1 - .28), col=(.02, .025, .03)); far.quad((1.58, 1.0, L0), (-1.58, 1.0, L0), (-1.5, 3.8, L0), (1.5, 3.8, L0), col=GREEN); [far.box(0, .55, z, 2.2, .9, 4.2, DARK) for z in (-3.75, 3.35)]; far.box(0, 4.3, -1, 1.2, .5, 9, (.10, .09, .08)); write('loco', {'body': m, 'glass': g, 'body~': far}, L=16.4)

def wagons():
    global PLAIN
    s = Sheet(2048, 1024); txt = lambda d, x, y, t, k: d.text((x, y), t, font=ImageFont.truetype(FONT, k), fill='#f4f4f0')
    def side(w, h, draw): im, d = paper(w, h, '#a8a5a0'); hi = Image.new('L', (w, h), 128); draw(d, ImageDraw.Draw(hi)); a = np.asarray(im, float); white = (a.min(2) > 225)[..., None]; b = grime(a, .55, .55, .25); b = np.minimum(b, 176); return np.where(white, np.maximum(b, 226), b), np.asarray(hi.filter(ImageFilter.GaussianBlur(1.3)), float) / 128 * 5.
    def open_(d, h):
        for x in range(0, 1400, 175): d.line([x, 0, x, 250], fill='#8f8c87', width=4); h.line([x, 0, x, 250], fill=100, width=5)
        d.line([0, 205, 1400, 205], fill='#84817c', width=5); h.line([0, 205, 1400, 205], fill=100, width=6); txt(d, 200, 78, '61 0413 86', 46); txt(d, 905, 90, '69,5 т', 34); txt(d, 1070, 90, '76 м³', 34)
    a, h = side(1400, 250, open_); s.put('open', 0, 0, a, h)
    def van_(d, h):
        for y in range(30, 300, 34): h.rectangle([0, y, 1500, y + 15], fill=185); d.line([0, y + 17, 1500, y + 17], fill='#8d8a85', width=3)
        d.rectangle([540, 8, 960, 300], fill='#9d9a95'); h.rectangle([540, 8, 960, 300], fill=165)
        for x in range(560, 960, 66): d.line([x, 8, x, 300], fill='#85827d', width=4); h.line([x, 8, x, 300], fill=100, width=5)
        d.rectangle([500, 2, 1000, 12], fill='#77746f'); [d.rectangle([x, 20, x + 110, 74], fill='#7f7c77') for x in (150, 1240)]; txt(d, 170, 130, '52 7180 04', 48); txt(d, 1120, 150, '120 м³', 32)
    a, h = side(1500, 318, van_); s.put('van', 0, 262, a, h)
    def tank_(d, h): [d.line([x, 0, x, 300], fill='#96938e', width=3) for x in range(0, 1300, 185)]; [h.line([x, 0, x, 300], fill=150, width=7) for x in range(0, 1300, 185)]; txt(d, 420, 140, '50 2936 71', 46); txt(d, 760, 146, 'БЕНЗИН', 38)
    a, h = side(1300, 300, tank_); s.put('tank', 0, 592, a, h)
    s.put('bare', 1420, 0, np.minimum(grime(np.full((250, 300, 3), 170.), .5, .5, .2), 176)); n = noise(250, 300, 22); c = np.clip(.5 + n * .6, .1, 1)[..., None] * np.array([46, 45, 46.]) + 8; s.put('coal', 1735, 0, c, noise(250, 300, 40, 4) * 9); save('wagon', s.a, relief(s.h, .5)); PLAIN = plain(s, 'bare'); W = (1, 1, 1); D = (.07, .067, .063)
    def under(m, z): [bogie(m, e * z) for e in (-1, 1)]
    def ends(m, L): [(coupler(m, e * L, e), m.box(0, 1.1, e * L, 2.9, .24, .12, D)) for e in (-1, 1)]
    def farunder(m, z): [m.box(0, .5, e * z, 2.1, .8, 2.7, D) for e in (-1, 1)]; m.box(0, 1.0, 0, 1.2, .3, z * 2.7, D)
    # open wagon, some way full of coal
    m = Mesh(); HL = 6.36; f = lambda y, z: s.uv('open', (z + HL) / HL / 2, (3.46 - y) / 2.22); [m.wall(k, 1.50, 1.24, 3.46, -HL, HL, [], f if k < 0 else (lambda y, z: f(y, -z))) for k in (-1, 1)]; [m.wall(k, -1.44, 1.24, 3.46, -HL, HL, [], f) for k in (-1, 1)]
    for e in (-1, 1): m.box(0, 2.35, e * HL, 3.0, 2.22, .07, W); m.box(0, 2.9, e * (HL + .06), 3.0, .12, .08, W); m.box(0, 1.9, e * (HL + .06), 3.0, .12, .08, W)
    for k in (-1, 1):
        m.box(k * 1.52, 3.46, 0, .13, .12, 2 * HL + .1, W); m.box(k * 1.52, 1.20, 0, .12, .18, 2 * HL + .1, W)
        for z in np.linspace(-HL + .06, HL - .06, 8): m.box(k * 1.57, 2.34, z, .14, 2.2, .15, W)
        for z in (-HL - .05, HL + .05): [m.box(k * 1.2, 1.3 + i * .34, z + math.copysign(.10, z), .36, .03, .03, W) for i in range(7)]
    xs, zs = np.linspace(-1.43, 1.43, 7), np.linspace(-HL + .05, HL - .05, 19); G = [[(x, 2.72 + .42 * (1 - (x / 1.5) ** 2) * (.62 + .38 * math.cos(z * 2.1)) + R.normal() * .035, z) for x in xs[::-1]] for z in zs]; m.skin(G, [[s.uv('coal', .5 + .46 * math.sin(z * 1.1), (x + 1.5) / 3) for x in xs[::-1]] for z in zs]); under(m, 4.33); ends(m, HL + .2); m.box(0, 1.05, 0, .5, .32, 12.4, D); m.tube((.55, .78, -1.6), (.55, .78, -.4), .2, D, 9); [m.tube((k * .9, .86, -4), (k * .9, .86, 4), .03, D, 5, False) for k in (-1, 1)]
    v = Mesh(); [v.wall(k, 1.53, 1.1, 3.5, -HL, HL, [], f if k < 0 else (lambda y, z: f(y, -z))) for k in (-1, 1)]; [v.box(0, 2.3, e * HL, 3.06, 2.4, .05, W) for e in (-1, 1)]; v.quad((-1.5, 3.05, HL), (1.5, 3.05, HL), (1.5, 3.05, -HL), (-1.5, 3.05, -HL), uv=[s.uv('coal', a, b) for a, b in ((0, 1), (1, 1), (1, 0), (0, 0))]); farunder(v, 4.33); write('open', {'body': m, 'body~': v}, L=13.92)
    # van
    m = Mesh(); HL = 6.92; f = lambda y, z: s.uv('van', (z + HL) / HL / 2, (3.95 - y) / 2.75); [m.wall(k, 1.60, 1.20, 3.95, -HL, HL, [], f if k < 0 else (lambda y, z: f(y, -z))) for k in (-1, 1)]; prof = [(1.60, 3.95), (1.63, 4.02), (1.42, 4.26), (1.0, 4.45), (.5, 4.55), (0, 4.58)]; prof += [(-x, y) for x, y in prof[-2::-1]]; roofy = lambda q: [[s.uv('bare', .5 + .45 * math.sin(z), j / 11) for j in range(len(prof))] for z in q]; q = np.linspace(-HL - .04, HL + .04, 9); m.skin([[(x, y, z) for x, y in prof] for z in q], roofy(q), (.75, .75, .75))
    for e in (-1, 1):
        ring = [(-1.6, 1.2), (1.6, 1.2), *prof]
        for a, b in zip(ring, ring[1:] + ring[:1]): t = [(0, 2.6), a, b] if e > 0 else [(0, 2.6), b, a]; m.quad(*[(x, y, e * HL) for x, y in (*t, t[0])])
        for x in (-1.05, -.35, .35, 1.05): m.box(x, 2.7, e * (HL + .05), .10, 3.0, .10, W)
        [m.box(1.25, 1.35 + i * .36, e * (HL + .12), .4, .03, .03, W) for i in range(8)]
    for k in (-1, 1): m.box(k * 1.64, 1.22, 0, .10, .16, 2 * HL, W); m.box(k * 1.66, 2.55, .0, .09, 2.55, 3.9, W, 'lr'); [m.box(k * 1.64, 2.55, z, .09, 2.7, .12, W) for z in (-1.98, 1.98)]; m.box(k * 1.69, 3.86, 0, .07, .09, 5.9, W); m.box(k * 1.69, 2.2, .6, .05, .30, .07, STEEL); m.quad(*[(k * 1.705, y, z) for y, z in (((1.3, -1.95), (1.3, 1.95), (3.8, 1.95), (3.8, -1.95)) if k < 0 else ((1.3, 1.95), (1.3, -1.95), (3.8, -1.95), (3.8, 1.95)))], uv=[s.uv('van', .5 + k2 * .14, v2) for k2, v2 in ((-1, .97), (1, .97), (1, .03), (-1, .03))])
    [m.box(0, 4.56, z, 2.5, .05, .06, W) for z in np.arange(-6, 6.1, 1.5)]; under(m, 5.0); ends(m, HL + .2); m.box(0, 1.05, 0, .5, .3, 13.4, D); m.tube((.55, .78, -1.6), (.55, .78, -.4), .2, D, 9)
    v = Mesh(); [v.wall(k, 1.62, 1.1, 3.95, -HL, HL, [], f if k < 0 else (lambda y, z: f(y, -z))) for k in (-1, 1)]; P2 = prof[::2] + [prof[-1]]; v.skin([[(x, y, z) for x, y in P2] for z in (-HL, HL)], [[s.uv('bare', i, j / 6) for j in range(len(P2))] for i in (0, 1)], (.75, .75, .75)); [v.box(0, 2.7, e * HL, 3.2, 3.2, .05, W) for e in (-1, 1)]; farunder(v, 5.0); write('van', {'body': m, 'body~': v}, L=14.9)
    # tank
    m = Mesh(); r, cy, HL = 1.5, 2.78, 5.38; st = [(-HL - .30, .05), (-HL - .26, .55), (-HL - .14, .86), (-HL, 1), *[(z, 1) for z in np.linspace(-HL + 1.3, HL - 1.3, 5)], (HL, 1), (HL + .14, .86), (HL + .26, .55), (HL + .30, .05)]; N = 26; an = np.linspace(-math.pi / 2, math.pi * 1.5, N + 1); U = lambda z, t: s.uv('tank', (z + HL + .3) / (2 * HL + .6) if math.cos(t) < 0 else 1 - (z + HL + .3) / (2 * HL + .6), .5 - .5 * math.sin(t)); m.skin([[(r * k * math.cos(t), cy + r * k * math.sin(t), z) for t in an] for z, k in st], [[U(z, t) for t in an] for z, _ in st])
    m.tube((0, cy + r - .05, 0), (0, cy + r + .32, 0), .55, W, 16); m.tube((0, cy + r + .32, 0), (0, cy + r + .36, 0), .60, W, 16); m.box(0, cy + r + .10, .95, 1.5, .04, .7, STEEL); m.box(0, cy + r + .10, -.95, 1.5, .04, .7, STEEL)
    for k in (-1, 1):
        for z in (-.55, .55): m.tube((k * 1.5, 1.2, z * .5), (k * .9, cy + r * .95, z * .5), .022, STEEL, 5, False)
        for i in range(9): t = i / 8; x = k * (1.5 + .12 * math.sin(t * math.pi) - .5 * t ** 3); m.box(x + k * .06, 1.3 + t * 2.75, 0, .03, .03, .52, STEEL)
        m.box(k * 1.38, 1.14, 0, .12, .22, 12.0, D)
        for z in (-3.9, 3.9): m.quad(*[(k * x, y, z) for x, y in ((.3, 1.2), (1.35, 1.2), (1.35, 1.9), (.3, 1.35))], col=D); m.quad(*[(k * x, y, z) for x, y in ((.3, 1.35), (1.35, 1.9), (1.35, 1.2), (.3, 1.2))], col=D)
    for z in (-3.2, 3.2): [m.quad(*[(1.512 * math.cos(t), cy + 1.512 * math.sin(t), q) for t, q in ((a, z + .06), (a, z - .06), (b, z - .06), (b, z + .06))], col=IRON, normals=[(math.cos(t), math.sin(t), 0) for t in (a, a, b, b)]) for a, b in zip(an, an[1:])]
    m.box(0, 1.08, 0, .5, .3, 11.8, D); under(m, 3.9); ends(m, 5.95); v = Mesh(); an2 = np.linspace(-math.pi / 2, math.pi * 1.5, 11); v.skin([[(r * k * math.cos(t), cy + r * k * math.sin(t), z) for t in an2] for z, k in ((-HL - .30, .03), (-HL - .24, .6), (-HL, 1), (HL, 1), (HL + .24, .6), (HL + .30, .03))], [[U(z, t) for t in an2] for z in (-HL - .30, -HL - .24, -HL, HL, HL + .24, HL + .30)]); v.box(0, 4.4, 0, 1, .4, 1, W); v.box(0, 1.12, 0, 2.8, .26, 11.9, D); farunder(v, 3.9); write('tank', {'body': m, 'body~': v}, L=12.1)

PLAIN = None; coach(); loco(); wagons(); print(sum(p.stat().st_size for p in OUT.iterdir()) // 1024, 'KB')
if len(sys.argv) > 1:
    S = Image.new('RGB', (2048, 1024 * len(SHEET) // 2)); [S.paste(Image.fromarray(a).resize((1024, 512)), (0, i * 512)) or S.paste(Image.fromarray(n).resize((1024, 512)), (1024, i * 512)) for i, (k, a, n) in enumerate(SHEET)]; S.save(sys.argv[1], quality=88)
