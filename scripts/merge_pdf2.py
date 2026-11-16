"""Merge cover.pdf + body.pdf → final صحة و عافية proposal PDF (v2)."""
from pypdf import PdfReader, PdfWriter

A4_W, A4_H = 595.28, 841.89

def normalize_page_to_a4(page):
    """Always scale to exact A4 dimensions to avoid sub-pixel mismatches."""
    box = page.mediabox
    w, h = float(box.width), float(box.height)
    if abs(w - A4_W) > 0.1 or abs(h - A4_H) > 0.1:
        page.scale_to(A4_W, A4_H)
    return page

writer = PdfWriter()
# Cover as page 1
cover = PdfReader("/home/z/my-project/scripts/cover.pdf")
for p in cover.pages:
    writer.add_page(normalize_page_to_a4(p))
# Body follows
body = PdfReader("/home/z/my-project/scripts/body.pdf")
for p in body.pages:
    writer.add_page(normalize_page_to_a4(p))

writer.add_metadata({
    "/Title": "صحة و عافية (Health & Beyond) — Early Version Proposal",
    "/Author": "Amjad and team",
    "/Creator": "Z.ai",
    "/Subject": "Early version proposal for the Health & Beyond web-based digital health records platform",
    "/Keywords": "Health & Beyond, صحة و عافية, digital health records, Sudan, Next.js, Prisma, proposal",
})

out_path = "/home/z/my-project/download/health-and-beyond-early-version-proposal.pdf"
with open(out_path, "wb") as f:
    writer.write(f)
print(f"final PDF: {out_path}")
print(f"total pages: {len(writer.pages)}")
