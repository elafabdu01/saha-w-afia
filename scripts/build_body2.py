"""Generate the صحة و عافية (Health & Beyond) early version proposal body PDF.

Body = TOC + 5 sections from the uploaded Health-Beyond-Proposal.pdf:
  1. Project Overview, 2. Objectives, 3. Technology Stack,
  4. Key Features, 5. Current Status & Next Steps.
Cover (Arabic project name + 5 student names) is rendered separately via
Playwright and merged in merge step.

Output: scripts/body.pdf
"""
import hashlib
import sys
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import registerFontFamily
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    CondPageBreak,
    HRFlowable,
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
SECTION_BG    = colors.HexColor("#f5f8fb")
CARD_BG       = colors.HexColor("#edf2f9")
TABLE_STRIPE  = colors.HexColor("#eef3fa")
HEADER_FILL   = colors.HexColor("#1e3a5f")
BORDER        = colors.HexColor("#c0d0e2")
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

h1_style = ParagraphStyle(
    name="H1", fontName=HEAD_FONT, fontSize=18, leading=24,
    textColor=HEADER_FILL, alignment=TA_LEFT, spaceBefore=18, spaceAfter=10,
)
body_style = ParagraphStyle(
    name="Body", fontName=BODY_FONT, fontSize=10.5, leading=16,
    textColor=TEXT_PRIMARY, alignment=TA_JUSTIFY, spaceBefore=0, spaceAfter=8,
)
bullet_style = ParagraphStyle(
    name="Bullet", fontName=BODY_FONT, fontSize=10.5, leading=15,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT,
    leftIndent=18, bulletIndent=4, spaceBefore=2, spaceAfter=2,
)
caption_style = ParagraphStyle(
    name="Caption", fontName="FreeSerif-Italic", fontSize=9, leading=12,
    textColor=TEXT_MUTED, alignment=TA_CENTER, spaceBefore=4, spaceAfter=10,
)
toc_title_style = ParagraphStyle(
    name="TocTitle", fontName=HEAD_FONT, fontSize=20, leading=26,
    textColor=HEADER_FILL, alignment=TA_LEFT, spaceAfter=18,
)
toc_l0_style = ParagraphStyle(
    name="TOCL0", fontName=HEAD_FONT, fontSize=11.5, leading=18,
    textColor=TEXT_PRIMARY, leftIndent=4,
)
table_header_style = ParagraphStyle(
    name="TblHeader", fontName=HEAD_FONT, fontSize=10, leading=13,
    textColor=colors.white, alignment=TA_LEFT,
)
table_cell_style = ParagraphStyle(
    name="TblCell", fontName=BODY_FONT, fontSize=9.5, leading=13,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT,
)
stat_num_style = ParagraphStyle(
    name="StatNum", fontName=HEAD_FONT, fontSize=16, leading=20,
    textColor=ACCENT, alignment=TA_CENTER,
)
stat_label_style = ParagraphStyle(
    name="StatLabel", fontName=BODY_FONT, fontSize=8.5, leading=11,
    textColor=TEXT_MUTED, alignment=TA_CENTER,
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
    key = "h_" + hashlib.md5(text.encode()).hexdigest()[:8]
    p = Paragraph(f'<a name="{key}"/>{text}', style)
    p.bookmark_name = key
    p.bookmark_level = level
    p.bookmark_text = text
    p.bookmark_key = key
    return p


H1_ORPHAN_THRESHOLD = (PAGE_H - TOP_MARGIN - BOTTOM_MARGIN) * 0.15


def add_h1(text):
    return [
        CondPageBreak(H1_ORPHAN_THRESHOLD),
        add_heading(text, h1_style, level=0),
        HRFlowable(width=AVAILABLE_W, thickness=1.2, color=ACCENT,
                   spaceBefore=2, spaceAfter=10),
    ]


# ─── Header / footer ─────────────────────────────────────────────────────────
def draw_header_footer(canvas, doc):
    canvas.saveState()
    canvas.setFont(BODY_FONT, 8)
    canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(LEFT_MARGIN, PAGE_H - 0.55 * inch,
                      "Health & Beyond — Early Version Proposal")
    canvas.setStrokeColor(BORDER)
    canvas.setLineWidth(0.5)
    canvas.line(LEFT_MARGIN, PAGE_H - 0.62 * inch,
                PAGE_W - RIGHT_MARGIN, PAGE_H - 0.62 * inch)
    canvas.line(LEFT_MARGIN, 0.6 * inch, PAGE_W - RIGHT_MARGIN, 0.6 * inch)
    canvas.setFont(BODY_FONT, 8)
    canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(LEFT_MARGIN, 0.42 * inch,
                      "Sudan University of Science and Technology · 16 November 2026")
    canvas.drawRightString(PAGE_W - RIGHT_MARGIN, 0.42 * inch, f"{doc.page}")
    canvas.restoreState()


# ─── Table builder ──────────────────────────────────────────────────────────
def make_table(data, col_ratios, header_row=True):
    col_widths = [r * AVAILABLE_W for r in col_ratios]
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
    table = Table(wrapped, colWidths=col_widths, hAlign="CENTER",
                  repeatRows=1 if header_row else 0)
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
        ]
        for r in range(1, len(wrapped)):
            bg = TABLE_ROW_ODD if r % 2 == 1 else TABLE_ROW_EVEN
            style_cmds.append(("BACKGROUND", (0, r), (-1, r), bg))
    table.setStyle(TableStyle(style_cmds))
    return table


