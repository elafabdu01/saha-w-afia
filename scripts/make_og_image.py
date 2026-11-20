#!/usr/bin/env python3
"""Generate a 1200x630 OG share card for Health & Beyond (purple brand gradient)."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
# Brand purple gradient (matches Tailwind brand classes: violet-700 → purple-ish)
TOP = (91, 33, 182)      # #5b21b6 violet-800
BOTTOM = (147, 51, 234)  # #9333ea purple-600

img = Image.new("RGB", (W, H), TOP)
d = ImageDraw.Draw(img)
# vertical gradient
for y in range(H):
    t = y / H
    r = int(TOP[0] + (BOTTOM[0] - TOP[0]) * t)
    g = int(TOP[1] + (BOTTOM[1] - TOP[1]) * t)
    b = int(TOP[2] + (BOTTOM[2] - TOP[2]) * t)
    d.line([(0, y), (W, y)], fill=(r, g, b))

# soft white glows
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([100, -200, 700, 300], fill=(255, 255, 255, 28))
gd.ellipse([800, 350, 1400, 900], fill=(255, 255, 255, 18))
img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
d = ImageDraw.Draw(img)

BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
f_title = ImageFont.truetype(BOLD, 88)
f_sub = ImageFont.truetype(REG, 36)
f_chip = ImageFont.truetype(REG, 26)
f_heart = ImageFont.truetype(BOLD, 60)

# white rounded card icon with heart pulse symbol
cx, cy = 600, 170
d.rounded_rectangle([cx-70, cy-70, cx+70, cy+70], radius=28, fill=(255, 255, 255))
hw = d.textbbox((0, 0), "♥", font=f_heart)
d.text((cx - (hw[2]-hw[0])/2 - hw[0], cy - (hw[3]-hw[1])/2 - hw[1]), "♥", font=f_heart, fill=(91, 33, 182))

def center_text(text, font, y, fill=(255, 255, 255)):
    bb = d.textbbox((0, 0), text, font=font)
    d.text(((W - (bb[2]-bb[0]))/2 - bb[0], y), text, font=font, fill=fill)

center_text("Health & Beyond", f_title, 270)
center_text("Your health, beyond the clinic visit.", f_sub, 395)

# chips
chips = ["Medical records", "Vaccinations", "Nearby doctors", "Arabic · English"]
chip_y = 480
total = 0
sp = 18
widths = []
for c in chips:
    bb = d.textbbox((0, 0), c, font=f_chip)
    widths.append(bb[2]-bb[0] + 48)
    total += bb[2]-bb[0] + 48
total += sp * (len(chips) - 1)
x = (W - total) / 2
for c, w in zip(chips, widths):
    bb = d.textbbox((0, 0), c, font=f_chip)
    h = bb[3] - bb[1]
    d.rounded_rectangle([x, chip_y, x + w, chip_y + h + 36], radius=(h + 36)/2,
                        outline=(255, 255, 255, 120), width=2, fill=(255, 255, 255, 12))
    d.text((x + 24, chip_y + 18), c, font=f_chip, fill=(255, 255, 255))
    x += w + sp

img.save("/home/z/my-project/public/og-image.png", optimize=True)
print("saved", img.size)
