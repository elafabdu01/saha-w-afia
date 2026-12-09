import re, shutil, zipfile, os, sys

path = "/home/z/my-project/download/saha-w-afia-landing-page-review.docx"
tmp = path + ".tmp"

with zipfile.ZipFile(path) as zin:
    names = zin.namelist()
    data = {n: zin.read(n) for n in names}

# Remove empty pgNumType elements (cover section) from document.xml
doc = data["word/document.xml"].decode("utf-8")
doc = doc.replace("<w:pgNumType/>", "")
data["word/document.xml"] = doc.encode("utf-8")

# Patch footer PAGE fields: section 2 = ROMAN, section 3 = arabic
# docx-js names footers footer1.xml, footer2.xml ... in section order.
footers = sorted([n for n in data if re.match(r"word/footer\d+\.xml$", n)])
print("footers:", footers)

# Identify which footer belongs to which section via sectPr references is complex;
# instead: first footer with PAGE gets ROMAN, second gets arabic.
patched = 0
for name in footers:
    xml = data[name].decode("utf-8")
    if "PAGE" not in xml:
        continue
    if patched == 0:
        xml = re.sub(r"(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)",
                     r"\1 PAGE \\* ROMAN \\* MERGEFORMAT \2", xml)
        patched += 1
    else:
        xml = re.sub(r"(<w:instrText[^>]*>)\s*PAGE\s*(</w:instrText>)",
                     r"\1 PAGE \\* arabic \\* MERGEFORMAT \2", xml)
        patched += 1
    data[name] = xml.encode("utf-8")
print("patched footers:", patched)

with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
    for n in names:
        zout.writestr(n, data[n])
shutil.move(tmp, path)
print("ok")