# ─────────────────────────────────────────────────────────────────────────────
# Story
# ─────────────────────────────────────────────────────────────────────────────
story = []

# === TOC PAGE ===============================================================
story.append(Paragraph("Table of Contents", toc_title_style))
story.append(HRFlowable(width=AVAILABLE_W, thickness=1.2, color=ACCENT,
                        spaceBefore=0, spaceAfter=14))
toc = TableOfContents()
toc.levelStyles = [toc_l0_style]
story.append(toc)
story.append(PageBreak())

# === 1. PROJECT OVERVIEW ====================================================
story.extend(add_h1("1. Project Overview"))

story.append(Paragraph(
    "Health & Beyond is a full-stack web application that gives patients and "
    "doctors a single, secure place to manage medical information. Patients keep "
    "a digital health profile and a complete history of their medical records, "
    "while doctors can look up a patient (by ID or by scanning a QR code), "
    "review prior history and add new records — removing the dependence on "
    "paper files that are easily lost or unavailable between clinics. The "
    "platform also publishes community health events and sends in-app "
    "notifications.",
    body_style))

story.append(Paragraph(
    "The early version is localised for Sudan, with Sudanese cities, states and "
    "phone formats and a pre-loaded demo dataset summarised below.",
    body_style))

# Stat strip (from the proposal's own numbers)
stat_data = [[
    [Paragraph("4", stat_num_style), Paragraph("doctors", stat_label_style)],
    [Paragraph("12", stat_num_style), Paragraph("patients", stat_label_style)],
    [Paragraph("44", stat_num_style), Paragraph("medical records", stat_label_style)],
    [Paragraph("6", stat_num_style), Paragraph("health events", stat_label_style)],
]]
stat_tbl = Table(stat_data, colWidths=[AVAILABLE_W / 4.0] * 4, hAlign="CENTER")
stat_tbl.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ("TOPPADDING", (0, 0), (-1, -1), 10),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
    ("LEFTPADDING", (0, 0), (-1, -1), 6),
    ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ("BACKGROUND", (0, 0), (-1, -1), SECTION_BG),
    ("BOX", (0, 0), (-1, -1), 0.5, BORDER),
    ("LINEBEFORE", (1, 0), (-1, 0), 0.5, BORDER),
]))
story.append(Spacer(1, 6))
story.append(stat_tbl)
story.append(Paragraph("Pre-loaded Sudanese demo dataset shipped with the early version",
                       caption_style))

# === 2. OBJECTIVES ==========================================================
story.extend(add_h1("2. Objectives"))

story.append(Paragraph(
    "The early version is guided by four objectives, each of which is already "
    "demonstrable in the current build:",
    body_style))

objectives = [
    "Centralise patient records and make them accessible to authorised doctors "
    "in seconds.",
    "Support open self-registration for two roles (patient, doctor) with secure "
    "authentication.",
    "Provide health statistics (disease distribution) and downloadable records "
    "for decision-making.",
    "Deliver a responsive, fast interface that works on any device with a browser.",
]
for ob in objectives:
    story.append(Paragraph(ob, bullet_style, bulletText="•"))

story.append(Spacer(1, 4))

# === 3. TECHNOLOGY STACK ====================================================
story.extend(add_h1("3. Technology Stack"))

story.append(Paragraph(
    "The platform is built on a modern, fully typed JavaScript stack. The "
    "frontend and backend share one Next.js codebase, which keeps the project "
    "small enough for a student team to run and debug locally while still "
    "mirroring production-grade patterns.",
    body_style))

