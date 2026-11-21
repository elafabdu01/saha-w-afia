#!/usr/bin/env python3
"""Per-page inspection: text sample + ink coverage + image count."""
import sys
import pypdfium2 as pdfium

pdf = pdfium.PdfDocument("tutorial.pdf")
print(f"pages: {len(pdf)}")
for i, page in enumerate(pdf):
    tp = page.get_textpage()
    text = tp.get_text_range().replace("\r\n", " ").replace("\n", " ")
    n_img = sum(1 for obj in page.get_objects() if obj.type == 3)  # 3 = image
    # render tiny for ink ratio
    bmp = page.render(scale=0.15)
    pil = bmp.to_pil().convert("L")
    px = list(pil.getdata())
    ink = sum(1 for v in px if v < 245) / len(px)
    print(f"--- p{i+1}: imgs={n_img} ink={ink:.2f} chars={len(text)}")
    print("   ", text[:150])
