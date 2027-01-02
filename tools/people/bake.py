"""Makes people/ from Microsoft Rocketbox avatars (MIT). The movements are Rocketbox's too, as already packed for Krysha.

  git clone https://github.com/microsoft/Microsoft-Rocketbox /tmp/k/rb
  pip install bpy opencv-python-headless pillow numpy
  ROCKETBOX=/tmp/k/rb KRYSHA=../krysha python tools/people/bake.py [who ...]

A person is a body and a head, each a shape shared by whoever has it, then that person's own colours. The colour of the hands
is worked out here so that they match the face. people/cast.json says who is made of what."""
import gzip, json, os, sys, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rb import *; from pack import *
import cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../people'); KRYSHA = os.environ.get('KRYSHA', '/home/claude/krysha')
KIND = {'CM': 'Professions/Construction_Male_', 'SM': 'Professions/Sports_Male_', 'M': 'Adults/Male_Adult_', 'F': 'Adults/Female_Adult_', 'BM': 'Professions/Business_Male_', 'BF': 'Professions/Business_Female_', 'MC': 'Children/Male_Child_', 'FC': 'Children/Female_Child_'}
path = lambda k: KIND[k[:-2]] + k[-2:]
def tex(k, what):
    f = [x for x in sorted(glob.glob(f'{R}Avatars/{path(k)}/Textures/*_{what}.tga'), key=len) if 'm156' not in x]; return np.asarray(Image.open(f[0]).convert('RGBA' if what == 'opacity_color' else 'RGB')).astype(np.float32) / 255
def where(part, n):
    """For every dot of a texture, where on the body it lands (metres)"""
    m = np.zeros((n, n, 3), np.float32); hit = np.zeros((n, n), np.uint8); uv = np.column_stack([part['uv'][:, 0] * n, (1 - part['uv'][:, 1]) * n])
    for t in part['tri']:
        a, b, c = uv[t]; x0, y0 = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 2, n)
        if x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); d = (b[1]-c[1])*(a[0]-c[0]) + (c[0]-b[0])*(a[1]-c[1])
        if abs(d) < 1e-9: continue
        u = ((b[1]-c[1])*(X-c[0]) + (c[0]-b[0])*(Y-c[1])) / d; v = ((c[1]-a[1])*(X-c[0]) + (a[0]-c[0])*(Y-c[1])) / d; w = 1 - u - v; k = (u > -.08) & (v > -.08) & (w > -.08); P = part['pos'][t]; m[y0:y1, x0:x1][k] = (u[..., None]*P[0] + v[..., None]*P[1] + w[..., None]*P[2])[k]; hit[y0:y1, x0:x1][k] = 1
    return m, hit > 0
lum = lambda a: a[..., :3] @ np.array([.3, .59, .11], np.float32)
hsv = lambda a: cv2.cvtColor(a.astype(np.float32), cv2.COLOR_RGB2HSV)
soft = lambda m, s=1.2: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
blend = lambda a, b, m: a * (1 - m[..., None]) + b * m[..., None]
C = lambda h: np.array([int(h[i:i+2], 16) / 255 for i in (1, 3, 5)], np.float32)
def dye(a, m, col, keep=.85):
    """Another colour, with the folds and the weave it had"""
    L = lum(a); mu = max(float(np.median(L[m])), 1e-3); return blend(a, np.clip((np.clip(L / mu, 0, 3) ** keep)[..., None] * C(col), 0, 1), soft(m))
lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.clip(c, 0, 9) + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, 9) ** (1 / 2.4) - .055)
def patch(a, m, r=6):
    """Takes a print or a label off, and lets the cloth close over it"""
    s = 1024; b = cv2.inpaint(cv2.resize((np.clip(a, 0, 1) * 255).astype(np.uint8), (s, s)), cv2.resize(m.astype(np.uint8), (s, s), interpolation=0), r, cv2.INPAINT_TELEA); return blend(a, cv2.resize(b, a.shape[:2]).astype(np.float32) / 255, soft(m, 3))
def save(a, name, size, q=84, **o):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((size, size), Image.LANCZOS); im.save(f'{OUT}/{name}.webp', quality=q, method=6, **o)
def fine(a, name, size, q):
    """Shared between people: never swap it for a smaller one"""
    f = f'{OUT}/{name}.webp'
    if not os.path.exists(f) or Image.open(f).width < size: save(a, name, size, q)
BARE = ('M16', 'M11', 'M01', 'M20', 'M06', 'F01', 'F08', 'F13', 'F17')   # short sleeves
class Avatar:
    def __init__(s, k):
        s.k = k; s.bones, s.parts = avatar(path(k)); s.at = {b['name'][6:]: b['world'][:3, 3] for b in s.bones}; s.eye = s.at['LEye']
    def cloth(s):
        s.c = tex(s.k, 'body_color'); s.P, s.hit = where(s.parts['body'], s.c.shape[0]); s.q = hsv(s.c); s.L = lum(s.c); s.x, s.y, s.z = (s.P[..., i] for i in range(3)); s.ax = np.abs(s.x); w = s.at['L Hand']; tone = (s.q[..., 0] < 42) & (s.q[..., 1] > .15) & (s.q[..., 1] < .78) & (s.L > .16)
        cuff = s.hit & (s.ax > w[0] - .05) & (s.ax < w[0] - .025) & (np.abs(s.y - w[1] - .03) < .12); sleeve = np.median(s.c[cuff], 0) if cuff.any() and s.k not in BARE else np.array([9, 9, 9.]); wide = .022 if s.k[0] != 'M' or s.k in BARE else -.002
        s.hand = s.hit & (s.ax > w[0] - wide) & (np.abs(s.y - w[1]) < .22) & tone & (np.abs(s.c - sleeve).sum(-1) > .16); s.hand = cv2.morphologyEx(s.hand.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9))); s.hand = cv2.morphologyEx(s.hand, cv2.MORPH_CLOSE, np.ones((25, 25))) > 0
        s.skin = s.hit & tone & (s.hand | (s.k in BARE) & (s.ax > s.at['L UpperArm'][0] + .03) & (s.q[..., 1] < .62) & (s.L > .3) | (s.y > s.at['Neck'][1] - .12) & (s.ax < .12) & (s.q[..., 1] < .62) & (s.q[..., 1] > .27) & (s.L > .5) | (s.y < s.at['L Calf'][1] + .12) & (s.y > .12) & (s.q[..., 1] < .62) & (s.L > .3) & (s.k in ('F12', 'F15'))); s.shoe = s.hit & (s.y < .105); return s
    def tone(s):
        c = tex(s.k, 'head_color'); P, h = where(s.parts['head'], c.shape[0]); e = s.eye; m = h & (np.abs(np.abs(P[..., 0]) - .038) < .014) & (np.abs(P[..., 1] - e[1] + .040) < .014) & (P[..., 2] > e[2] - .05); return lin(np.median(c[m], 0))
