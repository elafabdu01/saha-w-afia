#!/usr/bin/env python3
"""Stamp page numbers + set metadata on the tutorial PDF.

Scheme (pagination.md): cover = hidden page 1, body pages show bare Arabic
numerals starting at 1, back cover unnumbered. No 'X of Y' denominators.
"""
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
import io

SRC = "tutorial.pdf"
OUT = "tutorial-final.pdf"

reader = PdfReader(SRC)
n = len(reader.pages)
w = float(reader.pages[0].mediabox.width)
h = float(reader.pages[0].mediabox.height)
print(f"pages={n} size={w:.0f}x{h:.0f}pt")

# Build overlay PDF: one page per source page; number pages 2..n-1 as 1..n-2
buf = io.BytesIO()
c = canvas.Canvas(buf, pagesize=(w, h))
for i in range(n):
    if 0 < i < n - 1:  # skip cover (0) and back cover (n-1)
        c.setFont("Helvetica", 8.5)
        c.setFillColor(HexColor("#94a3b8"))
        c.drawCentredString(w / 2, 16, str(i))  # body numbering starts at 1
    c.showPage()
c.save()
buf.seek(0)
overlay = PdfReader(buf)

writer = PdfWriter()
for i, page in enumerate(reader.pages):
    if 0 < i < n - 1:
        page.merge_page(overlay.pages[i])
    writer.add_page(page)

writer.add_metadata({
    "/Title": "Saha w Afia — New User Guide / دليل المستخدم الجديد",
    "/Author": "Saha w Afia",
    "/Subject": "Bilingual (English–Arabic) quick-start tutorial for patients and doctors: accounts, medical records, QR health card, access requests, doctors nearby and awareness campaigns.",
    "/Creator": "Saha w Afia",
})

with open(OUT, "wb") as f:
    writer.write(f)
print(f"wrote {OUT}")
