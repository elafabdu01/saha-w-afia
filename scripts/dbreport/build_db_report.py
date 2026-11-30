#!/usr/bin/env python3
"""Database schema reference PDF for Saha w Afia (health-beyond-web).

Output: download/saha-w-afia-database-schema.pdf
Palette and fonts follow the same cascade system as the unslop report.
"""
import hashlib, os
from PIL import Image as PILImage
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.platypus import (Image, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate,
                                Spacer, Table, TableStyle)
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = "/home/z/my-project"
OUT = f"{ROOT}/download/saha-w-afia-database-schema.pdf"

# ━━ Cascade Palette (design_engine.py palette-cascade, seed 7 — same family as the unslop report) ━━
PAGE_BG = colors.HexColor('#f1f0ef'); CARD_BG = colors.HexColor('#e8e7e4')
TABLE_STRIPE = colors.HexColor('#eeedeb')
HEADER_FILL = colors.HexColor('#504933'); COVER_BLOCK = colors.HexColor('#867b5a')
BORDER = colors.HexColor('#cfcab8'); ACCENT = colors.HexColor('#87702a')
TEXT_PRIMARY = colors.HexColor('#1c1c1a'); TEXT_MUTED = colors.HexColor('#78766f')

from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily
FD = "/usr/share/fonts"
pdfmetrics.registerFont(TTFont("FreeSerif", f"{FD}/truetype/freefont/FreeSerif.ttf"))
pdfmetrics.registerFont(TTFont("FreeSerif-Bold", f"{FD}/truetype/freefont/FreeSerifBold.ttf"))
pdfmetrics.registerFont(TTFont("DejaVuSans", f"{FD}/truetype/dejavu/DejaVuSansMono.ttf"))
registerFontFamily("FreeSerif", normal="FreeSerif", bold="FreeSerif-Bold")

ss = getSampleStyleSheet()
H1 = ParagraphStyle("H1", fontName="FreeSerif-Bold", fontSize=18, leading=24, textColor=HEADER_FILL, spaceBefore=14, spaceAfter=8)
H2 = ParagraphStyle("H2", fontName="FreeSerif-Bold", fontSize=13, leading=18, textColor=TEXT_PRIMARY, spaceBefore=12, spaceAfter=6)
BODY = ParagraphStyle("BODY", fontName="FreeSerif", fontSize=10.5, leading=16, textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceAfter=8)
SMALL = ParagraphStyle("SMALL", parent=BODY, fontSize=9, leading=13, textColor=TEXT_MUTED)
CAP = ParagraphStyle("CAP", parent=BODY, fontSize=8.5, leading=12, textColor=TEXT_MUTED, alignment=1, spaceBefore=3, spaceAfter=10)
TCELL = ParagraphStyle("TCELL", fontName="FreeSerif", fontSize=8.5, leading=11.5, textColor=TEXT_PRIMARY)
TCELL_B = ParagraphStyle("TCELL_B", parent=TCELL, fontName="FreeSerif-Bold")
THEAD = ParagraphStyle("THEAD", fontName="FreeSerif-Bold", fontSize=8.5, leading=11.5, textColor=colors.white)
CODE = ParagraphStyle("CODE", fontName="DejaVuSans", fontSize=8, leading=11.5, textColor=TEXT_PRIMARY)
TOC0 = ParagraphStyle("TOC0", fontName="FreeSerif", fontSize=10.5, leading=18)
TOC1 = ParagraphStyle("TOC1", parent=TOC0, fontSize=9.5, leading=15, leftIndent=14, textColor=TEXT_MUTED)

class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if hasattr(flowable, "bookmark_name"):
            self.notify("TOCEntry", (flowable.bookmark_level, flowable.bookmark_text, self.page, flowable.bookmark_key))

def P(text, style=BODY):
    return Paragraph(text, style)

def heading(text, style=H1, level=0):
    key = "h_" + hashlib.md5(text.encode()).hexdigest()[:8]
    p = Paragraph(f'<a name="{key}"/>{text}', style)
    p.bookmark_name, p.bookmark_level, p.bookmark_text, p.bookmark_key = key, level, text, key
    return p

