"""Paints the walls of Orsha: python tools/facades.py  ->  assets/orsha/*.webp
Every picture is a stack of storeys, each four bays (12.8 m) wide and one storey high, that repeats sideways. src/walls.js picks which
storey goes where. Drawn from how the streets look in photographs (see docs/orsha-buildings.md); no photograph of Orsha is used."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); OUT = 'assets/orsha'; os.makedirs(OUT, exist_ok=True)
W, H = 1024, 410; M = W / 12.8; V = H / 3.05; Z = 2   # a storey: 80 dots a metre across, 134 up, drawn twice the size
R = np.random.default_rng(1067)
hexa = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
mixc = lambda a, b, t: tuple(int(x + (y - x) * t) for x, y in zip(a, b))
photo = {n: np.asarray(Image.open(f'assets/materials/{n}.jpg').convert('L').resize((1024, 1024), Image.LANCZOS)).astype(np.float32) for n in ('plastered_wall_02', 'concrete_wall_004')}
def grain(n, w, h, size, k):   # the unevenness of a real wall, laid over a flat colour
    a = photo[n]; a = a / a.mean(); s = int(1024 * size); b = np.asarray(Image.fromarray((np.clip(a, 0, 2) * 127).astype(np.uint8)).resize((s, s), Image.LANCZOS)).astype(np.float32) / 127; x, y = R.integers(0, 1024, 2); return 1 + (np.take(np.take(b, (np.arange(h) + y) % s, 0), (np.arange(w) + x) % s, 1) - 1) * k
class Storey:
    def __init__(s, col, stuff='plaster', k=1.):
        s.w, s.h = W * Z, H * Z; s.im = Image.new('RGB', (s.w, s.h), hexa(col)); s.d = ImageDraw.Draw(s.im); s.lit = Image.new('L', (s.w, s.h), 0); s.ld = ImageDraw.Draw(s.lit); s.stuff = stuff; s.k = k; s.col = hexa(col)
        if stuff in ('silicate', 'red'): s.bricks()
        if stuff == 'boards':
            for y in np.arange(0, 3.05, .145): s.box(0, y, 12.8, .012, mixc(s.col, (0, 0, 0), .42)); s.box(0, y + .012, 12.8, .014, mixc(s.col, (255, 255, 255), .22))
        s.wall = s.im.copy()
    X = lambda s, m: m * M * Z
    Y = lambda s, m: s.h - m * V * Z          # metres above this storey's floor
    def box(s, x, y, w, h, c, d=None):
        x0, x1, y0, y1 = s.X(x), s.X(x + w), s.Y(y + h), s.Y(y); (d or s.d).rectangle([x0, y0, max(x0 + 1, x1 - 1), max(y0 + 1, y1 - 1)], fill=c)
    def bricks(s):
        bh, bw = .077 * V * Z, .26 * M * Z; mortar = mixc(s.col, (205, 200, 190), .5); s.d.rectangle([0, 0, s.w, s.h], fill=mortar); y, r = 0., 0
        while y < s.h:
            x = -bw * (.5 if r % 2 else 0)
            while x < s.w: t = R.normal(0, .055); c = tuple(int(np.clip(v * (1 + t), 0, 255)) for v in s.col); s.d.rectangle([x + 1, y + 1, x + bw - 2, y + bh - 2], fill=c); x += bw
            y += bh; r += 1
    def shade(s, x, y, w, h, a, blur=6, up=0):
        m = Image.new('L', (s.w, s.h), 0); ImageDraw.Draw(m).rectangle([s.X(x), s.Y(y + h), s.X(x + w), s.Y(y)], fill=int(a * 255)); m = m.filter(ImageFilter.GaussianBlur(blur)); s.im.paste(Image.new('RGB', (s.w, s.h), (255, 255, 255) if up else (14, 16, 22)), (0, 0), m); s.d = ImageDraw.Draw(s.im)
    def glass(s, x, y, w, h, curtain=None, lit=None):
        """Dark room, sky in the pane, and whatever they've hung up"""
        x0, x1, y0, y1 = [int(v) for v in (s.X(x), s.X(x + w), s.Y(y + h), s.Y(y))]; n, m = max(1, y1 - y0), max(1, x1 - x0); g = np.linspace(0, 1, n)[:, None, None]; a = np.array([88, 104, 118.]) * (1 - g) + np.array([38, 45, 52.]) * g; a = np.repeat(a, m, 1); u = np.linspace(0, 1, m)[None, :, None]; a += 26 * np.exp(-((u - .2 - g * .45 - R.uniform(-.2, .3)) / .13) ** 2)
        c = curtain if curtain is not None else R.choice(['none', 'net', 'net', 'net', 'drape', 'drape', 'blind', 'plant'])
        if c == 'net': f = .5 + .06 * np.sin(u * w * 70 + R.uniform(0, 6)) ; a = a * (1 - f) + np.array([206, 206, 199.]) * f
        if c == 'drape':
            col = np.array(hexa(str(R.choice(['#C9B79A', '#A9826A', '#B8BFA6', '#8E9AA8', '#C7A06E', '#B9A7B0'])))); e = R.uniform(.22, .34); f = ((u < e) | (u > 1 - e)) * (.72 + .12 * np.sin(u * w * 55)); a = a * (1 - f) + col * f * .82
        if c == 'blind': f = (g < R.uniform(.35, .95)) * (.66 + .12 * (np.sin(g * h * 125) > 0)); a = a * (1 - f) + np.array([214, 210, 198.]) * f
        s.im.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), (x0, y0)); s.d = ImageDraw.Draw(s.im)
        if c == 'plant':
            for _ in range(26): px = x + w * R.uniform(.1, .9); r = R.uniform(.03, .08); s.d.ellipse([s.X(px - r), s.Y(y + R.uniform(.05, .34) + r), s.X(px + r), s.Y(y + R.uniform(-.0, .05))], fill=(46 + int(R.uniform(0, 30)), 70 + int(R.uniform(0, 30)), 42))
        if lit if lit is not None else R.random() < .3: s.box(x, y, w, h, int(R.uniform(120, 250)), s.ld)
        s.shade(x, y + h - .10, w, .10, .5, 5)
    def window(s, x, y, w, h, frame='#EDECE6', panes=2, sill=True, arch=False, trim=None, tw=.11, transom=False, curtain=None, deep=.05):
        f = hexa(frame)
        if trim: s.box(x - tw, y - tw * .8, w + 2 * tw, h + 2 * tw * .9, hexa(trim)); s.shade(x - tw, y - tw * .8 - .03, w + 2 * tw, .03, .4, 3)
        s.box(x - deep, y - .02, w + 2 * deep, h + .06, mixc(s.col, (20, 20, 24), .52)); s.box(x, y, w, h, f); b = .055; pw = (w - b * (panes + 1)) / panes
        for i in range(panes):
            X = x + b + i * (pw + b)
            if transom: s.glass(X, y + b, pw, h * .68 - b, curtain); s.glass(X, y + h * .68 + .04, pw, h * .32 - b - .04, 'none', False)
            else: s.glass(X, y + b, pw, h - 2 * b, curtain)
        if arch:   # a round head: cover the corners up with wall again
            r = w / 2; m = Image.new('L', (s.w, s.h), 0); md = ImageDraw.Draw(m); md.rectangle([s.X(x - deep), s.Y(y + h + .06), s.X(x + w + deep), s.Y(y + h - r)], fill=255); md.ellipse([s.X(x - deep / 2), s.Y(y + h + .02), s.X(x + w + deep / 2), s.Y(y + h - 2 * r)], fill=0); s.im.paste(s.wall, (0, 0), m); s.lit.paste(0, (0, 0), m); s.d, s.ld = ImageDraw.Draw(s.im), ImageDraw.Draw(s.lit)
        if sill: s.box(x - .07, y - .075, w + .14, .06, (196, 198, 196)); s.shade(x - .05, y - .20, w + .1, .10, .30, 6); 
        for _ in range(2): s.streak(x + R.uniform(0, w), y - .08, R.uniform(.3, .8))
    def streak(s, x, y, L):   # where the rain runs off a sill
        s.shade(x - .015, y - L, .03, L, R.uniform(.05, .16), 5)
    def loggia(s, x, w, kind, panel, glazed):
        """A balcony set into the wall: open, or somebody has glazed it, each in their own way"""
        s.box(x - .04, 0, w + .08, 3.05, mixc(s.col, (30, 30, 34), .35)); s.box(x, .0, w, .16, (150, 149, 144)); s.box(x, 2.88, w, .17, (150, 149, 144)); p = hexa(panel)
        if glazed:
            f = hexa(str(R.choice(['#EDEDE8', '#EDEDE8', '#E8E8E4', '#8B6E52', '#6E8296']))); s.box(x, .16, w, 2.72, f); s.box(x, .16, w, 1.0, p if R.random() < .55 else mixc(f, (255, 255, 255), .1))
            if R.random() < .5:
                for q in np.arange(x, x + w, .11): s.box(q, .16, .012, 1.0, mixc(p, (0, 0, 0), .22))
            n = int(R.choice([3, 4, 4])); gw = (w - .05 * (n + 1)) / n
            for i in range(n): s.glass(x + .05 + i * (gw + .05), 1.22, gw, 1.58, str(R.choice(['none', 'net', 'none', 'blind', 'plant'])))
        else:
            s.box(x, .16, w, 2.72, (44, 44, 47)); s.box(x + .12, .16, .72, 2.15, (202, 200, 192)); s.glass(x + .19, 1.0, .58, 1.2, 'net'); s.window(x + .95, .95, w - 1.1, 1.36, sill=False, panes=2); s.shade(x, 1.1, w, 1.8, .42, 26); s.box(x, .16, w, .98, p); s.shade(x, .16, w, .98, .12, 8)
            for q in np.arange(x, x + w, .5): s.box(q, .16, .02, .98, mixc(p, (0, 0, 0), .25))
            if R.random() < .5:   # washing
                q = x + .2
                while q < x + w - .35: ww = R.uniform(.18, .4); s.box(q, R.uniform(1.35, 1.8), ww, .95 - R.uniform(0, .3), hexa(str(R.choice(['#D8D9DB', '#7A94B5', '#C46A5C', '#E4D7A8', '#5E7F6A', '#C9A9B8'])))); q += ww + .05
            s.shade(x, 2.55, w, .34, .5, 10)
    def joints(s, xs, y=0., dark=.38):   # between concrete panels: filled, and filled again
        for x in xs: s.box(x - .022, 0, .044, 3.05, mixc(s.col, (70, 70, 72), dark)); s.shade(x - .05, 0, .10, 3.05, .10, 8)
        s.box(0, y, 12.8, .05, mixc(s.col, (70, 70, 72), dark)); s.shade(0, y - .05, 12.8, .15, .10, 8)
    def door(s, x, w, h, col): s.box(x - .06, 0, w + .12, h + .08, mixc(s.col, (20, 20, 24), .5)); s.box(x, 0, w, h, hexa(col)); s.box(x + w * .5 - .012, 0, .024, h, (24, 28, 30)); s.glass(x + w * .12, h * .55, w * .3, h * .32, 'none'); s.glass(x + w * .58, h * .55, w * .3, h * .32, 'none')
    def shop(s, x, w, awn, trade=0):
        """A shop along the ground floor: big panes, stall riser, a strip for the name"""
        s.box(x, 0, w, 2.72, (228, 228, 224)); s.box(x, 0, w, .36, (112, 104, 100)); n = max(1, round(w / 1.45)); gw = (w - .07 * (n + 1)) / n
        for i in range(n):
            X = x + .07 + i * (gw + .07); s.glass(X, .44, gw, 2.12, 'none', R.random() < .7)
            for _ in range(5): q = X + R.uniform(.05, max(.06, gw - .35)); s.box(q, .46, R.uniform(.12, .32), R.uniform(.25, .9), hexa(str(R.choice(['#A8563C', '#C7B070', '#4E6E86', '#D8D4C6', '#6E8A56', '#8A4A5C']))))
            s.shade(X, .44, gw, 2.12, .22, 10)
            if trade and i % 2: s.box(X, .44, gw, .8, hexa('#C23A34' if trade == 1 else '#3C8A5A')); s.box(X + gw * .1, .7, gw * .8, .1, (240, 236, 228))
        s.box(x - .05, 2.62, w + .1, .36, hexa(awn)); s.box(x - .05, 2.60, w + .1, .03, mixc(hexa(awn), (0, 0, 0), .4)); s.shade(x, 2.3, w, .3, .35, 8)
    def done(s):
        a = np.asarray(s.im).astype(np.float32); g = grain('concrete_wall_004' if s.stuff in ('panel',) else 'plastered_wall_02', s.w, s.h, 1.3, .5 * s.k)[..., None]; a = a * g; big = np.asarray(Image.fromarray((R.random((5, 14)) * 255).astype(np.uint8)).resize((s.w, s.h), Image.BICUBIC)).astype(np.float32)[..., None] / 255; e = 160; ramp = np.minimum(np.arange(s.w) / e, 1) * np.minimum((s.w - np.arange(s.w)) / e, 1); a *= 1 + (big - .5) * .10 * s.k * ramp[None, :, None]; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS), s.lit.resize((W, H), Image.LANCZOS)
