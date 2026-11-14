"""Generate the Health & Beyond early-stage proposal body PDF (ReportLab).

Body = TOC + Executive Summary + Project Overview + Feature List + Requirements
+ Planning & Timeline + Design & Architecture.
Cover is generated separately via Playwright (cover.html → cover.pdf) and merged.

Output: scripts/body.pdf (TOC + 6 chapters).
"""
import hashlib
import os
import sys
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import registerFontFamily
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    CondPageBreak,
    HRFlowable,
    Image,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

# ─── Path setup ──────────────────────────────────────────────────────────────
PROJECT_ROOT = Path("/home/z/my-project")
SKILL_ROOT = PROJECT_ROOT / "skills" / "pdf"
sys.path.insert(0, str(SKILL_ROOT / "scripts"))
from pdf import install_font_fallback  # noqa: E402

# ─── Fonts ───────────────────────────────────────────────────────────────────
FONT_DIR = "/usr/share/fonts"
pdfmetrics.registerFont(TTFont("NotoSerifSC", f"{FONT_DIR}/truetype/noto-serif-sc/NotoSerifSC-Regular.ttf"))
pdfmetrics.registerFont(TTFont("NotoSerifSC-Bold", f"{FONT_DIR}/truetype/noto-serif-sc/NotoSerifSC-Bold.ttf"))
pdfmetrics.registerFont(TTFont("Noto Sans SC", f"{FONT_DIR}/truetype/chinese/NotoSansSC-Regular.ttf"))
pdfmetrics.registerFont(TTFont("Noto Sans SC Bold", f"{FONT_DIR}/truetype/chinese/NotoSansSC-Bold.ttf"))
pdfmetrics.registerFont(TTFont("FreeSerif", f"{FONT_DIR}/truetype/freefont/FreeSerif.ttf"))
pdfmetrics.registerFont(TTFont("FreeSerif-Bold", f"{FONT_DIR}/truetype/freefont/FreeSerifBold.ttf"))
pdfmetrics.registerFont(TTFont("FreeSerif-Italic", f"{FONT_DIR}/truetype/freefont/FreeSerifItalic.ttf"))
pdfmetrics.registerFont(TTFont("FreeSerif-BoldItalic", f"{FONT_DIR}/truetype/freefont/FreeSerifBoldItalic.ttf"))
pdfmetrics.registerFont(TTFont("DejaVuSans", f"{FONT_DIR}/truetype/dejavu/DejaVuSansMono.ttf"))
registerFontFamily("NotoSerifSC", normal="NotoSerifSC", bold="NotoSerifSC-Bold")
registerFontFamily("FreeSerif", normal="FreeSerif", bold="FreeSerif-Bold",
                   italic="FreeSerif-Italic", boldItalic="FreeSerif-BoldItalic")
install_font_fallback()

# ─── Palette (Indigo academic — blessed in typesetting/cover.md) ─────────────
PAGE_BG       = colors.HexColor("#ffffff")
SECTION_BG    = colors.HexColor("#f5f8fb")
CARD_BG       = colors.HexColor("#edf2f9")
TABLE_STRIPE  = colors.HexColor("#eef3fa")
HEADER_FILL   = colors.HexColor("#1e3a5f")
COVER_BLOCK   = colors.HexColor("#2d5f8a")
BORDER        = colors.HexColor("#c0d0e2")
ICON          = colors.HexColor("#2d5f8a")
ACCENT        = colors.HexColor("#1e3a5f")
ACCENT_2      = colors.HexColor("#2d5f8a")
TEXT_PRIMARY  = colors.HexColor("#142840")
TEXT_MUTED    = colors.HexColor("#5a7a96")

TABLE_HEADER_COLOR = HEADER_FILL
TABLE_HEADER_TEXT  = colors.white
TABLE_ROW_EVEN     = colors.white
TABLE_ROW_ODD      = TABLE_STRIPE

# ─── Styles ──────────────────────────────────────────────────────────────────
BODY_FONT = "FreeSerif"
HEAD_FONT = "FreeSerif-Bold"

styles = getSampleStyleSheet()