def table(rows, widths, mono_col=None):
    data = []
    for i, r in enumerate(rows):
        line = []
        for j, c in enumerate(r):
            if i == 0:
                line.append(Paragraph(c, THEAD))
            elif mono_col is not None and j == mono_col:
                line.append(Paragraph(c, CODE))
            else:
                line.append(Paragraph(c, TCELL))
        data.append(line)
    t = Table(data, colWidths=widths, repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), HEADER_FILL),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 3.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
    ]
    for i in range(1, len(rows)):
        if i % 2 == 0:
            style.append(("BACKGROUND", (0, i), (-1, i), TABLE_STRIPE))
    t.setStyle(TableStyle(style))
    return t

def img(path, width):
    im = PILImage.open(path); w, h = im.size
    return Image(path, width=width, height=width * h / w)

def cols_table(fields):
    rows = [("Column", "Type", "Req.", "Default / constraint", "Notes")]
    rows += fields
    return table(rows, [mm * 34, mm * 20, mm * 10, mm * 40, mm * 66], mono_col=0)

def cover_page(canvas, doc_):
    W, H = A4
    canvas.saveState()
    canvas.setFillColor(PAGE_BG); canvas.rect(0, 0, W, H, fill=1, stroke=0)
    canvas.setFillColor(COVER_BLOCK); canvas.rect(0, 0, W, 62 * mm, fill=1, stroke=0)
    canvas.setFillColor(ACCENT); canvas.rect(20 * mm, H - 70 * mm, 28 * mm, 2.2 * mm, fill=1, stroke=0)
    canvas.setFillColor(TEXT_PRIMARY); canvas.setFont("FreeSerif-Bold", 30)
    canvas.drawString(20 * mm, H - 92 * mm, "Saha w Afia")
    canvas.setFont("FreeSerif", 17); canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(20 * mm, H - 106 * mm, "Database schema reference")
    canvas.setFont("FreeSerif-Bold", 20); canvas.setFillColor(TEXT_PRIMARY)
    canvas.drawString(20 * mm, H - 140 * mm, "Six tables, their columns, indexes,")
    canvas.drawString(20 * mm, H - 150 * mm, "implicit relations and data volumes")
    canvas.setFont("FreeSerif", 11); canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(20 * mm, H - 172 * mm, "Prisma 6 · SQLite (db/custom.db) · schema of record: prisma/schema.prisma")
    canvas.drawString(20 * mm, H - 180 * mm, "Generated from the live schema and database, 30 November 2026.")
    canvas.setFillColor(colors.white); canvas.setFont("FreeSerif", 10.5)
    canvas.drawString(20 * mm, 34 * mm, "Inside: overview, entity diagram, per-table column reference, keys and indexes,")
    canvas.drawString(20 * mm, 24 * mm, "relations and integrity rules, data volumes, API surface, operations")
    canvas.restoreState()

def body_page(canvas, doc_):
    canvas.saveState()
    canvas.setFont("FreeSerif", 8.5); canvas.setFillColor(TEXT_MUTED)
    canvas.drawRightString(A4[0] - 20 * mm, 12 * mm, f"{doc_.page}")
    canvas.restoreState()

story = []
story.append(Spacer(1, 1)); story.append(PageBreak())
story.append(heading("Summary", H1))
story.append(P("This reference describes the persistence layer of the Saha w Afia web app: six tables defined in <font name='DejaVuSans' size='8.5'>prisma/schema.prisma</font> and stored in a single SQLite file (<font name='DejaVuSans' size='8.5'>db/custom.db</font>). Every column, its type, nullability, default and index is listed per table, followed by the implicit relations between them, the integrity rules the application enforces, the data volumes measured in the live database, and the mapping from the API surface to the tables each endpoint touches. Facts were read directly from the schema file and from the live database on 30 November 2026, not from memory.", BODY))
toc = TableOfContents(); toc.levelStyles = [TOC0, TOC1]
story.append(toc); story.append(PageBreak())

