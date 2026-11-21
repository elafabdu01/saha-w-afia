#!/usr/bin/env python3
"""Extract the cover page into a standalone HTML for cover_validate.js."""
import re

src = open("tutorial.html", encoding="utf-8").read()

# Grab CSS between <style> and </style>
css = re.search(r"<style>(.*?)</style>", src, re.S).group(1)
# Grab fonts links
fonts = re.search(r"(.*?)<style>", src, re.S).group(1)
fonts = "\n".join(l for l in fonts.splitlines() if "<link" in l)
# Grab the front-page div
cover = re.search(r'(<div class="front-page">.*?</div>\n\n<div class="main-content">)', src, re.S).group(1)
cover = cover.replace('\n\n<div class="main-content">', "")

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Cover</title>
{fonts}
<style>{css}
body {{ width: 720px; }}
</style>
</head>
<body>
{cover}
</body>
</html>
"""
open("cover-only.html", "w", encoding="utf-8").write(html)
print("wrote cover-only.html")