h1_style = ParagraphStyle(
    name="H1", fontName=HEAD_FONT, fontSize=18, leading=24,
    textColor=HEADER_FILL, alignment=TA_LEFT,
    spaceBefore=18, spaceAfter=10,
)
h2_style = ParagraphStyle(
    name="H2", fontName=HEAD_FONT, fontSize=14, leading=20,
    textColor=ACCENT_2, alignment=TA_LEFT,
    spaceBefore=14, spaceAfter=8,
)
h3_style = ParagraphStyle(
    name="H3", fontName=HEAD_FONT, fontSize=11.5, leading=16,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT,
    spaceBefore=10, spaceAfter=4,
)
body_style = ParagraphStyle(
    name="Body", fontName=BODY_FONT, fontSize=10.5, leading=16,
    textColor=TEXT_PRIMARY, alignment=TA_JUSTIFY,
    spaceBefore=0, spaceAfter=8,
)
body_left_style = ParagraphStyle(
    name="BodyLeft", parent=body_style, alignment=TA_LEFT,
)
bullet_style = ParagraphStyle(
    name="Bullet", fontName=BODY_FONT, fontSize=10.5, leading=15,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT,
    leftIndent=18, bulletIndent=4, spaceBefore=2, spaceAfter=2,
)
caption_style = ParagraphStyle(
    name="Caption", fontName="FreeSerif-Italic", fontSize=9, leading=12,
    textColor=TEXT_MUTED, alignment=TA_CENTER,
    spaceBefore=4, spaceAfter=10,
)
toc_title_style = ParagraphStyle(
    name="TocTitle", fontName=HEAD_FONT, fontSize=20, leading=26,
    textColor=HEADER_FILL, alignment=TA_LEFT,
    spaceAfter=18,
)
toc_l0_style = ParagraphStyle(
    name="TOCL0", fontName=HEAD_FONT, fontSize=11.5, leading=18,
    textColor=TEXT_PRIMARY, leftIndent=4,
)
toc_l1_style = ParagraphStyle(
    name="TOCL1", fontName=BODY_FONT, fontSize=10.5, leading=16,
    textColor=TEXT_MUTED, leftIndent=20,
)
table_header_style = ParagraphStyle(
    name="TblHeader", fontName=HEAD_FONT, fontSize=10, leading=13,
    textColor=colors.white, alignment=TA_LEFT,
)
table_cell_style = ParagraphStyle(
    name="TblCell", fontName=BODY_FONT, fontSize=9.5, leading=13,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT,
)
table_cell_center = ParagraphStyle(
    name="TblCellCenter", parent=table_cell_style, alignment=TA_CENTER,
)

# ─── Page geometry ──────────────────────────────────────────────────────────
PAGE_W, PAGE_H = A4
LEFT_MARGIN = RIGHT_MARGIN = 0.85 * inch
TOP_MARGIN = BOTTOM_MARGIN = 0.95 * inch
AVAILABLE_W = PAGE_W - LEFT_MARGIN - RIGHT_MARGIN

# ─── TOC Document ─────────────────────────────────────────────────────────────
class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if hasattr(flowable, "bookmark_name"):
            level = getattr(flowable, "bookmark_level", 0)
            text = getattr(flowable, "bookmark_text", "")
            key = getattr(flowable, "bookmark_key", "")
            self.notify("TOCEntry", (level, text, self.page, key))


def add_heading(text, style, level=0):
    """Add a heading with bookmark attributes for TOC."""
    key = "h_" + hashlib.md5(text.encode()).hexdigest()[:8]
    p = Paragraph(f'<a name="{key}"/>{text}', style)
    p.bookmark_name = key
    p.bookmark_level = level
    p.bookmark_text = text
    p.bookmark_key = key
    return p


H1_ORPHAN_THRESHOLD = (PAGE_H - TOP_MARGIN - BOTTOM_MARGIN) * 0.15


def add_h1(text):
    """H1 with orphan protection (no forced page break)."""
    return [
        CondPageBreak(H1_ORPHAN_THRESHOLD),
        add_heading(text, h1_style, level=0),
        HRFlowable(width=AVAILABLE_W, thickness=1.2, color=ACCENT,
                   spaceBefore=2, spaceAfter=10),
    ]


def add_h2(text):
    return [add_heading(text, h2_style, level=1)]


def safe_keep_together(elements):
    """Keep elements together only if total height ≤ 40% of page."""
    MAX_KEEP_HEIGHT = PAGE_H * 0.4
    total_h = 0
    for el in elements:
        _, h = el.wrap(AVAILABLE_W, PAGE_H)
        total_h += h
    if total_h <= MAX_KEEP_HEIGHT:
        return [KeepTogether(elements)]
    elif len(elements) >= 2:
        return [KeepTogether(elements[:2])] + list(elements[2:])
    else:
        return list(elements)


# ─── Header / footer ─────────────────────────────────────────────────────────
def draw_header_footer(canvas, doc):
    """Header: doc title (left) + thin rule. Footer: author (left) + page number (right)."""
    canvas.saveState()
    # Header
    canvas.setFont(BODY_FONT, 8)
    canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(LEFT_MARGIN, PAGE_H - 0.55 * inch,
                      "Health & Beyond — Web Edition · Early-Stage Project Proposal")
    canvas.setStrokeColor(BORDER)
    canvas.setLineWidth(0.5)
    canvas.line(LEFT_MARGIN, PAGE_H - 0.62 * inch,
                PAGE_W - RIGHT_MARGIN, PAGE_H - 0.62 * inch)
    # Footer
    canvas.setStrokeColor(BORDER)
    canvas.setLineWidth(0.5)
    canvas.line(LEFT_MARGIN, 0.6 * inch,
                PAGE_W - RIGHT_MARGIN, 0.6 * inch)
    canvas.setFont(BODY_FONT, 8)
    canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(LEFT_MARGIN, 0.42 * inch, "[ Your Name ] · November 2026")
    canvas.drawRightString(PAGE_W - RIGHT_MARGIN, 0.42 * inch, f"{doc.page}")
    canvas.restoreState()


