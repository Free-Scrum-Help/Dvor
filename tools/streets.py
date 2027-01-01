"""Kerbs, pavements, paths and crossings for the whole map, worked out from the road and path lines.

    python3 tools/streets.py            writes assets/streets.z, and tools/.streets.pickle for tools/town.py

Needs numpy and shapely. The game only has to lift the result off the page (src/streets.js).
All lengths are in centimetres in the file, metres in here. Along every line the road, or the
path, is on the left, so "outwards" is to the right: (dz, -dx).
"""
import gzip, json, math, sys, time
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np, shapely as s
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
sys.path.insert(0, str(Path(__file__).resolve().parent))
from streets_pack import Pack, thin
import rails, doors

ROOT = Path(__file__).resolve().parent.parent
world = json.load(gzip.open(ROOT / 'assets/world.json.gz'))
detail = json.load(open(ROOT / 'assets/city-detail.json'))
places = json.load(open(ROOT / 'assets/places.json'))
MAIN = ('primary', 'secondary', 'tertiary', 'trunk_link', 'primary_link')
CORNER, PAVE, LAWN, VERGE = 3.6, 2.1, 1.1, .7        # corner radius; pavement; grass bank behind a kerb, beside a path

began = time.time()
def say(*a): print(f'{time.time() - began:5.0f}s', *a, flush=True)
def polys(g): return [p for p in s.get_parts(g) if p.geom_type == 'Polygon' and p.area > 1e-4]
def lines(g): return [p for p in s.get_parts(s.line_merge(g) if g.geom_type == 'MultiLineString' else g) if p.geom_type == 'LineString']
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

roads, paths, builds, water = [], [], [], []
for i, q in enumerate(world):
    kind, w, p, b = q
    if kind == 'r':
        roads.append((LineString(p), w, (detail['roads'].get(str(i)) or ['', ''])[1] if isinstance(detail['roads'], dict) else detail['roads'][i][1], b, p))
    elif kind == 'p': paths.append((LineString(p), p))
    elif kind == 'b' and len(p) > 3: builds.append((s.make_valid(Polygon(p)), detail['styles'].get(str(b), 'public')))
    elif kind == 'w' and len(p) > 3: water.append(s.make_valid(Polygon(p, [h for h in b if len(h) > 3])))

# ---- where the ground is something else already: courts, the home yard's strip, the station's platforms
site, turn = (-2760.7872816479594, -1334.8048224593986), .3624244165169201
def on_station(x, z):
    a, b = x - site[0], z - site[1]; u, v = a * math.cos(turn) - b * math.sin(turn), a * math.sin(turn) + b * math.cos(turn)
    return (u >= -149) & (u <= 182) & (v >= -19.45 + np.maximum(0, u) * .015) & (v <= 25.25)
_u, _v = math.cos(turn), math.sin(turn)
square = box(651, 12, 729, 76)          # Lenin Square has paving of its own (src/landmarks.js)
island = square.union(Polygon([(site[0] + a * _u + b * _v, site[1] - a * _v + b * _u) for a, b in ((-149, -19.45), (0, -19.45), (182, -16.72), (182, 25.25), (-149, 25.25))])).union(s.union_all([box(x - 8.5, z - 13, x + 8.5, z + 13) for x, z, _ in places['courts']]))
hx, hz, nx, nz = places['venues'][0][:4]
yard = (hx + 4 * nx - 25, hz + 4 * nz + 13)
made = unary_union([square] + [box(x - 10, z - 15, x + 10, z + 15) for x, z, _ in places['courts']] + [box(yard[0] - 22.6, yard[1] - 1.8, yard[0] + 16.6, yard[1] + 1.8)])
s.prepare(made)

# ---- the carriageway: every road at its width, joined up, with the corners of junctions rounded
ends = Counter()
for line, w, t, b, p in roads:
    for a in (p[0], p[-1]): ends[tuple(a)] += 1
    for a in p[1:-1]: ends[tuple(a)] += 2
