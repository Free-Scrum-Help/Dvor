"""Orsha's railway, worked out from the mapped pieces of track: smooth lines, points, ballast, level crossings, overhead wires and what stands in the yards.

    python3 tools/rails.py            writes assets/rails.z        (then run tools/streets.py, which keeps kerbs off the track)

Needs numpy and shapely. src/rails.js draws it. Metres in here, centimetres in the file.
Where the track goes is from the map. Which lines have wires, where the masts are, and which wagons stand where are made up.
"""
import gzip, json, math, sys
from collections import defaultdict
from pathlib import Path
import numpy as np, shapely as s
from shapely.geometry import LineString, Point, Polygon, box

ROOT = Path(__file__).resolve().parent.parent
HALF, CLOSE, STEP = 1.75, 1.75, .545          # half the top of the ballast; gaps narrower than twice this fill up; sleepers
HEAD = .365                                    # how far the top of a rail is off the ground
site, turn = (-2760.7872816479594, -1334.8048224593986), .3624244165169201
def local(x, z): a, b = x - site[0], z - site[1]; return a * math.cos(turn) - b * math.sin(turn), a * math.sin(turn) + b * math.cos(turn)
def place(a, b): return site[0] + a * math.cos(turn) + b * math.sin(turn), site[1] - a * math.sin(turn) + b * math.cos(turn)
island = Polygon([place(*q) for q in ((-149, -19.45), (0, -19.45), (182, -16.72), (182, 25.25), (-149, 25.25))])

def joined(rows):
    """End to end: through a set of points, a line goes on the way that bends least."""
    use = defaultdict(int); segs = []; at = defaultdict(list); join = {}
    for p in rows:
        for a in set(p): use[a] += 1
    for p in rows:
        k = 0
        for i in range(1, len(p)):
            if i == len(p) - 1 or use[p[i]] > 1:
                if i > k: segs.append(p[k:i + 1])
                k = i
    for n, p in enumerate(segs): at[p[0]].append((n, 0)); at[p[-1]].append((n, 1))
    def away(n, e):
        p = segs[n]; a, b = (p[0], p[1]) if e == 0 else (p[-1], p[-2]); L = math.dist(a, b) or 1; return (b[0] - a[0]) / L, (b[1] - a[1]) / L
    for L in at.values():
        pairs = []
        for i in range(len(L)):
            for j in range(i + 1, len(L)):
                u, v = away(*L[i]), away(*L[j]); c = u[0] * v[0] + u[1] * v[1]
                if c < -.8: pairs.append((c, L[i], L[j]))
        for c, a, b in sorted(pairs):
            if a not in join and b not in join: join[a] = b; join[b] = a
    done = set(); out = []
    for n in range(len(segs)):
        if n in done: continue
        cur = (n, 0); seen = {n}
        while cur in join and join[cur][0] not in seen: m, e = join[cur]; seen.add(m); cur = (m, 1 - e)
        pts = []
        while True:
            m, e = cur; done.add(m); p = segs[m] if e == 0 else segs[m][::-1]; pts += p if not pts else p[1:]; nx = join.get((m, 1 - e))
            if not nx or nx[0] in done: break
            cur = nx
        out.append(pts)
    return sorted(out, key=lambda p: -sum(math.dist(a, b) for a, b in zip(p, p[1:])))

def tangent(others, node, way):
    """Which way the line that carries on through a set of points is going."""
    for p in others.get(node, ()):
        i = p.index(node)
        if 0 < i < len(p) - 1:
            a, b = p[i - 1], p[i + 1]; L = math.dist(a, b) or 1; t = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); return t if t[0] * way[0] + t[1] * way[1] > 0 else (-t[0], -t[1])
