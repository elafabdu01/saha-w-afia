#!/usr/bin/env python3
"""Primitive-level unslop edits (exact string replacements; reports each)."""
import pathlib, re

ROOT = pathlib.Path("/home/z/my-project/src/components/ui")
EDITS = {
    "button.tsx": [
        ('whitespace-nowrap rounded-md text-sm font-medium transition-colors', 'whitespace-nowrap rounded-control text-sm font-medium transition-colors active:scale-[0.98]'),
        ('"bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"', '"bg-primary text-primary-foreground hover:bg-primary/90"'),
        ('"bg-destructive text-white shadow-xs hover:bg-destructive/90', '"bg-destructive text-white hover:bg-destructive/90'),
        ('"border bg-background shadow-xs hover:bg-accent', '"border bg-background hover:bg-accent'),
        ('"bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80"', '"bg-secondary text-secondary-foreground hover:bg-secondary/80"'),
        ('h-8 rounded-md gap-1.5 px-3', 'h-8 rounded-control gap-2 px-3'),
        ('h-10 rounded-md px-6', 'h-10 rounded-control px-6'),
    ],
    "card.tsx": [
        ('"bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm"', '"bg-card text-card-foreground flex flex-col gap-5 rounded-lg border py-5"'),
        ('"leading-none font-medium"', '"text-sm leading-5 font-medium"'),
    ],
    "badge.tsx": [
        ('inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium', 'inline-flex items-center justify-center rounded-sm border px-2 py-0.5 text-xs font-medium'),
    ],
    "input.tsx": [
        ('px-3 py-1 text-base shadow-xs transition-[color,box-shadow]', 'px-3 py-1 text-base transition-[color,box-shadow]'),
    ],
    "textarea.tsx": [
        ('px-3 py-2 text-base shadow-xs transition-[color,box-shadow]', 'px-3 py-2 text-base transition-[color,box-shadow]'),
    ],
    "select.tsx": [
        ('text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow]', 'text-sm whitespace-nowrap transition-[color,box-shadow]'),
    ],
    "skeleton.tsx": [
        ('"bg-accent animate-pulse rounded-md"', '"bg-muted rounded-md"'),
    ],
    "tabs.tsx": [
        ('"bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]"', '"bg-muted text-muted-foreground inline-flex h-8 w-fit items-center justify-center rounded-control p-0.5"'),
        ('data-[state=active]:bg-input/30 text-foreground', 'data-[state=active]:bg-card data-[state=active]:border-border text-foreground'),
        ('disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-sm', 'disabled:pointer-events-none disabled:opacity-50'),
    ],
    "table.tsx": [
        ('"hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors"', '"hover:bg-accent data-[state=selected]:bg-muted border-b transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"'),
        ('"text-foreground h-10 px-2 text-start align-middle font-medium whitespace-nowrap', '"text-muted-foreground h-10 px-2 text-start align-middle text-xs font-medium whitespace-nowrap'),
    ],
}

for name, pairs in EDITS.items():
    p = ROOT / name
    s = p.read_text(encoding="utf-8")
    for old, new in pairs:
        n = s.count(old)
        if n == 0:
            print(f"  !! not found in {name}: {old[:60]}")
        s = s.replace(old, new)
    p.write_text(s, encoding="utf-8")

# global: any remaining 3px rings -> 2px (sweep regex missed the '] ' case)
fixed = 0
for p in pathlib.Path("/home/z/my-project/src").rglob("*.tsx"):
    s = p.read_text(encoding="utf-8")
    if "ring-[3px]" in s:
        fixed += s.count("ring-[3px]")
        p.write_text(s.replace("ring-[3px]", "ring-2"), encoding="utf-8")
print(f"primitives updated; ring-[3px] -> ring-2: {fixed}")