width_at = defaultdict(lambda: 99)
for line, w, t, b, p in roads:
    for a in p: width_at[tuple(a)] = min(width_at[tuple(a)], w)
flat = s.union_all([s.buffer(l, w / 2, cap_style='flat', join_style='round', quad_segs=4) for l, w, *_ in roads] + [Point(a).buffer(width_at[a] / 2, quad_segs=4) for a, n in ends.items() if n > 1])
road = s.make_valid(s.union_all([flat, flat.buffer(CORNER, quad_segs=5).buffer(-CORNER, quad_segs=5)])).simplify(.02)
say('carriageway', round(road.area / 1e6, 2), 'km2')
def ribbon(p, w):
    """The strip the game lays along a line: its two sides meet at each bend."""
    p = [a for i, a in enumerate(p) if not i or math.dist(a, p[i - 1]) > .05]
    if len(p) < 2: return
    n = [((f - c) / math.dist((a, c), (e, f)), -(e - a) / math.dist((a, c), (e, f))) for (a, c), (e, f) in zip(p, p[1:])]; side = []
    for i in range(len(p)):
        u, v = n[max(0, i - 1)], n[min(len(n) - 1, i)]; m = (u[0] + v[0], u[1] + v[1]); L = m[0] ** 2 + m[1] ** 2; k = 2 / L if L > .9 else 0; side.append((m[0] * k, m[1] * k) if k else u)
    for i in range(len(n)):
        (a, c), (e, f), u, v = p[i], p[i + 1], side[i], side[i + 1]; q = Polygon([(a + u[0] * w / 2, c + u[1] * w / 2), (e + v[0] * w / 2, f + v[1] * w / 2), (e - v[0] * w / 2, f - v[1] * w / 2), (a - u[0] * w / 2, c - u[1] * w / 2)])
        yield q if q.is_valid else s.make_valid(q)
bare = s.union_all([q for l, w, t, b, p in roads for q in ribbon(p, w)])
fill = [q for q in polys(road.difference(bare.buffer(.012))) if q.area > .03 and not q.buffer(-.045).is_empty]

solid = s.union_all([b for b, _ in builds]); wet = s.union_all(water)
town = s.union_all([b.buffer(38, quad_segs=2) for b, k in builds if k not in ('house', 'garage', 'industrial')])
close = s.union_all([b.buffer(26, quad_segs=2) for b, k in builds if k not in ('house', 'garage', 'industrial')])
track = s.union_all([LineString(c).buffer(2.85, quad_segs=2) for c, _ in rails.load()[1]]).buffer(1).buffer(-1)
for g in (road, solid, wet, town, close, track): s.prepare(g)
main_tree = s.STRtree([l for l, w, t, b, p in roads if t in MAIN or t == 'residential' and w >= 7]); mains = [(l, w, t) for l, w, t, b, p in roads if t in MAIN or t == 'residential' and w >= 7]
all_tree = s.STRtree([r[0] for r in roads])
say('town', round(town.area / 1e6, 2), 'km2')

def nearest(tree, x, z, far):
    d = np.full(len(x), float(far)); k = np.full(len(x), -1)
    if len(tree.geometries):
        (i, j), e = tree.query_nearest(s.points(x, z), max_distance=far, return_distance=True, all_matches=False); d[i] = e; k[i] = j
    return d, k
def away(tree, x, z, far): return nearest(tree, x, z, far)[0]

# ---- paths: wider along a main street; a mapped path beside a road stands in for its pavement
walk, along = [], []; walls = s.STRtree([b for b, _ in builds])
for x, z, u, v, *_ in places['venues']:          # a paved step out from every door you can use
    if on_station(np.array([x]), np.array([z]))[0]: continue
    for a in np.arange(6, 1.4, -.2):
        l = LineString([(x + u * .55, z + v * .55), (x + u * a, z + v * a)])
        if not len(walls.query(l.buffer(.8, cap_style='flat'), predicate='intersects')): walk.append((l, 1.8)); break
