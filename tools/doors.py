"""Where the ways into the blocks of flats are. tools/streets.py lays a step of path to each, tools/town.py puts up the porch.

The map has the outline of every block but not its doors. They go on the side away from the nearest big street, one to
every four windows, in the blank bit of wall the painted ground floors leave for them (see raiseWall in src/walls.js).
"""
import math
import numpy as np, shapely as s
from shapely.geometry import LineString, Point, Polygon
MAIN = ('primary', 'secondary', 'tertiary', 'trunk_link', 'primary_link')
def find(world, detail, places):
    """[x, z, outwards x, outwards z, the building's number]"""
    builds = [(q[2], q[3], q[1]) for q in world if q[0] == 'b' and len(q[2]) > 3]; shapes = [s.make_valid(Polygon(p)) for p, _, _ in builds]; tree = s.STRtree(shapes)
    big = [LineString(q[2]) for i, q in enumerate(world) if q[0] == 'r' and (q[1] >= 7)]; streets = s.STRtree(big); lines = [(LineString(q[2]), q[1] / 2 if q[0] == 'r' else .5) for q in world if q[0] in 'rp']; lanes = s.STRtree([l for l, _ in lines]); venues = [(v[0], v[1]) for v in places['venues']]; out = []
    for (p, n, h), shape in zip(builds, shapes):
        if detail['styles'].get(str(n)) != 'apartment' or h < 5: continue
        walls = []
        for (a, c), (u, v) in zip(p, p[1:]):
            L = math.dist((a, c), (u, v))
            if L < 15: continue
            dx, dz = (u - a) / L, (v - c) / L; nx, nz = -dz, dx
            if shape.contains(Point((a + u) / 2 + nx * .3, (c + v) / 2 + nz * .3)): nx, nz = -nx, -nz
            far = [streets.geometries[i].distance(Point((a + u) / 2 + nx * 9, (c + v) / 2 + nz * 9)) for i in streets.query_nearest(Point((a + u) / 2 + nx * 9, (c + v) / 2 + nz * 9), all_matches=False)]; walls.append((min(far[0] if far else 200, 200) + min(L, 60) * .25, a, c, dx, dz, nx, nz, L))
        if not walls: continue
        best = max(w[0] for w in walls); main = max(walls, key=lambda w: w[0])
        for w in walls:
            _, a, c, dx, dz, nx, nz, L = w
            if w is not main and (dx * main[3] + dz * main[4] > -2 and (nx * main[5] + nz * main[6] < .9)): continue     # only walls that look the same way
            bays = max(1, round(L / 3.2)); k = L / (bays * 3.2); at = 6.4
            while at * k < L - 2.4:
                x, z = a + dx * at * k, c + dz * at * k; at += 12.8
                if any(math.hypot(x - q[0], z - q[1]) < 5 for q in venues): continue
                room = Polygon([(x + dx * i + nx * o, z + dz * i + nz * o) for i, o in ((-1.2, .2), (1.2, .2), (1.2, 4), (-1.2, 4))])
                if len([i for i in tree.query(room, predicate='intersects') if shapes[i].intersection(room).area > .05]): continue
                step = Point(x + nx, z + nz)      # not where a lane or a path runs along the foot of the wall
                if any(lines[i][0].distance(step) < lines[i][1] + 1.4 for i in lanes.query(step, predicate='dwithin', distance=9)): continue
                out.append((x, z, nx, nz, n))
    return out
