"""What stands in the streets, yards and gardens, and where: trees, hedges, bushes, benches, fences, playgrounds, poles.

    python3 tools/town.py [x z size out.png]      writes assets/town.z

Run tools/streets.py first: this reads the shapes it leaves in tools/.streets.pickle. The map says where the buildings, streets,
paths and parks are. It doesn't say where a single bench or bush is, so all of that is made up here, by rule: nothing stands in
a road or a path, in front of a door, on the way the game guides you along, or where the first chapter is played.
"""
import gzip, json, math, pickle, sys, time
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np, shapely as s
from shapely.geometry import LineString, Point, Polygon, box
sys.path.insert(0, str(Path(__file__).resolve().parent))
from streets_pack import Pack
import doors
ROOT = Path(__file__).resolve().parent.parent
began = time.time(); say = lambda *a: print(f'{time.time() - began:5.0f}s', *a, flush=True)
world = json.load(gzip.open(ROOT / 'assets/world.json.gz')); detail = json.load(open(ROOT / 'assets/city-detail.json')); places = json.load(open(ROOT / 'assets/places.json')); routes = json.load(open(ROOT / 'assets/routes.json'))
g = pickle.load(open(ROOT / 'tools/.streets.pickle', 'rb')); R = np.random.default_rng(1067)
# The order matters: src/town.js knows things by these numbers
KINDS = 'maple linden birch poplar rowan apple spruce lilac shrub barberry warm mixed bench plank bin planter bed tyre table kiosk0 kiosk1 kiosk2 kiosk3 hut store porch phone skips board pillar hoarding pole swing slide sandbox roundabout climber bars washing carpets logs greenhouse veg pump boat'.split()
RUNS = 'hedge hoop rail picket boards sheet net gas wires wicket gates'.split()
parts = lambda q: [p for p in s.get_parts(q) if p.geom_type == 'Polygon' and p.area > 1e-4]
# The road network is one enormous shape. Its outline in short bits is quick to measure to, and whether you're inside it is a separate question
SHAPE = {k: s.union_all(parts(g[k])) for k in ('road', 'path', 'paved', 'solid', 'wet', 'track', 'made', 'island')}; [s.prepare(q) for q in SHAPE.values()]
def bits(q): return [LineString(c[i:i + 9]) for r in s.get_rings(s.get_parts(q)) for c in [s.get_coordinates(r)] for i in range(0, len(c) - 1, 8)]
TREE = {k: s.STRtree(bits(q)) for k, q in SHAPE.items()}
ways = []
for p in routes.values(): ways += [LineString(q) for q in zip(p, p[1:]) if q[0] != q[1]]
TREE['guide'] = s.STRtree(ways); TREE['door'] = s.STRtree([Point(v[0] + v[2] * 3, v[1] + v[3] * 3) for v in places['venues']]); TREE['post'] = s.STRtree([Point(a[0], a[1]) for a in g['posts'] + g['signs']]); TREE['zebra'] = s.STRtree([Point(a[0], a[1]) for a in g['zebras']])
PORCHES = doors.find(world, detail, places); TREE['porch'] = s.STRtree([Point(x + u * 2.4, z + v * 2.4) for x, z, u, v, _ in PORCHES]); TREE['court'] = s.STRtree([box(x - 10, z - 15, x + 10, z + 15) for x, z, _ in places['courts']])
hx, hz, nx, nz = places['venues'][0][:4]; YARD = (hx + 4 * nx - 28, hz + 4 * nz + 13)
def gap(what, x, z, far=8.):
    """How far these points are from the nearest road, path, wall..., up to `far`."""
    d = np.full(len(x), float(far)); (i, _), e = TREE[what].query_nearest(s.points(x, z), max_distance=far, return_distance=True, all_matches=False); d[i] = e
    if what in SHAPE: d[s.contains_xy(SHAPE[what], x, z)] = 0
    return d
def room(x, z, r, road=1.7, path=.5, wall=.5, solid=True, guide=1.0, door=5.5):
    """Which of these places have room for something `r` across from its middle."""
    x, z = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(z, float)); ok = np.hypot(x - YARD[0], z - YARD[1]) > (36 if solid else 20); need = [('solid', wall), ('road', road), ('path', path), ('paved', path), ('track', 2.2), ('wet', 1), ('made', .5), ('island', .6), ('court', 1.5), ('guide', guide), ('door', door - r), ('post', .5)]
    for what, n in need:
        i = np.flatnonzero(ok)
        if not len(i): break
        ok[i] = gap(what, x[i], z[i], r + n + .01) >= r + n
    return ok
