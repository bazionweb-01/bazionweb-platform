#!/usr/bin/env python3
"""Final logo processing: clean bg removal + solid-fill light variant.

Key fixes vs previous attempts:
- Light variant uses SOLID opaque fills (no partial alpha → no mottled look).
- Blue pixels get a luminance-remap that preserves gradient structure.
- Letter counters cleared via enclosed pass (±10) while keeping flood fill for bg.
"""
from PIL import Image, ImageDraw
import colorsys
import os

SRC = "upload/bazion logo with background.png"
OUT = "public/brand"
os.makedirs(OUT, exist_ok=True)

im = Image.open(SRC).convert("RGBA")
W, H = im.size
BG = (235, 235, 235)

px = im.load()
visited = [[False] * W for _ in range(H)]
stack = [(x, 0) for x in range(W)] + [(x, H - 1) for x in range(W)] + [(0, y) for y in range(H)] + [(W - 1, y) for y in range(H)]

def near_bg(p, tol):
    return abs(p[0] - BG[0]) <= tol and abs(p[1] - BG[1]) <= tol and abs(p[2] - BG[2]) <= tol

while stack:
    x, y = stack.pop()
    if x < 0 or y < 0 or x >= W or y >= H or visited[y][x]:
        continue
    visited[y][x] = True
    p = px[x, y]
    if not near_bg(p, 26):
        continue
    px[x, y] = (0, 0, 0, 0)
    stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]

# Enclosed pass: clear near-bg pixels trapped inside letterforms (counters)
for y in range(H):
    for x in range(W):
        p = px[x, y]
        if p[3] > 0 and near_bg(p, 10):
            px[x, y] = (0, 0, 0, 0)

def trim(img):
    bbox = img.getbbox()
    return img.crop(bbox) if bbox else img

def save(img, path, max_w=1000):
    w, h = img.size
    if w > max_w:
        img = img.resize((max_w, round(h * max_w / w)), Image.LANCZOS)
    img.save(path, optimize=True)
    print(f"saved {path} {img.size}")

full = trim(im)
save(full, f"{OUT}/logo-dark.png")

# find split (bottom of mark band)
row_alpha = [full.crop((0, y, full.size[0], y + 1)).getbbox() is None for y in range(full.size[1])]
split, run = None, 0
for y, empty in enumerate(row_alpha):
    if empty:
        run += 1
        if run > 30:
            split = y - run // 2
            break
    else:
        run = 0
split = split or int(full.size[1] * 0.62)

def relight(r, g, b, lo=150, slope=0.9):
    """Remap luminance up while keeping hue/sat structure."""
    L = (r + g + b) / 3.0
    L2 = lo + max(0.0, L - 45) * slope
    h, l, s = colorsys.rgb_to_hls(r / 255.0, g / 255.0, b / 255.0)
    l2 = min(0.82, max(l, L2 / 255.0))
    nr, ng, nb = colorsys.hls_to_rgb(h, l2, s)
    return (int(nr * 255), int(ng * 255), int(nb * 255))

AZURE = (76, 141, 255)
WHITE = (252, 253, 255)

light = Image.new("RGBA", full.size, (0, 0, 0, 0))
lp, fp = light.load(), full.load()
FW, FH = full.size

for y in range(FH):
    for x in range(FW):
        r, g, b, a = fp[x, y]
        if a == 0:
            continue
        L = (r + g + b) / 3.0
        is_blue = b >= g + 10
        is_red = r > b + 60 and r > 140
        if y < split:
            if is_blue:
                if L < 150:
                    c = relight(r, g, b)          # navy strokes → visible azure gradient
                    lp[x, y] = (c[0], c[1], c[2], 255)
                else:
                    c = relight(r, g, b, lo=170, slope=0.35)  # bright blues lifted a touch
                    lp[x, y] = (c[0], c[1], c[2], 255)
            elif not is_red and g > 90 and g >= r and g >= b - 30:
                c = relight(r, g, b, lo=150, slope=0.8)       # green arrow lifted
                lp[x, y] = (c[0], c[1], c[2], 255)
            else:
                lp[x, y] = (r, g, b, 255)                     # cyan & others kept
        else:
            if is_red:
                lp[x, y] = (r, g, b, 255)                     # red motto stays
            else:
                lp[x, y] = (WHITE[0], WHITE[1], WHITE[2], 255)  # solid white text

save(light, f"{OUT}/logo-light.png")

mark = trim(full.crop((0, 0, full.size[0], split)))
mark_l = trim(light.crop((0, 0, light.size[0], split)))
save(mark, f"{OUT}/mark.png", max_w=900)
save(mark_l, f"{OUT}/mark-light.png", max_w=900)

# pure white mono
mono = Image.new("RGBA", full.size, (0, 0, 0, 0))
mp = mono.load()
for y in range(FH):
    for x in range(FW):
        r, g, b, a = fp[x, y]
        if a > 0:
            mp[x, y] = (252, 253, 255, 255)
save(mono, f"{OUT}/logo-mono.png")

# favicon: white rounded plate + colorful mark
S = 512
fav = Image.new("RGBA", (S, S), (0, 0, 0, 0))
plate = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(plate)
d.rounded_rectangle([8, 8, S - 8, S - 8], radius=118, fill=(255, 255, 255, 255))
fav.alpha_composite(plate)
mw, mh = mark.size
m2 = mark.resize((int(S * 0.64), int(mh * (S * 0.64) / mw)), Image.LANCZOS)
fav.alpha_composite(m2, ((S - m2.size[0]) // 2, (S - m2.size[1]) // 2))
fav.resize((256, 256), Image.LANCZOS).save("src/app/icon.png", optimize=True)
print("saved src/app/icon.png")

# test composite
navy = Image.new("RGBA", (1200, 660), (13, 27, 62, 255))
lg = light.copy().resize((500, int(light.size[1] * 500 / light.size[0])), Image.LANCZOS)
navy.alpha_composite(lg, (80, 70))
mk = mark_l.copy().resize((300, int(mark_l.size[1] * 300 / mark_l.size[0])), Image.LANCZOS)
navy.alpha_composite(mk, (660, 320))
navy.convert("RGB").save("/tmp/test-dark3.png")
print("test composite saved")