ts_data = [
    ["Layer", "Technologies"],
    ["Frontend",
     "Next.js 16 (Turbopack), React 19, TypeScript, Tailwind CSS 4, "
     "shadcn/ui (Radix), Framer Motion"],
    ["State & data",
     "Zustand (client state), TanStack Query (API caching), TanStack Table, "
     "React Hook Form + Zod (validation)"],
    ["Backend",
     "Next.js API routes (REST): auth, me, records, patients, events, "
     "notifications, stats"],
    ["Database",
     "SQLite with Prisma 6 ORM — models: User, PatientRecord, HealthEvent, "
     "Notification"],
    ["Security",
     "bcrypt password hashing (bcryptjs), session handling, role-based access "
     "(Doctor / Patient)"],
    ["Utilities",
     "ZXing (QR scanning), qrcode.react (QR health card), Recharts (charts), "
     "jsPDF + autotable and PapaParse (PDF/CSV export)"],
]
story.append(Spacer(1, 4))
story.append(make_table(ts_data, col_ratios=[0.18, 0.82]))
story.append(Paragraph("Table 1 — Technology stack by layer", caption_style))

# === 4. KEY FEATURES ========================================================
story.extend(add_h1("4. Key Features"))

story.append(Paragraph(
    "Eight feature groups make up the early version. Together they cover the "
    "full journey of both roles: joining the platform, day-to-day use by "
    "patients and doctors, and the supporting community features.",
    body_style))

kf_data = [
    ["Feature", "What it does"],
    ["Account & roles",
     "Patient and doctor self-registration, secure login, landing page for visitors"],
    ["Dashboard",
     "Role-based overview with summary statistics and disease charts"],
    ["Medical records",
     "Doctors add records (diagnosis, description, prescription, location); "
     "patients view full history"],
    ["QR scan",
     "Doctors scan a patient's QR health card to open the profile instantly"],
    ["History & export",
     "Searchable, sortable record tables with PDF / CSV export"],
    ["Health events",
     "Browse upcoming community health events with organiser, time and address"],
    ["Notifications",
     "In-app alerts with read / unread tracking"],
    ["Profile",
     "Personal and professional details, blood group, health card"],
]
story.append(Spacer(1, 4))
story.append(make_table(kf_data, col_ratios=[0.22, 0.78]))
story.append(Paragraph("Table 2 — Key features of the early version", caption_style))

# === 5. CURRENT STATUS & NEXT STEPS =========================================
story.extend(add_h1("5. Current Status & Next Steps"))

story.append(Paragraph(
    "<b>Status.</b> The current build is a working early version with full "
    "authentication, role-based dashboards, records, events, notifications and "
    "a pre-seeded database. It runs locally with "
    "<font name='DejaVuSans'>npm install</font> followed by "
    "<font name='DejaVuSans'>npx next dev</font>, and every feature listed in "
    "Section 4 is usable end-to-end against the Sudanese demo dataset.",
    body_style))

next_steps = [
    "Arabic / RTL language support, so the interface can be used in Arabic as "
    "naturally as in English.",
    "Migration from SQLite to PostgreSQL for production-scale concurrency and "
    "hosting.",
    "Finer-grained access control and audit logs for clinical accountability.",
    "Automated testing across the API routes and critical user journeys.",
    "Cloud deployment with a public preview URL for supervisor and pilot use.",
]
# Keep intro + all 5 bullets together so the list never splits across pages
# (total height ~180pt, well under the 40%-page KeepTogether cap).
next_steps_block = [Paragraph(
    "<b>Next steps.</b> Five workstreams are planned to take the early version "
    "toward a production release:",
    body_style)]
for ns in next_steps:
    next_steps_block.append(Paragraph(ns, bullet_style, bulletText="•"))
story.append(KeepTogether(next_steps_block))

# Build
output_path = "/home/z/my-project/scripts/body.pdf"
doc = TocDocTemplate(
    output_path,
    pagesize=A4,
    leftMargin=LEFT_MARGIN,
    rightMargin=RIGHT_MARGIN,
    topMargin=TOP_MARGIN,
    bottomMargin=BOTTOM_MARGIN,
    title="صحة و عافية (Health & Beyond) — Early Version Proposal",
    author="Amjad and team",
    creator="Z.ai",
    subject="Early version proposal for the Health & Beyond web-based digital health records platform",
)
doc.multiBuild(story, onFirstPage=draw_header_footer, onLaterPages=draw_header_footer)
print(f"body PDF built: {output_path}")