# ─── Table builder ──────────────────────────────────────────────────────────
def make_table(data, col_ratios, header_row=True):
    """Build a styled table. data: list of rows (each row = list of strings or Paragraphs).
    col_ratios: list of fractions summing to ≤ 1.0.
    """
    col_widths = [r * AVAILABLE_W for r in col_ratios]
    # Wrap any plain strings in Paragraph()
    wrapped = []
    for i, row in enumerate(data):
        wrapped_row = []
        for cell in row:
            if isinstance(cell, str):
                if i == 0 and header_row:
                    wrapped_row.append(Paragraph(f"<b>{cell}</b>", table_header_style))
                else:
                    wrapped_row.append(Paragraph(cell, table_cell_style))
            else:
                wrapped_row.append(cell)
        wrapped.append(wrapped_row)
    table = Table(wrapped, colWidths=col_widths, hAlign="CENTER", repeatRows=1 if header_row else 0)
    style_cmds = [
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
    ]
    if header_row:
        style_cmds += [
            ("BACKGROUND", (0, 0), (-1, 0), TABLE_HEADER_COLOR),
            ("TEXTCOLOR", (0, 0), (-1, 0), TABLE_HEADER_TEXT),
            ("ALIGN", (0, 0), (-1, 0), "LEFT"),
        ]
        # Alternating row colors
        for r in range(1, len(wrapped)):
            bg = TABLE_ROW_ODD if r % 2 == 1 else TABLE_ROW_EVEN
            style_cmds.append(("BACKGROUND", (0, r), (-1, r), bg))
    table.setStyle(TableStyle(style_cmds))
    return table


# ─────────────────────────────────────────────────────────────────────────────
# Story content
# ─────────────────────────────────────────────────────────────────────────────
story = []

# === TOC PAGE ===============================================================
story.append(Paragraph("Table of Contents", toc_title_style))
story.append(HRFlowable(width=AVAILABLE_W, thickness=1.2, color=ACCENT,
                         spaceBefore=0, spaceAfter=14))
toc = TableOfContents()
toc.levelStyles = [toc_l0_style, toc_l1_style]
story.append(toc)
story.append(PageBreak())

# === CHAPTER 1 — EXECUTIVE SUMMARY =========================================
story.extend(add_h1("1. Executive Summary"))

story.append(Paragraph(
    "Health & Beyond is a web-based personal health record and community health platform "
    "designed for Sudanese patients and the doctors who care for them. The project is "
    "currently at an early working-prototype stage: a full-stack Next.js application has "
    "been built, seeded with Sudanese demo data, and verified end-to-end through automated "
    "QA. This proposal asks the supervisor to review the product scope, the development "
    "plan, and the technical design before further investment of time and resources.",
    body_style))

story.append(Paragraph(
    "The product lets a patient create an account in under a minute, see their medical "
    "history (past diagnoses, prescriptions, and the doctor who treated them), keep a "
    "personal calendar of upcoming appointments, and discover free community health "
    "events such as diabetes screening camps and vaccination drives near their city. "
    "Doctors get a parallel experience: a dashboard of disease-by-city trends, a fast "
    "record-entry form, and a QR-code scanner that pulls up a patient's full history "
    "from their printed health card. Every seeded doctor, patient, city, and phone "
    "number in the demo database is Sudanese — Khartoum, Omdurman, Bahri, Wad Madani, "
    "Port Sudan, Kassala, Nyala, El Obeid, and Atbara — so the prototype already feels "
    "local rather than generic.",
    body_style))

story.append(Paragraph(
    "From a technical standpoint, the stack is intentionally conservative and "
    "deployment-friendly: Next.js 16 (Turbopack) on React 19, TypeScript throughout, "
    "Tailwind CSS 4 with shadcn/ui components, Prisma 6 over a single SQLite file, "
    "Zustand for client state, TanStack Query for server state, and JWT (HS256) "
    "for stateless authentication with bcrypt-hashed passwords. The whole project "
    "runs on any developer's laptop with a single <font name='DejaVuSans'>bun install</font> "
    "and <font name='DejaVuSans'>bun run dev</font>, with no external services to "
    "provision. The supervisor is asked at this stage to confirm whether the scope, "
    "the planned phases, and the architecture are aligned with the programme's "
    "expectations before the team proceeds to pilot deployment and the v1.0 release.",
    body_style))

# === CHAPTER 2 — PROJECT OVERVIEW ===========================================
story.extend(add_h1("2. Project Overview"))

story.extend(add_h2("2.1 Product Description"))
story.append(Paragraph(
    "Health & Beyond is a responsive web application that gives a single person — "
    "whether a patient managing a chronic condition or a doctor treating dozens of "
    "patients a week — a single place to record, retrieve, and reason about medical "
    "encounters. The web edition is intentionally browser-first: it runs on any "
    "modern device, requires no app-store install, and works equally well on a "
    "clinic desktop, a doctor's personal laptop, or a patient's smartphone. The "
    "frontend is a single-page application built on a custom hash router so the "
    "URL is shareable; the backend is a set of Next.js API routes that read and "
    "write to a local SQLite database through Prisma. The result is a system a "
    "single developer can run, debug, and demo without any cloud resources.",
    body_style))

story.extend(add_h2("2.2 Target Users"))
story.append(Paragraph(
    "The platform is designed for two primary user roles. <b>Patients</b> are "
    "Sudanese adults aged roughly 18 to 65 who manage one or more ongoing conditions "
    "(diabetes, hypertension, asthma, anaemia) and who currently keep their medical "
    "history on paper slips that are easily lost between clinics. <b>Doctors</b> are "
    "registered practitioners across four or more specialisations — internal medicine, "
    "paediatrics, orthopaedics, and dermatology in the seed data — working at Sudanese "
    "hospitals such as Khartoum Teaching Hospital, Jaafar Ibn Oaf Pediatric Hospital, "
    "Soba University Hospital, and smaller private clinics. A tertiary user group, "
    "clinic staff and receptionists, is recognised in the data model but is served in "
    "this prototype through the doctor role with shared workflows.",
    body_style))

