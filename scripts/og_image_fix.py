#!/usr/bin/env python3
"""Regenerate public/og-image.png (1200x630) for the rebuilt landing.

Composes: warm paper background, wordmark + Arabic name, the new three-line
headline, and the real QR health card captured from the live landing hero
(screenshot passed as first argument). Text set in IBM Plex Sans / Plex Sans
Arabic (OFL) so the share card matches the app.
"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = "/home/z/my-project/public/og-image.png"
PAGE = sys.argv[1] if len(sys.argv) > 1 else "/tmp/og-hero.png"
# Card box (x, y, w, h) from the live hero screenshot (agent-browser bounding rect).
BOX = tuple(int(v) for v in sys.argv[2:6]) if len(sys.argv) >= 6 else (880, 96, 408, 439)

TTF = "/tmp/ogfonts"
PAPER, INK, INK2, MUTED, ACCENT = "#FCF9F2", "#1C1C18", "#424752", "#6A655D", "#1565C0"
W, H = 1200, 630

sans600 = ImageFont.truetype(f"{TTF}/sans_3.ttf", 40)   # IBM Plex Sans SemiBold
sans500 = ImageFont.truetype(f"{TTF}/sans_2.ttf", 28)   # Medium
sans400 = ImageFont.truetype(f"{TTF}/sans_1.ttf", 22)   # Regular
arabic600 = ImageFont.truetype(f"{TTF}/arabic_sb.ttf", 44, layout_engine=ImageFont.Layout.RAQM)

img = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(img)

# --- the health card (real component) on the end side, with a soft neutral shadow
page = Image.open(PAGE).convert("RGB")
x, y, w, h = BOX
pad = 12  # tight: a larger pad captures slices of the floating nav above the card
card = page.crop((max(0, x - pad), max(0, y - pad), x + w + pad, y + h + pad))
shadow = Image.new("L", card.size, 0)
ImageDraw.Draw(shadow).rounded_rectangle([pad, pad, pad + w, pad + h], radius=20, fill=140)
shadow = shadow.filter(ImageFilter.GaussianBlur(14))
card_x, card_y = W - card.width - 56, (H - card.height) // 2
img.paste(Image.new("RGB", card.size, (60, 56, 48)), (card_x, card_y + 10), shadow)
img.paste(card, (card_x, card_y))

# --- wordmark + glyph on the start side
gx, gy = 72, 140
d.rounded_rectangle([gx, gy, gx + 56, gy + 56], radius=12, fill=ACCENT)
pulse = [(gx + 12, gy + 30), (gx + 22, gy + 30), (gx + 28, gy + 14), (gx + 38, gy + 44), (gx + 44, gy + 30), (gx + 46, gy + 30)]
d.line(pulse, fill="white", width=5, joint="curve")
d.text((gx + 72, gy + 4), "Saha w Afia", font=sans600, fill=INK)
d.text((gx + 72, gy + 50), "صحة وعافية", font=arabic600, fill=MUTED, direction="rtl", language="ar")

# --- the new headline: three deliberate lines
d.text((72, 258), "Your health record,", font=sans500, fill=INK2)
d.text((72, 296), "with you,", font=sans500, fill=INK2)
d.text((72, 334), "at every clinic.", font=sans500, fill=INK2)
d.text((72, 404), "Records · Vaccinations · Nearby doctors · Arabic and English", font=sans400, fill=MUTED)

img.save(OUT, optimize=True)
print("saved", OUT, img.size)
