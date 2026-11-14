#!/usr/bin/env python3
"""Rewrites the RECORDS array in src/server/seed.ts with Sudanese
city/state pairs and Sudanese doctor names, per the methodology mapping.

Only tuple syntax like "Mumbai", "Maharashtra" appears in RECORDS — the
PATIENTS array uses object syntax (city: "...", state: "..."), so these
literal replacements cannot touch anything else in the file.
"""
import re
from pathlib import Path

SEED = Path("/home/z/my-project/src/server/seed.ts")
src = SEED.read_text(encoding="utf-8")

# (old_city, old_state, new_city, new_state)
CITY_MAP = [
    ("Mumbai", "Maharashtra", "Khartoum", "Khartoum"),
    ("Delhi", "Delhi", "Omdurman", "Khartoum"),
    ("Pune", "Maharashtra", "Wad Madani", "Gezira"),
    ("Jaipur", "Rajasthan", "Bahri", "Khartoum"),
    ("Chennai", "Tamil Nadu", "Atbara", "River Nile"),
    ("Bengaluru", "Karnataka", "El Obeid", "North Kordofan"),
    ("Hyderabad", "Telangana", "Nyala", "South Darfur"),
    ("Ahmedabad", "Gujarat", "Kassala", "Kassala"),
    ("Kolkata", "West Bengal", "Port Sudan", "Red Sea"),
]

DOCTOR_MAP = [
    ("Dr. Aarav Mehta", "Dr. Mohamed Ahmed Al-Hassan"),
    ("Dr. Nisha Rao", "Dr. Nafisa Ali Ibrahim"),
    ("Dr. Samuel Fernandes", "Dr. Abdelrahman Babiker Adam"),
    ("Dr. Kavya Iyer", "Dr. Amira Osman El-Tayeb"),
]

total = 0
for old_city, old_state, new_city, new_state in CITY_MAP:
    old_pair = f'"{old_city}", "{old_state}"'
    new_pair = f'"{new_city}", "{new_state}"'
    n = src.count(old_pair)
    if n == 0:
        print(f"WARN: no occurrences of {old_pair}")
    src = src.replace(old_pair, new_pair)
    total += n
    print(f"{old_pair} -> {new_pair}: {n} replaced")

for old_doc, new_doc in DOCTOR_MAP:
    old_q, new_q = f'"{old_doc}"', f'"{new_doc}"'
    n = src.count(old_q)
    if n == 0:
        print(f"WARN: no occurrences of {old_q}")
    src = src.replace(old_q, new_q)
    total += n
    print(f"{old_doc} -> {new_doc}: {n} replaced")

# Update the city group comments so they still describe their blocks.
COMMENT_MAP = [
    ("// Mumbai (8)", "// Khartoum (8)"),
    ("// Delhi (8)", "// Omdurman (8)"),
    ("// Pune (6)", "// Wad Madani (6)"),
    ("// Jaipur (4)", "// Bahri (4)"),
    ("// Chennai (4)", "// Atbara (4)"),
    ("// Bengaluru (4)", "// El Obeid (4)"),
    ("// Hyderabad (4)", "// Nyala (4)"),
    ("// Ahmedabad (3)", "// Kassala (3)"),
    ("// Kolkata (3)", "// Port Sudan (3)"),
]
for old_c, new_c in COMMENT_MAP:
    if old_c in src:
        src = src.replace(old_c, new_c)
        print(f"comment {old_c} -> {new_c}")

SEED.write_text(src, encoding="utf-8")

# Sanity: no Indian city/state or old doctor name may remain anywhere.
leftovers = re.findall(
    r"Mumbai|Delhi|Pune|Jaipur|Chennai|Bengaluru|Hyderabad|Ahmedabad|Kolkata"
    r"|Maharashtra|Rajasthan|Tamil Nadu|Karnataka|Telangana|Gujarat|West Bengal"
    r"|Mehta|Nisha Rao|Fernandes|Kavya Iyer|Priya|Alex Rivera|\+91 ",
    src,
)
print(f"\nTotal literal replacements: {total}")
print(f"Leftover Indian references: {leftovers if leftovers else 'NONE'}")