story.extend(add_h2("2.3 Problem Statement"))
story.append(Paragraph(
    "Today's patient experience in Sudan is fragmented across providers. A patient "
    "visiting three different clinics over a year carries three sets of paper "
    "prescriptions, none of which the next doctor sees. There is no patient-side "
    "history when seeing a new doctor, no central calendar of community health events "
    "such as free screening camps or vaccination drives, and no convenient way for a "
    "family member to view a parent's records when accompanying them to an appointment. "
    "Health & Beyond addresses these gaps directly: a single account holds the patient's "
    "full history, a public events listing aggregates community health activities, and "
    "the patient can choose to share access with a family member in a future iteration.",
    body_style))

story.extend(add_h2("2.4 Scope"))
story.append(Paragraph(
    "<b>In scope for the early stage</b>: a working web application with open "
    "self-registration for patients and doctors, bcrypt-hashed passwords with "
    "auto-login on registration, a landing page that prompts visitors to create an "
    "account, role-based dashboards, full patient record CRUD for doctors, read-only "
    "history for patients, QR-code patient identification cards, health-event listings, "
    "in-app notifications, disease-by-city statistics charts, and a complete Sudanese "
    "demo dataset (4 doctors, 12 patients, 44 records, 6 events, 7 notifications).",
    body_style))
story.append(Paragraph(
    "<b>Out of scope for the early stage</b>: native mobile applications, e-prescription "
    "legally-binding signatures, HL7 or FHIR interoperability with hospital information "
    "systems, real-time telemedicine video consultations, offline-first sync, multi-tenant "
    "deployment for multiple clinics, and integration with national health insurance. "
    "These items are deferred to later phases and noted in the Risk Register (§4.4).",
    body_style))

# === CHAPTER 3 — FEATURE LIST ===============================================
story.extend(add_h1("3. Feature List"))

story.append(Paragraph(
    "The features below are numbered F1 through F12 in approximate build order. "
    "Each is described in three sentences: what it does, who uses it, and the key "
    "implementation detail. Features F1–F10 are present in the current prototype; "
    "F11 and F12 are scaffolded and pending polish in the next phase.",
    body_style))

features = [
    ("F1", "Open self-registration (patients and doctors)",
     "A single registration form at <font name='DejaVuSans'>/register</font> accepts "
     "either a patient or a doctor payload. The role toggle changes which fields "
     "are required (patients supply blood group, DOB, and state; doctors supply "
     "qualification, specialisation, hospital, and years of experience). "
     "On success the API returns the same session shape as login so the client "
     "auto-signs the user in and lands them on the dashboard — no separate "
     "verification step is required."),
    ("F2", "Bcrypt password hashing with backward-compat fallback",
     "All seed and registered passwords are stored as <font name='DejaVuSans'>$2b$</font> "
     "bcrypt hashes via the <font name='DejaVuSans'>bcryptjs</font> package, which is "
     "pure JavaScript and therefore installs cleanly on Windows, macOS, and Linux "
     "without native compilation. A legacy branch in <font name='DejaVuSans'>verifyPassword</font> "
     "still accepts plain-text stored values, so an old database that has not been "
     "re-seeded keeps working until the next push. The fallback is removed in a "
     "future hardening phase once every row is bcrypt-hashed."),
    ("F3", "Landing page CTA for visitors",
     "Signed-out visitors land on a full-bleed marketing hero at "
     "<font name='DejaVuSans'>/</font> with a single primary call-to-action: "
     "<i>Create your account</i>. Signed-in users are redirected to "
     "<font name='DejaVuSans'>/dashboard</font> by the AppRouter guard, so the "
     "landing page is only shown to people who have not yet registered. The hero "
     "lists three feature pillars (For patients / For doctors / Private by default) "
     "and a secondary <i>I already have an account</i> button leads to the login form."),
    ("F4", "Role-based dashboard",
     "Doctors see aggregate statistics (patient count, doctor count, health-card "
     "issued count, upcoming event count) plus a disease-by-city bar chart and a "
     "quick-action panel for adding a record or scanning a QR. Patients see a "
     "personalised greeting, their next appointment, recent records, and an events "
     "feed near their city. The same route serves both roles; the React component "
     "branches on <font name='DejaVuSans'>user.role</font> from the Zustand auth store."),
    ("F5", "Patient records with city/state breakdown",
     "Doctors add records through a validated form (patient name, disease, "
     "description, prescription, city, state); the API auto-creates a patient if "
     "the name is new. Each record carries the doctor's name automatically and "
     "triggers an in-app notification to the patient. Records are listed in "
     "reverse-chronological order with full-text description visible inline and a "
     "dialog for the prescription details."),
    ("F6", "QR code scanning for patient identification",
     "Doctors can scan a patient's printed health card with the device camera. "
     "The scanner uses <font name='DejaVuSans'>@zxing/browser</font> and decodes "
     "the 12-digit patient ID, then routes to <font name='DejaVuSans'>/records/:patientId</font> "
     "with that ID. The patient can also display their own QR on the profile page "
     "for the doctor to scan."),
    ("F7", "Health events calendar",
     "A public events listing aggregates community health activities such as free "
     "diabetes screening camps, blood donation drives, vaccination days, and "
     "wellness workshops. Each event has a title, organiser, date, time, address, "
     "city, and a description. The seed data includes six Sudanese events across "
     "Khartoum, Omdurman, Bahri, and Port Sudan."),
    ("F8", "In-app notifications",
     "Each user has a notifications inbox (appointments, lab results, new records, "
     "system messages). Unread count appears as a badge in the navigation. The "
     "<font name='DejaVuSans'>/api/notifications/read</font> endpoint marks a "
     "notification as read. The seed data includes seven notifications seeded "
     "across one doctor and one patient so the inbox is not empty on first login."),
    ("F9", "Sudanese localization",
     "All seeded names are Sudanese (e.g. Dr. Mohamed Ahmed Al-Hassan, Ahmed Elsayed "
     "Ibrahim, Fatma Hassan Adam), all phone numbers are <font name='DejaVuSans'>+249</font> "
     "format, all cities are Sudanese (Khartoum, Omdurman, Bahri, Wad Madani, Port Sudan, "
     "Kassala, Nyala, El Obeid, Atbara), and all states match (Khartoum, Gezira, Red Sea, "
     "Kassala, South Darfur, North Kordofan, River Nile). The login page's demo "
     "accounts use Sudanese emails and the same localisation carries into every "
     "form's placeholder text."),
    ("F10", "Disease-by-city statistics charts",
     "The dashboard's <i>Most affected cities</i> panel is a Recharts bar chart "
     "computed from the <font name='DejaVuSans'>/api/stats/diseases</font> endpoint, "
     "which tallies records by city and by state. The chart updates live as new "
     "records are added. The same dataset feeds a donut chart for the top diseases."),
    ("F11", "Profile management",
     "Each user has a profile page showing name, email, role, contact details, "
     "and — for patients — their blood group, date of birth, city, state, and "
     "patient QR. Doctors see their qualification, specialisation, hospital, and "
     "years of experience. Editing is scaffolded but not yet wired to a "
     "<font name='DejaVuSans'>PATCH /api/me</font> endpoint."),
    ("F12", "JWT-based session with auto-logout",
     "Authentication is stateless: the server issues a JWT signed with HS256 "
     "via WebCrypto, the client stores it in Zustand with an "
     "<font name='DejaVuSans'>expiresAt</font> timestamp, and the AppRouter "
     "auto-logs the user out the moment the token expires. Every API request "
     "sends the token in the <font name='DejaVuSans'>Authorization: Bearer</font> "
     "header; the <font name='DejaVuSans'>getAuth</font> helper verifies it on "
     "the server."),
]