taken = defaultdict(list)
def clash(x, z, r):
    i, j = int(x // 8), int(z // 8); return any(math.hypot(a - x, b - z) < r + c for u in (-1, 0, 1) for v in (-1, 0, 1) for a, b, c in taken[i + u, j + v])
def keep(x, z, r): taken[int(x // 8), int(z // 8)].append((x, z, r))
items, runs, PLACED = defaultdict(list), [], [0]
def put(kind, x, z, a=0., size=1., tone=None, r=None, wide=None):
    """a: which way it faces, as the game turns things. r: how much room to leave round it."""
    items[kind].append((x, z, a % (2 * math.pi), size, int(R.integers(16)) if tone is None else tone, wide or 1)); r and keep(x, z, r); PLACED[0] += 1
def run(kind, a, b, tone): runs.append((RUNS.index(kind), int(tone), a, b)); n = max(1, int(math.dist(a, b) // 2)); [keep(a[0] + (b[0] - a[0]) * (i + .5) / n, a[1] + (b[1] - a[1]) * (i + .5) / n, .9) for i in range(n)]
face = lambda u, v: math.atan2(u, v)

# ---- what the small buildings are. The map only has their outline; among blocks of flats nobody has a wooden cottage that size ----------------------
B = []
for q in world:
    if q[0] == 'b' and len(q[2]) > 3: p = s.make_valid(Polygon(q[2])); c = p.centroid; B.append((c.x, c.y, p.area, detail['styles'].get(str(q[3]), 'public'), q[3], q[2], p, q[1]))
near = defaultdict(list); [near[int(b[0] // 80), int(b[1] // 80)].append(b) for b in B]
def around(x, z, far): return [b for i in (-1, 0, 1) for j in (-1, 0, 1) for b in near[int(x // 80) + i, int(z // 80) + j] if math.hypot(b[0] - x, b[1] - z) < far]
named = detail['names']; restyle = []; HOMES = []
for x, z, area, style, n, p, poly, h in B:
    if str(n) in named: continue
    if style == 'house' or style in ('garage', 'public', 'shop') and area < 60:
        a = [b for b in around(x, z, 75) if b[4] != n]; flats = sum(b[3] in ('apartment', 'public', 'shop', 'station', 'college') and b[2] > 250 for b in a); homes = sum(b[3] == 'house' and b[2] > 45 for b in a)
        if flats < 2 or homes > 3:
            if style == 'house': HOMES.append((x, z, n, p, poly, area))
            continue
        q = s.minimum_rotated_rectangle(poly); c = list(q.exterior.coords)[:4]; sides = [(math.dist(c[i], c[(i + 1) % 4]), c[i], c[(i + 1) % 4]) for i in range(4)]; d = gap('path', np.array([x]), np.array([z]), 20)[0]; d = min(d, gap('paved', np.array([x]), np.array([z]), 20)[0]); road = gap('road', np.array([x]), np.array([z]), 20)[0]
        if area > 75: restyle.append((n, 0 if area > 110 else 3)); continue
        best = None
        for L, a_, b_ in sides:      # its front is the long side that looks at where people walk
            m = ((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2); o = (m[0] - x, m[1] - z); k = math.hypot(*o) or 1; o = (o[0] / k, o[1] / k); f = np.array([m[0] + o[0] * 2]), np.array([m[1] + o[1] * 2]); t = min(gap('path', *f, 15)[0], gap('paved', *f, 15)[0], gap('road', *f, 15)[0] + 1) - L * .6
            if best is None or t < best[0]: best = (t, L, k * 2, o)
        _, L, D, o = best; shop = area <= 36 and (d < 7 or road < 9) and min(L, D) > 1.7
        if shop: put(f'kiosk{abs(n) // 7 % 4}', x, z, face(*o), L / 3.0, abs(n) % 16, max(L, D) / 2, D / 2.4); restyle.append((n, 1))
        else: put('hut' if abs(n) % 3 else 'store', x, z, face(*o), L / 4, abs(n) % 16, max(L, D) / 2, D / 3); restyle.append((n, 2))
say('small buildings put right', Counter(k for _, k in restyle), 'homes', len(HOMES))

# ---- blocks of flats: porches, a strip of garden under the windows, and what goes on in the yard -------------------------------------------------------
porch_of = defaultdict(list)
for x, z, u, v, n in PORCHES: put('porch', x, z, face(u, v)); porch_of[n].append((x, z, u, v))
flats = [b for b in B if b[3] == 'apartment']; spare = defaultdict(list)
for x0, z0, area, style, n, p, poly, h in flats + [b for b in B if b[3] in ('public', 'college', 'shop') and b[2] > 220 and str(b[4])]:
    mine = porch_of.get(n, []); home = style == 'apartment'; kind = R.choice(['hoop', 'picket', '', 'hoop']) if home else ''; tone = int(R.integers(16)); flower = R.random() < .55
    for (a, c), (e, f) in zip(p, p[1:]):
        L = math.dist((a, c), (e, f))
        if L < 7: continue
        dx, dz = (e - a) / L, (f - c) / L; u, v = -dz, dx
        if poly.contains(Point((a + e) / 2 + u * .3, (c + f) / 2 + v * .3)): u, v = -u, -v
        t = np.arange(1.2, L - .8, 1.35); t = t + R.normal(0, .18, len(t)); o = 1.55 + R.normal(0, .12, len(t)); X, Z = a + dx * t + u * o, c + dz * t + v * o
        ok = room(X, Z, .55, road=1.3, path=.35, wall=.55, solid=False, guide=.9) & (gap('porch', X, Z, 4) > 2.9); deep = 3.1; fx, fz = a + dx * t + u * deep, c + dz * t + v * deep; line = ok & room(fx, fz, .1, road=1.3, path=.3, wall=1, guide=.8) & (gap('porch', fx, fz, 4) > 2.5)
        if not home: ok &= R.random(len(t)) < .55
        for i in np.flatnonzero(ok):
            if clash(X[i], Z[i], .3): continue
            q = R.random(); big = home and q < .10
            if big: put('lilac', X[i] + u * .35, Z[i] + v * .35, R.uniform(0, 6.3), R.uniform(.8, 1.15), r=.9)
            elif q < .50: put('shrub', X[i], Z[i], R.uniform(0, 6.3), R.uniform(.8, 1.35), r=.4)
            elif q < .60: put('barberry', X[i], Z[i], R.uniform(0, 6.3), R.uniform(.75, 1.1), r=.4)
            elif q < .90 and flower: [put('mixed' if (i // 5 + n) % 2 else 'warm', X[i] + dx * k + u * R.uniform(-.3, .8), Z[i] + dz * k + v * R.uniform(-.3, .8)) for k in (-.3, .35)]
        if kind:
            i = 0
            while i < len(t):
                if not line[i]: i += 1; continue
                j = i
                while j + 1 < len(t) and line[j + 1]: j += 1
                if j - i >= 2: run(kind, (a + dx * (t[i] - .6) + u * deep, c + dz * (t[i] - .6) + v * deep), (a + dx * (t[j] + .6) + u * deep, c + dz * (t[j] + .6) + v * deep), tone)
                i = j + 1
    for i, (x, z, u, v) in enumerate(mine):     # somewhere for the grandmothers to sit, on both sides of the door if there's space
        for k in ((1, -1) if i % 2 else (1,)):
            X, Z = x + u * 3.1 - v * k * 1.75, z + v * 3.1 + u * k * 1.75
            if room(X, Z, .6, road=1.6, path=.0, wall=1.2)[0] and not clash(X, Z, .5): put('bench' if (n // 3) % 3 else 'plank', X, Z, face(v * k, -u * k), 1, tone, .9)
        X, Z = x + u * 2.2 + v * 1.45, z + v * 2.2 - u * 1.45
        if room(X, Z, .2, road=1.6, path=.0, wall=1.2)[0] and not clash(X, Z, .2): put('bin', X, Z, 0, r=.3)
    if home and mine:
        u, v = mine[len(mine) // 2][2:]; m = mine[len(mine) // 2]; A = R.uniform(-1.25, 1.25, 260); D = R.uniform(9, 46, 260); w = np.cos(A), np.sin(A); X = m[0] + (u * w[0] - v * w[1]) * D; Z = m[1] + (v * w[0] + u * w[1]) * D; spare[n] = [X, Z, face(u, v)]
say('porches', len(items['porch']), 'garden fences', len(runs))
def scatter(name, far, r, **k):
    """One of these for each yard that has the room, no nearer to the last than `far`."""
    done = []; fit = {}
    for n, (X, Z, a) in spare.items():
        ok = np.flatnonzero(room(X, Z, r, **k))
        for i in ok:
            if any(math.hypot(X[i] - q[0], Z[i] - q[1]) < far for q in done) or clash(X[i], Z[i], r): continue
            done.append((X[i], Z[i], a)); keep(X[i], Z[i], r); break
    return done
turned = lambda x, z, a, i, o: (x + math.cos(a) * i + math.sin(a) * o, z - math.sin(a) * i + math.cos(a) * o)
grounds = scatter('playground', 95, 7.6, road=2.5, path=.8, wall=5)
for x, z, a in grounds:
    t = int(R.integers(16)); L = [('swing', -4.2, -3.6, 0), ('slide', 3.8, -3.0, 0), ('sandbox', .3, 2.6, 0), ('roundabout' if t % 2 else 'climber', -4.0, 2.7, .4), ('bars' if t % 3 else 'climber', 4.4, 3.4, math.pi / 2)]
    for k, i, o, b in L: X, Z = turned(x, z, a, i, o); put(k, X, Z, a + b, 1, int(R.integers(16)))
    for i, o, b in ((0, -6.2, 0), (-2.4, 6.3, math.pi), (2.6, 6.3, math.pi)): X, Z = turned(x, z, a, i, o); put('bench', X, Z, a + b, 1, t)
    X, Z = turned(x, z, a, 1.5, -6.2); put('bin', X, Z); [put('tyre', *turned(x, z, a, -7.1, -3 + i * 1.1), 0, .9) for i in range(5)]
for name, far, r, k in (('washing', 55, 3.0, dict(path=.8, wall=3)), ('carpets', 85, 1.7, dict(path=.6, wall=2)), ('table', 75, 1.5, dict(path=.6, wall=3)), ('board', 130, 1.0, dict(path=.4, wall=2))): [put(name, x, z, a + (math.pi / 2 if name == 'washing' and i % 2 else 0)) for i, (x, z, a) in enumerate(scatter(name, far, r, **k))]
bays = []
for n, (X, Z, a) in spare.items():      # the bins stand where a lorry can get at them
    d = gap('road', X, Z, 9); ok = np.flatnonzero((d > 2.8) & (d < 5.5)); ok = ok[room(X[ok], Z[ok], 2.4, road=.3, path=.4, wall=6)] if len(ok) else ok
    for i in ok:
        if any(math.hypot(X[i] - q[0], Z[i] - q[1]) < 110 for q in bays) or clash(X[i], Z[i], 2.4): continue
        q = Point(s.shortest_line(Point(X[i], Z[i]), TREE['road'].geometries[TREE['road'].query_nearest(Point(X[i], Z[i]), all_matches=False)[0]]).coords[1]); bays.append((X[i], Z[i])); put('skips', X[i], Z[i], face(q.x - X[i], q.y - Z[i]), r=2.8); break
say('playgrounds', len(grounds), 'bin bays', len(bays), 'washing', len(items['washing']))

# ---- big streets: a hedge beside the path, trees in rows, benches facing the traffic, flowers by the shops --------------------------------------------------
town = g['town']; s.prepare(town); walkable = s.union_all([g['path'], g['paved']]); s.prepare(walkable); s.prepare(g['road']); hoardings, phones, pillars = [], [], []
def steps(line, each):
    n = int(line.length / each); d = (np.arange(n) + .5) * line.length / max(n, 1); P = s.get_coordinates(s.line_interpolate_point(line, d)) if n else np.zeros((0, 2)); Q = s.get_coordinates(s.line_interpolate_point(line, np.minimum(d + .5, line.length))) if n else P; T = Q - P; T /= np.hypot(*T.T)[:, None] + 1e-9; return d, P, T
trees_done = 0
for l, w, kind in g['mains']:
    for side in (-1, 1):
        d, P, T = steps(l, 1.0)
        if not len(d): continue
        N = np.column_stack([-T[:, 1], T[:, 0]]) * side; inside = s.contains_xy(town, P[:, 0], P[:, 1]); first = np.full(len(d), 99.); last = np.full(len(d), 99.)
        for o in np.arange(w / 2 + .6, w / 2 + 15, .35):      # where the path beside the street begins and ends
            c = s.contains_xy(walkable, *(P + N * o).T); first = np.where(c & (first > 90), o, first); last = np.where(~c & (first < 90) & (last > 90), o, last)
        tone = int(R.integers(16)); species = ['linden', 'maple', 'linden', 'birch', 'rowan', 'maple'][int(l.length * 7) % 6]
        # a hedge in the grass between road and path; or, where the path's at the kerb, behind it
        o = np.where(first - w / 2 > 3.1, first - .95, np.where(last < 90, last + .75, 99)); X, Z = (P + N * o[:, None]).T; wave = np.sin(d * .11 + tone) + .6 * np.sin(d * .037 + tone * 2); ok = inside & (o < 90) & (wave > -.35)
        ok[ok] = room(X[ok], Z[ok], .34, road=1.7, path=.30, wall=1.6, guide=1.1, door=7) & (gap('zebra', X[ok], Z[ok], 9) > 7.5); i = 0
        while i < len(d):
            if not ok[i]: i += 1; continue
            j = i
            while j + 1 < len(d) and ok[j + 1] and j - i < 26 and abs(o[j + 1] - o[i]) < .6: j += 1
            if j - i >= 4: run('hedge', (X[i], Z[i]), (X[j], Z[j]), tone)
            i = j + (1 if j - i < 26 else 4)
        # trees
        k = np.arange(4, len(d), 9) if len(d) > 6 else np.zeros(0, int); k = np.clip(k + R.integers(-1, 2, len(k)), 0, len(d) - 1); o = np.where(first - w / 2 > 4.4, (first + w / 2) / 2 - .4, np.where(last < 90, last + 2.5, w / 2 + 3.4)); X, Z = (P + N * o[:, None]).T
        good = inside[k] & room(X[k], Z[k], .35, road=1.55, path=.7, wall=3.1, guide=1.3, door=8) & (gap('zebra', X[k], Z[k], 9) > 6) & (gap('post', X[k], Z[k], 4) > 2.6)
        for i in k[good]:
            if not clash(X[i], Z[i], 2.2): put(species if R.random() < .86 else 'rowan', X[i], Z[i], R.uniform(0, 6.3), R.uniform(.72, 1.05), r=2.0); trees_done += 1
        # benches on the far side of the path, looking at the street, each with its bin
        for i in range(18, len(d), 38):
            if not inside[i] or last[i] > 90: continue
            X1, Z1 = P[i] + N[i] * (last[i] + .62)
            if room(X1, Z1, .5, road=1.8, path=.0, wall=1.2, guide=1.1, door=7)[0] and not clash(X1, Z1, .9): put('bench', X1, Z1, face(*-N[i]), 1, tone, 1.1); b = P[i] + N[i] * (last[i] + .5) + T[i] * 1.45; room(*b, .2, path=.0, guide=.9)[0] and put('bin', *b, 0, r=.3)
        if kind in ('primary', 'secondary', 'tertiary'):
            for i in range(40, len(d), 20):
                q = P[i] + N[i] * (w / 2 + 4.2)
                if not any(math.hypot(q[0] - a, q[1] - b) < 420 for a, b in hoardings) and room(*q, 1.4, road=1.2, path=.8, wall=7)[0] and not clash(*q, 3): hoardings.append(tuple(q)); put('hoarding', *q, face(*T[i]), r=3)
# railings each side of a crossing on the widest roads
for x, z, a, w in g['zebras']:
    if w < 9: continue
    dx, dz = math.sin(a), math.cos(a)
    for side in (-1, 1):
        for e in (-1, 1):
            q = [(x + dz * side * (w / 2 + .38) + dx * e * t, z - dx * side * (w / 2 + .38) + dz * e * t) for t in (2.6, 4.6, 6.6)]; m = np.array(q)
            if (gap('road', *m.T, 1) > .2).all() and (gap('path', *m.T, 2) > .3).all() and (gap('guide', *m.T, 2) > 1).all() and (gap('post', *m.T, 2) > .35).all(): run('rail', q[0], q[2], 0)
say('street trees', trees_done, 'hedges', sum(r[0] == 0 for r in runs), 'benches', len(items['bench']))
for b in B:      # in front of shops, schools and offices: bowls of flowers, a bed, now and then a pillar or a telephone
    x0, z0, area, style, n, p, poly, h = b
    if style not in ('public', 'shop', 'college', 'station', 'bus', 'arena') or area < 220: continue
    for (a, c), (e, f) in zip(p, p[1:]):
        L = math.dist((a, c), (e, f))
        if L < 12: continue
        dx, dz = (e - a) / L, (f - c) / L; u, v = -dz, dx
        if poly.contains(Point((a + e) / 2 + u * .3, (c + f) / 2 + v * .3)): u, v = -u, -v
        for t in np.arange(3, L - 2, 6.5):
            x, z = a + dx * t + u * 4.6, c + dz * t + v * 4.6
            if R.random() < .4 and room(x, z, .7, road=1.6, path=.15, wall=2)[0] and gap('path', *np.array([[x], [z]]), 5)[0] < 4 and not clash(x, z, .8): put('planter', x, z, r=.9)
        m = (a + dx * L / 2 + u * 8, c + dz * L / 2 + v * 8)
        if room(*m, 1.7, road=2, path=.3, wall=4)[0] and gap('path', *np.array([[m[0]], [m[1]]]), 9)[0] < 7 and not clash(*m, 1.7): put('bed', *m, face(u, v), r=1.9)
        for name, L2, far, r in (('pillar', pillars, 260, .8), ('phone', phones, 320, .8)):
            m = (a + dx * (3 if name == 'phone' else L - 3) + u * 6, c + dz * (3 if name == 'phone' else L - 3) + v * 6)
            if not any(math.hypot(m[0] - q[0], m[1] - q[1]) < far for q in L2) and room(*m, r, road=2, path=.15, wall=2.5)[0] and not clash(*m, r): L2.append(m); put(name, *m, face(u, v), r=r + .3)
say('planters', len(items['planter']), 'pillars', len(pillars), 'telephones', len(phones))

# ---- the lawns between the blocks, and the parks and woods --------------------------------------------------------------------------------------------------
def sow(shape, each, mix, most=10 ** 9, wall=3.6, bushes=.12, path=1.2, road=2.3):
    x0, z0, x1, z1 = shape.bounds; n = int(min(most, shape.area / each) * ((x1 - x0) * (z1 - z0) / max(shape.area, 1))); n = min(n, 60000)
    if n < 1: return 0
    X, Z = R.uniform(x0, x1, n), R.uniform(z0, z1, n); i = np.flatnonzero(s.contains_xy(shape, X, Z)); X, Z = X[i], Z[i]
    if not len(X): return 0
    ok = room(X, Z, .35, road=road, path=path, wall=wall, guide=1.4, door=8); done = 0
    for i in np.flatnonzero(ok):
        if clash(X[i], Z[i], 2.3): continue
        put(mix[int(R.integers(len(mix)))], X[i], Z[i], R.uniform(0, 6.3), R.uniform(.75, 1.15), r=2.0); done += 1
        if R.random() < bushes: a = R.uniform(0, 6.3); x, z = X[i] + math.sin(a) * 2.6, Z[i] + math.cos(a) * 2.6; room(x, z, .8, road=1.8, path=.3, wall=1.2)[0] and put('lilac' if R.random() < .5 else 'shrub', x, z, a, R.uniform(.8, 1.3), r=.9)
    return done
n = 0
for q in parts(town): n += sum(sow(c, 105, ['birch', 'linden', 'maple', 'poplar', 'birch', 'linden', 'rowan', 'spruce', 'maple', 'poplar']) for x in range(int(q.bounds[0] // 300), int(q.bounds[2] // 300) + 1) for z in range(int(q.bounds[1] // 300), int(q.bounds[3] // 300) + 1) for c in parts(q.intersection(box(x * 300, z * 300, x * 300 + 300, z * 300 + 300))))
say('trees on the lawns', n); n = 0
for q in parts(town):      # and bushes in threes and fives, so that a lawn isn't a field
    k = int(q.area / 150); x0, z0, x1, z1 = q.bounds; k = int(k * (x1 - x0) * (z1 - z0) / q.area)
    for lot in range(0, k, 40000):
        m = min(40000, k - lot); X, Z = R.uniform(x0, x1, m), R.uniform(z0, z1, m); i = np.flatnonzero(s.contains_xy(q, X, Z)); X, Z = X[i], Z[i]; ok = np.flatnonzero(room(X, Z, 1.0, road=1.9, path=.5, wall=1.6, guide=1.3, door=8)) if len(X) else []
        for i in ok:
            if clash(X[i], Z[i], 1.2): continue
            kind = ['lilac', 'shrub', 'barberry', 'shrub'][int(R.integers(4))]; a0 = R.uniform(0, 6.3); c = int(R.integers(2, 6)); keep(X[i], Z[i], 1.2)
            for j in range(c):
                a = a0 + j * 2.4; r = (.55 if kind != 'lilac' else 1.1) * math.sqrt(j); x, z = X[i] + math.sin(a) * r, Z[i] + math.cos(a) * r
                if room(x, z, .5, road=1.8, path=.35, wall=1, guide=1.2)[0]: put(kind, x, z); n += 1
say('bushes on the lawns', n); greens = [s.make_valid(Polygon(q[2], [h for h in q[3] if len(h) > 3])) for q in world if q[0] == 'g' and len(q[2]) > 3]; n = 0
for q in greens:
    wild = q.area > 60000; mix = ['birch', 'spruce', 'spruce', 'birch', 'poplar', 'maple'] if wild else ['linden', 'maple', 'birch', 'linden', 'spruce', 'maple', 'rowan']
    for p in parts(q): n += sow(p, 120 if not wild else 150, mix, 1500 if wild else 900, bushes=.2)
say('trees in parks and woods', n)
inpark = s.STRtree(greens)
for l in g['walk']:      # benches along the paths through a park
    if l.length < 24: continue
    d, P, T = steps(l, 26)
    for i in range(len(d)):
        if not len(inpark.query(Point(P[i]), predicate='intersects')): continue
        k = 1 if i % 2 else -1; q = P[i] + np.array([-T[i][1], T[i][0]]) * k * 1.75
        if room(*q, .5, road=1.8, path=.0, wall=1.5)[0] and not clash(*q, .8): put('bench', *q, face(T[i][1] * k, -T[i][0] * k), r=1.1); b = q + T[i] * 1.4; room(*b, .2, path=.0)[0] and put('bin', *b, r=.3)

# ---- wooden houses: a fence along the lane with a gate in it, fences between neighbours, and a garden behind ---------------------------------------------------
home_at = np.array([(h[0], h[1]) for h in HOMES]); home_tree = s.STRtree([h[4] for h in HOMES]); FENCE = ['picket', 'picket', 'boards', 'boards', 'sheet', 'picket', 'net', 'boards']
look = {i: (FENCE[abs(h[2]) // 11 % 8], abs(h[2]) // 3 % 16) for i, h in enumerate(HOMES)}; lanes = [(l, w, t) for l, w, t, *_ in g['roads'] if t not in ('trunk', 'motorway') and l.length > 12]; fenced = set(); poles = 0
for l, w, t in lanes:
    d, P, T = steps(l, 2.0)
    if len(d) < 5: continue
    for side in (-1, 1):
        N = np.column_stack([-T[:, 1], T[:, 0]]) * side; X, Z = (P + N * (w / 2 + 2.45)).T; mx, mz = (P + N * (w / 2 + 11)).T; (i, j), e = home_tree.query_nearest(s.points(mx, mz), max_distance=13, return_distance=True, all_matches=False); own = np.full(len(d), -1); own[i] = j
        ok = own >= 0; ok[ok] = room(X[ok], Z[ok], .15, road=1.6, path=.7, wall=.5, guide=1.3, door=6)
        ok &= ~np.array([o and clash(a, b, .5) for a, b, o in zip(X, Z, ok)]); i = 0
        while i < len(d):
            if not ok[i]: i += 1; continue
            j = i
            while j + 1 < len(d) and ok[j + 1] and own[j + 1] == own[i]: j += 1
            if j - i >= 2:
                h = own[i]; kind, tone = look[h]; a, b = np.array([X[i], Z[i]]) - T[i], np.array([X[j], Z[j]]) + T[j]; L = math.dist(a, b); t_ = (b - a) / L; fresh = h not in fenced; fenced.add(h); mid = float((home_at[h] - a) @ t_); mid = min(max(mid + 3.5, 1.4), L - 1.4)
                wide = L > 11 and abs(HOMES[h][2]) % 5 < 3; cuts = [(mid - .58, mid + .58, 'wicket')] + ([(mid - 5.0, mid - 1.7, 'gates')] if wide and mid > 5.6 else [(mid + 1.7, mid + 5.0, 'gates')] if wide and L - mid > 5.6 else []); cuts = sorted(cuts) if fresh else []; at = 0
                for p0, p1, k in cuts + [(L, L, '')]:
                    if p0 - at > .5: run(kind, tuple(a + t_ * at), tuple(a + t_ * p0), tone)
                    if k: run(k, tuple(a + t_ * p0), tuple(a + t_ * p1), tone)
                    at = p1
                if fresh and R.random() < .28: q = a + t_ * (mid + 2.2 if mid + 3.4 < L else mid - 2.2) - N[i] * .62; room(*q, .3, road=.9, path=.4, wall=.6)[0] and put('plank', *q, face(*-N[i]), 1, tone)
                if fresh: [put('mixed' if h % 2 else 'warm', *(a + t_ * k + N[i] * R.uniform(.6, 1.2)), R.uniform(0, 6), R.uniform(.8, 1.3)) for k in np.arange(.8, L - .6, 1.1) if h % 3 == 0 and R.random() < .5]; [put('lilac', *(a + t_ * k + N[i] * 1.5), R.uniform(0, 6), R.uniform(.8, 1.1), r=1) for k in (1.5, L - 1.5) if R.random() < .4 and room(*(a + t_ * k + N[i] * 1.5), .8, path=.3, wall=.5)[0]]
                if j + 1 < len(d) and own[j + 1] >= 0 or R.random() < .5:      # back between this garden and the next
                    k = np.arange(1, 13) * 2 - 1; q = b + N[j] * k[:, None]; fit = room(q[:, 0], q[:, 1], .1, road=1.3, path=.6, wall=.45, guide=1.2, door=6); n = len(fit) if fit.all() else int(np.argmin(fit)); n >= 2 and run('boards' if kind == 'sheet' else 'net' if tone % 4 == 0 else kind, tuple(b), tuple(b + N[j] * n * 2), tone)
            i = j + 1
    # poles down one side, wires from each to the next; the yellow gas pipe down the other
    if (own >= 0).mean() < .25: continue
    side = 1 if int(l.length) % 2 else -1; last = None; N = np.column_stack([-T[:, 1], T[:, 0]]) * side
    for i in range(3, len(d), 16):
        for k in (0, 1, -1, 2, -2):
            if not 0 <= i + k < len(d): continue
            q = P[i + k] + N[i + k] * (w / 2 + 1.45)
            if room(*q, .15, road=1.15, path=.3, wall=.5, guide=.8)[0]:
                put('pole', *q, face(*T[i + k]), r=.5); poles += 1
                if last is not None and 14 < math.dist(last, q) < 46: runs.append((RUNS.index('wires'), 0, tuple(last), tuple(q)))
                last = q; break
        else: last = None
    if int(l.length * 3) % 3 == 0:
        q = P - N * (w / 2 + 2.95); ok = room(q[:, 0], q[:, 1], .1, road=2, path=.2, wall=.3, guide=.6, door=4); i = 0
        while i < len(d):
            if not ok[i]: i += 1; continue
            j = i
            while j + 1 < len(d) and ok[j + 1] and abs(T[j + 1] @ T[i]) > .998: j += 1
            if j - i >= 4: runs.append((RUNS.index('gas'), 0, tuple(q[i]), tuple(q[j])))
            i = j + 1
say('fences', Counter(RUNS[r[0]] for r in runs), 'poles', poles)
for x, z, n, p, poly, area in HOMES:
    a = R.uniform(0, 2 * math.pi, 14); r = math.sqrt(area) * .6 + R.uniform(2.5, 13, 14); X, Z = x + np.sin(a) * r, z + np.cos(a) * r; ok = room(X, Z, .9, road=4.5, path=1.2, wall=1.4, guide=2, door=7); c = s.minimum_rotated_rectangle(poly).exterior.coords; turn = face(c[1][0] - c[0][0], c[1][1] - c[0][1]); m = abs(n); want = ['apple'] * (1 + m % 3) + (['veg'] if m % 2 else []) + (['greenhouse'] if m % 6 == 0 else []) + ['lilac'] * (m % 4 == 0) + ['spruce'] * (m % 17 == 0) + ['birch'] * (m % 13 == 0)
    for i in np.flatnonzero(ok):
        if not want: break
        k = want[0]; big = dict(veg=2.5, greenhouse=2.6, apple=1.7, spruce=1.8, birch=1.6).get(k, 1.1)
        if clash(X[i], Z[i], big) or k in ('veg', 'greenhouse') and not room(X[i], Z[i], 2.3, road=3.2, path=.5, wall=.3)[0]: continue
        put(k, X[i], Z[i], turn if k in ('veg', 'greenhouse') else R.uniform(0, 6.3), R.uniform(.85, 1.15) if k not in ('veg', 'greenhouse') else 1, r=big); want.pop(0)
    if m % 3 == 0:      # firewood against a wall
        L, a_, b_ = max((math.dist(c[i], c[i + 1]), c[i], c[i + 1]) for i in range(4)); o = np.array([(a_[0] + b_[0]) / 2 - x, (a_[1] + b_[1]) / 2 - z]); o /= np.hypot(*o) + 1e-9; q = np.array([(a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2]) + o * .45; room(*q, .3, road=3, path=.6, wall=-.2)[0] and not clash(*q, .8) and put('logs', *q, face(*o), r=1.1)
pumps = []
for l, w, t in lanes:
    d, P, T = steps(l, 20)
    for i in range(len(d)):
        q = P[i] + np.array([-T[i][1], T[i][0]]) * (w / 2 + 1.5)
        if not any(math.hypot(q[0] - a, q[1] - b) < 260 for a, b in pumps) and len(home_tree.query(Point(q).buffer(22))) > 2 and room(*q, .4, road=1, path=.4, wall=2)[0] and not clash(*q, .6): pumps.append(tuple(q)); put('pump', *q, face(T[i][1], -T[i][0]), 1, 4 if len(pumps) % 2 else 1, .8)
shore = g['wet'].boundary; rim = [q for q in s.get_parts(shore) if q.length > 200]; n = 0
for q in rim:
    d, P, T = steps(q, 90)
    for i in range(len(d)):
        for k in (1, -1):
            a = P[i] + np.array([-T[i][1], T[i][0]]) * k * 3.4
            if n < 60 and R.random() < .25 and room(*a, 1.6, road=4, path=1, wall=2)[0] and len(home_tree.query(Point(a).buffer(70))): put('boat', *a, face(*T[i]), r=2); n += 1; break

# A fence goes straight and a lane may not: cut out whatever touches a road, a path or a wall on its way
solid = [r for r in runs if RUNS[r[0]] not in ('wires', 'gas', 'hoop')]; runs = [r for r in runs if RUNS[r[0]] in ('wires', 'gas', 'hoop')]; n = [max(2, int(math.dist(a, b) / .4) + 1) for _, _, a, b in solid]; at = np.r_[0, np.cumsum(n)]; X, Z = (np.concatenate([np.linspace(r[2][i], r[3][i], m) for r, m in zip(solid, n)]) for i in (0, 1)); bad = (gap('road', X, Z, 1) < .32) | (gap('path', X, Z, 1) < .40) | (gap('track', X, Z, 3) < 1.6) | (gap('guide', X, Z, 1) < .55) | (gap('solid', X, Z, 1) < .05); cut = 0
for r, i, j in zip(solid, at, at[1:]):
    if not bad[i:j].any(): runs.append(r); continue
    cut += 1; k = i
    if RUNS[r[0]] in ('wicket', 'gates'): continue
    while k < j:
        if bad[k]: k += 1; continue
        e = k
        while e + 1 < j and not bad[e + 1]: e += 1
        if e - k >= 4: runs.append((r[0], r[1], (float(X[k]), float(Z[k])), (float(X[e]), float(Z[e]))))
        k = e + 1
say('fences trimmed', cut)

# ---- written down ---------------------------------------------------------------------------------------------------------------------------------------------------
f = Pack(); f.put([1]); f.table([((n, k), []) for n, k in sorted(restyle)] and [((n, k), np.zeros((1, 1))) for n, k in sorted(restyle)], [1])
order = lambda v: (v[0] // 25, v[1] // 25, v[0]); green = KINDS[:12]; f.table([((KINDS.index(k), ), np.array(sorted(v, key=order), float)[:, :2]) for k, v in items.items() if k in green], [10, 10]); f.table([((KINDS.index(k), ), np.array(sorted(v, key=order), float)) for k, v in items.items() if k not in green], [20, 20, 20, 20, 1, 20])
runs.sort(key=lambda r: (r[0], r[2][0] // 50, r[2][1] // 50)); f.table([((k, t), np.array([a, b])) for k, t, a, b in runs], [10, 10])
out = ROOT / 'assets/town.z'; out.write_bytes(gzip.compress(bytes(f.b), 9, mtime=0)); say({k: len(v) for k, v in items.items()}); say('things', sum(map(len, items.values())), 'lengths', len(runs), '->', len(f.b) // 1024, 'KB,', out.stat().st_size // 1024, 'KB packed')
if len(sys.argv) > 1:
    from PIL import Image, ImageDraw
    X, Z, S = map(float, sys.argv[1:4]); N = 1500; im = Image.new('RGB', (N, N), '#8f9a63'); d = ImageDraw.Draw(im); at = lambda a: ((a[0] - X + S) * N / 2 / S, (a[1] - Z + S) * N / 2 / S); view = box(X - S, Z - S, X + S, Z + S)
    for k, c in (('wet', '#6c93ad'), ('road', '#55565a'), ('paved', '#d8c9a8'), ('path', '#cdbb97'), ('solid', '#8a5a4a')):
        for q in parts(s.intersection(g[k], view)): d.polygon([at(a) for a in q.exterior.coords], fill=c); [d.polygon([at(a) for a in h.coords], fill='#8f9a63') for h in q.interiors]
    for q in ways:
        a, b = q.coords; abs(a[0] - X) < S and abs(a[1] - Z) < S and d.line([at(a), at(b)], fill='#ff4fd0', width=1)
    for k, t, a, b in runs: abs(a[0] - X) < S + 40 and abs(a[1] - Z) < S + 40 and d.line([at(a), at(b)], fill=dict(hedge='#1f5a22', wires='#99a', gas='#e0b020', hoop='#fff', rail='#fff', wicket='#f33', gates='#f33').get(RUNS[k], '#3a2413'), width=3 if RUNS[k] not in ('wires', 'gas') else 1)
    for k, v in items.items():
        for q in v:
            if abs(q[0] - X) < S and abs(q[1] - Z) < S: u, w = at(q); r = N / 2 / S * dict(linden=2, maple=2, birch=1.6, poplar=1.6, spruce=1.7, rowan=1.3, apple=1.5, lilac=1, shrub=.55, barberry=.55, warm=.3, mixed=.3).get(k, .8); c = '#2f7a30' if k in KINDS[:10] else '#ff9a2a' if k in ('warm', 'mixed') else '#2a5cff'; d.ellipse([u - r, w - r, u + r, w + r], outline=c, width=2) if k in KINDS[:7] else d.ellipse([u - r, w - r, u + r, w + r], fill=c)
    im.save(sys.argv[4])
