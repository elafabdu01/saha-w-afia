#!/usr/bin/env python3
"""Generate public/og-image.png (1200x630): warm paper, wordmark, the QR health card.

The card is the real component: a crop of the landing-page screenshot passed as
the first argument (scripts/unslop captures it with agent-browser). Text is set
in IBM Plex Sans / Plex Sans Arabic (OFL) so the share card matches the app.
"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = "/home/z/my-project/public/og-image.png"
PAGE = sys.argv[1] if len(sys.argv) > 1 else "/tmp/og-page.png"
CARD_BOX = tuple(int(v) for v in sys.argv[2:6]) if len(sys.argv) >= 6 else (868, 271, 420, 431)

TTF = "/tmp/unslop/fonts/ttf"
PAPER, INK, INK2, MUTED, ACCENT = "#F7F5F0", "#1C1B18", "#4A463F", "#6A655D", "#1565C0"
W, H = 1200, 630

sans = ImageFont.truetype(f"{TTF}/IBMPlexSans-Var.ttf", 40)
try:  # variable font: narrow the width axis and pick SemiBold where supported
    sans.set_variation_by_axes([100, 600])
except Exception:
    pass
sans_body = ImageFont.truetype(f"{TTF}/IBMPlexSans-Var.ttf", 28)
try:
    sans_body.set_variation_by_axes([100, 400])
except Exception:
    pass
arabic = ImageFont.truetype(f"{TTF}/IBMPlexSansArabic-SemiBold.ttf", 44, layout_engine=ImageFont.Layout.RAQM)

img = Image.new("RGB", (W, H), PAPER)
d = ImageDraw.Draw(img)

# --- the health card (real component) on the end side, with a soft neutral shadow
page = Image.open(PAGE).convert("RGB")
x, y, w, h = CARD_BOX
pad = 28
card = page.crop((x - pad, y - pad, x + w + pad, y + h + pad))
# shadow from the card's own alpha-less rectangle
shadow = Image.new("L", card.size, 0)
ImageDraw.Draw(shadow).rounded_rectangle([pad, pad, pad + w, pad + h], radius=16, fill=140)
shadow = shadow.filter(ImageFilter.GaussianBlur(18))
card_x, card_y = W - card.width - 64, (H - card.height) // 2
img.paste(Image.new("RGB", card.size, (60, 56, 48)), (card_x, card_y + 10), shadow)
img.paste(card, (card_x, card_y))

# --- wordmark + glyph on the start side
gx, gy = 72, 150
d.rounded_rectangle([gx, gy, gx + 56, gy + 56], radius=12, fill=ACCENT)
pulse = [(gx + 12, gy + 30), (gx + 22, gy + 30), (gx + 28, gy + 14), (gx + 38, gy + 44), (gx + 44, gy + 30), (gx + 46, gy + 30)]
d.line(pulse, fill="white", width=5, joint="curve")
d.text((gx + 72, gy + 4), "Saha w Afia", font=sans, fill=INK)
d.text((gx + 72, gy + 50), "صحة وعافية", font=arabic, fill=MUTED, direction="rtl", language="ar")

d.text((72, 268), "Your health record,", font=sans_body, fill=INK2)
d.text((72, 306), "with you at every clinic", font=sans_body, fill=INK2)
d.text((72, 370), "Records · Vaccinations · Nearby doctors · Arabic and English", font=ImageFont.truetype(f"{TTF}/IBMPlexSans-Var.ttf", 22), fill=MUTED)

img.save(OUT, optimize=True)
print("saved", OUT, img.size)
