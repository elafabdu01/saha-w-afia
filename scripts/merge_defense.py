#!/usr/bin/env python3
"""Merge cover + body into the final defense-pack PDF (normalized to A4)."""
from pypdf import PdfReader, PdfWriter

A4_W, A4_H = 595.28, 841.89
COVER = "/home/z/my-project/scripts/defense_cover.pdf"
BODY = "/home/z/my-project/scripts/defense_body.pdf"
OUT = "/home/z/my-project/download/saha-w-afia-defense-pack.pdf"


def normalize(page):
    w, h = float(page.mediabox.width), float(page.mediabox.height)
    if abs(w - A4_W) > 0.1 or abs(h - A4_H) > 0.1:
        page.scale_to(A4_W, A4_H)
        page.mediabox.lower_left = (0, 0)
        page.mediabox.upper_right = (A4_W, A4_H)
    return page


writer = PdfWriter()
writer.add_page(normalize(PdfReader(COVER).pages[0]))
body = PdfReader(BODY)
for p in body.pages:
    writer.add_page(normalize(p))
writer.add_metadata({
    "/Title": "Saha w Afia - Board Defense Preparation Pack",
    "/Author": "Z.ai",
    "/Creator": "Z.ai",
    "/Subject": "Predicted Q&A, demo run sheet and codebase map for the university board defense",
})
with open(OUT, "wb") as f:
    writer.write(f)
print("merged:", OUT, "pages:", 1 + len(body.pages))