feature_data = [["ID", "Feature", "Description"]]
for fid, name, desc in features:
    feature_data.append([
        Paragraph(fid, table_cell_center),
        Paragraph(f"<b>{name}</b>", table_cell_style),
        Paragraph(desc, table_cell_style),
    ])
story.append(Spacer(1, 6))
story.append(make_table(feature_data, col_ratios=[0.07, 0.25, 0.68]))
story.append(Paragraph("Table 1 — Feature inventory (F1–F10 implemented; F11–F12 in progress)",
                       caption_style))

# === CHAPTER 4 — REQUIREMENTS ==============================================
story.extend(add_h1("4. Requirements"))

story.append(Paragraph(
    "This chapter presents the requirement specification across four groups: "
    "functional (what the system must do), non-functional (how well it must do it), "
    "technical (what it must be built on), and data (what it must store). Each "
    "requirement carries a stable ID so it can be referenced from later phases.",
    body_style))

story.extend(add_h2("4.1 Functional Requirements"))
fr_data = [
    ["ID", "Requirement", "Priority", "Status"],
    ["FR-1", "A visitor shall be able to create a patient or doctor account from the landing page", "Must", "Done"],
    ["FR-2", "A registered user shall be able to sign in with email and password", "Must", "Done"],
    ["FR-3", "A doctor shall be able to add a new patient record with disease, description, prescription, city, and state", "Must", "Done"],
    ["FR-4", "A patient shall be able to view their own medical history in reverse chronological order", "Must", "Done"],
    ["FR-5", "A doctor shall be able to scan a patient's QR health card to open their records", "Must", "Done"],
    ["FR-6", "Any signed-in user shall be able to browse community health events", "Must", "Done"],
    ["FR-7", "Any signed-in user shall receive in-app notifications for appointments, lab results, and new records", "Should", "Done"],
    ["FR-8", "The dashboard shall display disease-by-city statistics as a bar chart", "Should", "Done"],
    ["FR-9", "A user shall be automatically logged out when their session token expires", "Must", "Done"],
    ["FR-10", "A patient shall be able to view their own QR code on the profile page", "Should", "Done"],
    ["FR-11", "A user shall be able to edit their profile (name, phone, city)", "Could", "Planned"],
    ["FR-12", "A patient shall be able to share read access with a family member", "Could", "Deferred"],
]
story.append(Spacer(1, 4))
story.append(make_table(fr_data, col_ratios=[0.08, 0.62, 0.13, 0.17]))
story.append(Paragraph("Table 2 — Functional requirements (FR-1 to FR-12)", caption_style))