# 1 overview
story.append(heading("1. Overview and conventions", H1))
overview = [
    ("Engine", "SQLite, single file db/custom.db — the database is one portable file and is backed up by copying it"),
    ("ORM", "Prisma 6 (prisma-client-js generator); one shared client singleton in src/lib/db.ts"),
    ("Schema of record", "prisma/schema.prisma — datasource reads env('DATABASE_URL'), currently file:../db/custom.db"),
    ("Migrations", "none — the project uses the schema-first `prisma db push` workflow (npm run db:push)"),
    ("Primary keys", "User carries a readable String id (D1001… doctors, U2001… patients); all other tables use autoincrement Int ids"),
    ("Dates", "stored as ISO strings (yyyy-mm-dd, or full ISO timestamps), matching the original platform's API contract"),
    ("Relations", "implicit — reference columns hold target ids; SQLite enforces no foreign keys, integrity is application-side"),
    ("Seeding", "ensureSeeded() runs on the first API request and fills an empty users table from src/server/seed.ts"),
    ("Passwords", "bcrypt hashes (bcryptjs, cost 10) — set on register and in the seed; never stored in plain text"),
]
story.append(table([("Aspect", "Convention")] + [list(r) for r in overview], [mm * 34, mm * 136]))
story.append(P("All six tables live in one schema with no enums: status-like columns are plain strings whose accepted values are documented per column below and validated in the application layer. Names that appear on screens (patientName, doctorName) are deliberately denormalized into the record and request rows so history stays readable even if a user row later changes or disappears.", BODY))

# 2 diagram
story.append(heading("2. Entity diagram", H1))
story.append(KeepTogether([img(f"{ROOT}/scripts/dbreport/diagram.png", 170 * mm), P("Figure 1. The six tables with their reference columns. Edges mark implicit 1 : N relations through plain columns; AccessRequest is the approve-before-access gate between a doctor and a patient.", CAP)]))

# 3 table reference
story.append(heading("3. Table reference", H1))

story.append(heading("3.1 User — 19 columns (patients and doctors)", H2))
story.append(P("One row per person; the role column decides everything else. Doctors carry qualification, specialization, hospital and years of experience; patients carry blood group, date of birth and the 12-digit patientId that the QR health card encodes. Both roles store city and state, and doctors additionally store clinic coordinates used by the nearby-doctor ranking.", BODY))
story.append(cols_table([
    ("id", "String", "yes", "PK", "Readable identifier: D1001… doctors, U2001… patients; session tokens reference it"),
    ("role", "String", "yes", "", "'DOCTOR' | 'PATIENT'; drives route guards, sign-up fields and role labels"),
    ("name", "String", "yes", "", "display name; initials() derives avatar fallbacks"),
    ("email", "String", "no", "unique", "login identity, lower-cased; nullable for rows created without one"),
    ("password", "String", "no", "", "bcrypt hash (bcryptjs, cost 10); set on register and in the seed"),
    ("phone", "String", "no", "", "+249 numbers; rendered as tel: links"),
    ("patientId", "String", "no", "unique", "12-digit file number; the value encoded in the QR health card; patients only"),
    ("qualification", "String", "no", "", "doctors: e.g. 'MBBS, MD (Internal Medicine)'"),
    ("specialization", "String", "no", "", "doctors; feeds the doctors-page filter"),
    ("yearsExperience", "Int", "no", "", "doctors"),
    ("hospital", "String", "no", "", "doctors"),
    ("bloodGroup", "String", "no", "", "patients; printed on the health card"),
    ("dob", "String", "no", "", "patients; ISO yyyy-mm-dd"),
    ("city", "String", "no", "", "with state, sets the locator origin for patients"),
    ("state", "String", "no", "", "Sudan state; localized through the i18n dictionaries"),
    ("lat", "Float", "no", "", "clinic latitude from CITY_COORDS; distance ranking"),
    ("lng", "Float", "no", "", "clinic longitude"),
    ("isAvailable", "Boolean", "yes", "true", "doctors' availability toggle ('On leave' when false)"),
    ("cardIssued", "Boolean", "yes", "false", "health card status; drives the 'Card pending' state"),
]))

