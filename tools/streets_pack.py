"""The small file format that tools/streets.py and tools/rails.py share: whole numbers, each point as a step from the one before."""
import numpy as np
class Pack:
    def __init__(self): self.b = bytearray()
    def put(self, values):
        for n in values:
            n = int(n); n = n << 1 if n >= 0 else (-n << 1) - 1
            while n > 127: self.b.append(n & 127 | 128); n >>= 7
            self.b.append(n)
    def table(self, rows, scale):   # rows of (heading numbers, points): all the xs, then all the zs, and so on
        self.put([len(rows)]); [self.put([h[i] for h, _ in rows]) for i in range(len(rows[0][0]) if rows else 0)]; self.put([len(v) for _, v in rows])
        if not rows: return
        for c, k in enumerate(scale):
            last = 0
            for _, v in rows: q = np.round(np.asarray(v)[:, c] * k).astype(int); self.put([q[0] - last]); self.put(np.diff(q)); last = q[0]
def thin(whole, tol, care=(), far=None):
    """Keep only the points that a straight run between their neighbours would miss. `care`: how much each number after x and z matters. `far`: never further apart than this."""
    v = np.array(whole, float)
    for i, k in enumerate(care): v[:, 2 + i] *= k
    keep = np.zeros(len(v), bool); keep[[0, -1]] = True; todo = [(0, len(v) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        A, d = v[a], v[b] - v[a]; L2 = d[0] ** 2 + d[1] ** 2; m = v[a + 1:b]; f = np.clip((m[:, :2] - A[:2]) @ d[:2] / (L2 or 1), 0, 1); e = np.abs(m - A - f[:, None] * d); e = np.hypot(e[:, 0], e[:, 1]) if v.shape[1] < 3 else np.maximum(np.hypot(e[:, 0], e[:, 1]), e[:, 2:].max(1)); i = int(e.argmax())
        if e[i] <= tol and not (far and L2 > far * far): continue
        i = (b - a) // 2 - 1 if e[i] <= tol else i; i += a + 1; keep[i] = True; todo += [(a, i), (i, b)]
    return np.asarray(whole)[keep]