def curve(p, others):
    """A smooth line through the mapped points, leaving another track the way it was going."""
    p = [a for i, a in enumerate(p) if not i or math.dist(a, p[i - 1]) > .4]
    if len(p) < 2: return None
    def lead(a, b): t = tangent(others, a, ((b[0] - a[0]), (b[1] - a[1]))); L = min(30, math.dist(a, b)); return (a[0] - t[0] * L, a[1] - t[1] * L) if t else (2 * a[0] - b[0], 2 * a[1] - b[1])
    q = [np.array(a, float) for a in [lead(p[0], p[1]), *p, lead(p[-1], p[-2])]]; out = [q[1]]
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]; t0 = 0; t1 = t0 + math.sqrt(np.linalg.norm(b - a) + 1e-9); t2 = t1 + math.sqrt(np.linalg.norm(c - b) + 1e-9); t3 = t2 + math.sqrt(np.linalg.norm(d - c) + 1e-9); n = max(1, math.ceil(np.linalg.norm(c - b) / 2))
        for k in range(1, n + 1):
            t = t1 + (t2 - t1) * k / n; A = (t1 - t) / (t1 - t0) * a + (t - t0) / (t1 - t0) * b; B = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; C = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d
            D = (t2 - t) / (t2 - t0) * A + (t - t0) / (t2 - t0) * B; E = (t3 - t) / (t3 - t1) * B + (t - t1) / (t3 - t1) * C; out.append((t2 - t) / (t2 - t1) * D + (t - t1) / (t2 - t1) * E)
    return np.array(out)

def load():
    world = json.load(gzip.open(ROOT / 'assets/world.json.gz')); rows = [[tuple(a) for a in q[2]] for q in world if q[0] == 't']; R = joined(rows); through = defaultdict(list)
    for p in R:
        for a in p[1:-1]: through[a].append(p)
    lines = [(c, p) for p in R if (c := curve(p, through)) is not None and len(c) > 1]
    return world, lines, through

def ribbon(c, w):
    d = np.diff(c, axis=0); L = np.hypot(*d.T); n = np.column_stack([d[:, 1] / L, -d[:, 0] / L]); m = np.vstack([n[:1], (n[1:] + n[:-1]), n[-1:]]); m /= np.hypot(*m.T)[:, None]
    a, b = c - m * w, c + m * w; return s.make_valid(s.union_all([Polygon([a[i], a[i + 1], b[i + 1], b[i]]) for i in range(len(c) - 1)]))