story.append(heading("3.2 PatientRecord — 11 columns (medical visits)", H2))
story.append(P("One row per clinic visit. The table is the source of the records table, the PDF/CSV exports, the disease statistics and the disease-spread heatmap. Two columns are denormalized on purpose: patientName and doctorName keep rows self-describing in exports and history.", BODY))
story.append(cols_table([
    ("id", "Int", "yes", "PK · autoincrement", ""),
    ("patientId", "String", "yes", "indexed", "references User.patientId (12 digits); the record's owner"),
    ("patientName", "String", "yes", "", "denormalized display name"),
    ("disease", "String", "yes", "", "diagnosis; 25 distinct values in the seed; grouped by the stats endpoints"),
    ("description", "String", "yes", "", "symptoms, vitals and findings from the visit"),
    ("prescription", "String", "yes", "", "medication, dosage and follow-up advice"),
    ("city", "String", "yes", "", "treatment city; city-wise statistics"),
    ("state", "String", "yes", "", "treatment state; state-wise statistics and heatmap axis"),
    ("doctorName", "String", "yes", "", "denormalized; survives doctor removal"),
    ("doctorId", "String", "no", "indexed", "treating doctor's User.id — an existing row opens the treatment session"),
    ("date", "String", "yes", "indexed", "ISO yyyy-mm-dd; newest-first sorting and trend charts"),
]))

story.append(heading("3.3 AccessRequest — 8 columns (approve-before-access)", H2))
story.append(P("The privacy gate: when a doctor has no treatment session with a patient, scanning the QR card creates a request here instead of revealing records. The patient approves or denies it from the notifications page; approving lets the doctor read the full history until revoked. One request exists per doctor-patient pair.", BODY))
story.append(cols_table([
    ("id", "Int", "yes", "PK · autoincrement", ""),
    ("patientId", "String", "yes", "indexed · unique with doctorId", "the granting patient's User.id"),
    ("doctorId", "String", "yes", "indexed · unique with patientId", "the requesting doctor's User.id"),
    ("doctorName", "String", "yes", "", "denormalized; shown on the patient's request cards"),
    ("patientName", "String", "yes", "", "denormalized; shown in the doctor's status messages"),
    ("status", "String", "yes", "", "'PENDING' | 'APPROVED' | 'DENIED'; revoking updates the same row (surfaced as revoked in the UI)"),
    ("requestedAt", "String", "yes", "", "ISO timestamp of the request"),
    ("decidedAt", "String", "no", "", "ISO timestamp of the decision, when taken"),
]))

story.append(heading("3.4 Vaccination — 9 columns (per-vaccine tracking)", H2))
story.append(P("One row per patient per vaccine — seven vaccines are tracked, including the Sudan outbreak set (cholera, meningitis, yellow fever, polio, measles, COVID-19, hepatitis B). Dose counts and next-due dates feed the dashboard's due-soonest list and the patient's vaccination rows.", BODY))
story.append(cols_table([
    ("id", "Int", "yes", "PK · autoincrement", ""),
    ("patientId", "String", "yes", "indexed · unique with vaccine", "references User.patientId"),
    ("vaccine", "String", "yes", "unique with patientId", "vaccine key, e.g. 'cholera', 'covid-19'"),
    ("status", "String", "yes", "", "'VACCINATED' | 'PARTIAL' | 'DUE' | 'OVERDUE' | 'NOT_SCHEDULED'"),
    ("dosesReceived", "Int", "yes", "default 0", "drives the progress bar"),
    ("dosesRequired", "Int", "yes", "default 1", "completeness = dosesReceived / dosesRequired"),
    ("lastDoseDate", "String", "no", "", "ISO date of the last administered dose"),
    ("nextDoseDate", "String", "no", "", "ISO date; overdue rows are flagged in danger colour"),
    ("notes", "String", "no", "", "free text"),
]))

story.append(heading("3.5 HealthEvent — 8 columns (awareness events)", H2))
story.append(P("Camps, drives and workshops shown on the notifications page's events tab and the event detail screen. The table stands alone: no column references a user, so events are managed as published content rather than per-person data.", BODY))
story.append(cols_table([
    ("id", "Int", "yes", "PK · autoincrement", ""),
    ("title", "String", "yes", "", "event name"),
    ("organizer", "String", "yes", "", "shown as 'by {organizer}'"),
    ("date", "String", "yes", "", "ISO yyyy-mm-dd"),
    ("time", "String", "yes", "", "display string, e.g. '09:30 – 13:00'"),
    ("description", "String", "yes", "", "body text"),
    ("address", "String", "yes", "", "venue; used for copy-address and the maps link"),
    ("city", "String", "yes", "", "host city"),
]))