porches = doors.find(world, detail, places); ways = s.STRtree([l for l, _ in paths] + [r[0] for r in roads]); kept_doors = []
for x, z, u, v, n in porches:                     # and to the porch of every block of flats, from the nearest path or road in front of it
    a = Point(x + u * 1.9, z + v * 1.9); best = None
    for o in (0, -1.5, 1.5, -3, 3):
        ray = LineString([(x + u * 1.9 - v * o, z + v * 1.9 + u * o), (x + u * 26 - v * o, z + v * 26 + u * o)]); hit = [ray.project(q if q.geom_type == 'Point' else q.centroid) for i in ways.query(ray, predicate='intersects') for q in s.get_parts(ray.intersection(ways.geometries[i]))]
        if hit and (best is None or min(hit) < best[0] - 2): best = (min(hit), o)
    if not best: continue
    d, o = best; pts = [(x + u * .6, z + v * .6), (x + u * 2.6, z + v * 2.6)] + ([(x + u * 3.6 - v * o, z + v * 3.6 + u * o)] if o else []) + [(x + u * (1.9 + d) - v * o, z + v * (1.9 + d) + u * o)]; l = LineString(pts)
    if len([i for i in walls.query(l.buffer(.7, cap_style='flat'), predicate='intersects') if walls.geometries[i].distance(Point(x + u * .6, z + v * .6)) > .7 or walls.geometries[i].intersection(l).length > .1]): continue
    walk.append((l, 1.6)); kept_doors.append((x, z, u, v, n))
say(len(porches), 'doorways found,', len(kept_doors), 'kept')
for l, p in paths:
    n = max(2, int(l.length / 4)); q = [l.interpolate(i / n, normalized=True) for i in range(n + 1)]
    d, k = nearest(main_tree, np.array([a.x for a in q]), np.array([a.y for a in q]), 17)
    walk.append((l, 2.4 if (d < 16).mean() > .5 else 1.7))
    for (a, c), (e, f) in zip(p, p[1:]):
        m = Point((a + e) / 2, (c + f) / 2); i = main_tree.query_nearest(m, max_distance=14, all_matches=False)
        if len(i) and math.hypot(e - a, f - c) > .3:
            r = mains[i[0]][0]; t = r.project(m); u, v = r.interpolate(max(0, t - 1)), r.interpolate(min(r.length, t + 1)); L = u.distance(v) or 1
            if abs((e - a) * (v.x - u.x) + (f - c) * (v.y - u.y)) / L / math.hypot(e - a, f - c) > .8: along.append(LineString([(a, c), (e, f)]).buffer(1.2))
along_tree = s.STRtree(along or [Point(9e9, 9e9)])
raw_path = s.union_all([s.buffer(l, w / 2, cap_style='flat', join_style='mitre', mitre_limit=1.6) for l, w in walk] + [Point(l.coords[k]).buffer(w / 2, quad_segs=4) for l, w in walk for k in (0, -1)])
path = s.make_valid(raw_path.buffer(.9, quad_segs=3).buffer(-.9, quad_segs=3)).simplify(.02); path_tree = s.STRtree(polys(path))
solid_tree = s.STRtree([b for b, _ in builds])

# Where a path walks out into a road, the kerb comes down to meet it
edge = road.boundary; s.prepare(edge)
mouths, wide = [], []
for l, w in walk:
    if not s.intersects(edge, l): continue
    for q in s.get_parts(l.intersection(edge)):
        if q.geom_type == 'Point': mouths.append(q); wide.append(w / 2)
mouth_tree, wide = s.STRtree(mouths), np.array(wide)
say(len(mouths), 'places where a path meets a road')