story.extend(add_h2("4.2 Non-Functional Requirements"))
nfr_data = [
    ["ID", "Category", "Requirement"],
    ["NFR-1", "Performance", "First contentful paint on the dashboard in under 2 seconds on a 4G connection"],
    ["NFR-2", "Security", "All passwords hashed with bcrypt (rounds ≥ 10); JWT signed with HS256"],
    ["NFR-3", "Usability", "All forms validated with inline error messages before submission"],
    ["NFR-4", "Accessibility", "Target WCAG 2.1 AA: keyboard-navigable, ARIA labels on icon-only buttons, contrast ≥ 4.5:1"],
    ["NFR-5", "Responsiveness", "Layout adapts from 320px (mobile) to 1920px (desktop) without horizontal scroll"],
    ["NFR-6", "i18n readiness", "All UI strings in English with no string concatenation; ready for translation extraction"],
    ["NFR-7", "Data integrity", "Email and patient ID unique at the database level (Prisma @unique constraints)"],
    ["NFR-8", "Audit", "Every API request logs method, path, status, and authenticated user ID"],
]
story.append(Spacer(1, 4))
story.append(make_table(nfr_data, col_ratios=[0.08, 0.20, 0.72]))
story.append(Paragraph("Table 3 — Non-functional requirements (NFR-1 to NFR-8)", caption_style))

story.extend(add_h2("4.3 Technical Requirements"))
tr_data = [
    ["ID", "Requirement"],
    ["TR-1", "Runtime: Node.js ≥ 20.9 (22 LTS recommended); Bun ≥ 1.2 optional but recommended"],
    ["TR-2", "Framework: Next.js 16 with Turbopack, React 19, TypeScript 5 (strict mode)"],
    ["TR-3", "Styling: Tailwind CSS 4 with shadcn/ui (Radix) component primitives"],
    ["TR-4", "Database: SQLite via Prisma 6 ORM; single file at db/custom.db"],
    ["TR-5", "Authentication: bcryptjs (≥ 3.0) for hashing; JWT HS256 via WebCrypto for sessions"],
    ["TR-6", "Validation: Zod 4 discriminated unions for register/login; every API route validates input"],
    ["TR-7", "Charts: Recharts 2 for SVG-based bar/donut charts in the dashboard"],
]
story.append(Spacer(1, 4))
story.append(make_table(tr_data, col_ratios=[0.08, 0.92]))
story.append(Paragraph("Table 4 — Technical requirements (TR-1 to TR-7)", caption_style))

story.extend(add_h2("4.4 Data Requirements"))
story.append(Paragraph(
    "The persistence layer is a single SQLite file containing four tables. The "
    "<b>User</b> table is role-discriminated (DOCTOR or PATIENT) with optional fields "
    "for each role: doctors carry qualification, specialisation, hospital, and "
    "years of experience; patients carry a 12-digit patient ID, blood group, "
    "date of birth, and a card-issued flag. The <b>PatientRecord</b> table stores "
    "the medical encounter (disease, description, prescription, city, state, "
    "doctor name, date). The <b>HealthEvent</b> table stores community events. "
    "The <b>Notification</b> table stores per-user inbox items. The schema lives "
    "in <font name='DejaVuSans'>prisma/schema.prisma</font> and is enforced by "
    "Prisma at the type level.",
    body_style))

dr_data = [
    ["ID", "Table", "Key fields", "Constraints"],
    ["DR-1", "User", "id, role, email, password, name, phone, city", "email @unique; patientId @unique"],
    ["DR-2", "PatientRecord", "patientId, disease, description, prescription, doctorName, date", "indexed on patientId"],
    ["DR-3", "HealthEvent", "title, organiser, date, time, address, city", "indexed on date DESC"],
    ["DR-4", "Notification", "userId, title, body, type, date, isRead", "indexed on (userId, isRead)"],
    ["DR-5", "Schema source", "prisma/schema.prisma", "re-generated via npx prisma generate"],
]
story.append(Spacer(1, 4))
story.append(make_table(dr_data, col_ratios=[0.08, 0.18, 0.50, 0.24]))
story.append(Paragraph("Table 5 — Data requirements (DR-1 to DR-5)", caption_style))

# === CHAPTER 5 — PLANNING & TIMELINE =======================================
story.extend(add_h1("5. Planning & Timeline"))

story.append(Paragraph(
    "The project is delivered in six phases. Phases 1–4 are complete in the current "
    "prototype; phase 5 (Hardening & QA) is in progress and is the natural point "
    "for the supervisor review. Phase 6 (Pilot Deployment) begins once the supervisor "
    "confirms the scope and design are aligned with the programme's expectations. "
    "The timeline below assumes a single developer working part-time; durations "
    "are indicative, not contractual.",
    body_style))

story.extend(add_h2("5.1 Phase Status Summary"))
ps_data = [
    ["Phase", "Objective", "Status"],
    ["1. Foundation", "Next.js + Prisma + SQLite scaffold, custom hash router, auth store", "Done"],
    ["2. Auth & Registration", "Login, register, bcrypt hashing, JWT issue/verify", "Done"],
    ["3. Landing & Onboarding", "Public landing page, /register route, full-bleed layout", "Done"],
    ["4. Sudanese Localization", "Replace all seed names, cities, phones, events with Sudanese data", "Done"],
    ["5. Hardening & QA", "24-point QA suite, accessibility pass, security review, performance budget", "In progress"],
    ["6. Pilot Deployment", "Deploy to a public preview URL, run with one clinic, collect feedback", "Planned"],
]
story.append(Spacer(1, 4))
story.append(make_table(ps_data, col_ratios=[0.22, 0.55, 0.23]))
story.append(Paragraph("Table 6 — Phase status summary", caption_style))