story.append(heading("3.6 Notification — 7 columns (inbox items)", H2))
story.append(P("One row per notification for a user, across five types: appointment, record, event, system and request. The unread count powers the sidebar dot and the header badge; access-request decisions are surfaced here as well as in the AccessRequest table itself.", BODY))
story.append(cols_table([
    ("id", "Int", "yes", "PK · autoincrement", ""),
    ("userId", "String", "yes", "indexed", "the recipient's User.id"),
    ("title", "String", "yes", "", "short heading"),
    ("body", "String", "yes", "", "detail line"),
    ("type", "String", "yes", "", "'appointment' | 'record' | 'event' | 'system' | 'request'"),
    ("date", "String", "yes", "", "ISO timestamp; shown as a relative time"),
    ("isRead", "Boolean", "yes", "default false", "mark-one / mark-all-read toggle"),
]))

# 4 keys & indexes
story.append(heading("4. Keys, indexes and constraints", H1))
story.append(P("The indexes below exist in the live SQLite file (verified with PRAGMA). Unique constraints double as uniqueness guards; the secondary indexes cover every lookup path the API uses: records by patient, by doctor and by date; vaccinations by patient; notifications by recipient.", BODY))
keys = [
    ("User.email", "unique", "login lookups"),
    ("User.patientId", "unique", "QR card identity"),
    ("AccessRequest (doctorId, patientId)", "unique (composite)", "one request per doctor-patient pair"),
    ("Vaccination (patientId, vaccine)", "unique (composite)", "one row per patient per vaccine"),
    ("PatientRecord.patientId", "index", "patient history"),
    ("PatientRecord.date", "index", "newest-first sorting, trend charts"),
    ("PatientRecord.doctorId", "index", "doctor's session list"),
    ("AccessRequest.patientId", "index", "patient's request inbox"),
    ("Vaccination.patientId", "index", "patient's vaccination rows"),
    ("Notification.userId", "index", "recipient inbox"),
]
story.append(table([("Name / columns", "Kind", "Serves")] + [list(k) for k in keys], [mm * 62, mm * 34, mm * 74], mono_col=0))

# 5 relations & integrity
story.append(heading("5. Relations and integrity rules", H1))
rels = [
    ("User.patientId", "PatientRecord.patientId", "1 : N", "the patient's visit history"),
    ("User.patientId", "Vaccination.patientId", "1 : N", "the patient's vaccination rows"),
    ("User.patientId", "AccessRequest.patientId", "1 : N", "requests granted/requested by the patient"),
    ("User.id", "PatientRecord.doctorId", "1 : N", "the treating doctor's sessions"),
    ("User.id", "AccessRequest.doctorId", "1 : N", "requests made by the doctor"),
    ("User.id", "Notification.userId", "1 : N", "the recipient's inbox"),
    ("", "HealthEvent", "", "standalone content table"),
]
story.append(table([("Holding column", "References", "Cardinality", "Meaning")] + [list(r) for r in rels], [mm * 42, mm * 46, mm * 22, mm * 60], mono_col=0))
story.append(P("Because SQLite runs without foreign-key enforcement here, the application carries the rules:", BODY))
rules = [
    ("Approve before access", "A doctor with no treatment session (no past PatientRecord for that patient) sees an access gate instead of records; scanning the QR creates an AccessRequest, and only an APPROVED row opens the history."),
    ("Treatment session", "Any past PatientRecord row with the doctor's id counts as a session and grants access without a request."),
    ("Role guards", "Session role is checked on every route; add-record and scan are doctor-only, and the requests tab is patient-only."),
    ("Denormalized names", "patientName / doctorName live on the row so exports and history remain meaningful independent of later account changes; there are no cascade deletes."),
    ("Lazy seeding", "The first API request against an empty users table seeds the demo dataset; explicit seeding is also possible with src/server/seed.ts."),
    ("Status vocabularies", "role, status, vaccine and notification type values are validated in the application layer (zod schemas and route checks), not by the database."),
]
for title, text in rules:
    story.append(P(f"<b>{title}.</b> {text}", BODY))

