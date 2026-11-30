#!/usr/bin/env python3
"""Generate README assets for the Saha w Afia repo.

1. docs/banner.png — branded header banner (purple gradient, card icon, chips),
   regenerated from the og-image design with the current brand name.
2. docs/screenshots/*.png — the 8 tutorial screenshots chosen for the README,
   size-optimized (PNG optimize + palette quantization when heavy).
3. Verification report — dimensions, byte sizes and ink coverage per asset.
"""
from PIL import Image, ImageDraw, ImageFont, features
import glob
import os

ROOT = "/home/z/my-project"
DOCS = os.path.join(ROOT, "docs")
SHOTS = os.path.join(DOCS, "screenshots")
os.makedirs(SHOTS, exist_ok=True)

# ---------------------------------------------------------------- banner ---
W, H = 1280, 640
TOP, BOTTOM = (91, 33, 182), (147, 51, 234)

img = Image.new("RGB", (W, H), TOP)
d = ImageDraw.Draw(img)
for y in range(H):
    t = y / H
    d.line([(0, y), (W, y)], fill=(
        int(TOP[0] + (BOTTOM[0] - TOP[0]) * t),
        int(TOP[1] + (BOTTOM[1] - TOP[1]) * t),
        int(TOP[2] + (BOTTOM[2] - TOP[2]) * t),
    ))

glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([120, -200, 760, 320], fill=(255, 255, 255, 28))
gd.ellipse([840, 360, 1500, 960], fill=(255, 255, 255, 18))
img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
d = ImageDraw.Draw(img)

BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
f_title = ImageFont.truetype(BOLD, 84)
f_ar = ImageFont.truetype(BOLD, 46)
f_sub = ImageFont.truetype(REG, 32)
f_chip = ImageFont.truetype(REG, 26)
f_heart = ImageFont.truetype(BOLD, 58)

# white rounded card icon with heart
cx, cy = W / 2, 150
d.rounded_rectangle([cx - 70, cy - 70, cx + 70, cy + 70], radius=28, fill=(255, 255, 255))
hb = d.textbbox((0, 0), "♥", font=f_heart)
d.text((cx - (hb[2] - hb[0]) / 2 - hb[0], cy - (hb[3] - hb[1]) / 2 - hb[1]), "♥",
       font=f_heart, fill=(91, 33, 182))


def center(text, font, y, fill=(255, 255, 255), direction=None):
    bb = d.textbbox((0, 0), text, font=font)
    kw = {"direction": direction} if direction else {}
    d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], y), text, font=font, fill=fill, **kw)


center("Saha w Afia", f_title, 248)

AR_OK = features.check("raqm")
ar_font_files = glob.glob(os.path.join(ROOT, "public/fonts/*.ttf")) + \
    glob.glob(os.path.join(ROOT, "public/fonts/*.otf"))
if AR_OK and ar_font_files:
    f_ar = ImageFont.truetype(ar_font_files[0], 46)
    try:
        center("صحة وعافية", f_ar, 352, direction="rtl")
        center("Bilingual digital health companion for Sudan", f_sub, 420)
    except Exception:
        AR_OK = False
if not AR_OK:
    center("Bilingual digital health companion for Sudan", f_sub, 386)

chips = ["Medical records", "Vaccinations", "QR health card", "Nearby doctors", "Arabic · English"]
chip_y = 510
sp = 16
widths = []
total = 0
for c in chips:
    bb = d.textbbox((0, 0), c, font=f_chip)
    widths.append(bb[2] - bb[0] + 48)
    total += bb[2] - bb[0] + 48
total += sp * (len(chips) - 1)
x = (W - total) / 2
for c, w in zip(chips, widths):
    bb = d.textbbox((0, 0), c, font=f_chip)
    h = bb[3] - bb[1]
    d.rounded_rectangle([x, chip_y, x + w, chip_y + h + 36], radius=(h + 36) / 2,
                         outline=(255, 255, 255, 120), width=2, fill=(255, 255, 255, 12))
    d.text((x + 24, chip_y + 18), c, font=f_chip, fill=(255, 255, 255))
    x += w + sp

banner_path = os.path.join(DOCS, "banner.png")
img.save(banner_path, optimize=True)
print(f"banner: {W}x{H} raqm_arabic={AR_OK} -> {os.path.getsize(banner_path)} bytes")

# ------------------------------------------------------------ screenshots ---
# Sources: the unslop verification captures (1440 px wide, light theme).
AFTER = os.path.join(ROOT, "scripts/unslop/after")
PICKED = [  # (source path, output name)
    (f"{AFTER}/en-light/landing.png", "en-landing.png"),
    (f"{AFTER}/ar-light/landing.png", "ar-landing.png"),
    (f"{AFTER}/en-light/p-dashboard.png", "en-patient-dashboard.png"),
    (f"{AFTER}/ar-light/p-dashboard.png", "ar-patient-dashboard.png"),
    (f"{AFTER}/en-light/d-dashboard.png", "en-doctor-dashboard.png"),
    (f"{AFTER}/en-light/p-doctors.png", "en-doctors.png"),
    (f"{AFTER}/en-light/p-records.png", "en-records.png"),
    (f"{AFTER}/en-light/d-scan.png", "en-scan.png"),
]

def ink_ratio(im):
    g = im.convert("L").resize((160, 100))
    px = list(g.getdata())
    return sum(1 for v in px if v < 235) / len(px)

report = []
for src, name in PICKED:
    im = Image.open(src).convert("RGB")
    # keep the README gallery on a consistent 1280-px wide frame
    if im.width != 1280:
        im = im.resize((1280, int(im.height * 1280 / im.width)))
    dst = os.path.join(SHOTS, name)
    im.save(dst, optimize=True)
    size = os.path.getsize(dst)
    if size > 200_000:  # heavy -> palette-quantize (UI screenshots stay crisp)
        q = im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        q.save(dst, optimize=True)
        if os.path.getsize(dst) >= size:  # no gain -> revert to rgb
            im.save(dst, optimize=True)
    report.append((name, im.size, os.path.getsize(dst), round(ink_ratio(im) * 100, 1)))

print("\nscreenshots:")
for name, dims, size, ink in report:
    flag = "OK" if ink > 2 else "SUSPICIOUS(blank?)"
    print(f"  {name:32s} {dims[0]}x{dims[1]} {size:>7d} bytes  ink {ink:>5.1f}%  {flag}")
total = sum(os.path.getsize(os.path.join(SHOTS, n)) for _, n in PICKED) + os.path.getsize(banner_path)
print(f"\ntotal docs assets: {total} bytes ({total/1024:.0f} KB)")