story.extend(add_h2("5.2 Phase Detail"))
pd_data = [
    ["#", "Key deliverables", "Status", "Target"],
    ["1", "Repo scaffold, schema, seed, demo login", "Done", "Oct 2026"],
    ["2", "POST /api/auth/register, useRegister hook, RegisterPage UI", "Done", "Nov 2026"],
    ["3", "LandingPage + / + fullBleed route + AppRouter guard", "Done", "Nov 2026"],
    ["4", "Sudanese seed (4 doctors, 12 patients, 44 records)", "Done", "Nov 2026"],
    ["5", "QA suite, accessibility audit, security review", "In progress", "Dec 2026"],
    ["6", "Public preview URL, pilot with Khartoum clinic", "Planned", "Jan 2027"],
]
story.append(Spacer(1, 4))
story.append(make_table(pd_data, col_ratios=[0.06, 0.51, 0.18, 0.25]))
story.append(Paragraph("Table 7 — Phase detail with deliverables and target dates", caption_style))

story.extend(add_h2("5.3 Milestones"))
ms_data = [
    ["Milestone", "Description", "Target"],
    ["M1", "Working prototype with login + dashboard", "Oct 2026"],
    ["M2", "Sudanese seed data verified end-to-end via QA suite", "Nov 2026"],
    ["M3", "Supervisor review (this proposal)", "Nov 2026"],
    ["M4", "Pilot with one clinic (5 doctors, 20 patients)", "Jan 2027"],
    ["M5", "v1.0 public release with deployment guide", "Mar 2027"],
]
story.append(Spacer(1, 4))
story.append(make_table(ms_data, col_ratios=[0.13, 0.62, 0.25]))
story.append(Paragraph("Table 8 — Milestones (M1 to M5)", caption_style))

story.extend(add_h2("5.4 Risk Register"))
story.append(Paragraph(
    "The risks below are the five most material risks at this stage. Each is rated "
    "for likelihood and impact on a Low/Medium/High scale and paired with a "
    "concrete mitigation that is already in place or planned for the next phase.",
    body_style))

risk_data = [
    ["Risk", "Likelihood", "Impact", "Mitigation"],
    ["Offline-first gap: prototype requires network to load", "Medium", "Medium",
     "Phase 6 will add a service worker and IndexedDB cache for the patient's own records"],
    ["Single-DB demo: SQLite does not scale beyond ~100 concurrent writers", "Low", "Low",
     "Demo is single-user by design; production deployment will switch to PostgreSQL via Prisma's datasource"],
    ["Simple JWT auth: no refresh-token rotation, no rate limiting", "Medium", "Medium",
     "Phase 5 adds rate limiting on /api/auth/*; refresh tokens planned for v1.0"],
    ["Seed data fidelity: Sudanese names are realistic but synthetic", "Low", "Low",
     "Phase 6 pilot replaces seed with real clinic data via the Add Record form"],
    ["Browser compatibility: depends on modern Chromium/Firefox/Safari", "Low", "Medium",
     "Documented in SETUP-LOCAL.md; CI matrix will test against Chrome, Firefox, Safari"],
]
story.append(Spacer(1, 4))
story.append(make_table(risk_data, col_ratios=[0.34, 0.13, 0.13, 0.40]))
story.append(Paragraph("Table 9 — Risk register", caption_style))

# === CHAPTER 6 — DESIGN & ARCHITECTURE =====================================
story.extend(add_h1("6. Design & Architecture"))

story.extend(add_h2("6.1 System Architecture"))
story.append(Paragraph(
    "The system is a textbook three-tier web application. The <b>presentation tier</b> "
    "is the user's browser running a React 19 single-page application. State lives in "
    "two stores: a Zustand store for the authenticated session (token, user, expiry) "
    "and a TanStack Query cache for server data (records, events, notifications). "
    "Routing is handled by a custom hash-based router implemented in "
    "<font name='DejaVuSans'>src/core/router</font>, which keeps URLs shareable and "
    "lets the app run from any static host without server-side routing.",
    body_style))
story.append(Paragraph(
    "The <b>application tier</b> is Next.js 16 running on Turbopack. It serves both "
    "server-rendered pages and JSON API routes from the same codebase. Every API "
    "route in <font name='DejaVuSans'>src/app/api/*</font> is small, focused, and "
    "validated with a Zod schema. The <b>data tier</b> is a single SQLite file at "
    "<font name='DejaVuSans'>db/custom.db</font>, accessed through Prisma 6. The "
    "schema is defined in <font name='DejaVuSans'>prisma/schema.prisma</font> and "
    "the database is lazily seeded on the first API request after a fresh push. "
    "The architectural diagram in Figure 1 summarises these relationships.",
    body_style))

# Architecture diagram
story.append(Spacer(1, 8))
arch_img_path = "/home/z/my-project/scripts/architecture.png"
from PIL import Image as PILImage
pil = PILImage.open(arch_img_path)
orig_w, orig_h = pil.size
ratio = min(AVAILABLE_W / orig_w, (PAGE_H * 0.35) / orig_h)
arch_img = Image(arch_img_path, width=orig_w * ratio, height=orig_h * ratio)
story.append(arch_img)
story.append(Paragraph("Figure 1 — Three-tier architecture: Browser → Next.js App Router → Prisma → SQLite",
                       caption_style))

