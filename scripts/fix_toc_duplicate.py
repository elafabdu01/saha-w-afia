import re, shutil, zipfile

path = "/home/z/my-project/download/saha-w-afia-landing-page-review.docx"
tmp = path + ".tmp"

with zipfile.ZipFile(path) as zin:
    names = zin.namelist()
    data = {n: zin.read(n) for n in names}

xml = data["word/document.xml"].decode("utf-8")
# docx-js caches a first TOC entry inside the field; the placeholder script appends
# the full list after it, producing a duplicate first line. Drop the cached hyperlink.
new, n = re.subn(
    r'<w:hyperlink w:history="1" w:anchor="_Toc\d+">.*?</w:hyperlink>',
    "", xml, count=1, flags=re.S)
print("removed cached TOC entry:", n)
# TOC field is set to levels 1-2; drop the level-3 placeholder paragraphs so the
# visible TOC matches the field range and fits on one page.
new, n3 = re.subn(r'<w:p><w:pPr><w:pStyle w:val="TOC3"/>.*?</w:p>', "", new, flags=re.S)
print("removed TOC3 placeholder paragraphs:", n3)
data["word/document.xml"] = new.encode("utf-8")

with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
    for name in names:
        zout.writestr(name, data[name])
shutil.move(tmp, path)
print("ok")