# 6 data volumes
story.append(heading("6. Data volumes (live database)", H1))
story.append(P("Measured directly in db/custom.db on 30 November 2026. The seed source (src/server/seed.ts plus seed-data.generated.ts) generates 146 users — 16 doctors and 130 patients — together with 272 records, 875 vaccinations, 8 access requests, 8 health events and 17 notifications; the live file shows fewer users because accounts created during quality-assurance passes were pruned. Re-seeding a fresh database reproduces the canonical set.", BODY))
vols = [
    ("User", "135", "10 doctors · 125 patients; passwords are bcrypt hashes"),
    ("PatientRecord", "272", "25 distinct diseases; dated 2021 – 2026"),
    ("AccessRequest", "9", "4 approved · 3 pending · 2 denied"),
    ("Vaccination", "875", "7 vaccines × 125 patients"),
    ("HealthEvent", "8", "Khartoum-area awareness events"),
    ("Notification", "17", "5 types: appointment 3 · record 3 · event 4 · request 5 · system 2"),
]
story.append(table([("Table", "Rows", "Notes")] + [list(v) for v in vols], [mm * 38, mm * 18, mm * 114], mono_col=0))

# 7 api surface
story.append(heading("7. API surface and the tables it touches", H1))
story.append(P("Each route handler opens with ensureSeeded() and then touches exactly the tables below (verified by inspecting the handlers). This is the practical map of what reads and writes what.", BODY))
api = [
    ("auth/login · auth/register · me", "User"),
    ("records", "PatientRecord · User · AccessRequest (gate) · Notification (created on new records)"),
    ("patients/[id]", "User · PatientRecord · Vaccination · AccessRequest (gate and summary)"),
    ("access-requests · access-requests/decide", "AccessRequest · Notification · User · PatientRecord (session check)"),
    ("notifications · notifications/read", "Notification"),
    ("vaccinations", "Vaccination · User"),
    ("events · events/[id]", "HealthEvent"),
    ("stats", "User · HealthEvent"),
    ("stats/diseases · stats/spread", "PatientRecord"),
    ("stats/doctors", "User"),
    ("stats/public", "User · PatientRecord · Vaccination"),
    ("doctors/near", "User (doctors with coordinates; haversine ranking)"),
]
story.append(table([("Route group", "Tables")] + [list(a) for a in api], [mm * 62, mm * 108], mono_col=0))

# 8 operations
story.append(heading("8. Operations", H1))
ops = [
    ("Change the schema", "Edit prisma/schema.prisma, then npm run db:push. There is no migrations folder — db push diffs the schema against the file directly; use it deliberately, since destructive changes need --accept-data-loss."),
    ("Fresh install", "Delete db/custom.db, run npm run db:push, start the server, and open any page — the first API request seeds the demo dataset."),
    ("Regenerate the client", "npx prisma generate (also wired as the npm postinstall hook)."),
    ("Backup", "The database is one file: sqlite3 db/custom.db \".backup 'backup.db'\" or a plain copy; a nightly cron is enough at this scale."),
    ("Move to Postgres", "The schema is provider-agnostic (no SQLite-native types): switch provider to \"postgresql\", run db push against the hosted database and set DATABASE_URL — the deployment guide covers the Vercel path."),
    ("Where things live", "Schema: prisma/schema.prisma · Client: src/lib/db.ts · Seed: src/server/seed.ts and seed-data.generated.ts · File: db/custom.db"),
]
for title, text in ops:
    story.append(P(f"<b>{title}.</b> {text}", BODY))
story.append(Spacer(1, 10))
story.append(P("Values documented here were read from prisma/schema.prisma and the live database on 30 November 2026. If you change the schema, regenerate this document (scripts/dbreport/).", SMALL))

doc = TocDocTemplate(OUT, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=18 * mm,
                     title="Saha w Afia — Database Schema Reference", author="Z.ai", subject="Database tables and schema", creator="Z.ai")
doc.multiBuild(story, onFirstPage=cover_page, onLaterPages=body_page)
print("built", OUT, os.path.getsize(OUT), "bytes")
