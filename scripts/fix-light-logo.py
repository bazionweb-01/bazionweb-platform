#!/usr/bin/env python3
"""Fix the light logo variant: proper ink unmixing for clean fills.

Re-blends every pixel as ink-vs-background coverage so recolored strokes get
solid color + true anti-aliased alpha (no mottled partial whitening).
"""
from PIL import Image, ImageDraw
import colorsys
import os

OUT = "public/brand"
full = Image.open(f"{OUT}/logo-dark.png").convert("RGBA")  # already bg-removed
W, H = full.size
light = Image.new("RGBA", (W, H), (0, 0, 0, 0))
lp = light.load()
fp = full.load()

BG_L = 235.0          # luminance of the original background
AZURE = (76, 141, 255)   # lifted navy target (mark)
WHITE = (252, 253, 255)  # text target

# split: find first big transparent gap below the mark (same logic as before)
row_alpha = [full.crop((0, y, full.size[0], y + 1)).getbbox() is None for y in range(H)]
split = None
run = 0
for y, empty in enumerate(row_alpha):
    if empty:
        run += 1
        if run > 30:
            split = y - run // 2
            break
    else:
        run = 0
if split is None:
    split = int(H * 0.62)

for y in range(H):
    for x in range(W):
        r, g, b, a = fp[x, y]
        if a == 0:
            continue
        L = (r + g + b) / 3.0
        blue_ink = b >= r - 12 and b > 80
        # estimate ink coverage assuming blend between bg (235) and ink (≈45)
        cov = max(0.0, min(1.0, (BG_L - L) / (BG_L - 45.0)))
        if y < split:
            # ── MARK REGION ────────────────────────────────────────────────
            if L < 118 and blue_ink:
                # dark navy ink -> azure, coverage as alpha
                lp[x, y] = (AZURE[0], AZURE[1], AZURE[2], int(255 * max(cov, 0.55 if L < 60 else cov)))
            elif L < 118:
                # dark non-blue ink (rare) -> white
                lp[x, y] = (WHITE[0], WHITE[1], WHITE[2], int(255 * cov))
            else:
                # bright blues / cyan / green / red — keep, but lift mid-dark blues
                if blue_ink and L < 165:
                    h, l, s = colorsys.rgb_to_hls(r / 255.0, g / 255.0, b / 255.0)
                    l2 = min(0.72, l + 0.18)
                    nr, ng, nb = colorsys.hls_to_rgb(h, l2, s)
                    lp[x, y] = (int(nr * 255), int(ng * 255), int(nb * 255), a)
                else:
                    lp[x, y] = (r, g, b, a)
        else:
            # ── TEXT REGION: unmixed solid white ──────────────────────────
            # red motto stays red; everything else becomes white ink
            if r > 140 and r > b + 60 and g < 160:
                lp[x, y] = (r, g, b, a)  # red/orange ink preserved
            else:
                lp[x, y] = (WHITE[0], WHITE[1], WHITE[2], int(255 * cov))

def save(img, path, max_w=1000):
    w, h = img.size
    if w > max_w:
        img = img.resize((max_w, round(h * max_w / w)), Image.LANCZOS)
    img.save(path, optimize=True)
    print(f"saved {path} {img.size}")

save(light, f"{OUT}/logo-light.png")

# mark-only crop of the light variant
mark_l = light.crop((0, 0, W, split))
bbox = mark_l.getbbox()
mark_l = mark_l.crop(bbox) if bbox else mark_l
save(mark_l, f"{OUT}/mark-light.png", max_w=900)

# ── quick dark test composite ────────────────────────────────────────────────
navy = Image.new("RGBA", (1200, 660), (13, 27, 62, 255))
lg = light.copy().resize((520, int(light.size[1] * 520 / light.size[0])), Image.LANCZOS)
navy.alpha_composite(lg, (60, 70))
mk = mark_l.copy().resize((300, int(mark_l.size[1] * 300 / mark_l.size[0])), Image.LANCZOS)
navy.alpha_composite(mk, (640, 320))
navy.convert("RGB").save("/tmp/test-dark2.png")
print("test composite saved")
