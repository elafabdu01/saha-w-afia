#!/usr/bin/env python3
"""Tile screenshots side by side into a contact sheet for review.
   python3 scripts/unslop/sheet.py <out.jpg> <tile_width> <img1> <img2> ..."""
import sys
from PIL import Image, ImageDraw
out, tw = sys.argv[1], int(sys.argv[2]); paths = sys.argv[3:]
tiles = []
for p in paths:
    im = Image.open(p).convert("RGB")
    th = int(im.height * tw / im.width)
    t = im.resize((tw, th))
    d = ImageDraw.Draw(t); d.rectangle([0, 0, tw - 1, 22], fill=(20, 20, 20)); d.text((6, 4), p.split("/")[-1], fill=(255, 255, 255))
    tiles.append(t)
H = max(t.height for t in tiles); W = tw * len(tiles) + 8 * (len(tiles) - 1)
sheet = Image.new("RGB", (W, H), (120, 120, 120)); x = 0
for t in tiles:
    sheet.paste(t, (x, 0)); x += tw + 8
sheet.save(out, quality=72); print(out, sheet.size)