def write(name, part_of, parts, extra):
    arr = {}; meta = dict(name=name, parts={}, **extra)
    
    for k, g in parts.items():
        p, lo, sz = q16(g['pos']); uv = np.column_stack([g['uv'][:, 0], 1 - g['uv'][:, 1]]); ulo = uv.min(0); us = np.maximum(uv.max(0) - ulo, 1e-6); w8 = np.round(g['bw'] * 255); w8[:, 0] += 255 - w8.sum(1); meta['parts'][k] = dict(lo=lo, size=sz, ulo=ulo.tolist(), us=us.tolist())
        arr[k+'.pos'] = np.column_stack([p, np.zeros(len(p), np.uint16)]); arr[k+'.nor'] = n8(g['nor']); arr[k+'.uv'] = np.round((uv - ulo) / us * 65535).astype(np.uint16); arr[k+'.bi'] = g['bi'].astype(np.uint8); arr[k+'.bw'] = w8.astype(np.uint8); arr[k+'.tri'] = g['tri'].astype(np.uint16)
    tmp = f'{OUT}/{name}.bin'; pack(tmp, meta, arr); squeeze(tmp)
def squeeze(tmp):
    """Every column of numbers as steps from the one before, a byte at a time, then zipped: about two fifths of the size"""
    sys.path.insert(0, os.path.join(KRYSHA, 'tools/models')); import importlib.util as u; m = u.spec_from_file_location('sq', os.path.join(KRYSHA, 'tools/models/squeeze.py')); q = u.module_from_spec(m); m.loader.exec_module(q); import zlib
    d = zlib.decompress(q.squeeze(open(tmp, 'rb').read())); open(tmp[:-4] + '.z', 'wb').write(gzip.compress(d, 9, mtime=0)); os.remove(tmp)
def reshape(V, e, wide=1., jaw=1., nose=1., chin=0., brow=0.):
    """Somebody else's face out of the same one: broader, a different nose, a longer chin"""
    V = V.copy(); x, y, z = V.T; dy = y - e[1]; low = np.clip((-dy - .02) / .05, 0, 1) * np.clip((dy + .17) / .04, 0, 1); f = wide + (jaw - 1) * low * np.clip((z - e[2] + .09) / .05, 0, 1); V[:, 0] *= 1 + (f - 1) * np.clip((dy + .16) / .05, 0, 1)
    n = np.exp(-(x / .017) ** 2 - ((dy + .030) / .022) ** 2) * (z > e[2]); V[:, 2] += n * (nose - 1) * .022; V[:, 0] *= 1 + n * (nose - 1) * .6; c = np.exp(-(x / .035) ** 2 - ((dy + .108) / .025) ** 2) * (z > e[2] - .05); V[:, 1] -= c * chin; V[:, 2] += c * chin * .5; b = np.exp(-((np.abs(x) - .03) / .03) ** 2 - ((dy - .022) / .014) ** 2) * (z > e[2]); V[:, 2] += b * brow; return V
def hair_of(a, c, P, hit, fair):
    """Which dots of the head are hair. On a dark head it's the dark ones; on a fair one it's the yellower ones"""
    q = hsv(cv2.GaussianBlur(c, (0, 0), 1.5)); L = lum(cv2.GaussianBlur(c, (0, 0), 1.2)); e = a.eye; dy = P[..., 1] - e[1]; x = np.abs(P[..., 0]); front = P[..., 2] > e[2] - .055
    ears = (x > .058) & (np.abs(dy + .012) < .042) & (np.abs(P[..., 2] - e[2] + .082) < .030); behind = P[..., 2] < e[2] - .062
    if fair == 3:   # brown, and pinned up: anything dark enough or brown enough that isn't her face, her ears or her neck
        g = np.clip((np.interp(dy, [-.085, -.04], [.31, .46]) - L) / .10, 0, 1); d = np.clip((.60 - L) / .08, 0, 1) * np.clip((x - .054) / .006, 0, 1) * np.clip((dy - .046) / .008, 0, 1); face = front & (x < .057) & (dy < .045); w = np.maximum(g, d) * (dy > -.12) * ~face * ~(ears & (L > .34)); return cv2.GaussianBlur((w * hit).astype(np.float32), (0, 0), 1.4)
    if fair == 2: return cv2.GaussianBlur((np.clip((q[..., 0] - 24) / 5, 0, 1) * (dy > -.14) * ~(front & (x < .055) & (dy < .005)) * hit).astype(np.float32), (0, 0), 4)
    if fair:   # above the line her hair starts at, and where there are strands to see
        line = np.interp(x, [0, .03, .05, .065, .075], [.055, .044, .024, -.006, -.03]); g = lum(c); hf = cv2.GaussianBlur(np.abs(g - cv2.GaussianBlur(g, (0, 0), 4)), (0, 0), 6); w = np.clip((dy - line + .004) / .010, 0, 1); w = np.where(dy - line < .014, w * np.clip((hf - .006) / .008, 0, 1), w); w = np.where(behind, (dy > -.105) * 1., w) * ~ears * (dy > -.12); return cv2.GaussianBlur((w * hit).astype(np.float32), (0, 0), 5)
    w = np.clip((.40 - L) / .16, 0, 1) * (dy > -.12) * ~(front & (x < .056) & (dy < .029)); brow = front & (x > .008) & (x < .056) & (dy > .008) & (dy < .031); w = np.maximum(w, brow * np.clip((.45 - L) / .2, 0, 1) * .55); back = behind & (dy > -.03) & (L < .5); return cv2.GaussianBlur(np.maximum(w, back * 1.) * hit, (0, 0), 1.2)