story.extend(add_h2("6.2 Data Model"))
story.append(Paragraph(
    "Four tables constitute the persistence layer. The <b>User</b> table is "
    "role-discriminated: a <font name='DejaVuSans'>role</font> column holds either "
    "<font name='DejaVuSans'>DOCTOR</font> or <font name='DejaVuSans'>PATIENT</font>, "
    "and optional fields (qualification, specialisation, hospital, yearsExperience "
    "for doctors; patientId, bloodGroup, dob, cardIssued for patients) are populated "
    "based on role. The <font name='DejaVuSans'>email</font> and "
    "<font name='DejaVuSans'>patientId</font> columns are marked "
    "<font name='DejaVuSans'>@unique</font> at the Prisma level so duplicate registrations "
    "are rejected by the database, not just by application code.",
    body_style))
story.append(Paragraph(
    "The <b>PatientRecord</b> table references the patient by their 12-digit patientId "
    "(not by the User.id), which means a record's ownership survives a user account "
    "being re-created. The <b>HealthEvent</b> table is independent of any user; events "
    "are public once seeded. The <b>Notification</b> table is keyed on the user's id "
    "and carries a type discriminator (appointment, record, event, system) for future "
    "filtering. The full schema is regenerable from "
    "<font name='DejaVuSans'>prisma/schema.prisma</font> with "
    "<font name='DejaVuSans'>npx prisma db push</font>.",
    body_style))

story.extend(add_h2("6.3 Route Map"))
rm_data = [
    ["Route", "Access", "Purpose"],
    ["/", "Public, full-bleed", "Landing page with CTA to register or sign in"],
    ["/login", "Public", "Sign-in form with role toggle and demo account fill"],
    ["/register", "Public", "Open registration for patients and doctors"],
    ["/dashboard", "Authenticated", "Role-based dashboard (doctor or patient view)"],
    ["/records", "Authenticated", "Patient records (own history for patients, all for doctors)"],
    ["/records/new", "Doctor only", "Add a new patient record"],
    ["/scan", "Doctor only", "QR scanner that opens a patient's records by ID"],
    ["/notifications", "Authenticated", "Per-user notification inbox"],
    ["/events/:id", "Authenticated", "Single health-event detail page"],
    ["/profile", "Authenticated", "User profile with editable fields (planned)"],
]
story.append(Spacer(1, 4))
story.append(make_table(rm_data, col_ratios=[0.20, 0.25, 0.55]))
story.append(Paragraph("Table 10 — Route map (10 routes defined in src/core/router/routes.tsx)",
                       caption_style))

story.extend(add_h2("6.4 Security Model"))
story.append(Paragraph(
    "Authentication is stateless and built around two pieces: password hashing and "
    "JWT sessions. <b>Password hashing</b> uses <font name='DejaVuSans'>bcryptjs</font> "
    "with 10 rounds; the seed step hashes every doctor and patient password before "
    "writing to the database, so no plaintext is ever stored. A legacy branch in "
    "<font name='DejaVuSans'>verifyPassword</font> still accepts plain-text stored "
    "values via a constant-time compare, so an old database that has not been "
    "re-seeded keeps working until the next <font name='DejaVuSans'>prisma db push</font>.",
    body_style))
story.append(Paragraph(
    "<b>JWT sessions</b> are issued by <font name='DejaVuSans'>issueToken</font> using "
    "WebCrypto's HMAC-SHA256. The token carries the user's id, role, and name as claims, "
    "plus an issued-at and expiry timestamp (one hour). The client stores the token and "
    "expiry in the Zustand auth store, sends it in the "
    "<font name='DejaVuSans'>Authorization: Bearer</font> header on every API call, and "
    "the <font name='DejaVuSans'>getAuth(req)</font> server helper verifies the signature "
    "and reads the claims. The AppRouter watches the expiry timestamp and auto-logs the "
    "user out the moment the token expires, redirecting them to /login with the original "
    "path preserved as the <i>intended</i> destination so they return to where they were.",
    body_style))
story.append(Paragraph(
    "<b>Input validation</b> is enforced by Zod schemas at the boundary of every API "
    "route. The register endpoint uses a discriminated union on the "
    "<font name='DejaVuSans'>role</font> field, so a patient payload and a doctor payload "
    "are validated by different schemas within the same handler. The login endpoint "
    "validates role, email, and password. Records, events, and notifications each have "
    "their own request-shaped schemas. Validation failures return a 400 with a "
    "<font name='DejaVuSans'>VALIDATION</font> code and a human-readable message; the "
    "client surfaces the message inline under the offending field.",
    body_style))

# Build
output_path = "/home/z/my-project/scripts/body.pdf"
doc = TocDocTemplate(
    output_path,
    pagesize=A4,
    leftMargin=LEFT_MARGIN,
    rightMargin=RIGHT_MARGIN,
    topMargin=TOP_MARGIN,
    bottomMargin=BOTTOM_MARGIN,
    title="Health & Beyond — Early-Stage Project Proposal",
    author="Health & Beyond",
    creator="Z.ai",
    subject="Early-stage project proposal for the Health & Beyond Web Edition platform",
)
doc.multiBuild(story, onFirstPage=draw_header_footer, onLaterPages=draw_header_footer)
print(f"body PDF built: {output_path}")
