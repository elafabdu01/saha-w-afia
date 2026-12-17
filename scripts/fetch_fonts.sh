#!/bin/bash
# Download latin woff2 subsets for the v2 design system fonts (self-host, OFL).
# Families: Instrument Sans 400/500/600 · Red Hat Text 400/500/600 · Source Code Pro 500
set -e
cd /home/z/my-project/src/fonts
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"

fetch_family () {
  local css_url="$1" prefix="$2"
  local css
  css=$(curl -s -A "$UA" "$css_url")
  # take the LAST occurrence per weight (latin subset is last in css2 output)
  echo "$css" | python3 -c "
import sys, re
css = sys.stdin.read()
blocks = re.findall(r'@font-face\s*{[^}]+}', css)
seen = {}
for b in blocks:
    if 'U+0000-00FF' not in b:  # latin subset only
        continue
    w = re.search(r'font-weight:\s*(\d+)', b).group(1)
    u = re.search(r'url\((https://[^)]+\.woff2)\)', b).group(1)
    seen[w] = u
for w, u in seen.items():
    print(f'{w} {u}')
" | while read -r weight url; do
    out="${prefix}-${weight}.woff2"
    curl -s -A "$UA" -o "$out" "$url"
    echo "saved $out ($(stat -c%s "$out") bytes)"
  done
}

fetch_family "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&display=swap" "InstrumentSans"
fetch_family "https://fonts.googleapis.com/css2?family=Red+Hat+Text:wght@400;500;600&display=swap" "RedHatText"
fetch_family "https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@500&display=swap" "SourceCodePro"
echo "done"
