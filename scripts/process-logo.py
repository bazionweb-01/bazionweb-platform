#!/usr/bin/env python3
"""Process the Bazion logo upload into production web assets.

Outputs (to public/brand/ unless noted):
  logo-dark.png   — full stacked logo, transparent bg, original colors (for light surfaces)
  logo-light.png  — full stacked logo recolored for dark surfaces (white text, lifted mark)
  logo-mono.png   — pure white monochrome (for very dark surfaces)
  mark.png        — mark only, original colors (light surfaces)
  mark-light.png  — mark only, recolored for dark surfaces
  src/app/icon.png — favicon: white rounded plate + colorful mark
"""
from PIL import Image, ImageDraw, ImageOps
import colorsys
import os

SRC = "upload/bazion logo with background.png"
OUT = "public/brand"
os.makedirs(OUT, exist_ok=True)

im = Image.open(SRC).convert("RGBA")
W, H = im.size

# ── 1. Background removal: flood fill from edges over near-bg colors ────────
BG = (235, 235, 235)
TOL = 26

px = im.load()
visited = [[False] * W for _ in range(H)]
stack = []
for x in range(W):
    stack.append((x, 0))
    stack.append((x, H - 1))
for y in range(H):
    stack.append((0, y))
    stack.append((W - 1, y))

def near_bg(p):
    return abs(p[0] - BG[0]) <= TOL and abs(p[1] - BG[1]) <= TOL and abs(p[2] - BG[2]) <= TOL

while stack:
    x, y = stack.pop()
    if x < 0 or y < 0 or x >= W or y >= H:
        continue
    if visited[y][x]:
        continue
    visited[y][x] = True
    p = px[x, y]
    if not near_bg(p):
        continue
    px[x, y] = (0, 0, 0, 0)
    stack.append((x + 1, y))
    stack.append((x - 1, y))
    stack.append((x, y + 1))
    stack.append((x, y - 1))

# Also clear any remaining near-bg pixels fully enclosed (halo ring etc.)
for y in range(H):
    for x in range(W):
        p = px[x, y]
        if p[3] > 0 and near_bg(p):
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

# ── 2. Light variant: white text + lifted mark ──────────────────────────────
light = full.copy()
lw, lh = light.size
lp = light.load()

# Wordmark/tagline band: everything dark-ish (ink) -> white.
# Mark band: dark navy -> lifted azure (keep hue, raise lightness).
def lift_navy(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255.0, g / 255.0, b / 255.0)
    if l < 0.62:
        l = 0.62 - (0.62 - l) * 0.10
        s = min(1.0, s * 0.92)
    nr, ng, nb = colorsys.hls_to_rgb(h, l, s)
    return (int(nr * 255), int(ng * 255), int(nb * 255))

for y in range(lh):
    for x in range(lw):
        r, g, b, a = lp[x, y]
        if a == 0:
            continue
        L = (r + g + b) / 3.0
        blueish = b >= r - 10 and b > 90  # navy/azure/gray-navy family
        if L < 128 and blueish:
            # fraction of ink → white for smooth anti-aliased edges
            t = min(1.0, (128 - L) / 70.0)
            nr = int(r + (252 - r) * t)
            ng = int(g + (253 - g) * t)
            nb = int(b + (255 - b) * t)
            if t < 0.35:
                # very light blend — lift hue instead of whiting
                nr, ng, nb = lift_navy(r, g, b)
            lp[x, y] = (nr, ng, nb, a)
        elif L < 150 and blueish and b > r + 20:
            # mid navy halo around strokes — lift
            if y < lh * 0.60:  # mark region
                nr, ng, nb = lift_navy(r, g, b)
                lp[x, y] = (nr, ng, nb, a)

save(light, f"{OUT}/logo-light.png")

# ── 3. Pure white monochrome ────────────────────────────────────────────────
mono = full.copy()
mp = mono.load()
for y in range(mono.size[1]):
    for x in range(mono.size[0]):
        r, g, b, a = mp[x, y]
        if a > 0:
            mp[x, y] = (252, 253, 255, a)
save(mono, f"{OUT}/logo-mono.png")

# ── 4. Mark-only crops ──────────────────────────────────────────────────────
# mark band occupies the top portion of the trimmed logo; split at first big
# transparent gap below the mark
row_alpha = [full.crop((0, y, full.size[0], y + 1)).getbbox() is None for y in range(full.size[1])]
gap_rows = []
run = 0
for y, empty in enumerate(row_alpha):
    if empty:
        run += 1
        if run > 30:
            gap_rows.append(y - run // 2)
            run = 0
    else:
        run = 0
split = gap_rows[0] if gap_rows else int(full.size[1] * 0.60)
mark = trim(full.crop((0, 0, full.size[0], split)))
mark_l = trim(light.crop((0, 0, light.size[0], split)))

save(mark, f"{OUT}/mark.png", max_w=900)
save(mark_l, f"{OUT}/mark-light.png", max_w=900)

# ── 5. Favicon: white rounded plate + mark ──────────────────────────────────
S = 512
fav = Image.new("RGBA", (S, S), (0, 0, 0, 0))
plate = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(plate)
d.rounded_rectangle([8, 8, S - 8, S - 8], radius=118, fill=(255, 255, 255, 255))
fav.alpha_composite(plate)
mw, mh = mark.size
m2 = mark.resize((int(S * 0.66), int(mh * (S * 0.66) / mw)), Image.LANCZOS)
mx = (S - m2.size[0]) // 2
my = (S - m2.size[1]) // 2
fav.alpha_composite(m2, (mx, my))
fav = fav.resize((256, 256), Image.LANCZOS)
fav.save("src/app/icon.png", optimize=True)
print("saved src/app/icon.png", fav.size)