def tint(c, w, col, k=.8, most=1.7):
    L = lum(c); mu = max(float(np.median(L[w > .5])), 1e-3); return blend(c, np.clip(np.clip((L / mu) ** k, 0, most)[..., None] * C(col), 0, 1), w)
def winters(c, k, H, P, hit, amount=1.):
    """Sixty-odd winters, borrowed from the face of an older man and laid on somebody else's"""
    F = Avatar(k); o = tex(k, 'head_color'); Q, h = where(F.parts['head'], o.shape[0]); e = F.eye; m = h & (Q[..., 2] > .02) & (np.abs(Q[..., 0]) < .13) & (np.abs(Q[..., 1] - e[1]) < .16); r = 700; u = ((Q[..., 0][m] / .26 + .5) * (r-1)).astype(int); v = ((.5 - (Q[..., 1][m] - e[1]) / .32) * (r-1)).astype(int); a = np.zeros((r, r)); w = a.copy(); np.add.at(a, (v, u), lum(o)[m]); np.add.at(w, (v, u), 1); K = cv2.GaussianBlur(w, (0, 0), 1.2); a = cv2.GaussianBlur(a, (0, 0), 1.2) / np.maximum(K, 1e-3); D = np.clip(a - cv2.GaussianBlur(a, (0, 0), 16), -.10, .06); D[K < .02] = 0
    E = H.eye; lip = lambda A: A.at['MBottomLip'][1]; km = (e[1] - lip(F)) / (E[1] - lip(H)); kx = e[0] / E[0]; d = cv2.remap(D.astype(np.float32), ((P[..., 0] * kx / .26 + .5) * (r-1)).astype(np.float32), ((.5 - (P[..., 1] - E[1]) * km / .32) * (r-1)).astype(np.float32), cv2.INTER_LINEAR, borderValue=0); q = hsv(c); skin = hit & (P[..., 2] > E[2] - .05) & (q[..., 0] < 32) & (lum(c) > .35)
    far = np.hypot(P[..., 0] / .058, (P[..., 1] - E[1] + .022) / .080); g = soft(skin, 5) * np.clip(1.7 - far * 1.1, 0, 1); eyes = np.hypot((np.abs(P[..., 0]) - .032) / .022, (P[..., 1] - E[1]) / .012); lips = np.hypot(P[..., 0] / .030, (P[..., 1] - lip(H) - .006) / .015); return np.clip(c + (d * amount * g * np.clip(eyes - .8, 0, 1) * np.clip(lips - .9, 0, 1))[..., None], 0, 1)

# ── Clothes: what to do to the colours that came with the body ──
def plain(col, legs=None, shoes=None, y=None, logo=None, keep=.85, only=None):
    def f(t):
        c = t.c; line = y or t.at['Pelvis'][1] + .02; top = t.hit & (t.y > line) & ~t.skin & ~t.hand
        if only: top &= only(t)
        if logo is not None: print_ = logo(t) & t.hit; print_ = cv2.dilate(cv2.morphologyEx(print_.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25))), np.ones((9, 9))) > 0; c = patch(c, print_); top = cv2.dilate((top | print_).astype(np.uint8), np.ones((3, 3))) > 0 if only else top
        c = dye(c, top, col, keep) if col else c; low = t.hit & (t.y <= t.at['Pelvis'][1] + .02) & ~top & ~t.shoe & ~t.skin & ~t.hand & (t.ax < .3)
        if legs: c = dye(c, low, legs, .8)
        if shoes: c = dye(c, t.shoe, shoes, .6)
        return c
    return f
def tracksuit(col, stripe='#E9E8E2'):
    def f(t):
        red = (t.q[..., 1] > .42) & ((t.q[..., 0] < 18) | (t.q[..., 0] > 342)) & (t.y > .8) & t.hit & ~t.hand; low = t.hit & (t.y < .93) & ~t.shoe & (t.ax < .33) & ~red; return dye(dye(t.c, red, col), low, col, .8)
    return f
def workcoat(col, legs, shoes):
    """The same tracksuit cut, with the stripes dyed along with the rest. Goes by colour, so the wrists stay skin"""
    def f(t):
        white = (t.q[..., 1] < .16) & (t.L > .45) & (t.y > .8) & t.hit & ~t.hand; red = (t.q[..., 1] > .42) & ((t.q[..., 0] < 18) | (t.q[..., 0] > 342)) & (t.y > .8) & t.hit & ~t.hand; low = t.hit & (t.y < .93) & ~t.shoe & (t.ax < .33) & ~red & ~white; c = patch(t.c, cv2.dilate(white.astype(np.uint8), np.ones((7, 7))) > 0, 7); return dye(dye(dye(c, red | white, col), low, legs, .8), t.shoe, shoes, .6)
    return f
def unbadged(c, x0, y0, x1, y1):   # somebody's little pale logo on something dark, by where it is in the picture
    c = c.copy(); h, w = c.shape[:2]; p = c[int(y0*h):int(y1*h), int(x0*w):int(x1*w)]; s = p.astype(float) / (255 if c.max() > 2 else 1); grey = s.max(-1) - s.min(-1) < .14; pale = cv2.dilate((grey & (s.max(-1) > .22)).astype(np.uint8), np.ones((5, 5))) > 0; p[pale & (s.max(-1) - s.min(-1) < .3)] = np.median(p[grey & (s.max(-1) < .2)], 0); return c
blue = lambda t: (t.q[..., 0] > 185) & (t.q[..., 0] < 235) & (t.q[..., 1] > .55)
def inside(m, k=81):   # what's printed on it: whatever that colour goes all the way round
    s = cv2.resize(m.astype(np.uint8), (1024, 1024), interpolation=0); f = cv2.morphologyEx(s, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))); return cv2.resize(cv2.dilate(((f > 0) & (s == 0)).astype(np.uint8), np.ones((5, 5))), m.shape[::-1], interpolation=0) > 0
