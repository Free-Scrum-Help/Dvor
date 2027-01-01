"""What stands about in a town: benches, bins, kiosks, doorways, fences, playgrounds, washing lines, poles and wires.

    python3 tools/things.py [sheet.jpg]      writes town/things.z and town/things.webp

All made here from nothing. Front is +Z. Things that come in lengths (fences, pipes, wires) lie along X, with the middle at 0.
A `-far` after a name is the one to draw from further off. The game can paint some parts any colour: those take `paint`.
"""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy.ndimage import gaussian_filter as blur
sys.path.insert(0, str(Path(__file__).resolve().parent))
import shapes
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'town'; OUT.mkdir(exist_ok=True); R = np.random.default_rng(211)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; font = lambda n: ImageFont.truetype(FONT, n)
G = lambda h: tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5))

# ---- the picture: four by four squares of 256 ------------------------------------------------------------------------
Q = 256; sheet = Image.new('RGBA', (Q * 4, Q * 4), (200, 200, 200, 255))
def cloud(k, h=Q, w=Q): g = blur(R.normal(size=(h, w)), k, mode='wrap'); return g / np.abs(g).max()
def grey(v, *noise, h=Q, w=Q): a = np.full((h, w), float(v)); [a.__iadd__(n) for n in noise]; return a
def paste(a, i, j, tint=(1, 1, 1)): a = a if a.ndim == 3 else np.dstack([a * t for t in tint]); sheet.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA'), (i * Q, j * Q))
worn = lambda: np.clip(cloud(3) * .6 + cloud(12) * .7 - .32, 0, 1)
paste(grey(226, cloud(18) * 10, cloud(1) * 9) - worn() * 70, 0, 0)                                                     # paint
y = np.arange(Q)[:, None]; board = np.floor(y / 32).astype(int); tone = R.uniform(-16, 16, 8)[board]; grain = blur(R.normal(size=(Q, Q)), (.8, 22), mode='wrap'); grain /= np.abs(grain).max(); gap = np.exp(-((y % 32 - 1) / 1.6) ** 2)
paste(np.broadcast_to(196 + tone, (Q, Q)) + grain * 44 + cloud(1) * 6 - gap * 120 - worn() * 44, 1, 0, (1, .97, .92))      # boards: their length goes across
paste(grey(196, cloud(20) * 20, cloud(4) * 9, cloud(.8) * 16) - (cloud(1.4) > .55) * 40, 2, 0, (1, .985, .95))             # concrete
x = np.arange(Q)[None]; paste(np.broadcast_to(200 + 34 * np.sin(x / 32 * 2 * math.pi) + 12 * np.sin(x / 16 * 2 * math.pi), (Q, Q)) + cloud(14) * 8 - worn() * 36, 3, 0)   # ribbed sheet: ribs go up
def bricks(base, joint, rows=16):
    a = np.zeros((Q, Q, 3)); h = Q // rows; w = Q // 5
    for r_ in range(rows):
        for c in range(-1, 6): X = int(c * w + (r_ % 2) * w / 2); t = R.uniform(.84, 1.1); Y = r_ * h; a[Y:Y + h - 2, max(0, X):max(0, X + w - 2)] = np.array(base) * t
    flat = a.sum(2) == 0; a[flat] = joint; return a * (1 + .05 * cloud(1))[..., None] * (1 - .25 * worn())[..., None]
paste(bricks((206, 200, 186), (150, 146, 138)), 0, 1); paste(bricks((150, 80, 62), (150, 142, 132)), 1, 1)
paste(grey(108, cloud(10) * 18, cloud(2) * 22, cloud(.7) * 20), 2, 1, (1, .80, .62))                                     # earth
paste(grey(92, cloud(16) * 14, cloud(1) * 14), 3, 1)                                                                  # roofing felt
# a kiosk's front, glazed, with what it sells behind the glass
im = Image.new('RGB', (Q * 2 * 2, Q * 2), '#2b3338'); d = ImageDraw.Draw(im); W, H = im.size
for s in range(4):
    Y = 70 + s * 108; d.rectangle([20, Y + 88, W - 20, Y + 96], fill='#b9bdb8'); X = 30
    while X < W - 60:
        k = R.integers(0, 4); w = int(R.integers(20, 46)); h = int(R.integers(40, 84)); c = ['#b5442f', '#d9a93a', '#3f7d4d', '#e7e1d2', '#2f5d92', '#c86f2f', '#8f3f63', '#e9c85a', '#5f9bb0'][R.integers(9)]
        if k: d.rectangle([X, Y + 88 - h, X + w, Y + 87], fill=c); d.rectangle([X + 3, Y + 88 - h * .62, X + w - 3, Y + 88 - h * .34], fill='#f1ead9')
        else: d.rectangle([X + w * .2, Y + 88 - h * .7, X + w * .8, Y + 87], fill=c); d.rectangle([X + w * .38, Y + 88 - h, X + w * .62, Y + 88 - h * .68], fill=c)
        X += w + int(R.integers(3, 9))