def sample(ring, step=1.5):
    c = np.asarray(ring.coords); keep = np.r_[True, np.hypot(*np.diff(c, axis=0).T) > .02]; c = c[keep]
    if len(c) < 3: return None
    d = np.hypot(*np.diff(c, axis=0).T); n = np.maximum(1, np.ceil(d / step)).astype(int); k = np.repeat(np.arange(len(d)), n)
    f = np.concatenate([np.arange(m) / m for m in n]); q = c[k] + (c[k + 1] - c[k]) * f[:, None]
    t = np.roll(q, -1, 0) - np.roll(q, 1, 0); L = np.hypot(*t.T); L[L < 1e-9] = 1; t /= L[:, None]
    return q[:, 0], q[:, 1], t[:, 1], -t[:, 0]
def runs(ok, x, z, least):
    """Drop stretches shorter than `least` metres, going round the ring."""
    n = len(ok)
    if ok.all() or not ok.any(): return ok
    ok = ok.copy(); start = int(np.argmin(ok)); i = 0
    while i < n:
        a = (start + i) % n
        if not ok[a]: i += 1; continue
        j = i
        while j < n and ok[(start + j) % n]: j += 1
        idx = (start + np.arange(i, j)) % n
        if np.hypot(np.diff(x[idx]), np.diff(z[idx])).sum() < least: ok[idx] = False
        i = j
    return ok
def emit(out, care, kind, x, z, *attrs):
    """Split a ring where the kind of edge changes (0 = nothing there), and write each stretch."""
    n = len(kind); v = np.column_stack([x, z, *attrs]); cut = np.flatnonzero(kind != np.roll(kind, 1))
    if not len(cut):
        if kind[0]: out.append((int(kind[0]), thin(np.vstack([v, v[:1]]), .045, care)))
        return
    for a, b in zip(cut, np.r_[cut[1:], cut[0] + n]):
        if not kind[a]: continue
        q = v[np.arange(a, b + 1) % n]; q = q.copy(); q[-1, 2:] = q[-2, 2:]
        if np.hypot(*np.diff(q[:, :2], axis=0).T).sum() > .4: out.append((int(kind[a]), thin(q, .045, care)))

# ---- 1 soft shoulder, 2 kerb with a grass bank, 3 kerb with a pavement
kerbs, slabs = [], []
for poly in polys(road):
    for ring in s.get_rings(s.orient_polygons(poly)):
        got = sample(ring)
        if got is None: continue
        x, z, nx, nz = got; ahead = lambda d: (x + nx * d, z + nz * d)
        none = s.contains_xy(solid, *ahead(.1)) | s.contains_xy(made, x, z) | s.contains_xy(track, x, z) | on_station(x, z)
        urban = s.contains_xy(town, x, z); over = s.contains_xy(wet, *ahead(.4))
        d, k = nearest(mouth_tree, x, z, 6) if len(mouths) else (np.full(len(x), 6.), np.full(len(x), -1))
        rise = np.where(k >= 0, smooth(.15, .95, d - np.where(k >= 0, wide[k], 0)), 1.)
        gap = np.minimum(away(path_tree, *ahead(.2), LAWN), away(solid_tree, *ahead(.2), LAWN))
        for o in (.35, .7, 1.05): gap = np.where(s.contains_xy(road, *ahead(o)), np.minimum(gap, max(0, o - .35)), gap)
        gap = np.where(over, 0, gap)
        _, k = nearest(all_tree, x, z, 8); sort = np.array([roads[j][2] if j >= 0 else '' for j in k]); broad = np.array([roads[j][1] if j >= 0 else 0 for j in k])
        room = away(solid_tree, *ahead(.2), PAVE + .3) - .1
        pave = urban & s.contains_xy(close, x, z) & (np.isin(sort, MAIN) | (sort == 'residential') & (broad >= 7)) & (away(along_tree, *ahead(5.4), 6) > 5.6) & (room > 1.1) & ~over & ~none
        for o in (.6, 1.4, 2.4): pave &= ~s.contains_xy(road, *ahead(o))
        pave = runs(pave, x, z, 12)
        kind = np.where(none, 0, np.where(pave, 3, np.where(urban & (sort != 'track'), 2, 1)))
        emit(kerbs, (.5, .3, 0), kind, x, z, rise, np.where(pave, np.minimum(PAVE, room), gap), np.isin(sort, MAIN).astype(float))
        for a in range(len(x)):
            b = (a + 1) % len(x)
            if pave[a] and pave[b]: w1, w2 = min(PAVE, room[a]), min(PAVE, room[b]); slabs.append(Polygon([(x[a], z[a]), (x[b], z[b]), (x[b] + nx[b] * w2, z[b] + nz[b] * w2), (x[a] + nx[a] * w1, z[a] + nz[a] * w1)]))
