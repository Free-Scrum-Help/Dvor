"""Shapes made of quads, and how they're written down for the game. Used by tools/rolling.py, plants.py and things.py.

X across, Y up, Z along, in metres; the corners of a quad go anticlockwise as you look at it. Colours are linear.
"""
import gzip, math, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent / 'people'))
from pack import pack, q16, n8

class Mesh:
    def __init__(self): self.p, self.n, self.u, self.c, self.t = [], [], [], [], []
    plain = staticmethod(lambda p, n: (0, 0))      # where on the picture a face goes if nobody says
    def quad(self, a, b, c, d, uv=None, col=(1, 1, 1), normals=None):      # anticlockwise from outside
        P = [np.array(q, float) for q in (a, b, c, d)]; n = np.cross(P[1] - P[0], P[2] - P[0]); n = n if np.linalg.norm(n) > 1e-9 else np.cross(P[2] - P[0], P[3] - P[0]); n = n / (np.linalg.norm(n) or 1); k = len(self.p)
        for i, q in enumerate(P): self.p.append(q); self.n.append(n if normals is None else np.array(normals[i], float)); self.u.append(uv[i] if uv else self.plain(q, n)); self.c.append(col if not isinstance(col[0], (tuple, list)) else col[i])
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
def write(out, name, parts, linear=False, **head):
    """`linear`: the colours are only light and dark, so leave them as they are. A shape's `k` says how far each corner takes whatever colour the game paints it."""
    arrays, meta = {}, {}
    for k, m in parts.items():
        p = np.array(m.p); q, lo, size = q16(p); arrays[k + '.pos'] = np.column_stack([q, np.round(np.array(getattr(m, 'k', None) or np.zeros(len(q))) * 65535)]).astype(np.uint16); arrays[k + '.nor'] = n8(np.array(m.n)); arrays[k + '.uv'] = np.round(np.clip(np.array(m.u), 0, 1) * 65535).astype(np.uint16); arrays[k + '.col'] = np.round(np.clip(np.array(m.c) * (.9 if linear else 1), 0, 1) ** (1 if linear else 1 / 2.2) * 255).astype(np.uint8); arrays[k + '.tri'] = np.array(m.t, np.uint16 if len(p) < 65536 else np.uint32).ravel(); meta[k] = dict(lo=lo, size=size)
    f = Path(out) / (name + '.bin'); pack(f, dict(parts=meta, **head), arrays); raw = f.read_bytes(); f.unlink(); (Path(out) / (name + '.z')).write_bytes(gzip.compress(squeezed(raw), 9, mtime=0)); print(name, {k: len(m.t) for k, m in parts.items()}, (Path(out) / (name + '.z')).stat().st_size // 1024, 'KB')
def squeezed(raw):
    """Each column as steps from the number before, a byte at a time: what src/people.js unpack() undoes."""
    import json, struct
    n = struct.unpack('<I', raw[:4])[0]; h = json.loads(raw[4:4 + n]); body = raw[4 + n:]; out = [raw[:4 + n], struct.pack('<I', len(body))]
    for t, at, count, wide in sorted(h['arrays'].values(), key=lambda a: a[1]):
        v = np.frombuffer(body, t, count, at); w = wide if wide and count % wide == 0 else 1; b = v.dtype.itemsize; U = {1: np.uint8, 2: np.uint16, 4: np.uint32}[b]; M = v.view(U).reshape(-1, w).T.copy()
        if t != 'float32': M[:, 1:] = np.diff(M.astype(np.int64), axis=1).astype(U)
        q = M.ravel(); out += [((q >> (8 * k)) & 255).astype(np.uint8).tobytes() for k in range(b)]
    return b''.join(out)
def look(parts, picture, out, names, size=400, across=6, tint=(1, 1, 1)):
    """Draws them in a row with no game and no graphics card, to see how they've come out."""
    from PIL import Image
    tex = np.asarray(picture.convert('RGBA')).astype(float) / 255; th, tw = tex.shape[:2]; S = size; W = Image.new('RGB', (S * across, S * -(-len(names) // across)), '#8fa9c4'); light = np.array([.45, .75, .5]); light /= np.linalg.norm(light); a = .6; Q = np.array([[math.cos(a), 0, -math.sin(a)], [math.sin(a) * .2, .98, math.cos(a) * .2], [math.sin(a), -.2, math.cos(a)]])
    for k, name in enumerate(names):
        m = parts[name]; p = np.array(m.p) @ Q.T; n = np.array(m.n); u = np.array(m.u); c = np.array(m.c); lo, hi = p.min(0), p.max(0); s = (S - 24) / max(hi[0] - lo[0], hi[1] - lo[1]); x = (p[:, 0] - (lo[0] + hi[0]) / 2) * s + S / 2; y = S - 12 - (p[:, 1] - lo[1]) * s; z = p[:, 2]; im = np.tile(np.array([.56, .66, .77]), (S, S, 1)); deep = np.full((S, S), -1e9); lit = (.50 + .62 * np.clip(n @ light, 0, 1))[:, None] * c
        for t in np.array(m.t):
            X, Y = x[t], y[t]; x0, x1, y0, y1 = max(0, int(X.min())), min(S - 1, int(X.max()) + 1), max(0, int(Y.min())), min(S - 1, int(Y.max()) + 1); d = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2])
            if abs(d) < 1e-6 or x1 < x0 or y1 < y0: continue
            gy, gx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; A = ((Y[1] - Y[2]) * (gx - X[2]) + (X[2] - X[1]) * (gy - Y[2])) / d; B = ((Y[2] - Y[0]) * (gx - X[2]) + (X[0] - X[2]) * (gy - Y[2])) / d; C = 1 - A - B; w = np.stack([A, B, C], -1); ok = w.min(-1) >= -1e-4; Z = w @ z[t]; uv = w @ u[t]; q = tex[np.clip((uv[..., 1] * th).astype(int), 0, th - 1), np.clip((uv[..., 0] * tw).astype(int), 0, tw - 1)]; ok &= (q[..., 3] > .45) & (Z > deep[y0:y1 + 1, x0:x1 + 1])
            im[y0:y1 + 1, x0:x1 + 1][ok] = ((q[..., :3] ** 2.2 * (w @ lit[t])).clip(0, 1) ** (1 / 2.2))[ok]; deep[y0:y1 + 1, x0:x1 + 1][ok] = Z[ok]
        W.paste(Image.fromarray((im * 255).astype(np.uint8)), (k % across * S, k // across * S))
    W.save(out, quality=88)
