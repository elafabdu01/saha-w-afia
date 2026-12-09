import re, zipfile
from docx import Document

path = "/home/z/my-project/download/saha-w-afia-landing-page-review.docx"
d = Document(path)
heads = [(p.style.name, p.text) for p in d.paragraphs if p.style.name.startswith("Heading")]
print("headings:", len(heads))
for s, t in heads:
    print(" ", s, "|", t[:70])
print("tables:", len(d.tables))
for i, t in enumerate(d.tables):
    print(f"  table {i}: {len(t.rows)} rows x {len(t.columns)} cols | header: {[c.text[:22] for c in t.rows[0].cells]}")

text = "\n".join(p.text for p in d.paragraphs)
for t in d.tables:
    for r in t.rows:
        for c in r.cells:
            text += "\n" + c.text

bad = ["XXX", "TODO", "TBD", "待补充", "【", "】", "____", "undefined", "NaN", "**", "|---|", "# "]
print("\nplaceholder scan:")
for b in bad:
    n = text.count(b)
    if n:
        print("  FOUND", repr(b), n)
print("  done")

with zipfile.ZipFile(path) as z:
    for n in z.namelist():
        if re.match(r"word/footer\d+\.xml$", n):
            x = z.read(n).decode()
            m = re.findall(r"<w:instrText[^>]*>([^<]*)</w:instrText>", x)
            print(n, "fields:", m)
    doc = z.read("word/document.xml").decode()
    print("pgNumType empty:", doc.count("<w:pgNumType/>"))
    print("TOC3 placeholders left:", doc.count('w:val="TOC3"'))
    print("duplicate TOC entry:", doc.count("1. Executive Summary</w:t>"))
print("\nword count approx:", len(re.findall(r"\w+", text)))