paved = s.make_valid(s.union_all([s.make_valid(q) for q in slabs])).buffer(.02); s.prepare(paved); paved_tree = s.STRtree(polys(paved) or [Point(9e9, 9e9)]); road_tree = s.STRtree(polys(road))
say('kerbs', Counter(k for k, _ in kerbs), 'corners', len(fill), 'pavement', round(paved.area), 'm2')

# ---- paths: how high they are along their length, and the stone along both sides
def level(x, z):
    """2 cm over the road at a crossing, up to 10 on the grass, and up again to a raised pavement."""
    base = np.where(s.contains_xy(town, x, z), .10, .075); d = away(road_tree, x, z, 1.4); e = away(paved_tree, x, z, 1.4)
    return np.where(s.contains_xy(road, x, z), .02, np.maximum(.062 + (base - .062) * smooth(0, 1.3, d), .18 - (.18 - base) * smooth(0, 1.3, e) if len(slabs) else 0))
trod = road.union(paved); s.prepare(trod); inner = trod.buffer(-.7).union(island); walks = []
for l, w in walk:
    for q in lines(l.difference(inner)):
        if q.length < .8: continue
        L = q.length; n = max(1, math.ceil(L / 1.3)); t = np.unique(np.r_[np.linspace(0, L, n + 1), [q.project(Point(c)) for c in q.coords]]); c = s.get_coordinates(s.line_interpolate_point(q, t))
        c = c[np.r_[True, np.hypot(*np.diff(c, axis=0).T) > .02]]; walks.append((w, thin(np.column_stack([c, level(*c.T)]), .03, (3,))))
kept = s.make_valid(path.difference(trod.union(island))); lanes = s.union_all([q for w, v in walks for q in ribbon([tuple(a[:2]) for a in v], w)]); patch = [q for q in polys(kept.difference(lanes.buffer(.01))) if q.area > .02 and not q.buffer(-.03).is_empty]
edges = []; s.prepare(kept)
for poly in polys(kept):
    if poly.area < .5: continue
    for ring in s.get_rings(s.orient_polygons(poly)):
        got = sample(ring)
        if got is None: continue
        x, z, nx, nz = got; out = (x + nx * .12, z + nz * .12)
        none = s.contains_xy(trod, *out) | s.contains_xy(solid, *out) | s.contains_xy(made, x, z) | on_station(x, z)
        gap = np.minimum(away(solid_tree, *out, VERGE), away(road_tree, *out, VERGE)); gap = np.where(s.contains_xy(wet, *out), 0, gap)
        emit(edges, (4, .3), np.where(none, 0, np.where(s.contains_xy(town, x, z), 2, 1)), x, z, level(x, z), gap)
say('paths', len(walks), 'edges', Counter(k for k, _ in edges), 'patches', len(patch))