boyprint = lambda t: (inside(blue(t) & t.hit) | (t.L > 1.28 * np.median(t.L[blue(t) & t.hit]))) & (t.y > .85) & (t.y < 1.135) & (t.ax < .105) & (t.z > 0) & t.hit
pinks = lambda t: (t.q[..., 0] > 280) | (t.q[..., 0] < 12) & (t.q[..., 1] > .3)
girlprint = lambda t: inside(pinks(t) & (t.q[..., 1] > .85) & t.hit, 41) & (t.y < .90) & (t.y > .68) & (t.z > .01) & (t.ax < .16)
girl = lambda col, sleeves=None: (lambda t: (lambda c: dye(c, t.hit & (t.y > t.at['Pelvis'][1]) & (t.q[..., 1] < .15) & ~t.skin & ~t.hand & (t.ax > .1), sleeves, .8) if sleeves else c)(dye(patch(t.c, girlprint(t)), t.hit & (t.y > .5) & (pinks(t) & (t.q[..., 1] > .4) | girlprint(t)) & ~t.hand, col)))
def scarred(wear):
    """Hands that picked up something hot: shiny pink in patches, and paler where it's healed"""
    def f(t):
        c = wear(t) if wear else t.c; r = np.random.default_rng(6); n = c.shape[0]; a = cv2.resize(r.random((44, 44)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC); b = cv2.resize(r.random((150, 150)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC)
        hot = t.hand & (a * .7 + b * .3 > .46); pale = t.hand & (a * .6 + b * .4 < .33); c = blend(c, np.clip(c * np.array([1.06, .60, .56], np.float32) + np.array([.10, .02, .03], np.float32), 0, 1), soft(hot, 2.5) * .85); return blend(c, np.clip(c * .55 + np.array([.46, .36, .34], np.float32), 0, 1), soft(pale, 2.5) * .7)
    return f
def digits(t, n, x0, y0, w, h, back):
    """A number, sewn on the back or the chest"""
    from PIL import ImageDraw, ImageFont; im = Image.new('L', (256, 256)); d = ImageDraw.Draw(im); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 210); b = d.textbbox((0, 0), n, font=f); d.text((128 - (b[0]+b[2])/2, 128 - (b[1]+b[3])/2), n, 255, font=f); a = np.asarray(im).astype(np.float32) / 255
    s = -1 if back else 1; u = (s * (t.x - x0) / w + .5) * 255; v = ((y0 - t.y) / h + .5) * 255; m = cv2.remap(a, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderValue=0); return m * t.hit * ((t.z < 0) if back else (t.z > 0)) * (t.ax < .2)
def jersey(col, trim, n, legs='#1B1E24'):
    """A hockey shirt: shoulders and bands in another colour, a number on the back, and the arch or a star on the front"""
    def f(t):
        c = plain(col, legs, '#15161A', keep=.35)(t); hip = t.at['Pelvis'][1]; top = t.hit & (t.y > hip + .02) & ~t.hand & ~t.skin; band = top & ((t.y > hip + .07) & (t.y < hip + .115) & (t.ax < .24) | (t.ax > .50) & (t.ax < .545)); yoke = top & (t.y > t.at['L UpperArm'][1] - .035) & (t.ax < .30)
        k = lum(t.c); k = np.clip(k / max(float(np.median(k[top])), 1e-3), .5, 1.6)[..., None] ** .35; c = blend(c, np.clip(k * C(trim), 0, 1), soft(band | yoke, 1.5)); c = blend(c, np.clip(k * C(trim), 0, 1), digits(t, n, 0, hip + .31, .30, .30, True))
        if col == '#1F4F9A': x = t.x; y = t.y - (hip + .30); m = (t.z > 0) & t.hit & (t.ax < .2) & ((np.abs(np.abs(x) - .055) < .014) & (y > -.085) & (y < .03) | (np.abs(np.hypot(x, y - .025) - .055) < .014) & (y > .02) | (np.abs(y - .105) < .011) & (np.abs(x) < .09)); c = blend(c, np.clip(k * C(trim), 0, 1), soft(m, 2))
        else: c = blend(c, np.clip(k * C(trim), 0, 1), digits(t, n, 0, hip + .31, .22, .22, False))
        return c
    return f
# who: body, head, clothes, then: hair, the face, how sharp the pictures are
WHO = dict(
    sasha_kid=dict(body='MC01', head='MC01', wear=plain('#8F3A26', None, '#4A4C50', logo=boyprint, y=.52, only=blue), big=1),
    sasha_teen=dict(body='M06', head='M01', wear=plain('#8C3825', y=.76, only=lambda t: (t.q[..., 1] > .55) & ((t.q[..., 0] < 20) | (t.q[..., 0] > 340))), big=1),
    sasha=dict(body='M07', head='M01', wear=None, big=1),
    sasha_boss=dict(body='BM01', head='BM01', wear=None, big=1),
    anya_kid=dict(body='FC01', head='FC01', wear=girl('#2B6562'), big=1),
    anya=dict(body='F01', head='F01', wear=plain('#2F6B67', only=lambda t: pinks(t)), big=1),
    misha_kid=dict(body='MC01', head='MC01', wear=plain('#96722F', '#55524A', '#3E3A34', logo=boyprint, y=.52, only=blue), hair='#7A5836', face=dict(wide=1.045, jaw=1.09, nose=1.35, chin=-.004), big=1),
    boy=dict(body='MC01', head='MC01', wear=plain('#465741', '#3C4048', '#24272C', logo=boyprint, y=.52, only=blue), hair='#7E6844', face=dict(wide=.97, jaw=.95, nose=.85, chin=.006)),
    misha=dict(body='M16', head='M06', wear=plain('#8F6D31', logo=lambda t: (t.y > 1.05) & (t.y < 1.42) & (t.ax < .14) & (t.z > 0) & (t.q[..., 1] > .55))),
    viktor=dict(body='M05', head='M05', wear=None, big=1),
    viktor_old=dict(own=1, body='M05', head='M05', wear=None, hair='#B9B5AC', old=1.15, big=1),
    girl=dict(body='FC01', head='FC01', wear=girl('#8A4A44', '#CFC6B4'), hair='#4A2A1C', face=dict(wide=1.03, jaw=1.06, nose=1.3)),
    girl2=dict(body='FC01', head='FC01', wear=girl('#5C4C72'), hair='#7A5230', face=dict(wide=.97, jaw=.94, nose=.8, chin=.005)),
    lera=dict(body='F12', head='F12', wear=None),
    kirill=dict(body='M10', head='M11', wear=tracksuit('#1E283E'), big=1),
    dasha=dict(body='F13', head='F13', wear=None),
    pasha=dict(body='M20', head='M16', wear=plain('#36503F', '#39404E'), big=1),
    nina=dict(body='F07', head='F07', wear=None),
    ilya=dict(body='M17', head='M20', wear=lambda t: unbadged(t.c, .516, .492, .564, .522)),
    yana=dict(body='F14', head='F14', wear=None),
    andrei=dict(body='BM06', head='BM06', wear=None),
    zoya=dict(body='F15', head='F15', wear=None),
    oleg=dict(body='M13', head='M13', wear=None),
    rita=dict(body='F05', head='F05', wear=None),
    mum=dict(body='F09', head='F09', wear=plain('#4A5268', y=.76, only=lambda t: (t.L < .82) & ~((t.q[..., 1] < .12) & (t.L > .55))), big=1),
    mytnik=dict(body='M03', head='M08', wear=plain('#1B1B1E', '#202124', '#141414', y=.62, keep=.45, only=lambda t: ~((t.q[..., 1] > .42) & ((t.q[..., 0] < 20) | (t.q[..., 0] > 335))) & ~((t.ax > t.at['L Hand'][0] - .07) & (t.q[..., 0] < 45) & (t.q[..., 1] > .18) & (t.L > .3))), big=1),
    linegirl=dict(body='FC01', head='FC01', wear=girl('#B58A2C', '#D8D2C2'), hair='#8C6A40', face=dict(wide=.99, jaw=.96, nose=.75, chin=.004), big=1),
    lera_kid=dict(body='FC01', head='FC01', wear=girl('#7A3B55'), hair='#2B1D16', face=dict(wide=.96, jaw=.93, nose=.9, chin=.007), big=1),
    dad=dict(body='M02', head='M02', wear=plain('#4B5A52'), big=1),
    starik=dict(body='M14', head='M03', wear=plain('#6B5F4C', '#3A3833'), old=1.15, big=1),
    police=dict(body='M08', head='M08', wear=plain('#55677A', '#2A323C', '#1B1D20', only=lambda t: ~((t.q[..., 0] < 45) & (t.q[..., 1] > .15)))),
    kirill_burnt=dict(body='M10', head='M11', wear=scarred(tracksuit('#1E283E')), big=1),
    kirill_work=dict(body='M10', head='M11', wear=scarred(workcoat('#35506B', '#2B4056', '#1E1C1A')), big=1),
    coach=dict(own=1, body='M17', head='BM02', wear=plain('#33424E', '#23272B', '#D9D6CC', keep=.7), hair='#8A8378', old=.75, wide=1.6, big=1),
    mytnik_suit=dict(body='BM03', head='M08', wear=plain('#2A2D35', '#2A2D35', '#121212', keep=.55, only=lambda t: (t.L < .42)), big=1),
    scout=dict(body='M14', head='BM07', wear=plain('#4A4F47', '#2B2C2E')),
    photographer=dict(body='M09', head='M09', wear=None),
    dasha_teen=dict(own=1, body='F13', head='F13', wear=plain('#6B4A86', y=.80, only=lambda t: (t.q[..., 1] < .2) & (t.L < .75)), hair='#8A5630', big=1),
    busker=dict(own=1, body='M14', head='M14', wear=plain('#4E3E2E', '#35322C'), hair='#8E8A84', old=1.1, big=1),
    lera_grown=dict(body='F05', head='F12', wear=plain('#34506A', y=.86, only=lambda t: ~((t.q[..., 0] > 185) & (t.q[..., 0] < 245) & (t.q[..., 1] > .12))), big=1),
    lera_suit=dict(body='BF04', head='F12', wear=None, big=1),
    anya_grown=dict(body='F14', head='F01', wear=plain('#5F7B78', y=.83), big=1),
    misha_grown=dict(body='M12', head='M06', wear=None, big=1),
    misha_suit=dict(body='BM06', head='M06', wear=None, big=1),
    kirill_grown=dict(body='CM05', head='M11', wear=scarred(plain('#44535C', '#39454C', '#2A2724')), big=1),
    sasha_office=dict(body='BM06', head='M01', wear=None, big=1),
    sasha_suit=dict(body='BM05', head='M01', wear=plain('#D8D5CB', keep=.6, only=lambda t: (t.q[..., 0] > 250) & (t.q[..., 0] < 320) & (t.q[..., 1] > .3)), big=1),
    dad_coat=dict(own=1, body='M03', head='M02', wear=plain('#232730', '#202227', '#141414', y=.62, keep=.6, only=lambda t: ~((t.q[..., 1] > .42) & ((t.q[..., 0] < 20) | (t.q[..., 0] > 330)))), hair='#4A433D', old=.28, big=1),
    dad_rich=dict(own=1, body='BM02', head='M02', wear=None, hair='#AAA59E', old=.95, big=1),
    mum_old=dict(own=1, body='F09', head='F09', wear=plain('#6E5063', y=.76, only=lambda t: (t.L < .82) & ~((t.q[..., 1] < .12) & (t.L > .55))), hair='#857C73', fair=3, old=.5, big=1),
    gleb_care=dict(own=1, body='M05', head='M08', wear=None, hair='#9C968E', old=.95, big=1),
    banker=dict(body='BM07', head='BM07', wear=None, big=1),
    lawyer=dict(body='BF04', head='BF04', wear=None, big=1),
    accountant=dict(body='F02', head='F02', wear=None, big=1),
    official=dict(body='BM02', head='BM02', wear=None, big=1),
    pasha_shop=dict(own=1, body='M14', head='M16', wear=plain('#59694B', '#3A3833'), hair='#8A6A42', old=.35, big=1),
    newboy=dict(body='M20', head='SM04', wear=plain('#6F2F2B', '#2A3038')),
    ice_sasha=dict(body='M20', head='M01', wear=jersey('#1F4F9A', '#EDEAE0', '17'), wide=2.2, big=1),
    ice_misha=dict(body='M20', head='M06', wear=jersey('#1F4F9A', '#EDEAE0', '8'), wide=2.2),
    ice_new=dict(body='M20', head='SM04', wear=jersey('#1F4F9A', '#EDEAE0', '21'), wide=2.2),
    ice_mate=dict(body='M20', head='M11', wear=jersey('#1F4F9A', '#EDEAE0', '4'), wide=2.2),
    ice_tolik=dict(body='M20', head='SM02', wear=jersey('#1F4F9A', '#EDEAE0', '1'), wide=2.6),
    ice_red=dict(body='M20', head='M20', wear=jersey('#9A2A26', '#F0E3C0', '9'), wide=2.2),
    ice_red2=dict(body='M20', head='M03', wear=jersey('#9A2A26', '#F0E3C0', '11'), wide=2.2),
    ice_red3=dict(body='M20', head='M16', wear=jersey('#9A2A26', '#F0E3C0', '1'), wide=2.6),
    foreman=dict(body='BM04', head='BM04', wear=None, big=1),
    welder=dict(body='M08', head='M20', wear=plain('#35506B', '#2B4056', '#1E1C1A', only=lambda t: ~((t.q[..., 0] < 45) & (t.q[..., 1] > .15)))),
    welder2=dict(body='M14', head='M16', wear=plain('#3B566F', '#2C4157', '#1E1C1A')),
    welder3=dict(body='M08', head='BM06', wear=plain('#2F475F', '#283B50', '#1E1C1A', only=lambda t: ~((t.q[..., 0] < 45) & (t.q[..., 1] > .15)))),
    nightshift=dict(body='F09', head='F14', wear=plain('#3A5670', '#24364A', y=.76, only=lambda t: (t.L < .82) & ~((t.q[..., 1] < .12) & (t.L > .55)))),
    heavy=dict(body='M03', head='M14', wear=plain('#1E2226', '#22262A', '#121212', y=.62, keep=.5, only=lambda t: ~((t.q[..., 1] > .42) & ((t.q[..., 0] < 20) | (t.q[..., 0] > 335))) & ~((t.ax > t.at['L Hand'][0] - .07) & (t.q[..., 0] < 45) & (t.q[..., 1] > .18) & (t.L > .3)))),
    heavy2=dict(body='M10', head='M20', wear=tracksuit('#23272B')),
    lady=dict(own=1, body='F09', head='F15', wear=plain('#7A4B57', y=.76, only=lambda t: (t.L < .82) & ~((t.q[..., 1] < .12) & (t.L > .55))), hair='#4B3326'),
    gent=dict(own=1, body='M14', head='M05', wear=plain('#3F5468', '#2F2C29'), hair='#4A4038'),
    klava=dict(own=1, body='F14', head='F07', wear=plain('#4D5E6E', '#2C2B2E', y=.83), hair='#8E8A86', old=1.0, wide=2.4),
    rival=dict(body='MC01', head='MC01', wear=plain('#E4E1D6', '#1F2226', '#C9C5BC', logo=boyprint, y=.52, only=blue), hair='#2A211C', face=dict(wide=1.07, jaw=1.12, nose=1.15, chin=.008, brow=.003)),
    rival2=dict(body='MC01', head='MC01', wear=plain('#E4E1D6', '#1F2226', '#C9C5BC', logo=boyprint, y=.52, only=blue), hair='#B7935A', face=dict(wide=.95, jaw=.92, nose=1.25, chin=.010)),
    grandma=dict(body='F09', head='BF03', wear=plain('#5A6B4E', '#33302E', y=.83), hair='#9A9692', old=1.1, wide=2.6, big=1),
    gran=dict(body='F14', head='BF02', wear=plain('#6E3440', '#2E2A2C', y=.83), hair='#A9A6A2', fair=2, old=1.15, wide=3.2, big=1),
)
# The team's shirts. They go on over whoever's wearing them, so there's one for each sort of body
def crest(t, c, col='#F1EEE4'):
    """An arch on the chest, the way Misha draws it: two posts and a top"""
    x = t.x - .062; y = t.y - 1.075; f = (t.z > 0) & t.hit & (t.ax < .2); m = f & ((np.abs(np.abs(x) - .021) < .0065) & (y > -.030) & (y < .012) | (np.abs(np.hypot(x, y - .010) - .021) < .0065) & (y > .008) | (np.abs(y - .038) < .004) & (np.abs(x) < .036)); return blend(c, np.ones_like(c) * C(col), soft(m, 1.5))
KITS = dict(yard_MC01=lambda t: crest(t, plain('#2C6DB4', '#22303F', '#E6E2D8', logo=boyprint, y=.52, only=blue)(t)), yard_FC01=lambda t: crest(t, girl('#2C6DB4', '#2C6DB4')(t)),
    plain_MC01=lambda t: plain('#2C6DB4', '#22303F', '#E6E2D8', logo=boyprint, y=.52, only=blue)(t), plain_FC01=lambda t: girl('#2C6DB4', '#2C6DB4')(t), yard_M10=lambda t: tracksuit('#2C6DB4')(t),
    work_M06=lambda t: plain('#35506B', '#2B4056', '#1E1C1A', y=.76, only=lambda t: (t.q[..., 1] > .55) & ((t.q[..., 0] < 20) | (t.q[..., 0] > 340)))(t),
    late_M06=lambda t: plain('#4A5560', y=.76, only=lambda t: (t.q[..., 1] > .55) & ((t.q[..., 0] < 20) | (t.q[..., 0] > 340)))(t), late_F01=lambda t: plain('#7E3B4C', only=lambda t: pinks(t))(t), late_M16=lambda t: plain('#3D6A60', logo=lambda t: (t.y > 1.05) & (t.y < 1.42) & (t.ax < .14) & (t.z > 0) & (t.q[..., 1] > .55))(t),
    older_MC01=lambda t: plain('#3E5A4C', '#3A3F47', '#3B3632', logo=boyprint, y=.52, only=blue)(t), olderb_MC01=lambda t: plain('#7A4A34', '#33415A', '#8A867C', logo=boyprint, y=.52, only=blue)(t), older_FC01=lambda t: girl('#3F5E86', '#3F5E86')(t))
# More of Rocketbox's recordings, straight from the library: what it's called there, then whether it goes round and round, and which seconds of it to keep.
# For one that goes round, those are where to look for the best place to join the end to the beginning.
MORE = dict(
    listen=('m_gestic_listen_neutral_01', 'loop', 0, 20, 11), easy=('m_gestic_listen_relaxed_01', 'loop', 4, 30, 11), cross=('m_gestic_listen_angry_01', 'loop', 5, 21, 8), sit=('m_sit_chair_idle_neutral_01', 'loop', 0, 16, 11), sit2=('m_sit_chair_idle_neutral_01', 'loop', 18, 29, 7),
    work=('m_work_mid', 'loop', 1.5, 11, 7), crouch=('m_crouch_idle', 'loop', 0, 6.8, 4), dance=('m_dancing_neutral', 'loop', 3, 21, 9), dance2=('m_dancing_silly', 'loop', 2, 25, 9), angry=('m_gestic_talk_angry_01', 'loop', 2, 36, 9), cool2=('m_gestic_talk_cool', 'loop', 3, 40, 10), fangry=('f_gestic_talk_angry_01', 'loop', 3, 30, 10), cheer=('m_cheer_01', 'loop', 1, 23, 7), clap=('m_claphands_01', 'loop', .9, 5, 2.4),
    nod=('m_gestic_listen_accept_01', 'once', .2, 3.3), nod2=('m_gestic_listen_accept_03', 'once', .1, 3.1), no=('m_gestic_listen_deny_01', 'once', .2, 2.7), no2=('m_gestic_listen_deny_03', 'once', .1, 3.3), laugh=('m_gestic_laugh_loud', 'once', .6, 6.2), think=('m_gestic_thoughtful_01', 'once', .6, 4.6, 10.4, 13.2), wave=('m_wave_01', 'once', .1, 2.6), knock=('m_knock_door', 'once', 2.1, 6.3), take=('m_documents_take', 'once', .4, 4.5),
    drink=('m_drink_drinking', 'once', 2.0, 12.5), cough=('m_idle_cough_01', 'once', .2, 3.1), leg=('m_idle_shake_leg_01', 'once', .6, 4.2), farms=('f_idle_shake_arms_01', 'once', .5, 4.3))
def lineage(h):
    """For each bone that's recorded, which of the others it hangs off"""
    B = h['bones']; up = {b['n']: b['p'] for b in h['all']}; out = []
    for b in B:
        p = up[b]
        while p >= 0 and h['all'][p]['n'] not in B: p = h['all'][p]['p']
        out.append(B.index(h['all'][p]['n']) if p >= 0 else -1)
    return out
def same_way(q):
    """A turn can be written two ways. Keep to the one nearest the frame before, or a leg goes round the long way"""
    q = q.copy()
    for k in range(1, len(q)): q[k][(q[k] * q[k-1]).sum(-1) < 0] *= -1
    return q
def trimmed(c, how, a, b, *more, fps=15):
    q, p = same_way(c['q']), c['p']; cut = lambda s, e: slice(int(round(s * fps)), min(len(q), int(round(e * fps)) + 1)); far = lambda i, j: (1 - np.abs((q[i] * q[j]).sum(-1))).sum() + 4 * np.abs(p[i] - p[j]).sum() + .35 * ((1 - np.abs((q[i+1] * q[j+1]).sum(-1))).sum())
    mix = lambda A, B, t: (lambda m: m / np.linalg.norm(m, axis=-1, keepdims=True))(A * (1 - t) + np.where((A * B).sum(-1, keepdims=True) < 0, -B, B) * t)
    if how == 'loop':
        L = int(more[0] * fps); lo, hi = int(a * fps), min(len(q) - 2, int(b * fps)); i, j = min(((i, j) for i in range(lo + 8, hi - L) for j in range(i + L, min(hi, i + int(L * 1.5)))), key=lambda t: far(*t)); q2, p2 = q[i:j+1].copy(), p[i:j+1].copy(); n = 8
        for k in range(n): t = (k + 1) / n; t = t * t * (3 - 2 * t); q2[-n+k] = mix(q2[-n+k], q[i-n+1+k], t); p2[-n+k] = p2[-n+k] * (1 - t) + p[i-n+1+k] * t
        print('  goes round', round(i / fps, 1), 'to', round(j / fps, 1), 'out by', round(float(far(i, j)), 3))
    else:
        q2, p2 = q[cut(a, b)], p[cut(a, b)]
        if more: # skip the middle of it
            r, s = q[cut(*more)], p[cut(*more)]; n = 6; J = [mix(q2[-n+k], r[k], (k + 1) / (n + 1)) for k in range(n)]; K = [p2[-n+k] * (1 - (k + 1) / (n + 1)) + s[k] * (k + 1) / (n + 1) for k in range(n)]; q2, p2 = np.concatenate([q2[:-n], J, r[n:]]), np.concatenate([p2[:-n], K, s[n:]])
    p2 = p2.copy(); p2[:, 0] -= p2[:, 0].mean(); p2[:, 2] -= p2[:, 2].mean(); return dict(q=same_way(q2), p=p2, dur=(len(q2) - 1) / fps, loop=how == 'loop')
def movements():
    """Only the ones Dvor uses, out of Krysha's, which are Rocketbox's own recordings"""
    import struct; b = open(f'{KRYSHA}/models/moves.bin', 'rb').read(); n = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4+n]); D = dict(int16=np.int16, float32=np.float32); keep = 'idle idle2 look shift wait cool hurry walk slow jog run fidle fidle2 fwait fslow fstroll fwalk frun talk talk2 relaxed ftalk ftalk2 shrug'.split(); arr = {}
    for k in keep:
        for s in ('.q', '.p'): t, at, c, w = h['arrays'][k+s]; arr[k+s] = np.frombuffer(b, D[t], c, 4 + n + at).reshape(-1, w)
    rigs = {}
    for r, k in dict(M='M01', F='F01', MC='MC01', FC='FC01').items():   # everybody's skeleton comes along, so a person can stand there before their clothes arrive
        a = Avatar(k); W = [q['world'] for q in a.bones]; rigs[r] = [dict(n=q['name'][6:], p=q['parent']) for q in a.bones]; arr['rig.' + r] = np.array([(np.linalg.inv(W[q['parent']]) @ q['world'] if q['parent'] >= 0 else q['world']).T.ravel() for q in a.bones], np.float32)
    h['all'] = rigs['M']
    extra = {k: trimmed(clip(v, ['Bip01 ' + b for b in h['bones']], lineage(h), 15), *how) for k, (v, *how) in MORE.items()}; A2 = {}
    for k, c in extra.items(): A2[k+'.q'] = np.round(np.clip(c['q'], -1, 1) * 32767).astype(np.int16).reshape(len(c['q']), -1); A2[k+'.p'] = c['p'].astype(np.float32)
    pack(f'{OUT}/moves2.bin', dict(clips={k: dict(n=len(c['q']), dur=round(c['dur'], 4), speed=0, loop=int(c['loop'])) for k, c in extra.items()}), A2); squeeze(f'{OUT}/moves2.bin')
    assert all(rigs[r] == rigs['M'] for r in rigs), 'skeletons differ'
    pack(f'{OUT}/moves.bin', dict(bones=h['bones'], all=rigs['M'], clips={k: h['clips'][k] for k in keep}), arr); squeeze(f'{OUT}/moves.bin')
