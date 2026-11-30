#!/usr/bin/env python3
"""Regenerate docs/banner.png in the current paper + ink + blue brand.

Replaces the old violet-gradient banner (which contradicted the unslop
design system) with a quiet paper composition: wordmark, Arabic name,
one-line value proposition, hairline chips, and the QR health card object
cropped from public/og-image.png.
"""
import os
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = "/home/z/my-project"
OUT = os.path.join(ROOT, "docs", "banner.png")
TMP = "/tmp/banner-fonts"
os.makedirs(TMP, exist_ok=True)

PAPER = (247, 245, 240)
INK = (28, 27, 24)
BODY = (74, 70, 63)
MUTED = (106, 101, 93)
BLUE = (21, 101, 192)
HAIRLINE = (28, 27, 24, 38)


def ttf(src: str, name: str) -> str:
    """Decompress a project woff2 into a TTF PIL can load."""
    dst = os.path.join(TMP, name)
    if not os.path.exists(dst):
        f = TTFont(os.path.join(ROOT, src))
        f.flavor = None
        f.save(dst)
    return dst


f_sans_sb = ImageFont.truetype(ttf("src/fonts/IBMPlexSans-SemiBold.woff2", "plex-sb.ttf"), 78)
f_sans = ImageFont.truetype(ttf("src/fonts/IBMPlexSans-Regular.woff2", "plex-reg.ttf"), 30)
f_ar = ImageFont.truetype(ttf("src/fonts/IBMPlexSansArabic-SemiBold.woff2", "plex-ar-sb.ttf"), 46)
f_chip = ImageFont.truetype(ttf("src/fonts/IBMPlexSans-Regular.woff2", "plex-reg.ttf"), 18)

W, H = 1280, 640
img = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(img)

# Brand tile + pulse glyph (the favicon/OG mark, flat accent, no gradient)
tile = (80, 96, 148, 164)
d.rounded_rectangle(tile, radius=16, fill=BLUE)
gx, gy, gs = 92, 108, 44  # glyph box inside the tile
pts = [
    (gx + 0.04 * gs, gy + 0.50 * gs),
    (gx + 0.30 * gs, gy + 0.50 * gs),
    (gx + 0.46 * gs, gy + 0.20 * gs),
    (gx + 0.66 * gs, gy + 0.80 * gs),
    (gx + 0.82 * gs, gy + 0.50 * gs),
    (gx + 1.00 * gs, gy + 0.50 * gs),
]
d.line(pts, fill=(255, 255, 255), width=6, joint="curve")
for x, y in (pts[0], pts[-1]):
    d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(255, 255, 255))

# Wordmark and Arabic name
d.text((168, 100), "Saha w Afia", font=f_sans_sb, fill=INK, anchor="la")
d.text((80, 196), "صحة وعافية", font=f_ar, fill=INK, anchor="la", direction="rtl")

# Value proposition
d.text((80, 284), "Your health record,", font=f_sans, fill=BODY, anchor="la")
d.text((80, 320), "with you at every clinic", font=f_sans, fill=BODY, anchor="la")

# Hairline rule
d.line([(80, 386), (620, 386)], fill=HAIRLINE, width=1)

# Quiet chips (6 px radius, hairline, muted text)
chips = ["Medical records", "Vaccinations", "QR health card", "Arabic · English"]
x, y, gap = 80, 412, 8
for label in chips:
    box = d.textbbox((0, 0), label, font=f_chip)
    w = box[2] - box[0] + 26
    h = 38
    d.rounded_rectangle([x, y, x + w, y + h], radius=6, outline=HAIRLINE, width=1, fill=(255, 255, 255))
    d.text((x + 13, y + 9), label, font=f_chip, fill=MUTED, anchor="la")
    x += w + gap

# The QR health card object, cropped from the on-brand OG image
og = Image.open(os.path.join(ROOT, "public", "og-image.png")).convert("RGB")
card = og.crop((676, 88, 1118, 536))
card = card.resize((452, 456), Image.LANCZOS)
img.paste(card, (742, 92))

img.save(OUT, optimize=True)
print(f"banner -> {OUT} {img.size} {os.path.getsize(OUT)} bytes")