# ---- things that belong to a street: zebras, lamp posts, drains, manholes
zebras = []
for l, w in walk:
    for q in lines(l.intersection(road)):
        if not 5.5 < q.length < 17: continue
        m = q.interpolate(.5, normalized=True)
        i = main_tree.query_nearest(m, max_distance=4, all_matches=False)
        if not len(i) or not s.contains_xy(town, m.x, m.y): continue
        r, rw, _ = mains[i[0]]; t = r.project(m); c = r.interpolate(t); u, v = r.interpolate(max(0, t - 2)), r.interpolate(min(r.length, t + 2)); L = u.distance(v) or 1; dx, dz = (v.x - u.x) / L, (v.y - u.y) / L
        A, B = q.coords[0], q.coords[-1]; g = math.dist(A, B) or 1
        if abs((B[0] - A[0]) * dx + (B[1] - A[1]) * dz) / g > .6 or any(math.hypot(c.x - a[0], c.y - a[1]) < 16 for a in zebras): continue
        zebras.append((c.x, c.y, math.atan2(dx, dz), rw))
posts, drains, covers = [], [], []; zebra_tree = s.STRtree([Point(a[0], a[1]) for a in zebras] or [Point(9e9, 9e9)])
flagged = [(z[0] + sx * (z[3] / 2 + .75) * math.cos(z[2]) + sx * 2.6 * math.sin(z[2]), z[1] - sx * (z[3] / 2 + .75) * math.sin(z[2]) + sx * 2.6 * math.cos(z[2]), z[2] + (math.pi if sx > 0 else 0)) for z in zebras for sx in (-1, 1)]
def clear(x, z, r, wall): q = Point(x, z); return not (away(road_tree, np.array([x]), np.array([z]), r)[0] < r or away(path_tree, np.array([x]), np.array([z]), r)[0] < r or away(solid_tree, np.array([x]), np.array([z]), wall)[0] < wall) and not s.contains_xy(made, x, z) and not s.contains_xy(track, x, z) and not s.contains_xy(wet, x, z) and not on_station(np.array([x]), np.array([z]))[0]
signs = [f for f in flagged if clear(f[0], f[1], .3, .5)]
order = 0
for l, w, t in mains:
    n = int(l.length // 34)
    for i in range(n):
        a = (i + .5) * l.length / n; c = l.interpolate(a)
        if not s.contains_xy(town, c.x, c.y) or s.contains_xy(wet, c.x, c.y) or s.contains_xy(track, c.x, c.y): continue
        u, v = l.interpolate(max(0, a - 1)), l.interpolate(min(l.length, a + 1)); L = u.distance(v) or 1; dx, dz = (v.x - u.x) / L, (v.y - u.y) / L; order += 1
        for side in ((-1, 1) if w >= 10 and t in MAIN else ((-1,) if order % 2 else (1,))):
            for o in (0, 3, -3, 6, -6):
                x, z = c.x + dz * side * (w / 2 + .62) + dx * o, c.y - dx * side * (w / 2 + .62) + dz * o
                if clear(x, z, .42, .7) and zebra_tree.query_nearest(Point(x, z), max_distance=3.4).size == 0: posts.append((x, z, math.atan2(-dz * side, dx * side))); break
        if order % 2: covers.append((c.x + dz * w * .22, c.y - dx * w * .22))
for kind, v in kerbs:
    if kind < 2: continue
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(v[:, :2], axis=0).T))]
    for i in range(int((d[-1] + 14) // 42)):
        a = 21 + i * 42
        if a > d[-1] - 3: break
        j = int(np.searchsorted(d, a)) - 1; f = (a - d[j]) / (d[j + 1] - d[j]); A, B = v[j], v[j + 1]
        if min(A[2], B[2]) > .98 and d[j + 1] - d[j] > 1: drains.append((A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, math.atan2(B[0] - A[0], B[1] - A[1])))
say(len(zebras), 'zebras', len(signs), 'signs', len(posts), 'lamp posts', len(drains), 'drains', len(covers), 'manholes')

# ---- written small: whole centimetres, each point as a step from the one before, all the xs then all the zs
grid = lambda g: polys(g) if max(g.bounds[2] - g.bounds[0], g.bounds[3] - g.bounds[1]) < 14 else [q for x in range(int(g.bounds[0] // 12), int(g.bounds[2] // 12) + 1) for z in range(int(g.bounds[1] // 12), int(g.bounds[3] // 12) + 1) for q in polys(g.intersection(box(x * 12, z * 12, x * 12 + 12, z * 12 + 12)))]
near = lambda v: tuple(int(a) for a in (v[0][0] // 100, v[0][1] // 100))
def bits(shapes): return sorted([((), s.get_coordinates(q.exterior)[:-1]) for f in shapes for q in grid(f) if q.area > .02], key=lambda r: near(r[1]))
def spots(v): return [((), np.array(sorted(v, key=lambda a: (a[0] // 100, a[1]))))] if len(v) else []
f = Pack(); f.put([1])
f.table(sorted([((k, int(v[:, 4].mean() > .5)), v) for k, v in kerbs], key=lambda r: near(r[1])), [100, 100, 20, 20])
f.table(sorted([((k,), v) for k, v in edges], key=lambda r: near(r[1])), [100, 100, 200, 20])
f.table(sorted([((round(w * 10),), v) for w, v in walks], key=lambda r: near(r[1])), [100, 100, 200])
f.table(bits(fill), [100, 100]); f.table([(h, np.column_stack([v, level(*v.T)])) for h, v in bits(patch)], [100, 100, 200])
for v in (zebras, signs, posts, drains, [(a, b, 0) for a, b in covers]): f.table(spots(v), [100] * (4 if v is zebras else 3))
out = ROOT / 'assets/streets.z'; out.write_bytes(gzip.compress(bytes(f.b), 9, mtime=0))
# What tools/town.py builds on: everything above, as shapes
import pickle
pickle.dump(dict(road=road, path=kept, paved=paved, solid=solid, wet=wet, track=track, made=made, island=island, town=town, roads=roads, walk=[l for l, _ in walk], zebras=zebras, signs=signs, posts=posts, doors=kept_doors, mains=mains), open(ROOT / 'tools/.streets.pickle', 'wb'))
say('corners', len(fill), 'patches', len(patch), 'points', sum(len(v) for _, v in kerbs), sum(len(v) for _, v in edges), sum(len(v) for _, v in walks), '->', len(f.b) // 1024, 'KB,', out.stat().st_size // 1024, 'KB packed')
if len(sys.argv) > 1:   # a drawing to look at: python3 tools/streets.py x z size out.png
    from PIL import Image, ImageDraw
    X, Z, R = map(float, sys.argv[1:4]); N = 1400; im = Image.new('RGB', (N, N), '#7f8a55'); d = ImageDraw.Draw(im); f = lambda a: ((a[0] - X + R) * N / 2 / R, (a[1] - Z + R) * N / 2 / R); view = box(X - R, Z - R, X + R, Z + R)
    for g, c in ((road, '#55565a'), (paved, '#d8c9a8'), (kept, '#c9b38c'), (solid, '#8a5a4a')):
        for q in polys(g.intersection(view)):
            d.polygon([f(a) for a in q.exterior.coords], fill=c)
            for h in q.interiors: d.polygon([f(a) for a in h.coords], fill='#7f8a55')
    for k, v in kerbs:
        for A, B in zip(v, v[1:]):
            if abs(A[0] - X) < R + 50 and abs(A[1] - Z) < R + 50: d.line([f(A), f(B)], fill={1: '#886', 2: '#fff', 3: '#fe6'}[k] if min(A[2], B[2]) > .5 else '#f33', width=3)
    for k, v in edges:
        for A, B in zip(v, v[1:]):
            if abs(A[0] - X) < R + 50 and abs(A[1] - Z) < R + 50: d.line([f(A), f(B)], fill='#654', width=1)
    for c, v in (('#0ff', zebras), ('#ff0', posts), ('#00f', signs), ('#000', drains), ('#f0f', covers)):
        for a in v: u, w = f(a); d.ellipse([u - 4, w - 4, u + 4, w + 4], fill=c)
    im.save(sys.argv[4])