def make(who, d, shapes):
    b, h = d['body'], d['head']; ref = dict(body='b-' + b, head='h-' + (who if d.get('face') else h)); big = d.get('big'); S = 1024
    B = shapes.setdefault(b, None) or Avatar(b); shapes[b] = B; H = shapes.get(h) or Avatar(h); shapes[h] = H
    if ('b', b) not in shapes: shapes['b', b] = 1; write('b-' + b, B, dict(body=B.parts['body']), {}); fine(tex(b, 'body_normal'), f'b-{b}-n', 1024 if big else 512, 72)
    t = B.cloth(); c = d['wear'](t) if d['wear'] else t.c
    if b != h: m = lin(np.median(t.c[t.hand], 0)); k = np.clip(H.tone() / m, .4, 6 if b == 'M12' else 2.5); c = blend(c, srgb(lin(c) * k * .96).astype(np.float32), soft(t.skin | t.hand, 2)); print('  hands', np.round(k, 2))
    save(c, f'{who}-b', S if big else 512, 82)
    parts = dict(head=dict(H.parts['head'])); hc = tex(h, 'head_color'); hn = ref['head']
    if 'opacity' in H.parts: parts['hair'] = dict(H.parts['opacity'])
    if d.get('face'):
        for k in parts: parts[k]['pos'] = reshape(parts[k]['pos'], H.eye, **d['face'])
    if d.get('hair'):
        P, hit = where(H.parts['head'], hc.shape[0]); fair = d.get('fair', h.startswith('F')); m = hair_of(H, hc, P, hit, fair); hc = tint(hc, m, d['hair'], .35 if d.get('old') else .8 if fair else .45)
        if d.get('old'): hc = winters(hc, 'BM07', H, P, hit, d['old']); hc = blend(hc, lum(hc)[..., None] * np.array([1.05, .98, .94], np.float32), soft(hit & (m < .3) & (P[..., 1] > H.eye[1] - .2), 3) * .22)
    if ('h', hn) not in shapes: shapes['h', hn] = 1; write(hn, H, parts, dict(eye=[round(float(v), 4) for v in H.eye]))
    if ('n', h) not in shapes: shapes['n', h] = 1; fine(tex(h, 'head_normal'), f'h-{h}-n', S if big else 512, 76)
    if d.get('wide'): ref['wide'] = d['wide']
    ref['bump'] = f'h-{h}-n'; save(hc, f'{who}-h', S if big else 512, 86)
    if 'hair' in parts:
        hr = ref['hair'] = f'{who}-hair' if d.get('own') else f'h-{h}-hair'
        if ('r', hr) not in shapes: shapes['r', hr] = 1; o = tex(h, 'opacity_color'); L = lum(o); o[..., :3] = np.clip((L / np.median(L[o[..., 3] > .5]))[..., None] ** (.3 if d.get('old') else .8) * C(d['hair']), 0, 1) if d.get('hair') else o[..., :3]; save(o, hr, 512, 80, alpha_quality=40)
    if any('glass' in x for x in H.parts): g = next(x for x in H.parts if 'glass' in x); parts['glasses'] = H.parts[g]
    return ref
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); f = f'{OUT}/cast.json'; J = json.load(open(f)) if os.path.exists(f) else {}; shapes = {}; want = sys.argv[1:]
    if not want or 'moves' in want: movements()
    for who, d in WHO.items():
        if want and who not in want: continue
        print(who, flush=True); J[who] = make(who, d, shapes)
    for k, wear in KITS.items():
        if want and k not in want: continue
        t = Avatar(k.split('_')[1]).cloth(); save(wear(t), k + '-b', 512, 84); print(k, flush=True)
    json.dump(J, open(f, 'w'), separators=(',', ':')); print(sum(os.path.getsize(x) for x in glob.glob(OUT + '/*')) // 1024, 'KB', len(os.listdir(OUT)), 'files')
