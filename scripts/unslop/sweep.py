#!/usr/bin/env python3
"""Mechanical unslop sweep over src/**/*.tsx (and .ts where relevant).

Applies the spec's cross-cutting rules:
  - weights: font-semibold / font-bold -> font-medium
  - motion: transition-all -> transition-colors; hover:scale-* / group-hover:scale-* removed
  - type: text-[9|10|11px] -> text-xs; tracking-tight* removed
  - spacing: off-grid steps -> 4px grid (0.5->1, 1.5->2, 2.5->3 (space) / 2 (pad), 3.5->4)
  - RTL: physical -> logical utilities (except ScanPage and SudanMap)
  - radii: rounded-2xl / rounded-3xl -> rounded-xl (panel = 16px)
  - focus: ring-ring/50 -> ring-ring; ring-[3px] -> ring-2

Usage: python3 scripts/unslop/sweep.py [--dry]
"""
import re, sys, pathlib

ROOT = pathlib.Path("/home/z/my-project/src")
DRY = "--dry" in sys.argv
EXCLUDE = {"ScanPage.tsx", "SudanMap.tsx", "StatusDot.tsx"}
# shadcn overlay/positioning primitives keep their physical classes (Sheet side=left means left)
RTL_SKIP_DIRS = ("components/ui",)

SPACING_PROPS = r"(?:p|px|py|pt|pb|ps|pe|m|mx|my|mt|mb|ms|me|gap|gap-x|gap-y|space-x|space-y|inset|top|bottom|start|end|size|h|w|min-w|min-h|max-w|max-h)"
SPACING_MAP_PAD = {"0.5": "1", "1.5": "2", "2.5": "3", "3.5": "4"}   # p/m/gap/inset
SPACING_MAP_SIZE = {"0.5": "1", "1.5": "2", "2.5": "3", "3.5": "4"}   # size/h/w

def spacing_sub(m):
    prop, val = m.group(1), m.group(2)
    mp = SPACING_MAP_SIZE if prop in ("size", "h", "w", "min-w", "min-h", "max-w", "max-h") else SPACING_MAP_PAD
    return f"{prop}-{mp[val]}"

RULES = [
    # weights
    (re.compile(r"\bfont-semibold\b"), "font-medium"),
    (re.compile(r"\bfont-bold\b"), "font-medium"),
    # motion
    (re.compile(r"\btransition-all\b"), "transition-colors"),
    (re.compile(r"\s?\b(?:hover|group-hover):scale-\[?[0-9.]+\]?\b"), ""),
    (re.compile(r"\s?\bgroup-hover:-translate-[xy]-0\.5\b"), ""),
    # type
    (re.compile(r"text-\[(?:9|10|11)px\]"), "text-xs"),
    (re.compile(r"\s?\btracking-(?:tight|tighter|normal|wide|wider|widest)\b"), ""),
    # focus
    (re.compile(r"\bring-ring/50\b"), "ring-ring"),
    (re.compile(r"\bring-\[3px\]\b"), "ring-2"),
    (re.compile(r"\boutline-ring/50\b"), "outline-ring"),
    # radii
    (re.compile(r"\brounded-(?:2xl|3xl)\b"), "rounded-xl"),
    # RTL physical -> logical (class tokens only)
    (re.compile(r"(?<![\w-])(ml)-(\d|\[)"), r"ms-\2"),
    (re.compile(r"(?<![\w-])(mr)-(\d|\[)"), r"me-\2"),
    (re.compile(r"(?<![\w-])(pl)-(\d|\[)"), r"ps-\2"),
    (re.compile(r"(?<![\w-])(pr)-(\d|\[)"), r"pe-\2"),
    (re.compile(r"(?<![\w-])(left)-(\d|\[)"), r"start-\2"),
    (re.compile(r"(?<![\w-])(right)-(\d|\[)"), r"end-\2"),
    (re.compile(r"(?<![\w-])border-l(?=(-?\d)|\s|\"|')"), r"border-s"),
    (re.compile(r"(?<![\w-])border-r(?=(-?\d)|\s|\"|')"), r"border-e"),
    (re.compile(r"(?<![\w-])rounded-l-"), "rounded-s-"),
    (re.compile(r"(?<![\w-])rounded-r-"), "rounded-e-"),
    (re.compile(r"(?<![\w-])text-left\b"), "text-start"),
    (re.compile(r"(?<![\w-])text-right\b"), "text-end"),
]

SPACING_RE = re.compile(rf"(?<![\w-])({SPACING_PROPS})-(0\.5|1\.5|2\.5|3\.5)(?![\w.-])")

total = {}
RTL_START = 11  # index of the first RTL rule in RULES (ml)

for path in sorted(ROOT.rglob("*.tsx")):
    if path.name in EXCLUDE:
        continue
    src = path.read_text(encoding="utf-8")
    out = src
    counts = {}
    skip_rtl = str(path.relative_to(ROOT)).startswith(RTL_SKIP_DIRS)
    for i, (rx, rep) in enumerate(RULES):
        if skip_rtl and i >= RTL_START:
            break
        out, n = rx.subn(rep, out)
        if n:
            counts[rx.pattern[:28]] = counts.get(rx.pattern[:28], 0) + n
    out, n = SPACING_RE.subn(spacing_sub, out)
    if n:
        counts["spacing-grid"] = n
    if out != src:
        rel = str(path.relative_to(ROOT))
        total[rel] = counts
        if not DRY:
            path.write_text(out, encoding="utf-8")

for rel, c in total.items():
    print(f"{rel}: " + ", ".join(f"{k}×{v}" for k, v in c.items()))
print(f"\n{'DRY RUN — ' if DRY else ''}files changed: {len(total)}")