g = Image.new('L', im.size, 0); q = ImageDraw.Draw(g); [q.polygon([(a, 0), (a + 90, 0), (a - 130, H), (a - 220, H)], fill=54) for a in (230, 640, 1040)]; im.paste('#dfe9ee', (0, 0), g.filter(ImageFilter.GaussianBlur(9)))
for a in (0, W / 3, W * 2 / 3, W): d.rectangle([a - 12, 0, a + 12, H], fill='#d8dad4')
d.rectangle([0, 0, W, 16], fill='#d8dad4'); d.rectangle([0, H - 14, W, H], fill='#d8dad4'); d.rectangle([W / 3 + 60, H * .50, W * 2 / 3 - 60, H * .80], fill='#e6e7e2'); d.rectangle([W / 3 + 74, H * .53, W * 2 / 3 - 74, H * .77], fill='#39454b'); d.rectangle([W / 3 + 40, H * .80, W * 2 / 3 - 40, H * .83], fill='#c3c6c0')
for a, b, t in ((W / 3 + 74, 40, 'ОТКРЫТО'), (80, 420, '')): d.rectangle([a, b, a + 180, b + 52], fill='#f0ece0') if t else None; d.text((a + 90, b + 26), t, font=font(30), fill='#a13226', anchor='mm')
sheet.paste(im.resize((Q * 2, Q), Image.LANCZOS), (0, Q * 2))
# a notice board, and an entrance door of steel
im = Image.new('RGB', (Q * 2, Q * 2), '#9b9a90'); d = ImageDraw.Draw(im)
for _ in range(34):
    X, Y = R.integers(10, 400), R.integers(10, 400); w, h = R.integers(70, 130), R.integers(70, 150); p = Image.new('RGBA', (int(w), int(h)), ['#efece2', '#f3efe0', '#e8d36a', '#d9e3e8', '#e9b9a8'][R.integers(5)]); e = ImageDraw.Draw(p); e.rectangle([10, 10, w - 10, 24], fill=['#8a2f26', '#2e4a78', '#33332f'][R.integers(3)])
    for l in range(36, int(h) - 22, 9): e.line([10, l, w - R.integers(10, 44), l], fill='#77756e', width=3)
    for l in range(0, int(w), 12): e.line([l, h - 16, l, h], fill='#9b9a90', width=2)
    p = p.rotate(float(R.normal(0, 3)), expand=True, resample=Image.BICUBIC); im.paste(p, (int(X), int(Y)), p)