def stack(name, storeys, q=80):
    """First storey at the bottom of the picture"""
    n = len(storeys); im, li = Image.new('RGB', (W, H * n)), Image.new('L', (W, H * n))
    for i, s in enumerate(storeys): a, b = s.done(); im.paste(a, (0, H * (n - 1 - i))); li.paste(b, (0, H * (n - 1 - i)))
    im = im.resize((1024, 2048), Image.LANCZOS); im.save(f'{OUT}/{name}.webp', quality=q, method=6); li.resize((256, 512), Image.LANCZOS).save(f'{OUT}/{name}-lit.webp', quality=60, method=6); print(name, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB', flush=True)

# ── Mira Street and Cheryomushki: grey silicate brick, five storeys, loggias everybody glazed for themselves, shops below ──
def silicate(kind, col='#A9A69C', panel='#8F9A98'):
    s = Storey(col, 'silicate', .8)
    if kind == 'shop':
        s.box(0, 0, 12.8, 3.05, hexa('#CDB3A2')); s.wall = s.im.copy(); s.shop(.35, 3.6, '#A8362E', 1); s.shop(4.55, 3.1, '#3D6B52'); s.shop(8.2, 4.2, '#B9B4A8', 2)
        for x in (.02, 4.05, 7.75, 12.5): s.box(x, 0, .30, 3.0, hexa('#DCCABC')); s.shade(x + .30, 0, .05, 2.9, .3, 4)
        s.box(0, 2.93, 12.8, .12, (150, 146, 140)); return s
    for x in (.85, 10.75): s.window(x, .86, 1.35, 1.45, frame=str(R.choice(['#EDECE6', '#EDECE6', '#5C7A92', '#7A5A42'])))
    if kind == 'ground': s.window(3.75, .86, 1.7, 1.45); s.window(7.3, .86, 1.7, 1.45); s.box(0, 0, 12.8, .10, (120, 118, 112)); return s
    for x in (3.25, 6.55): s.loggia(x, 3.0, 0, panel if R.random() < .6 else str(R.choice(['#6E8296', '#7F9A86', '#B4A184', '#A89F94'])), R.random() < .72)
    if kind == 'top': s.box(0, 2.9, 12.8, .15, (172, 170, 164)); s.shade(0, 2.76, 12.8, .14, .35, 8)
    return s
def ends(col, stuff, paint=None, windows=True):   # the short side of a block
    s = Storey(col, stuff, .9)
    if stuff == 'panel': s.joints((0, 3.2, 6.4, 9.6, 12.78), dark=.3)
    if paint: s.box(3.22, .05, 3.16, 3.0, hexa(paint)); s.joints((6.4,), dark=.3)
    if windows: s.window(4.2 if not paint else 7.6, .95, .9, 1.3); s.window(7.2 if not paint else 10.8, .95, .9, 1.3)
    return s
# ── Painted panel blocks: pink, sand or grey, with every joint showing ──
def panel(kind, col, band='#D9D5CC'):
    s = Storey(col, 'panel', 1.1); s.joints((0, 3.2, 6.4, 9.6, 12.78)); w = lambda x, W_=1.5: s.window(x, .85, W_, 1.45, frame=str(R.choice(['#EFEEE9', '#EFEEE9', '#EFEEE9', '#7C6350'])))
    w(.85); w(10.4, 1.35); w(7.3, 1.35)
    if kind == 'ground': w(4.1)
    else: s.box(3.72, .06, .74, 2.18, (226, 224, 216)); s.glass(3.80, .95, .58, 1.2, 'net'); s.box(3.8, .14, .58, .74, (206, 203, 194)); s.window(4.5, .85, 1.35, 1.40)
    if kind == 'top': s.box(0, 2.72, 12.8, .33, hexa(band)); [s.box(x, 2.82, .34, .11, (60, 60, 62)) for x in np.arange(1.4, 12.8, 3.2)]; s.shade(0, 2.66, 12.8, .06, .4, 4)
    return s
# ── Nine storeys: sand below, white above, an olive stripe of glazed loggias ──
def nine(kind, col, stripe, tone=1.):
    s = Storey(col, 'panel', .9); s.joints((0, 3.2, 6.4, 9.6, 12.78), dark=.28)
    if kind == 'ground': s.window(.8, .86, 1.5, 1.45); s.window(4.0, .86, 1.7, 1.45); s.window(7.3, .9, 1.2, 1.4); s.window(10.45, .86, 1.5, 1.45); return s
    s.window(.8, .86, 1.5, 1.45); s.window(7.35, .86, 1.15, 1.45); s.window(10.45, .86, 1.5, 1.45); s.box(3.25, 0, 3.1, 3.05, hexa(stripe)); s.box(3.25, 1.12, 3.1, 1.55, hexa('#EDEDE8')); n = 5; gw = (3.1 - .05 * 6) / 5
    for i in range(n): s.glass(3.30 + i * (gw + .05), 1.18, gw, 1.43, str(R.choice(['none', 'net', 'none', 'blind', 'plant'])))
    s.shade(3.25, 2.5, 3.1, .2, .3, 6); s.box(3.25, 0, 3.1, .05, mixc(hexa(stripe), (0, 0, 0), .4))
    if kind == 'top': s.box(0, 2.84, 12.8, .21, mixc(hexa(col), (90, 90, 92), .35))
    return s
# ── Tekstilshchikov Avenue: cream, moulded, round heads along the top ──
def stalin(kind, col='#D6C79F'):
    s = Storey('#C9A08C' if kind == 'ground' else col, 'plaster', 1.)
    if kind == 'ground':
        for y in np.arange(0, 3.0, .43): s.box(0, y, 12.8, .035, mixc(s.col, (40, 30, 26), .35)); s.box(0, y + .035, 12.8, .02, mixc(s.col, (255, 255, 255), .3))
        s.wall = s.im.copy(); [s.window(x, .55, 1.75, 1.95, panes=2, transom=True, curtain='none') for x in (.75, 7.15, 10.35)]; s.window(4.0, .55, 1.75, 1.95, panes=2, transom=True); s.box(0, 2.82, 12.8, .23, hexa('#E8E2D2')); s.shade(0, 2.74, 12.8, .08, .4, 6); return s
    arch = kind == 'top'
    for i, x in enumerate((.95, 4.05, 7.35, 10.45)):
        if i % 2: s.box(x - .16, .02, 1.72, 2.62, hexa('#EEE6D0')); s.window(x, .1, 1.35, 2.35 if not arch else 2.45, panes=2, transom=True, sill=False, arch=arch); s.box(x + .02, .1, 1.31, .62, (214, 208, 192))
        else: s.window(x, .82, 1.3, 1.6 if not arch else 1.7, panes=2, transom=True, arch=arch, trim=None if arch else '#EEE6D0'); 
        if not arch and i % 2 == 0: s.box(x - .22, 2.62, 1.74, .09, hexa('#EEE6D0')); s.shade(x - .2, 2.52, 1.7, .08, .3, 5)
    if kind == 'top': s.box(0, 2.76, 12.8, .29, hexa('#EEE6D0')); [s.box(x, 2.70, .16, .10, hexa('#E3D9BE')) for x in np.arange(0, 12.8, .4)]; s.shade(0, 2.58, 12.8, .12, .35, 6)
    return s
# ── Lenin Street: three and four storeys of render in bands ──
def lenin(kind, col, band):
    s = Storey(col if kind != 'mid' else band, 'plaster', 1.)
    if kind == 'ground':
        for y in np.arange(.5, 3.0, .5): s.box(0, y, 12.8, .05, hexa('#F1EDE3'))
        s.wall = s.im.copy(); s.box(0, 0, 12.8, .42, hexa('#8E8478'))
    for x in (.95, 4.15, 7.35, 10.55): s.window(x, .82, 1.32, 1.62, panes=2, transom=True, trim='#F1EDE3' if kind != 'ground' else None, tw=.09)
    s.box(0, 2.86, 12.8, .19, hexa('#F1EDE3')); s.shade(0, 2.78, 12.8, .07, .25, 5)
    if kind == 'top': s.box(0, 2.72, 12.8, .33, hexa('#F1EDE3')); s.box(0, 2.72, 12.8, .03, (170, 164, 152)); s.shade(0, 2.60, 12.8, .12, .35, 6)
    return s
# ── Zadneprovye and everywhere between the blocks: wooden houses in paint, and brick ones ──
def house(col, stuff, trim, frame='#F2F0E8'):
    s = Storey(col, stuff, .9); s.box(0, 0, 12.8, .30, hexa('#8D8A84') if stuff == 'boards' else mixc(s.col, (40, 40, 44), .3))
    for x in (.9, 3.9, 7.4, 10.6):
        w, h = 1.05, 1.32
        if stuff == 'boards': s.box(x - .20, .72, w + .40, h + .34, hexa(trim)); s.box(x - .30, .72 + h + .32, w + .60, .10, hexa(trim)); s.d.polygon([(s.X(x - .26), s.Y(.72 + h + .42)), (s.X(x + w / 2), s.Y(.72 + h + .62)), (s.X(x + w + .26), s.Y(.72 + h + .42))], fill=hexa(trim)); s.shade(x - .26, .66, w + .52, .06, .4, 4)
        s.window(x, .88, w, h, frame=frame, panes=2, sill=stuff != 'boards', trim=None if stuff == 'boards' else trim, tw=.07)
    if stuff == 'boards': [s.box(x, 0, .16, 3.05, hexa(trim)) for x in (0, 6.32, 12.64)]
    s.shade(0, 2.86, 12.8, .19, .5, 12); return s
# ── Schools, clinics, offices, and plain white walls for the old buildings ──
def civic(kind):
    if kind == 'school': s = Storey('#B7B2A4', 'silicate', .8); [s.window(x, .8, 2.45, 1.85, panes=3, transom=True, curtain=str(R.choice(['none', 'net', 'blind']))) for x in (.4, 3.6, 6.8, 10.0)]
    if kind == 'school2': s = Storey('#D8C7A2', 'plaster', 1.); [s.window(x, .8, 2.45, 1.85, panes=3, transom=True, curtain=str(R.choice(['none', 'net', 'blind']))) for x in (.4, 3.6, 6.8, 10.0)]; s.box(0, .0, 12.8, .5, hexa('#B08E74')); s.box(0, 2.9, 12.8, .15, hexa('#EEE8D8'))
    if kind == 'white': s = Storey('#D3D0C7', 'plaster', .8); [s.window(x, .95, .95, 1.35, frame='#6A6258', panes=2, trim='#E2DFD7', tw=.10) for x in (1.1, 4.3, 7.5, 10.7)]
    if kind == 'blank': s = Storey('#D3D0C7', 'plaster', .8); s.shade(0, 0, 12.8, .2, .12, 20)
    if kind == 'brick': s = Storey('#9A4B38', 'red', .8); [s.window(x, .7, 1.35, 1.85, panes=2, transom=True, trim='#E9E5DA', tw=.05) for x in (.95, 4.15, 7.35, 10.55)]; s.box(0, 2.93, 12.8, .12, hexa('#E9E5DA'))
    if kind == 'timber': s = Storey('#5A3526', 'boards', .9); [s.window(x, 1.0, .7, .9, frame='#4A2A1E', panes=2, sill=False) for x in (1.2, 4.4, 7.6, 10.8)]
    return s
if __name__ == '__main__':
    stack('silicate', [silicate('ground'), silicate('shop'), silicate('mid'), silicate('mid'), silicate('top'), ends('#A9A69C', 'silicate')])
    stack('panel', [panel('ground', '#B59F8E'), panel('mid', '#B59F8E'), panel('top', '#B59F8E'), panel('mid', '#C6B993'), panel('top', '#C6B993'), ends('#B59F8E', 'panel')])
    stack('nine', [nine('ground', '#C9BE98', '#8E8759'), nine('mid', '#C9BE98', '#8E8759'), nine('mid', '#C9BE98', '#8E8759'), nine('mid', '#C9C8C4', '#8E8759'), nine('top', '#C9C8C4', '#8E8759'), ends('#C9BE98', 'panel', '#8E8759', False)])
    stack('grey', [nine('ground', '#A7A49E', '#D8D6CF'), nine('mid', '#A7A49E', '#DDDBD4'), nine('mid', '#A7A49E', '#8D6A5A'), nine('mid', '#A7A49E', '#DDDBD4'), nine('top', '#A7A49E', '#DDDBD4'), ends('#D5CCAE', 'panel', '#A7A49E', False)])
    stack('stalin', [stalin('ground'), stalin('mid'), stalin('mid'), stalin('top'), stalin('top'), lenin('ground', '#D8C08A', '#C9A2A0')])
    stack('lenin', [lenin('ground', '#CDB79C', '#C9A2A0'), lenin('mid', '#D9D0BE', '#C9A2A0'), lenin('top', '#D9D0BE', '#C9A2A0'), lenin('mid', '#D9D0BE', '#94AB93'), lenin('mid', '#D9D0BE', '#D2B08C'), lenin('top', '#D6C08E', '#D2B08C')])
    stack('house', [house('#667A5E', 'boards', '#EDEAE0'), house('#59748A', 'boards', '#EDEAE0'), house('#A98A52', 'boards', '#EDEAE0'), house('#B5B1A6', 'silicate', '#E4E1D8'), house('#8A4A38', 'red', '#E4E1D8'), house('#7A6048', 'boards', '#D8D0BE')])
    stack('civic', [civic('school'), civic('school2'), civic('white'), civic('blank'), civic('brick'), civic('timber')])
    print(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) // 1024, 'KB')