def main():
    world, lines, through = load(); styles = json.load(open(ROOT / 'assets/city-detail.json')); say = lambda *a: print(*a, flush=True)
    L = [LineString(c) for c, _ in lines]; tree = s.STRtree(L); builds = [s.make_valid(Polygon(q[2])) for q in world if q[0] == 'b' and len(q[2]) > 3]; walls = s.STRtree(builds)
    say(len(L), 'tracks', round(sum(l.length for l in L) / 1000), 'km')

    # ---- sleepers: where two tracks run into each other, the first one's stretch under both, and the other has none
    routes = []
    for i, (c, _) in enumerate(lines):
        d = np.diff(c, axis=0); K = np.hypot(*d.T); t = d / K[:, None]; t = np.vstack([t, t[-1:]]); P = s.points(c); left = np.zeros(len(c)); right = np.zeros(len(c)); skip = np.zeros(len(c), bool)
        for j in tree.query(L[i].buffer(2.6)):
            if j == i or not L[i].distance(L[j]) < 2.5: continue
            e = s.distance(P, L[j]); near = e < 2.3
            if not near.any(): continue
            o = s.get_coordinates(s.line_interpolate_point(L[j], s.line_locate_point(L[j], P[near]))) - c[near]; side = o[:, 0] * t[near, 1] - o[:, 1] * t[near, 0]      # to the right of it
            if j < i: skip[np.flatnonzero(near)] = True
            else: right[near] = np.maximum(right[near], np.maximum(0, side)); left[near] = np.maximum(left[near], np.maximum(0, -side))
        left[skip] = -1; right[skip] = 0; routes.append(np.column_stack([c, left, right]))

    # ---- ballast: one bed under tracks that are close together
    top = s.union_all([ribbon(c, HALF) for c, _ in lines]); bed = s.make_valid(top.buffer(CLOSE, quad_segs=3).buffer(-CLOSE, quad_segs=3)).union(top).simplify(.03)
    fills = [q for q in s.get_parts(s.union_all([q.buffer(.09, join_style='mitre') for q in s.get_parts(bed.difference(top.buffer(.02))) if q.geom_type == 'Polygon' and q.area > .05 and not q.buffer(-.04).is_empty]).intersection(bed)) if q.geom_type == 'Polygon']; s.prepare(bed)
    banks = [np.array(r.coords) for q in s.get_parts(bed) if q.geom_type == 'Polygon' for r in s.get_rings(s.orient_polygons(q)) if Polygon(r).area > 1.2]
    say('bed', round(bed.area / 1e4, 1), 'ha', len(fills), 'fills', len(banks), 'edges')

    # ---- where a road or a path goes over: level with the rails, with a slope up to them either side
    decks = []; over = []
    for q in world:
        if q[0] not in 'rp' or len(q[2]) < 2: continue
        l = LineString(q[2]); r = q[0] == 'r'
        if not s.intersects(bed, l): continue
        w, low, run = (q[1], .048, 5.) if r else (1.9, .10, 2.2); parts = sorted([sorted((l.project(Point(g.coords[0])), l.project(Point(g.coords[-1])))) for g in s.get_parts(l.intersection(bed.buffer(.1))) if g.geom_type == 'LineString']); M = []
        for a, b in parts:
            if M and a - M[-1][1] < run * 1.6: M[-1][1] = max(M[-1][1], b)
            else: M.append([a, b])
        for a, b in M:
            if b - a > (140 if r else 190) or b - a < 1: continue
            A, B = max(0, a - run), min(l.length, b + run); u = np.unique(np.r_[np.arange(A, B, 2.5), a, b, A, B, [l.project(Point(c)) for c in l.coords if A < l.project(Point(c)) < B]]); h = np.where(u < a, low + (HEAD - .012 - low) * ((u - A) / max(.01, a - A)), np.where(u > b, low + (HEAD - .012 - low) * ((B - u) / max(.01, B - b)), HEAD - .012))
            xy = s.get_coordinates(s.line_interpolate_point(l, u)); k = np.r_[True, np.hypot(*np.diff(xy, axis=0).T) > .03]; decks.append(((round(w * 10), int(r)), np.column_stack([xy, h])[k])); over.append(LineString(xy).buffer(w / 2 + .3) if k.sum() > 1 else Point(xy[0]).buffer(w / 2))
    overs = s.STRtree(over); say(len(decks), 'crossings')

    # ---- the wires: over whatever runs past the station's platforms
    def beside(c): a, b = local(*c.T); k = (np.abs(a) < 330) & (np.abs(b) < 62); return np.hypot(*np.diff(c, axis=0).T)[k[1:]].sum() if k.any() else 0
    wired = [i for i, (c, _) in enumerate(lines) if beside(c) > 260]; gantries, masts, spans = [], [], []; served = defaultdict(list)
    for i in wired:
        l = L[i]
        for d in np.arange(20, l.length - 8, 51.):
            if any(abs(d - e) < 34 for e, *_ in served[i]): continue
            p, q = l.interpolate(d), l.interpolate(min(l.length, d + 1)); k = p.distance(q) or 1; n = np.array([(q.y - p.y) / k, -(q.x - p.x) / k]); o = np.array([p.x, p.y]); beam = LineString([o - n * 46, o + n * 46]); hit = []
            for j in tree.query(beam):
                for g in s.get_parts(beam.intersection(L[j])):
                    if g.geom_type == 'Point': hit.append(((np.array([g.x, g.y]) - o) @ n, j, g))
            hit.sort(key=lambda h: h[0]); mine = [h for h in hit if h[1] in wired]; here = [next(h for h in mine if h[1] == i)] if any(h[1] == i for h in mine) else []
            if not here: continue
            m = mine.index(here[0]); a = b = m
            while a > 0 and mine[a][0] - mine[a - 1][0] < 12 and mine[b][0] - mine[a - 1][0] < 36: a -= 1
            while b < len(mine) - 1 and mine[b + 1][0] - mine[b][0] < 12 and mine[b + 1][0] - mine[a][0] < 36: b += 1
            group = mine[a:b + 1]
            def foot(x, way):     # somewhere to stand, clear of every track, wall, road and the platforms
                for e in np.arange(3.1, 7.6, .3):
                    y = o + n * (x + way * e)
                    if all(abs(h[0] - (x + way * e)) > 2.35 for h in hit) and not len(walls.query(Point(y).buffer(.6), predicate='intersects')) and not len(overs.query(Point(y).buffer(.9), predicate='intersects')) and not (island.distance(Point(y)) < .5): return y
            if len(group) >= 3:
                A, B = foot(group[0][0], -1), foot(group[-1][0], 1)
                if A is None or B is None: continue
                gantries.append((*A, *B))
            else:
                got = []
                for h in group: y = foot(h[0], -1 if h is group[0] and len(group) > 1 else 1); y = y if y is not None else foot(h[0], -1); got.append((h, y))
                if any(y is None for _, y in got): continue
                for h, y in got: masts.append((*y, math.atan2(h[2].x - y[0], h[2].y - y[1]), math.dist(y, (h[2].x, h[2].y))))
            for h in group: served[h[1]].append((L[h[1]].project(h[2]), h[2].x, h[2].y))
    for i in wired:
        c = sorted(served[i])
        for a, b in zip(c, c[1:]):
            if 12 < b[0] - a[0] < 92: spans.append((a[1], a[2], b[1], b[2]))
    say(len(wired), 'wired tracks', len(gantries), 'gantries', len(masts), 'masts', len(spans), 'spans')

    # ---- points machines, buffers at the end of a siding, signals at the ends of the station
    nodes = [(a, p) for _, p in lines for a in (p[0], p[-1]) if a in through]; motors = []
    for a, p in nodes:
        b = p[1] if p[0] == a else p[-2]; k = math.dist(a, b) or 1; t = ((b[0] - a[0]) / k, (b[1] - a[1]) / k)
        for w in (1, -1):
            x, z = a[0] + t[0] * 2 + t[1] * 2.15 * w, a[1] + t[1] * 2 - t[0] * 2.15 * w
            if all(L[j].distance(Point(x, z)) > 1.9 for j in tree.query(Point(x, z).buffer(3))) and not len(overs.query(Point(x, z).buffer(.6), predicate='intersects')): motors.append((x, z, math.atan2(*t))); break
    every = defaultdict(int); [every.__setitem__(a, every[a] + 1) for _, p in lines for a in p]; stops = []
    for (c, p), l in zip(lines, L):
        if l.length > 2600: continue
        for a, b, q in ((c[0], c[1], p[0]), (c[-1], c[-2], p[-1])):
            if every[q] == 1: stops.append((*a, math.atan2(a[0] - b[0], a[1] - b[1])))
    signals = []
    for i in wired:
        for A in (-236, 214):
            g = LineString([place(A, -64), place(A, 64)]).intersection(L[i])
            for q in s.get_parts(g):
                if q.geom_type != 'Point': continue
                e = L[i].interpolate(L[i].project(q) + 1); k = q.distance(e) or 1; t = np.array([(e.x - q.x) / k, (e.y - q.y) / k]); f = 1 if A > 0 else -1; t = t if (local(e.x, e.y)[0] > local(q.x, q.y)[0]) == (f > 0) else -t; x, z = q.x + t[1] * 2.35, q.y - t[0] * 2.35
                if all(L[j].distance(Point(x, z)) > 1.9 for j in tree.query(Point(x, z).buffer(3)) if j != i): signals.append((x, z, math.atan2(*-t)))

    # ---- wagons left standing in the yards, in rakes, clear of points and crossings
    R = np.random.default_rng(1871); LONG = [14.0, 14.9, 12.1]; stock = []
    for i, l in enumerate(L):
        if i in wired or l.length < 150 or R.random() < .30: continue
        d = 26 + R.random() * 40
        while d < l.length - 40:
            kind = int(R.choice(3, p=[.46, .28, .26])); n = int(R.integers(4, 24)); mix = R.random() < .35; tone = int(R.integers(0, 4))
            for _ in range(n):
                k = int(R.choice(3)) if mix else kind; m = d + LONG[k] / 2
                if m + LONG[k] > l.length - 20: break
                p = l.interpolate(m); body = LineString([l.interpolate(d + .4), l.interpolate(d + LONG[k] - .4)]); d += LONG[k]
                if any(j != i and L[j].distance(body) < 3.75 for j in tree.query(body.buffer(3.8))) or len(overs.query(body.buffer(4.2), predicate='intersects')) or len(walls.query(body.buffer(1.7), predicate='intersects')) or p.distance(island) < 30: continue
                stock.append((i, m, k * 4 + (tone if R.random() < .7 else int(R.integers(0, 4)))))
            d += 22 + R.exponential(60)
    say(len(motors), 'points machines', len(stops), 'buffers', len(signals), 'signals', len(stock), 'wagons')

    sys.path.insert(0, str(ROOT / 'tools')); from streets_pack import Pack, thin
    f = Pack(); f.put([1]); near = lambda v: (int(v[0][0] // 100), int(v[0][1] // 100))
    f.table([((int(i in wired),), thin(v, .02, (.25, .25), 26)) for i, v in enumerate(routes)], [100, 100, 20, 20])        # in order: the wagons go by it
    f.table([((), thin(v, .06)) for v in banks], [100, 100]); f.table([(h, v) for h, v in decks], [100, 100, 200])
    grid = lambda g: [q for x in range(int(g.bounds[0] // 24), int(g.bounds[2] // 24) + 1) for z in range(int(g.bounds[1] // 24), int(g.bounds[3] // 24) + 1) for q in s.get_parts(g.intersection(box(x * 24, z * 24, x * 24 + 24, z * 24 + 24))) if q.geom_type == 'Polygon' and q.area > .04]
    f.table(sorted([((), s.get_coordinates(q.exterior)[:-1]) for g in fills for q in grid(g)], key=lambda r: near(r[1])), [100, 100])
    for v, k in ((gantries, 4), (masts, 4), (spans, 4), (motors, 3), (stops, 3), (signals, 3), (stock, 3)): f.table([((), np.array(v if v is stock else sorted(v)))] if v else [], [1, 20, 1] if v is stock else [100] * k)
    out = ROOT / 'assets/rails.z'; out.write_bytes(gzip.compress(bytes(f.b), 9, mtime=0)); say('points', sum(len(thin(v, .02, (.25, .25), 26)) for v in routes), '->', out.stat().st_size // 1024, 'KB')
    if len(sys.argv) > 1:
        from PIL import Image, ImageDraw
        X, Z, r = map(float, sys.argv[1:4]); N = 1500; im = Image.new('RGB', (N, N), '#7f8a55'); d = ImageDraw.Draw(im); g = lambda a: ((a[0] - X + r) * N / 2 / r, (a[1] - Z + r) * N / 2 / r); view = box(X - r, Z - r, X + r, Z + r)
        for q in s.get_parts(bed.intersection(view)): d.polygon([g(a) for a in q.exterior.coords], fill='#a39d93'); [d.polygon([g(a) for a in h.coords], fill='#7f8a55') for h in q.interiors]
        for b in builds:
            if b.intersects(view) and b.geom_type == 'Polygon': d.polygon([g(a) for a in b.exterior.coords], fill='#8a5a4a')
        for q in over: d.polygon([g(a) for a in q.exterior.coords], fill='#55565a')
        for v in routes: [d.line([g(a), g(b)], fill='#f33' if a[2] < 0 else '#222', width=2) for a, b in zip(v, v[1:]) if abs(a[0] - X) < r and abs(a[1] - Z) < r]
        for i, m, k in stock: p = L[i].interpolate(m); u, w = g((p.x, p.y)); d.ellipse([u - 5, w - 5, u + 5, w + 5], fill=['#a52', '#383', '#ccc'][k // 4])
        for a in gantries: d.line([g(a[:2]), g(a[2:])], fill='#00f', width=3)
        for a in masts: u, w = g(a); d.ellipse([u - 4, w - 4, u + 4, w + 4], fill='#00f')
        for v, c in ((motors, '#ff0'), (stops, '#f0f'), (signals, '#0ff')):
            for a in v: u, w = g(a); d.ellipse([u - 4, w - 4, u + 4, w + 4], fill=c)
        im.save(sys.argv[4])
if __name__ == '__main__': main()