sheet.paste(im.resize((Q, Q), Image.LANCZOS), (Q * 2, Q * 2))
im = Image.new('RGB', (Q * 2, Q * 4), '#c8c8c4'); d = ImageDraw.Draw(im); W, H = im.size; d.rectangle([0, 0, W - 1, H - 1], outline='#6b6c6a', width=26); d.rectangle([52, 54, W - 52, H - 40], outline='#8f908d', width=7); d.rectangle([86, 100, W - 86, H * .46], outline='#9b9c99', width=5); d.rectangle([86, H * .52, W - 86, H - 90], outline='#9b9c99', width=5)
d.rectangle([W - 124, H * .44, W - 84, H * .58], fill='#4b4c4a'); d.ellipse([W - 116, H * .47, W - 92, H * .495], fill='#c9b36a'); d.rectangle([60, H * .40, 122, H * .52], fill='#3a3d3e'); [d.ellipse([70 + i % 3 * 16, H * .44 + i // 3 * 16, 80 + i % 3 * 16, H * .44 + 10 + i // 3 * 16], fill='#d9d9d4') for i in range(12)]; d.rectangle([150, 220, 330, 420], fill='#efece2'); [d.line([164, 250 + i * 18, 300 + R.integers(-40, 18), 250 + i * 18], fill='#66645e', width=5) for i in range(9)]; d.rectangle([190, 120, 320, 190], fill='#2c4c86'); d.text((255, 155), '1-20', font=font(38), fill='#fff', anchor='mm')
sheet.paste(im.resize((Q // 2, Q), Image.LANCZOS), (Q * 3, Q * 2))
# plain dark glass; and the ends of cut logs
im = Image.new('RGB', (Q // 2, Q // 2), '#36444d'); d = ImageDraw.Draw(im); d.polygon([(30, 0), (64, 0), (14, 128), (0, 128), (0, 90)], fill='#55666f'); sheet.paste(im.filter(ImageFilter.GaussianBlur(3)), (Q * 3 + Q // 2, Q * 2))
im = Image.new('RGB', (Q, Q), '#2c2119'); d = ImageDraw.Draw(im)
for j in range(9):
    for i in range(9): X, Y, k = i * 29 + (j % 2) * 14 + R.normal(0, 2), j * 29 + R.normal(0, 2) + 12, R.uniform(13, 16.5); c = R.uniform(.8, 1.1); d.ellipse([X - k, Y - k, X + k, Y + k], fill='#4b3a2b'); d.ellipse([X - k + 2, Y - k + 2, X + k - 2, Y + k - 2], fill=(int(192 * c), int(152 * c), int(104 * c))); [d.ellipse([X - k * f, Y - k * f, X + k * f, Y + k * f], outline=(int(150 * c), int(112 * c), int(72 * c))) for f in (.3, .55, .75)]
sheet.paste(im.resize((Q // 2, Q // 2), Image.LANCZOS), (Q * 3 + Q // 2, Q * 2 + Q // 2))
# signs, one under another
im = Image.new('RGB', (Q * 4, Q * 2), '#fff'); d = ImageDraw.Draw(im); SIGNS = [('ПРОДУКТЫ', '#1f5f9c', '#fff'), ('СОКИ  ВОДЫ', '#2f7d46', '#fff3c4'), ('ПРЕССА', '#a32f28', '#fff'), ('ХОЗТОВАРЫ', '#d9a423', '#30261a'), ('КВАС', '#c98a1c', '#fff'), ('ОВОЩИ', '#3c7a35', '#fff')]
for i, (t, b, f) in enumerate(SIGNS): Y = i * 85; d.rectangle([0, Y, Q * 4, Y + 84], fill=b); d.rectangle([8, Y + 7, Q * 4 - 8, Y + 77], outline=f, width=3); d.text((Q * 2, Y + 43), t, font=font(54), fill=f, anchor='mm')
sheet.paste(im.resize((Q * 2, Q), Image.LANCZOS), (0, Q * 3))
# posters for a round pillar and a big board; and wire netting you can see through
im = Image.new('RGB', (Q * 2, Q * 2), '#d7d2c4'); d = ImageDraw.Draw(im)
for i, (b, f, a, c) in enumerate([('#20386b', '#ffd45a', 'КОНЦЕРТ', 'Дом культуры'), ('#b23a2c', '#fff', 'ЦИРК', 'с 12 октября'), ('#2f6b4a', '#f6e7a0', 'ЯРМАРКА', 'суббота, 9:00'), ('#e2c044', '#2a2a2a', 'ДИСКОТЕКА', 'вход 5 руб.')]): X, Y = i % 2 * Q, i // 2 * Q; d.rectangle([X + 5, Y + 5, X + Q - 6, Y + Q - 6], fill=b); d.ellipse([X + 62, Y + 84, X + 194, Y + 196], fill=f); d.ellipse([X + 92, Y + 70, X + 210, Y + 176], fill=b); d.text((X + Q // 2, Y + 44), a, font=font(34), fill=f, anchor='mm'); d.text((X + Q // 2, Y + 220), c, font=font(22), fill=f, anchor='mm')
sheet.paste(im.resize((Q, Q), Image.LANCZOS), (Q * 2, Q * 3))
im = Image.new('RGBA', (Q * 2, Q * 2), (132, 138, 136, 0)); d = ImageDraw.Draw(im); [d.line([(i, 0), (i + Q * 2 * s, Q * 2)], fill=(132, 138, 136, 255), width=7) for i in range(-Q * 2, Q * 4, 42) for s in (-1, 1)]; im = im.resize((Q, Q), Image.LANCZOS); sheet.paste(im, (Q * 3, Q * 3))
sheet.save(OUT / 'things.webp', quality=84, alpha_quality=80, method=6, exact=True)
AT = dict(paint=(0, 0, 1, 1), wood=(1, 0, 1, 1), stone=(2, 0, 1, 1), rib=(3, 0, 1, 1), white=(0, 1, 1, 1), red=(1, 1, 1, 1), earth=(2, 1, 1, 1), felt=(3, 1, 1, 1), shop=(0, 2, 2, 1), notes=(2, 2, 1, 1), door=(3, 2, .5, 1), glass=(3.5, 2, .5, .5), logs=(3.5, 2.5, .5, .5), posters=(2, 3, 1, 1), net=(3, 3, 1, 1), **{f'sign{i}': (0, 3 + i / 6, 2, 1 / 6.05) for i in range(6)})
SPAN = dict(paint=2.5, wood=1.0, stone=2.5, rib=1.6, white=1.25, red=1.25, earth=2.5, felt=2.5)      # how many metres of it a square shows

class Thing(shapes.Mesh):
    def __init__(self): super().__init__(); self.k = []; self.on = 'paint'; self.take = 0
    def use(self, on, take=0): self.on, self.take = on, take; return self
    def quad(self, a, b, c, d, uv=None, col=(1, 1, 1), normals=None):
        x, y, w, h = AT[self.on]; e = .02
        if uv is None:
            P = [np.array(q, float) for q in (a, b, c, d)]; s, t = np.linalg.norm(P[1] - P[0]) or .01, np.linalg.norm(P[3] - P[0]) or .01
            if self.on in SPAN:
                turn = self.on == 'wood' and t > s; f = SPAN[self.on]; A, B = (min(1, v / f) for v in ((t, s) if turn else (s, t))); p, q = R.uniform(0, 1 - A) if A < 1 else 0, (round(R.uniform(0, 1 - B) * 8) / 8 if self.on == 'wood' else R.uniform(0, 1 - B)) if B < 1 else 0; C = [(p, q), (p + A, q), (p + A, q + B), (p, q + B)]; uv = [C[0], C[3], C[2], C[1]] if turn else C
            else: uv = [(0, 0), (1, 0), (1, 1), (0, 1)]
        uv = [((x + (e + u * (1 - 2 * e)) * w) / 4, (y + (e + (1 - v) * (1 - 2 * e)) * h) / 4) for u, v in uv]; super().quad(a, b, c, d, uv, col, normals); self.k += [self.take] * 4
    def rod(self, pts, r, col, n=5): [self.tube(a, b, r, col, n, False) for a, b in zip(pts, pts[1:])]
    def lathe(self, rings, x=0, z=0, col=(1, 1, 1), n=12):
        for (r0, y0), (r1, y1) in zip(rings, rings[1:]):
            s = math.hypot(r1 - r0, y1 - y0) or 1; up = (r0 - r1) / s; out = (y1 - y0) / s
            for i in range(n): A, B = (i * 2 * math.pi / n, (i + 1) * 2 * math.pi / n); p = lambda a, r, y: (x + math.sin(a) * r, y, z + math.cos(a) * r); m = lambda a: (math.sin(a) * out, up, math.cos(a) * out); self.quad(p(A, r0, y0), p(B, r0, y0), p(B, r1, y1), p(A, r1, y1), col=col, normals=[m(A), m(B), m(B), m(A)])
IRON, GALV, PALE, BLACK, CON = G('#3a4144'), G('#9aa0a0'), G('#e6e3da'), G('#1d1f20'), G('#b9b5aa')
made = {}
def thing(name):
    def go(f): m = Thing(); f(m); made[name] = m; return f
    return go

# ---- to sit on, and to throw things in ----------------------------------------------------------------------------
@thing('bench')
def _(m):
    m.use('wood', 1); [m.box(0, .46, -.17 + i * .125, 1.85, .04, .105) for i in range(4)]; [m.box(0, .66 + i * .15, -.27 - i * .045, 1.85, .11, .035) for i in range(2)]
    m.use('paint');
    for x in (-.68, .68): m.box(x, .22, .18, .06, .44, .06, IRON); m.box(x, .22, -.20, .06, .44, .06, IRON); m.box(x, .42, 0, .05, .05, .48, IRON); m.rod([(x, .42, -.22), (x, .94, -.36)], .026, IRON); m.box(x, .02, 0, .07, .04, .56, IRON)
@thing('plank')
def _(m): m.use('wood', 1); [m.box(0, .44, z, 1.6, .05, .15) for z in (-.085, .085)]; m.use('stone'); [m.box(x, .2, 0, .14, .42, .32, CON) for x in (-.55, .55)]
@thing('bin')
def _(m): m.use('stone'); m.lathe([(.17, 0), (.19, .04), (.24, .58), (.25, .62), (.20, .62), (.18, .40)], col=CON, n=10); m.use('paint'); m.lathe([(.18, .42), (0, .42)], col=BLACK, n=10)
@thing('planter')
def _(m): m.use('stone'); m.lathe([(.30, 0), (.34, .05), (.62, .42), (.66, .50), (.58, .50), (.56, .42)], col=PALE, n=14); m.use('earth'); m.lathe([(.57, .44), (0, .47)], n=14)
@thing('bed')
def _(m): m.use('stone'); [m.box(0, .08, z, 3, .24, .09, PALE) for z in (-.6, .6)]; [m.box(x, .08, 0, .09, .24, 1.2, PALE) for x in (-1.46, 1.46)]; m.use('earth'); m.quad((-1.42, .15, .56), (1.42, .15, .56), (1.42, .15, -.56), (-1.42, .15, -.56))
@thing('tyre')
def _(m): m.use('paint', 1); m.lathe([(.44, -.02), (.49, .05), (.49, .15), (.43, .20), (.31, .19), (.28, .10)], n=14); m.use('earth'); m.lathe([(.30, .12), (0, .15)], n=10)
@thing('table')
def _(m):
    m.use('wood', 1); [m.box(0, .74, -.34 + i * .17, 1.7, .045, .15) for i in range(5)]; [m.box(0, .44, s * .82, 1.7, .045, .26) for s in (-1, 1)]; m.use('paint')
    for x in (-.6, .6): m.box(x, .36, 0, .07, .74, .07, IRON); m.box(x, .68, 0, .05, .05, .7, IRON); [m.box(x, .21, s * .82, .07, .44, .07, IRON) for s in (-1, 1)]

# ---- little buildings ------------------------------------------------------------------------------------------------
def kiosk(sign, wall, trim):
    """Three metres by two and a half; the game stretches it to the plot on the map."""
    def go(m):
        H = 2.55; W, D = 3.0, 2.4; m.use('stone'); m.box(0, .04, 0, W + .5, .24, D + .5, CON); m.use('rib', 0)
        for s in (-1, 1): m.box(s * (W / 2 - .03), .16 + H / 2, 0, .06, H, D, G(wall), 'ud')
        m.box(0, .16 + H / 2, -D / 2 + .03, W, H, .06, G(wall), 'ud'); m.use('paint'); m.box(0, .16 + .42, D / 2 - .06, W, .84, .08, G(wall)); m.use('shop'); m.quad((-W / 2 + .06, 1.0, D / 2 - .04), (W / 2 - .06, 1.0, D / 2 - .04), (W / 2 - .06, 2.30, D / 2 - .04), (-W / 2 + .06, 2.30, D / 2 - .04))
        m.use('paint'); m.box(0, .985, D / 2 + .05, W * .5, .04, .24, GALV); [m.box(x, 1.4, D / 2 - .03, .09, 2.5, .10, G(trim)) for x in (-W / 2 + .03, W / 2 - .03)]; m.box(0, 2.72, .10, W + .24, .10, D + .5, G(trim)); m.use('felt'); m.box(0, 2.78, .10, W + .14, .03, D + .4); m.use('paint'); m.box(0, 2.50, D / 2 + .05, W + .04, .36, .10, G(trim))
        m.use(sign); m.quad((-W / 2 + .02, 2.33, D / 2 + .105), (W / 2 - .02, 2.33, D / 2 + .105), (W / 2 - .02, 2.67, D / 2 + .105), (-W / 2 + .02, 2.67, D / 2 + .105)); m.use('door'); m.quad((.3, .2, -D / 2 - .005), (-.55, .2, -D / 2 - .005), (-.55, 2.1, -D / 2 - .005), (.3, 2.1, -D / 2 - .005), col=G('#a9aaa6'))
        m.use('glass'); m.quad((W / 2 + .005, 1.05, .9), (W / 2 + .005, 1.05, -.2), (W / 2 + .005, 2.25, -.2), (W / 2 + .005, 2.25, .9)); m.use('paint'); m.box(W / 2 + .02, .99, .35, .05, .05, 1.2, G(trim)); m.box(-W / 2 - .18, 1.9, .2, .34, .5, .6, PALE)
    return go
for i, (w, t) in enumerate((('#d9dcd6', '#1f5f9c'), ('#dfe3d4', '#2f7d46'), ('#b9c4c9', '#8f2f28'), ('#d8d2c0', '#6b5a33'))): made[f'kiosk{i}'] = Thing(); kiosk(f'sign{i}', w, t)(made[f'kiosk{i}'])
def hut(wall, doors, roof=.18):
    """Four metres by three, as much as you could ask of a substation or a store."""
    def go(m):
        W, D, H = 4, 3, 2.7; m.use('stone'); m.box(0, -.3, 0, W + .16, .9, D + .16, CON); m.use(wall); m.box(0, .15 + H / 2, 0, W, H, D, skip='ud'); m.use('stone'); m.box(0, H + .15 + roof / 2, 0, W + .5, roof, D + .5, CON, 'u'); m.use('felt'); m.quad((-W / 2 - .25, H + .15 + roof, D / 2 + .25), (W / 2 + .25, H + .15 + roof, D / 2 + .25), (W / 2 + .25, H + .15 + roof, -D / 2 - .25), (-W / 2 - .25, H + .15 + roof, -D / 2 - .25))
        for x in doors:
            m.use('paint', 1); [m.box(x + s * .46, 1.25, D / 2 + .02, .88, 2.1, .05, (.8, .8, .8)) for s in (-1, 1)]; m.use('paint'); m.box(x, 1.25, D / 2 + .05, .05, 2.1, .03, IRON); m.box(x - .12, 1.2, D / 2 + .06, .05, .22, .05, BLACK); [m.box(x + s * .46, 1.75 + j * .07, D / 2 + .05, .5, .03, .02, IRON) for s in (-1, 1) for j in range(6)]; m.box(x + .46, 1.28, D / 2 + .055, .24, .22, .01, G('#e8c62c'))
        m.use('paint'); [m.box(x, 2.55, s * (D / 2 + .01), .5, .28, .04, IRON) for x in (-1.3, 1.3) for s in (-1, 1)]
    return go
made['hut'] = Thing(); hut('white', (-.95, .95))(made['hut']); made['store'] = Thing(); hut('red', (0,))(made['store'])
@thing('porch')
def _(m):
    """A way into a block: step, steel door, a slab over it on brick cheeks, a lamp. Its back is the wall of the house."""
    m.use('stone'); m.box(0, -.16, .75, 1.9, .66, 1.5, CON); m.box(0, -.25, 1.72, 1.9, .50, .46, CON); m.use('white'); [m.box(s * .84, 1.28, .22, .22, 2.3, .44) for s in (-1, 1)]; m.use('stone'); m.box(0, 2.50, .62, 2.1, .16, 1.34, CON); m.use('felt'); m.box(0, 2.59, .62, 2.12, .03, 1.36); m.use('paint'); m.box(0, 2.42, 1.27, 2.14, .10, .05, PALE); [m.tube((s * .92, .15, 1.16), (s * .92, 2.45, 1.16), .035, GALV, 7, False) for s in (-1, 1)]
    m.use('paint'); m.box(0, 2.32, .06, 1.5, .24, .12, G('#c9c5b8')); m.use('door', 1); m.quad((-.72, .17, .10), (.72, .17, .10), (.72, 2.22, .10), (-.72, 2.22, .10)); m.use('paint'); m.box(.0, 2.34, .22, .22, .12, .16, PALE); m.use('notes'); m.quad((.735, 1.05, .445), (.955, 1.05, .445), (.955, 1.75, .445), (.735, 1.75, .445))
@thing('phone')
def _(m):
    m.use('stone'); m.box(0, .05, 0, 1.0, .12, 1.0, CON); m.use('paint', 1); [m.box(a * .44, 1.2, b * .44, .07, 2.2, .07) for a in (-1, 1) for b in (-1, 1)]; m.box(0, 2.34, 0, 1.0, .14, 1.0); m.box(0, .45, -.45, .88, .7, .04); [m.box(s * .45, .45, 0, .04, .7, .84) for s in (-1, 1)]; m.use('glass'); m.quad((.41, .8, -.44), (-.41, .8, -.44), (-.41, 2.25, -.44), (.41, 2.25, -.44)); m.quad((-.41, .8, -.42), (.41, .8, -.42), (.41, 2.25, -.42), (-.41, 2.25, -.42)); [m.quad((s * .45, .8, s * .4), (s * .45, .8, -s * .4), (s * .45, 2.25, -s * .4), (s * .45, 2.25, s * .4)) for s in (-1, 1)]; m.use('paint'); m.box(0, 1.35, -.34, .26, .42, .14, IRON); m.box(-.06, 1.42, -.25, .07, .22, .07, BLACK)
@thing('skips')
def _(m):
    m.use('stone'); m.box(0, .03, 0, 4.6, .12, 2.1, CON); m.use('rib', 1); m.box(0, .85, -1.0, 4.6, 1.5, .05); [m.box(s * 2.27, .85, 0, .05, 1.5, 2.0) for s in (-1, 1)]; m.use('paint')
    for i, c in enumerate(('#4e6a52', '#58656e', '#4e6a52')):
        x = -1.45 + i * 1.45; c = G(c); m.box(x, .74, 0, 1.1, 1.0, .95, c, 'u'); m.box(x, 1.24, .02, 1.16, .05, 1.02, tuple(v * .8 for v in c)); [m.box(x, y, .49, 1.12, .05, .04, c) for y in (.5, .95)]; [m.tube((x + a * .42, .17, b * .36), (x + a * .42 + .05, .17, b * .36), .09, BLACK, 7) for a in (-1, 1) for b in (-1, 1)]
    for x, z, s in ((-.7, .7, .3), (1.9, .55, .36)): m.box(x, .09 + s / 2, z, s * 1.3, s, s, G('#8a6f4b'))
@thing('board')
def _(m): m.use('paint'); [m.box(x, 1.0, 0, .07, 2.1, .07, IRON) for x in (-.8, .8)]; m.box(0, 1.4, 0, 1.6, 1.1, .05, IRON); m.box(0, 2.05, .05, 1.8, .05, .36, IRON); m.use('notes'); m.quad((-.75, .9, .03), (.75, .9, .03), (.75, 1.9, .03), (-.75, 1.9, .03)); m.quad((.75, .9, -.03), (-.75, .9, -.03), (-.75, 1.9, -.03), (.75, 1.9, -.03))
@thing('pillar')
def _(m):
    m.use('stone'); m.lathe([(.72, 0), (.72, .22), (.62, .26)], col=CON, n=18); m.use('posters'); N = 18; p = lambda i, y: (math.sin(i * 2 * math.pi / N) * .6, y, math.cos(i * 2 * math.pi / N) * .6); n = lambda i: (math.sin(i * 2 * math.pi / N), 0, math.cos(i * 2 * math.pi / N))
    for i in range(N): a, b = (i % 9) / 9, (i % 9 + 1) / 9; m.quad(p(i, .26), p(i + 1, .26), p(i + 1, 2.45), p(i, 2.45), uv=[(a, 0), (b, 0), (b, 1), (a, 1)], normals=[n(i), n(i + 1), n(i + 1), n(i)])
    m.use('paint'); m.lathe([(.60, 2.45), (.74, 2.48), (.74, 2.58), (.30, 2.86), (.06, 2.94), (0, 3.1)], col=G('#3c5a4c'), n=18)
@thing('hoarding')
def _(m): m.use('paint'); m.box(0, 1.6, 0, .30, 3.4, .22, IRON); m.box(0, 4.5, 0, 6.2, 3.2, .22, IRON); m.use('posters'); m.quad((-3, 3.0, .12), (3, 3.0, .12), (3, 6.0, .12), (-3, 6.0, .12), uv=[(0, .5), (.5, .5), (.5, 1), (0, 1)]); m.quad((3, 3.0, -.12), (-3, 3.0, -.12), (-3, 6.0, -.12), (3, 6.0, -.12), uv=[(.5, 0), (1, 0), (1, .5), (.5, .5)])

# ---- fences, by the length ---------------------------------------------------------------------------------------------
@thing('hoop')
def _(m):
    m.use('paint', 1)
    for i in range(3): x = -.5 + (i + .5) / 3; m.rod([(x - .15, -.05, 0), (x - .15, .30, 0), (x - .09, .42, 0), (x, .46, 0), (x + .09, .42, 0), (x + .15, .30, 0), (x + .15, -.05, 0)], .012, (1, 1, 1), 4)
    m.box(0, .16, 0, 1, .022, .022)
@thing('rail')
def _(m): m.use('paint', 1); [m.box(0, y, 0, 2, .05, .05) for y in (.95, .30)]; [m.box(x, .47, 0, .06, 1.0, .06) for x in (-.97,)]; [m.box(-.8 + i * .2, .62, 0, .022, .62, .022) for i in range(9)]
def pales(high, n, gap):
    def go(m):
        m.use('wood', 1); [m.box(0, y, -.04, 2, .07, .035) for y in (high * .25, high * .80)]; m.box(-.98, high * .5 - .1, -.09, .09, high + .1, .09); w = 2 / n
        for i in range(n): x = -1 + (i + .5) * w; h = high + R.normal(0, .012); m.box(x, h / 2 + .03, 0, w - gap, h - .06, .022, skip='d');
    return go
made['picket'] = Thing(); pales(1.15, 13, .055)(made['picket']); made['boards'] = Thing(); pales(1.75, 14, .006)(made['boards'])
@thing('boards-far')
def _(m): m.use('wood', 1); m.quad((-1, 0, .011), (1, 0, .011), (1, 1.75, .011), (-1, 1.75, .011), uv=[(0, 0), (0, 1), (1, 1), (1, 0)]); m.quad((1, 0, -.011), (-1, 0, -.011), (-1, 1.75, -.011), (1, 1.75, -.011), uv=[(0, 0), (0, 1), (1, 1), (1, 0)])
@thing('picket-far')
def _(m):
    m.use('wood', 1); [m.box(0, y, -.03, 2, .07, .03, skip='lrud') for y in (.29, .92)]
    for i in range(13): x = -1 + (i + .5) * 2 / 13; m.quad((x - .05, 0, 0), (x + .05, 0, 0), (x + .05, 1.15, 0), (x - .05, 1.15, 0)); m.quad((x + .05, 0, -.01), (x - .05, 0, -.01), (x - .05, 1.15, -.01), (x + .05, 1.15, -.01))
@thing('sheet')
def _(m): m.use('rib', 1); m.quad((-1, .08, .02), (1, .08, .02), (1, 1.85, .02), (-1, 1.85, .02)); m.quad((1, .08, -.02), (-1, .08, -.02), (-1, 1.85, -.02), (1, 1.85, -.02)); m.use('paint', 1); m.box(0, 1.86, 0, 2, .035, .06); m.box(-.98, .9, -.05, .06, 1.9, .06)
@thing('net')
def _(m): m.use('net'); m.quad((-1, .05, 0), (1, .05, 0), (1, 1.45, 0), (-1, 1.45, 0)); m.quad((1, .05, 0), (-1, .05, 0), (-1, 1.45, 0), (1, 1.45, 0)); m.use('paint'); m.box(-.98, .75, 0, .05, 1.5, .05, IRON); m.rod([(-1, 1.45, 0), (1, 1.45, 0)], .012, IRON, 4)
@thing('wicket')
def _(m): m.use('wood', 1); [m.box(-.42 + i * .12, .72, 0, .105, 1.35, .024) for i in range(8)]; [m.box(0, y, -.035, .96, .08, .03) for y in (.35, 1.15)]; m.use('paint'); [m.box(x, .80, -.02, .09, 1.7, .09, IRON) for x in (-.55, .55)]; m.box(.36, .95, .03, .05, .12, .03, BLACK)
@thing('gates')
def _(m): m.use('rib', 1); [m.box(s * .76, 1.0, 0, 1.46, 1.72, .04) for s in (-1, 1)]; m.use('paint'); [m.box(x, 1.0, -.02, .11, 2.1, .11, IRON) for x in (-1.56, 1.56)]; [m.box(s * .76, y, .03, 1.46, .05, .03, IRON) for s in (-1, 1) for y in (.18, 1.02, 1.84)]; m.box(0, 1.05, .05, .18, .10, .04, BLACK)
# ---- poles, wires and pipes ---------------------------------------------------------------------------------------------
@thing('pole')
def _(m): m.use('stone'); m.box(0, .7, .17, .22, 1.9, .20, CON); m.use('wood'); m.tube((0, -.2, 0), (0, 8.4, 0), .13, G('#8a7a66'), 8, True, .09); m.box(0, 8.0, 0, 1.5, .10, .09, G('#7d6f5d')); m.use('paint'); [(m.tube((x, 8.05, 0), (x, 8.22, 0), .035, PALE, 6)) for x in (-.66, -.25, .25, .66)]
@thing('wires')
def _(m):
    m.use('paint')     # one across, one deep: the game stretches it between two poles
    for z in (-.66, -.25, .25, .66):
        P = [(-.5 + i / 8, -4 * (i / 8) * (1 - i / 8), z) for i in range(9)]
        for a, b in zip(P, P[1:]): w = .011; m.quad((a[0], a[1], z - w), (a[0], a[1], z + w), (b[0], b[1], z + w), (b[0], b[1], z - w), col=BLACK, normals=[(0, 1, 0)] * 4); m.quad((b[0], b[1], z - w), (b[0], b[1], z + w), (a[0], a[1], z + w), (a[0], a[1], z - w), col=BLACK, normals=[(0, 1, 0)] * 4)
@thing('gas')
def _(m): m.use('paint'); Y = G('#d9a92a'); m.tube((-2, 2.35, 0), (2, 2.35, 0), .038, Y, 7, False); m.tube((-1.98, -.1, 0), (-1.98, 2.35, 0), .034, Y, 7, False)
# ---- the yard -------------------------------------------------------------------------------------------------------------
@thing('swing')
def _(m):
    m.use('paint', 1); [m.rod([(s * 1.5, 0, -.8), (s * 1.5, 2.2, 0), (s * 1.5, 0, .8)], .035, (1, 1, 1), 7) for s in (-1, 1)]; m.tube((-1.62, 2.2, 0), (1.62, 2.2, 0), .04, (1, 1, 1), 7); m.use('paint')
    for x in (-.68, .68): [m.rod([(x + s * .22, 2.18, 0), (x + s * .22, .52, .05)], .010, IRON, 4) for s in (-1, 1)]; m.use('wood'); m.box(x, .50, .05, .52, .035, .22, G('#b8452f')); m.use('paint')
@thing('slide')
def _(m):
    m.use('paint', 1); [m.box(a * .40, .95 + .35 * (b < 0), -1.15 + b * .38, .06, 1.9 + .7 * (b < 0), .06) for a in (-1, 1) for b in (-1, 1)]; m.use('wood'); m.box(0, 1.5, -1.15, .86, .05, .82, G('#a98a5e')); m.use('paint', 1); [m.box(s * .42, 2.05, -1.15, .04, .05, .8) for s in (-1, 1)]; [m.box(0, .3 + i * .3, -1.62 - (4 - i) * .09, .7, .035, .035) for i in range(5)]; [m.rod([(s * .36, 0, -2.05), (s * .36, 1.55, -1.55), (s * .36, 2.2, -1.5)], .022, (1, 1, 1), 5) for s in (-1, 1)]
    m.use('paint'); m.quad((-.30, .22, 1.35), (.30, .22, 1.35), (.30, 1.50, -.74), (-.30, 1.50, -.74), col=GALV); m.quad((.30, .20, 1.35), (-.30, .20, 1.35), (-.30, 1.48, -.74), (.30, 1.48, -.74), col=IRON); m.use('paint', 1)
    for s in (-1, 1): a, b = ((s * .32, .20, 1.37), (s * .32, 1.48, -.74)); m.quad(*(([a, b, (b[0], b[1] + .17, b[2]), (a[0], a[1] + .17, a[2])])[::s])); m.quad(*(([a, b, (b[0], b[1] + .17, b[2]), (a[0], a[1] + .17, a[2])])[::-s]))
@thing('sandbox')
def _(m): m.use('wood', 1); [m.box(0, .14, s * 1.2, 2.5, .30, .07) for s in (-1, 1)]; [m.box(s * 1.2, .14, 0, .07, .30, 2.4) for s in (-1, 1)]; [m.box(a * 1.1, .30, b * 1.1, .5, .04, .5) for a in (-1, 1) for b in (-1, 1)]; m.use('earth'); m.quad((-1.16, .16, 1.16), (1.16, .16, 1.16), (1.16, .16, -1.16), (-1.16, .16, -1.16), col=(3.4, 3.0, 2.3)); m.use('paint'); m.tube((0, 0, 0), (0, 2.0, 0), .05, PALE, 8, False); m.lathe([(1.15, 1.88), (1.10, 1.95), (.62, 2.28), (0, 2.42)], col=G('#b9402e'), n=14); m.lathe([(0, 1.96), (1.15, 1.88)], col=PALE, n=14); [m.lathe([(.11, 0), (0, .012)], col=PALE, n=6) for _ in ()]
@thing('roundabout')
def _(m): m.use('paint', 1); m.lathe([(1.0, .26), (1.02, .30), (0, .32)], n=16); m.lathe([(0, .22), (1.0, .26)], n=16); m.tube((0, 0, 0), (0, .95, 0), .05, (1, 1, 1), 8); [m.rod([(math.sin(a) * .92, .3, math.cos(a) * .92), (math.sin(a) * .92, .85, math.cos(a) * .92), (0, .88, 0)], .02, (1, 1, 1), 5) for a in np.arange(4) * math.pi / 2]
@thing('climber')
def _(m):
    m.use('paint', 1); arc = lambda x, k: [(x, math.sin(a) * 1.75, math.cos(a) * 1.55) for a in np.linspace(0, math.pi, 11)]; [m.rod(arc(x, 0), .024, (1, 1, 1), 5) for x in (-.45, .45)]; [m.tube((-.45, math.sin(a) * 1.75, math.cos(a) * 1.55), (.45, math.sin(a) * 1.75, math.cos(a) * 1.55), .017, (1, 1, 1), 5, False) for a in np.linspace(.18, math.pi - .18, 11)]
@thing('bars')
def _(m): m.use('paint', 1); [m.tube((x, 0, 0), (x, h, 0), .038, (1, 1, 1), 7) for x, h in ((-1.3, 2.35), (0, 2.35), (1.2, 1.7))]; m.tube((-1.3, 2.3, 0), (0, 2.3, 0), .018, (1, 1, 1), 6, False); m.tube((0, 1.65, 0), (1.2, 1.65, 0), .018, (1, 1, 1), 6, False)
CLOTH = ['#d9d6cc', '#4f6f95', '#a9473d', '#e3e0d8', '#6b8a63', '#c9a24a', '#8d8fa0', '#e7e4dc', '#3f4f63']
@thing('washing')
def _(m):
    m.use('paint', 1); [(m.tube((x, 0, 0), (x, 2.05, 0), .035, (1, 1, 1), 7, False), m.box(x, 2.05, 0, .05, .05, 1.3)) for x in (-2.6, 2.6)]; m.use('paint')
    for z in (-.55, 0, .55): P = [(-2.6 + 5.2 * i / 6, 2.06 - .10 * 4 * (i / 6) * (1 - i / 6), z) for i in range(7)]; m.rod(P, .005, IRON, 3)
    for i, c in enumerate(CLOTH):
        z = (-.55, .55, 0)[i % 3]; w, h = (1.1, 1.35) if i % 4 == 0 else (.52, .70) if i % 2 else (.42, .95); x = -2.05 + i * .5; y = 1.96; b = .05 * math.sin(i * 2.1); A, B, C, D = (x - w / 2, y - h, z + b), (x + w / 2, y - h, z + b * .6), (x + w / 2, y, z), (x - w / 2, y, z); m.quad(A, B, C, D, col=G(c)); m.quad(B, A, D, C, col=G(c))
@thing('carpets')
def _(m): m.use('paint', 1); [m.tube((x, 0, 0), (x, 1.65, 0), .04, (1, 1, 1), 7, False) for x in (-1.3, 1.3)]; [m.tube((-1.3, y, 0), (1.3, y, 0), .032, (1, 1, 1), 7, False) for y in (1.65, .95)]; m.use('paint'); c, e = G('#7f2f2c'), G('#c9a06a'); [(m.quad(*[(x, y, s * .05) for x, y in ((-.7 * s, .75), (.7 * s, .75), (.7 * s, 1.70), (-.7 * s, 1.70))], col=c), m.quad(*[(x, y, s * .055) for x, y in ((-.5 * s, .90), (.5 * s, .90), (.5 * s, 1.58), (-.5 * s, 1.58))], col=e), m.quad(*[(x, y, s * .06) for x, y in ((-.38 * s, .98), (.38 * s, .98), (.38 * s, 1.50), (-.38 * s, 1.50))], col=c)) for s in (-1, 1)]; m.box(0, 1.70, 0, 1.4, .012, .11, c)
@thing('logs')
def _(m): m.use('logs'); [m.quad(*[(x * s, y, s * .24) for x, y in ((-1.1, .05), (1.1, .05), (1.1, 1.15), (-1.1, 1.15))]) for s in (-1, 1)]; m.use('wood'); [m.box(s * 1.1, .6, 0, .05, 1.25, .46, G('#7d6a52')) for s in (-1, 1)]; m.use('felt'); m.quad((-1.25, 1.18, .36), (1.25, 1.18, .36), (1.25, 1.32, -.32), (-1.25, 1.32, -.32)); m.quad((1.25, 1.17, .36), (-1.25, 1.17, .36), (-1.25, 1.31, -.32), (1.25, 1.31, -.32))
@thing('greenhouse')
def _(m):
    P = [(1.25 * math.cos(a), 1.95 * math.sin(a) ** .85) for a in np.linspace(0, math.pi, 9)]; m.use('paint')
    for (a, b), (c, d) in zip(P, P[1:]): n = lambda u, v: (u, v, 0); m.quad((a, b, 2.2), (a, b, -2.2), (c, d, -2.2), (c, d, 2.2), col=G('#cfd9d6'), normals=[n(a, b), n(a, b), n(c, d), n(c, d)])
    for z in (-2.2, -1.1, 0, 1.1, 2.2): m.rod([(x * 1.01, y * 1.01, z) for x, y in P], .018, GALV, 4)
    for s in (-1, 1): [m.quad(*([(0, 0, s * 2.2), (a, b, s * 2.2), (c, d, s * 2.2), (0, 0, s * 2.2)][::s]), col=G('#c3cdca')) for (a, b), (c, d) in zip(P, P[1:])]
    m.box(0, .95, 2.22, .75, 1.75, .03, G('#dfe5e2')); m.box(0, .95, 2.235, .04, 1.75, .02, GALV)
@thing('veg')
def _(m):
    m.use('earth')
    for z in (-.95, 0, .95): m.quad((-2.4, .02, z + .36), (2.4, .02, z + .36), (2.4, .16, z + .1), (-2.4, .16, z + .1), normals=[(0, .8, .5)] * 4); m.quad((2.4, .02, z - .36), (-2.4, .02, z - .36), (-2.4, .16, z - .1), (2.4, .16, z - .1), normals=[(0, .8, -.5)] * 4); m.quad((-2.4, .16, z + .1), (2.4, .16, z + .1), (2.4, .16, z - .1), (-2.4, .16, z - .1))
    m.use('paint')
    for z, c, s in ((-.95, '#7f9a63', 1), (0, '#4f6f35', .7), (.95, '#86a06d', 1)): [m.lathe([(.17 * s, .13), (.19 * s, .26), (0, .37)], x, z, tuple(v * R.uniform(.75, 1.15) for v in G(c)), 5) for x in np.arange(-2.15, 2.2, .54)]
@thing('pump')
def _(m): m.use('stone'); m.box(0, .03, .25, .9, .10, 1.2, CON); m.use('paint', 1); m.lathe([(.13, .05), (.13, .9), (.16, .95), (.16, 1.05), (.07, 1.18), (0, 1.2)], n=10); m.tube((0, .86, .1), (0, .80, .34), .035, (1, 1, 1), 7); m.rod([(0, 1.08, -.08), (0, 1.3, -.42)], .02, (1, 1, 1), 5)
@thing('milk')
def _(m): m.use('paint'); m.lathe([(.16, 0), (.17, .04), (.17, .34), (.10, .44), (.11, .52), (0, .53)], col=GALV, n=10)
@thing('boat')
def _(m):  # upside down on two logs, by the river
    m.use('wood', 1); rows = [[(x * w, h0 + (1 - abs(x)) ** .6 * h, z) for x in (-1, -.8, -.4, 0, .4, .8, 1)] for z, w, h, h0 in ((-1.9, .45, .42, .15), (-1, .62, .46, .15), (0, .68, .48, .15), (1, .55, .46, .15), (1.8, .22, .40, .17), (2.1, .03, .36, .2))]
    for A, B in zip(rows, rows[1:]): [m.quad(A[i + 1], A[i], B[i], B[i + 1]) for i in range(6)]
    m.quad(rows[0][6], rows[0][0], (-.1, .55, -1.9), (.1, .55, -1.9)); m.use('wood'); [m.box(0, .07, z, 1.6, .14, .14, G('#6b5a46')) for z in (-1.1, 1.1)]
shapes.write(OUT, 'things', made); print(len(made), 'kinds,', sum((OUT / f).stat().st_size for f in ('things.z', 'things.webp')) // 1024, 'KB')
if len(sys.argv) > 1: shapes.look(made, sheet, sys.argv[1], [k for k in made if not k.endswith('-far')], 300, 9)
