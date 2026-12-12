#!/usr/bin/env python3
"""Build the Saha w Afia board-defense preparation pack (body PDF, ReportLab).

Report route per pdf skill brief. TOC gate: YES -> TocDocTemplate + multiBuild.
Palette: Template 07 "Crystal Blue" fixed body palette (documented exception
in typesetting/cover.md - cover and body share one blue hue family, palette is
NOT auto-generated for this template).
"""
import hashlib
import os
import sys

PDF_SKILL_DIR = "/home/z/my-project/skills/pdf"
_scripts = os.path.join(PDF_SKILL_DIR, "scripts")
if _scripts not in sys.path:
    sys.path.insert(0, _scripts)

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import registerFontFamily
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (CondPageBreak, HRFlowable, KeepTogether,
                                PageBreak, Paragraph, SimpleDocTemplate,
                                Spacer, Table, TableStyle)
from reportlab.platypus.tableofcontents import TableOfContents

# ---------------------------------------------------------------- fonts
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
registerFontFamily("DejaVuSans", normal="DejaVuSans", bold="DejaVuSans")

from pdf import install_font_fallback  # noqa: E402
install_font_fallback()

# ------------------------------------------------- palette (Template 07 body)
PAGE_BG = colors.HexColor("#f5f8fc")       # XL tier
SECTION_BG = colors.HexColor("#edf2f9")    # XL tier
CARD_BG = colors.HexColor("#e4ecf5")       # L tier
TABLE_STRIPE = colors.HexColor("#eef3fa")  # L tier
HEADER_FILL = colors.HexColor("#1a4a7a")   # M tier - table headers, H2
BORDER = colors.HexColor("#c0d0e2")        # S tier
ACCENT = colors.HexColor("#2d7ab3")        # XS tier
TEXT_PRIMARY = colors.HexColor("#142840")
TEXT_MUTED = colors.HexColor("#5a7a96")

# ---------------------------------------------------------------- layout
MARGIN = 62
TOP_M, BOT_M = 74, 64
PAGE_W, PAGE_H = A4
AVAIL_W = PAGE_W - 2 * MARGIN
AVAIL_H = PAGE_H - TOP_M - BOT_M
DOC_TITLE = "Saha w Afia - Board Defense Preparation Pack"

# ---------------------------------------------------------------- styles
S = {}
S["body"] = ParagraphStyle("body", fontName="FreeSerif", fontSize=10.5, leading=16.5,
                           alignment=TA_JUSTIFY, textColor=TEXT_PRIMARY, spaceAfter=8)
S["body_l"] = ParagraphStyle("body_l", parent=S["body"], alignment=TA_LEFT)
S["h1"] = ParagraphStyle("h1", fontName="FreeSerif", fontSize=21, leading=26,
                         textColor=TEXT_PRIMARY, spaceBefore=0, spaceAfter=2)
S["h2"] = ParagraphStyle("h2", fontName="FreeSerif", fontSize=14.5, leading=19,
                         textColor=HEADER_FILL, spaceBefore=16, spaceAfter=7)
S["h3"] = ParagraphStyle("h3", fontName="FreeSerif", fontSize=11.5, leading=15.5,
                         textColor=TEXT_PRIMARY, spaceBefore=13, spaceAfter=4)
S["why"] = ParagraphStyle("why", fontName="FreeSerif", fontSize=9, leading=12.5,
                          textColor=TEXT_MUTED, leftIndent=0, spaceAfter=5)
S["why_lbl"] = ParagraphStyle("why_lbl", parent=S["why"], fontName="FreeSerif-Italic")
S["backup"] = ParagraphStyle("backup", fontName="FreeSerif", fontSize=9, leading=13,
                             textColor=TEXT_MUTED, leftIndent=14, spaceAfter=2)
S["cell"] = ParagraphStyle("cell", fontName="FreeSerif", fontSize=9, leading=12.5,
                           textColor=TEXT_PRIMARY, alignment=TA_LEFT)
S["cell_b"] = ParagraphStyle("cell_b", parent=S["cell"], fontName="FreeSerif")
S["cell_c"] = ParagraphStyle("cell_c", parent=S["cell"], alignment=TA_CENTER)
S["th"] = ParagraphStyle("th", fontName="FreeSerif", fontSize=9.5, leading=12.5,
                         textColor=colors.white, alignment=TA_LEFT)
S["th_c"] = ParagraphStyle("th_c", parent=S["th"], alignment=TA_CENTER)
S["caption"] = ParagraphStyle("caption", fontName="FreeSerif", fontSize=8.5, leading=11.5,
                              textColor=TEXT_MUTED, alignment=TA_CENTER,
                              spaceBefore=3, spaceAfter=6)
S["stat_big"] = ParagraphStyle("stat_big", fontName="FreeSerif", fontSize=19, leading=23,
                               textColor=ACCENT, alignment=TA_CENTER)
S["stat_lbl"] = ParagraphStyle("stat_lbl", fontName="FreeSerif", fontSize=8.5, leading=11,
                               textColor=TEXT_MUTED, alignment=TA_CENTER)
S["toc0"] = ParagraphStyle("toc0", fontName="FreeSerif", fontSize=11.5, leading=20,
                           textColor=TEXT_PRIMARY, leftIndent=6)
S["toc_title"] = ParagraphStyle("toc_title", fontName="FreeSerif", fontSize=21, leading=26,
                                textColor=TEXT_PRIMARY, spaceAfter=14)


# ---------------------------------------------------------------- doc class
class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if hasattr(flowable, "bookmark_name"):
            level = getattr(flowable, "bookmark_level", 0)
            text = getattr(flowable, "bookmark_text", "")
            key = getattr(flowable, "bookmark_key", "")
            # TOC must show the DISPLAYED page number (body pages are
            # numbered from 1 after the roman-numbered front matter).
            self.notify("TOCEntry", (level, text, self.page - _TOC_PAGES, key))


def on_page(canvas, doc):
    canvas.saveState()
    # page background (Template 07 XL tier, painted under content)
    canvas.setFillColor(PAGE_BG)
    canvas.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    # header
    canvas.setFont("FreeSerif", 7.5)
    canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(MARGIN, PAGE_H - 42, DOC_TITLE)
    canvas.setStrokeColor(ACCENT)
    canvas.setLineWidth(1.2)
    canvas.line(MARGIN, PAGE_H - 50, PAGE_W - MARGIN, PAGE_H - 50)
    # footer
    canvas.setStrokeColor(BORDER)
    canvas.setLineWidth(0.5)
    canvas.line(MARGIN, 44, PAGE_W - MARGIN, 44)
    canvas.setFont("FreeSerif", 7.5)
    canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(MARGIN, 32, "Health & Beyond · Final-Year Project")
    roman = {1: "i", 2: "ii", 3: "iii"}
    if doc.page <= _TOC_PAGES:
        num = roman.get(doc.page, str(doc.page))
    else:
        num = str(doc.page - _TOC_PAGES)
    canvas.drawRightString(PAGE_W - MARGIN, 32, num)
    canvas.restoreState()


_TOC_PAGES = 1  # verified after first build (TOC holds 6 entries -> 1 page)


# ---------------------------------------------------------------- helpers
def P(text, style="body"):
    return Paragraph(text, S[style])


def add_heading(text, style, level=0):
    key = "h_%s" % hashlib.md5(text.encode()).hexdigest()[:8]
    p = Paragraph('<a name="%s"/><b>%s</b>' % (key, text), S[style])
    p.bookmark_name = key
    p.bookmark_level = level
    p.bookmark_text = text
    p.bookmark_key = key
    return p


def h1_block(num, title, first_flowables):
    """Chapter heading: conditional break + numbered title + accent rule."""
    head = add_heading("%d. %s" % (num, title), "h1", level=0)
    rule = HRFlowable(width="100%", color=ACCENT, thickness=1.2,
                      spaceBefore=4, spaceAfter=12)
    return [CondPageBreak(AVAIL_H * 0.25),
            KeepTogether([head, rule] + first_flowables)]


def safe_keep(elements):
    max_h = PAGE_H * 0.4
    total = 0
    for el in elements:
        w, h = el.wrap(AVAIL_W, PAGE_H)
        total += h
    if total <= max_h:
        return [KeepTogether(elements)]
    if len(elements) >= 2:
        return [KeepTogether(elements[:2])] + list(elements[2:])
    return list(elements)


def h2(text):
    return Paragraph("<b>%s</b>" % text, S["h2"])


def h3(text):
    return Paragraph("<b>%s</b>" % text, S["h3"])


def why(text):
    return Paragraph('<font color="#5a7a96"><i>Why they ask: %s</i></font>' % text, S["why"])


def mono(path):
    return '<font name="DejaVuSans" size="8">%s</font>' % path


def backup(text):
    return Paragraph('<b><font color="#2d7ab3">Backup -</font></b> %s' % text, S["backup"])


def qa(number, question, why_text, answer_paras, backup_text):
    """One question block: heading + why + answer paragraphs + backup line.

    The heading and why-line exist ONLY inside the KeepTogether block -
    adding them to the story as well would render them twice.
    """
    head = h3("Q%d - %s" % (number, question))
    why_p = why(why_text)
    paras = [P(t) for t in answer_paras]
    out = safe_keep([head, why_p, paras[0]])
    out.extend(paras[1:])
    out.append(backup(backup_text))
    out.append(Spacer(1, 4))
    return out


def make_table(header, rows, ratios, style_extra=None, header_center=False):
    th = S["th_c"] if header_center else S["th"]
    data = [[Paragraph("<b>%s</b>" % c, th) for c in header]]
    for r in rows:
        data.append([c if isinstance(c, Paragraph) else Paragraph(c, S["cell"]) for c in r])
    widths = [x * AVAIL_W for x in ratios]
    assert abs(sum(widths) - AVAIL_W) < 1.0, "table width mismatch"
    t = Table(data, colWidths=widths, hAlign="CENTER", repeatRows=1)
    cmds = [
        ("BACKGROUND", (0, 0), (-1, 0), HEADER_FILL),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.5, BORDER),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    for i in range(1, len(data)):
        cmds.append(("BACKGROUND", (0, i), (-1, i),
                     TABLE_STRIPE if i % 2 == 1 else colors.white))
    if style_extra:
        cmds.extend(style_extra)
    t.setStyle(TableStyle(cmds))
    return t


def stat_row(triples):
    """Three metric callout boxes in one row."""
    cells = []
    for big, lbl in triples:
        inner = Table([[Paragraph("<b>%s</b>" % big, S["stat_big"])],
                       [Paragraph(lbl, S["stat_lbl"])]],
                      colWidths=[(AVAIL_W - 24) / 3.0])
        inner.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), CARD_BG),
            ("BOX", (0, 0), (-1, -1), 1, ACCENT),
            ("TOPPADDING", (0, 0), (-1, 0), 9),
            ("BOTTOMPADDING", (0, -1), (-1, -1), 9),
            ("TOPPADDING", (0, 1), (-1, 1), 2),
            ("BOTTOMPADDING", (0, 0), (-1, 0), 2),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ]))
        cells.append(inner)
    outer = Table([cells], colWidths=[AVAIL_W / 3.0] * 3, hAlign="CENTER")
    outer.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    return outer


# ---------------------------------------------------------------- story
story = []

# ------- TOC page (front matter, roman footer)
toc = TableOfContents()
toc.levelStyles = [S["toc0"]]
story.append(Paragraph("<b>Table of Contents</b>", S["toc_title"]))
story.append(HRFlowable(width="100%", color=ACCENT, thickness=1.2, spaceAfter=16))
story.append(toc)
story.append(PageBreak())

# ================================================================ CH 1
story.extend(h1_block(1, "How to use this pack", [P(
    "You will present the Saha w Afia platform with slides and a live demo, and the board "
    "will spend most of its time asking questions. This pack prepares exactly that part. "
    "Chapter 3 contains the twenty-five questions a computer-science board is most likely "
    "to ask, grouped from A to I, from project motivation through architecture, security, "
    "scalability, ethics and accessibility, up to your personal contribution. Chapter 4 is "
    "the timed run sheet for the live demo. Chapter 5 is a one-page map of every folder in "
    "the codebase, so you always know where to point when someone asks \u201cwhere is that "
    "in the code?\u201d. Chapter 6 is a rapid-fire drill to run the morning of the defense.")]))
story.append(P(
    "Every question is answered on two levels. The first level is the spoken answer: plain "
    "language, three to six sentences, roughly forty-five seconds, with one concrete number "
    "in it. The second level is the backup line in blue: one technical sentence naming the "
    "exact file, model or endpoint that proves the answer. Say the first level out loud, and "
    "quote the second level only if the board pushes deeper. This two-step habit keeps "
    "answers short while showing that every claim is anchored in the code."))
story.append(P(
    "Three delivery rules. First, answer with a number whenever one exists: boards trust "
    "counts, ratios and measured results far more than adjectives. Second, admit known gaps "
    "before the board finds them: the strongest answers in this pack (Q14, Q22, Q24) name a "
    "weakness and attach a fix plan, which reads as engineering maturity rather than "
    "failure. Third, always offer the evidence: \u201cthe consent logic is in "
    "api/records/route.ts if you would like to see it\u201d invites the board into a tour you "
    "have already rehearsed. Companion documents you already have: the 28-slide deck "
    "(saha-w-afia-presentation.pdf), the user guide, the database schema report, and the "
    "landing-page accessibility audit - all in the download folder of the workspace."))

# ================================================================ CH 2
story.extend(h1_block(2, "Numbers to memorise", [P(
    "These are the facts behind every strong answer. Memorise the left column; the right "
    "column tells you which question each number is built for. Every figure comes from the "
    "codebase or from your own audit, so you can always offer to show where it lives.")]))
story.append(stat_row([
    ("16,711", "lines of TypeScript / TSX in src/"),
    ("146 users · 272 records", "synthetic seed dataset (875 vaccinations)"),
    ("9 / 9 AA", "landing-page colour pairs passing WCAG"),
]))
story.append(Spacer(1, 10))
story.append(make_table(
    ["Number", "Fact", "Deploy it when asked about"],
    [
        ["6", "Prisma models: User, PatientRecord, AccessRequest, Vaccination, HealthEvent, Notification", "The data model (Q10)"],
        ["19", "API route handlers under src/app/api", "Backend surface (Q5)"],
        ["12", "Feature modules under src/features", "Architecture (Q7)"],
        ["649 + 649", "Lines in the English and Arabic dictionaries (en.ts / ar.ts)", "Bilingual i18n (Q21)"],
        ["18 / 21", "Sudan states mapped / cities geocoded with coordinates", "Sudanese localization (Q2)"],
        ["7", "Vaccines tracked, including the Sudan outbreak set (Cholera, Meningitis, Yellow Fever, Polio, Measles, COVID-19, Hepatitis B)", "Vaccination tracking (Q1)"],
        ["22 KB", "Sudan map SVG simplified from OCHA COD-AB boundaries (CC BY 3.0 IGO)", "Maps and data sources (Q24)"],
        ["10 / 60 min", "bcrypt cost rounds / JWT lifetime in seconds x 60", "Security design (Q12)"],
        ["403", "HTTP status returned when a doctor has neither session nor consent", "Consent model (Q13)"],
        ["6 / 10", "Landing-page audit score: visual 8, accessibility 4, technical delivery 3", "Honesty about gaps (Q22)"],
        ["21 (5 critical)", "Audit findings on the landing page, with a P0-P2 fix plan", "Testing discipline (Q22)"],
        ["4.56 : 1", "Tightest contrast ratio measured - still above the 4.5 AA bar", "Design rigour (Q20)"],
    ],
    [0.13, 0.55, 0.32]))
story.append(Spacer(1, 6))
story.append(Paragraph("Table 1 - Key figures with their question targets", S["caption"]))

# ================================================================ CH 3
story.extend(h1_block(3, "The 25 predicted questions", [P(
    "Questions are grouped by theme. The wording under each heading is how the board will "
    "probably phrase it; the spoken answer is written to be said, not read silently, so "
    "practise it aloud until it sounds like you. The backup line is your citation when a "
    "member asks \u201cwhere exactly?\u201d")]))

story.append(h2("A. Project and motivation (Q1-Q4)"))

story.extend(qa(1,
    "Introduce the project in two minutes: what problem does it solve?",
    "Every board opens with this; it sets the frame for everything that follows.",
    ["Saha w Afia - \u201chealth and wellness\u201d in Arabic - is a bilingual digital health "
     "platform for Sudan. Today, patient history lives on paper cards that get lost, so "
     "patients repeat tests and doctors start from zero at every visit. The platform puts "
     "each patient\u2019s records, vaccinations and a QR health card in their pocket, and "
     "gives doctors a permission-based workflow: nothing is visible without a treatment "
     "session or the patient\u2019s explicit approval. It speaks English and Arabic with full "
     "right-to-left layout, and it is built for Sudan specifically: a real map of the 18 "
     "states, 21 geocoded cities for doctor discovery, and an immunisation schedule that "
     "includes the outbreak vaccines used here - cholera, meningitis, yellow fever, polio.",
     "The delivered system is complete end to end: 19 API routes, 12 feature modules, a "
     "six-table database, registration and login for two roles, and a pre-seeded demo "
     "dataset so the demo always works."],
    "The whole story in one file: prisma/schema.prisma (6 models); features in src/features."))

story.extend(qa(2,
    "Why build this for Sudan? What is different from a generic health app?",
    "Tests whether the localization is skin-deep or architectural.",
    ["The Sudanese context shaped architectural decisions, not just colours. Arabic is a "
     "first-class citizen: every one of the roughly 650 interface strings lives in a "
     "parallel dictionary, the layout uses logical CSS properties so the whole interface "
     "mirrors under RTL, and the Arabic font is bundled with the app rather than fetched "
     "from the network, so it renders correctly on any device. Discovery is geographic: 21 "
     "Sudanese cities carry correct state coordinates and doctors are ranked by real "
     "haversine distance from the patient. The vaccination schedule tracks the outbreak "
     "set used in Sudan, demo data uses Sudanese names, cities and +249 phone numbers.",
     "Deployment is also contextual: the whole system builds to a single standalone Node "
     "server with a file-based database, which is realistic for low-cost local hosting, and "
     "the hash-based router means deep links keep working behind any reverse proxy."],
    "src/server/geo.ts (CITY_COORDS, haversineKm); SudanMap from OCHA COD-AB simplified to a 22 KB SVG module."))

story.extend(qa(3,
    "What did the original platform brief give you, and what did you build yourself?",
    "Boards increasingly ask students to separate specification from implementation.",
    ["The brief defined the domain contract: the platform concept, the API shape and the "
     "role model of patients and doctors. My work turned that contract into a running, "
     "localized product: the entire React interface, the design system, the bilingual "
     "engine, the consent workflow, the seed-data generator, the Sudan map integration and "
     "the deployment setup. 【One sentence here on what you personally designed vs. "
     "implemented - say it in your own words before the defense.】",
     "If asked to prove implementation ownership, the best evidence is the parts that had "
     "no specification at all: the access-request consent flow, the geo-ranking, and the "
     "seed generator."],
    "Comment in prisma/schema.prisma records the API contract it mirrors; everything under src/features is original implementation."))

story.extend(qa(4,
    "Why a web app and not a native mobile app, given Sudan\u2019s context?",
    "A classic motivation question; the answer must sound like a decision, not a default.",
    ["A responsive web app gives one codebase for every device, which mattered more than "
     "native polish for this scope. Patients already carry a phone with a browser; the QR "
     "health card is scanned through the camera using ZXing directly in the browser, so no "
     "app-store install or update is ever needed - important where bandwidth and storage "
     "are expensive. Distribution is a URL, not a store approval.",
     "The trade-off I concede: no offline mode yet, and browser camera permission prompts. "
     "A PWA with a service worker is the planned path to offline support without giving up "
     "the single codebase."],
    "@zxing/browser in src/features/scan; responsive layout on Tailwind 4; standalone build in next.config.ts."))

story.append(h2("B. Architecture and code quality (Q5-Q9)"))

story.extend(qa(5,
    "Walk me through the architecture from the browser to the database.",
    "Tests whether you can narrate one request path precisely.",
    ["The client is React 19 with a small in-house hash router and per-feature modules. "
     "Each feature talks to the backend only through one typed HTTP client, which attaches "
     "the JWT bearer token and translates error codes into translated messages. Requests "
     "hit Next.js API routes - 19 handlers under /api - where every handler verifies the "
     "token, applies role checks and validates input lengths, then queries through Prisma. "
     "Prisma holds a single client instance and talks to the SQLite database file. State on "
     "the client is split: server data lives in TanStack Query caches, session state in a "
     "Zustand store.",
     "So the path for \u201cpatient opens records\u201d is: hash route /records, feature hook, "
     "http client, /api/records, getAuth, role check, Prisma findMany ordered by date, "
     "mapped response."],
    "src/core/api/http.ts -> src/app/api/records/route.ts -> src/lib/db.ts (Prisma singleton)."))

story.extend(qa(6,
    "You use Next.js but a hash router and mostly client components. Isn\u2019t that fighting the framework?",
    "A sharp technical question; concede the trade-off and defend the constraint.",
    ["Next.js earns its place for three things I use heavily: the API routes make client "
     "and server one deployable unit, the standalone build produces a single Node server, "
     "and next/font/local handles the self-hosted Arabic font pipeline. I deliberately did "
     "not need its server-rendering strengths because this is a session-based medical app: "
     "pages behind login have no SEO value and must not leak data into a shared cache. "
     "Given that, I chose a hash router for portability: #/records-style deep links survive "
     "behind any reverse proxy or static host without server rewrite rules, which fits the "
     "cheap VPS hosting this project targets in Sudan.",
     "If the board asks what I would do differently at scale: move to the App Router\u2019s "
     "file routes with a server-heavy design once SEO for public pages (awareness content, "
     "campaigns) becomes a goal."],
    "src/core/router/AppRouter.tsx; Caddyfile proxies any path to localhost:3000 with no rewrite table."))

story.extend(qa(7,
    "How is the codebase organised, and why this structure?",
    "Tests architectural thinking; point at real folders.",
    ["Feature-sliced architecture. Twelve product features live in their own folders under "
     "src/features - auth, dashboard, history, add-record, scan, doctors, requests, "
     "vaccinations, campaigns, events, notifications, profile - and each follows the same "
     "internal shape: ui components, an api module, and query hooks. Cross-cutting "
     "machinery is separated: src/core holds the router, HTTP client, i18n engine, stores "
     "and error model; src/shared holds layouts and reusable components like the Sudan map "
     "and health card; src/server holds the security utilities; src/components/ui holds "
     "the design-system primitives. The payoffs: a feature can be understood, tested or "
     "deleted in isolation, and the import rules keep dependencies pointing inwards.",
     "The total is about 16,700 lines of TypeScript across roughly 150 files."],
    "src/features/ (12 modules, each ui/ + api.ts + hooks.ts); boundaries described in README contributing section."))

story.extend(qa(8,
    "How did you ensure quality? Did you write tests?",
    "The most common CS-board probe. Do not bluff a test suite that is not there.",
    ["Quality came from four layers. Static: strict TypeScript plus ESLint with the Next "
     "config, and schema-level validation with Zod on forms. Runtime: scripted end-to-end "
     "checks - a script registers real accounts through the public API and asserts the "
     "responses, and a database inspector dumps table states after each run. Visual: a "
     "screenshot matrix covering English and Arabic across patient and doctor flows, plus "
     "a browser-automation audit of the landing page at six viewport widths that measured "
     "real DOM metrics and computed WCAG contrast ratios - that audit produced 21 findings "
     "and a prioritised fix plan. Database: a generated schema report documents every "
     "model and relationship.",
     "The honest gap: no automated unit or E2E suite yet. The named next step is Vitest "
     "for the API handlers and Playwright for the two critical journeys: registration and "
     "consent."],
    "scripts/qa_register.mjs, scripts/db-inspect.mjs, tests/*.sh, review scripts in scripts/; audit PDF in download/."))

story.extend(qa(9,
    "Why shadcn/ui? Why not build every component yourself?",
    "Tests judgement about third-party code.",
    ["Because the hard part of a UI component is not the styling but the accessible "
     "behaviour: focus trapping in dialogs, keyboard navigation in menus, ARIA wiring. "
     "shadcn/ui wraps Radix primitives, which solve exactly that, and shadcn\u2019s model "
     "copies the component source into my repository instead of installing a black-box "
     "package - so I own and can modify all 47 components, and they compile against my "
     "Tailwind tokens. It effectively gave me an accessible component layer for free, "
     "which I then themed with the platform\u2019s single-accent system.",
     "The cost I accept: keeping the copied components in sync when I upgrade them - a "
     "conscious trade of control over convenience."],
    "components.json (new-york style, lucide icons); 47 primitives in src/components/ui; tokens in src/app/globals.css."))

story.append(h2("C. Data model (Q10-Q11)"))

story.extend(qa(10,
    "Describe the database schema. Why only six tables?",
    "The data-model question; walk the diagram you already have.",
    ["Six models cover the whole domain. User is one table for both roles: patient fields "
     "(12-digit file number, blood group, date of birth) and doctor fields (qualification, "
     "specialisation, hospital, clinic coordinates) are optional columns, which avoids a "
     "join for the common lookup of \u201cwho is this person\u201d. PatientRecord stores one "
     "clinical visit: disease, description, prescription, city and state, and the treating "
     "doctor - that doctorId is what creates a treatment session. AccessRequest is the "
     "consent record between a doctor and a patient with a PENDING / APPROVED / DENIED "
     "status, and a unique constraint prevents a doctor from spamming duplicate requests. "
     "Vaccination tracks one vaccine per patient with dose counts and next-due dates. "
     "HealthEvent and Notification are the awareness listings and the in-app inbox.",
     "Indexes match the hot queries: patientId and date on records, patientId and doctorId "
     "on access, userId on notifications."],
    "prisma/schema.prisma: @@index([patientId]) on PatientRecord; @@unique([doctorId, patientId]) on AccessRequest."))

story.extend(qa(11,
    "Why SQLite? Would you not use MySQL or Postgres in a real hospital?",
    "Expect pushback; the answer is that the migration is designed-in, not accidental.",
    ["SQLite was a deliberate prototype choice: zero configuration, the entire database is "
     "one file that backs up with a copy command, and read-mostly clinical browsing fits "
     "comfortably inside what SQLite handles well. What makes the choice safe is that the "
     "schema is written provider-agnostic in Prisma - no SQLite-specific types or raw SQL "
     "anywhere - so switching to Postgres is a two-line datasource change plus one push "
     "command. The deployment guide documents exactly that migration against a free "
     "managed Postgres for serverless hosting.",
     "At production scale, SQLite\u2019s single-writer lock is the first bottleneck - which "
     "is precisely why the migration path is documented rather than improvised."],
    "datasource db in prisma/schema.prisma; docs/DEPLOY-VERCEL.md step 2 (Neon Postgres switch)."))

story.append(h2("D. Security and privacy (Q12-Q14)"))

story.extend(qa(12,
    "How do you authenticate users and protect medical records?",
    "The core security question; narrate the full chain without gaps.",
    ["Registration hashes the password with bcrypt at cost ten - the plaintext is never "
     "stored anywhere, and the login page\u2019s one-click demo panel is hidden behind an "
     "environment flag. Login issues a JSON Web Token signed with HMAC-SHA256 and valid "
     "for one hour; the client attaches it as a bearer token to every API call. Every one "
     "of the 19 route handlers verifies that token before touching data. Authorisation is "
     "then role-based inside the handler: a patient asking for another patient\u2019s "
     "records gets an explicit 403, not a silent empty list, and only doctors may write "
     "records. Input is validated server-side with length bounds on every field.",
     "The token itself carries sub, role and expiry, so role checks never trust the "
     "request body - the role comes from the signed token only."],
    "src/server/password.ts (bcryptjs, ROUNDS=10); src/server/auth.ts (HS256, 1h TTL); role checks in src/app/api/records/route.ts."))

story.extend(qa(13,
    "A patient\u2019s history is sensitive. How exactly does consent work?",
    "Your best design story - walk the state machine.",
    ["Access to a patient\u2019s history has exactly two legal gates. Gate one is an active "
     "treatment session: if the doctor created a record for that patient, the doctorId on "
     "that record proves the clinical relationship. Gate two is explicit consent: when "
     "there is no session, the doctor files an AccessRequest, the patient sees it in the "
     "notifications inbox, and can approve or deny it. The API enforces the three states: "
     "a pending request returns \u201cwaiting for the patient\u2019s decision\u201d, a denied or "
     "absent request returns 403 \u201cthese records are private - request permission\u201d, and "
     "approval opens exactly that patient\u2019s records and nothing else. A doctor-wide "
     "listing is built from the union of own sessions and approved patients, so privacy "
     "is the default, not the exception.",
     "The consent decision itself is server-side: hiding a button in the UI would be "
     "cosmetic; here the 403 comes from the data layer."],
    "accessiblePatientIds() and the 403 ACCESS_REQUEST_REQUIRED branch in src/app/api/records/route.ts; AccessRequest model with @@unique([doctorId, patientId])."))

story.extend(qa(14,
    "If I audited your security right now, what would I find?",
    "Deliberately invites honesty. Naming gaps first is what scores.",
    ["Five findings, in order of severity. One: the JWT signing secret is a hardcoded "
     "mock constant in source - production must move it to an environment variable and "
     "rotate it. Two: tokens expire after one hour but there is no refresh token or "
     "revocation, so a leaked token is valid until expiry. Three: there is no rate "
     "limiting on login or registration, which leaves brute-force open at the API layer. "
     "Four: no audit log - a clinical system should record who opened which record. Five: "
     "the demo seed accounts have public passwords; they are acceptable for a university "
     "demo because they are hidden behind an environment flag, but a real deployment must "
     "reseed without them. Transport security is delegated to the reverse proxy, which "
     "terminates TLS.",
     "Each finding has a mapped fix: env-based secret plus rotation, short-lived access "
     "token with refresh, an express-rate-limit-style middleware on the auth routes, an "
     "append-only AuditLog table, and a production seed with no public credentials."],
    "SECRET constant in src/server/auth.ts; NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS flag in README and docs/DEPLOY-VERCEL.md."))

story.append(h2("E. Scalability and deployment (Q15-Q17)"))

story.extend(qa(15,
    "What happens at 100,000 patients? What breaks first?",
    "The scalability question; answer in layers, first thing to break first.",
    ["First to break is the database: SQLite\u2019s single-writer lock. The fix is already "
     "prepared - switch Prisma to Postgres; the schema needs no changes. Second is query "
     "shape: the records endpoint currently returns a patient\u2019s full history, so it "
     "needs pagination and server-side search; the indexes on patientId, date and doctorId "
     "already match the hot queries, so pagination lands on indexed columns. Third is "
     "repeated aggregate work: the public statistics endpoint recomputes counts on every "
     "request and would get a short cache. Fourth is process scale: the standalone Node "
     "server runs horizontally behind a load balancer once the database is centralised.",
     "Application-level changes are small because the API is stateless: the bearer-token "
     "design means any instance can serve any request."],
    "provider-agnostic datasource in prisma/schema.prisma; @@index entries; stateless JWT in src/server/auth.ts."))

story.extend(qa(16,
    "How is this deployed? Walk me through taking it to production.",
    "Show you can operate what you built.",
    ["The build produces a standalone Node server: one command copies the static assets "
     "and produces .next/standalone, which runs with plain Node on port 3000 - no Bun or "
     "special runtime required. In front of it sits a reverse proxy; the repository "
     "includes a working Caddyfile that forwards traffic with the correct forwarded "
     "headers, and Nginx would be the same pattern. Process keep-alive is PM2 or systemd. "
     "Backup is deliberately trivial: the database is one file, so a nightly "
     "sqlite3-backup cron job is the entire disaster-recovery plan. Environment is two "
     "variables: the database URL and the public site URL used for canonical metadata.",
     "There is also a documented serverless path: Vercel with a managed Postgres, because "
     "serverless has no persistent disk - that guide is in the repository docs."],
    "package.json build script; Caddyfile reverse_proxy localhost:3000; docs/DEPLOY-VERCEL.md (Neon + Vercel in about 15 minutes)."))

story.extend(qa(17,
    "Your landing page shows live numbers. Where do they come from and what do they expose?",
    "Tests data-minimisation thinking on a public endpoint.",
    ["They come from a public statistics endpoint that returns five aggregate counts "
     "only: patients, doctors, records, vaccinations, and the number of states covered. "
     "No names, no dates, no free-text - nothing that identifies anyone, and no auth is "
     "needed precisely because no personal data crosses the boundary. The counts are "
     "computed from the live database, so the landing page stays truthful as the platform "
     "grows instead of showing hard-coded marketing numbers. If the query fails it fails "
     "closed with a translated \u201cstats unavailable\u201d error rather than serving stale "
     "figures.",
     "At scale this endpoint gets a short TTL cache, but its contract - aggregates only - "
     "does not change."],
    "src/app/api/stats/public/route.ts (five count() queries, distinct states, 500 STATS_UNAVAILABLE on failure)."))

story.append(h2("F. Data integrity and ethics (Q18-Q19)"))

story.extend(qa(18,
    "Is any of this real patient data? Where did the demo data come from?",
    "An ethics must-answer; be crisp and evidence-backed.",
    ["All of it is synthetic. A seed generator script produced 146 users - 16 doctors and "
     "130 patients - with Sudanese names, real city and state pairs and +249-format phone "
     "numbers, plus 272 medical records, 875 vaccination rows, access-request examples and "
     "notifications, all invented, none referring to real persons. The generator and the "
     "generated dataset are both in the repository, so anyone can verify there is no "
     "external data source. The database also self-heals: if the users table is empty, the "
     "first API request re-seeds it, which keeps demos reproducible.",
     "The README states the operational rule explicitly: before any real deployment, "
     "review what you seed and remove the public demo credentials."],
    "scripts/generate-seed.ts -> src/server/seed-data.generated.ts; ensureSeeded() in src/server/seed.ts; README Notes section."))

story.extend(qa(19,
    "Does your app give medical advice? What is the app\u2019s clinical responsibility?",
    "The board wants to hear that clinical judgement stays with clinicians.",
    ["No - the platform is a records and communication layer, not a diagnostic engine. It "
     "stores what a doctor wrote, displays it to the patient, tracks vaccination doses "
     "against the national-style schedule, and surfaces awareness content. The awareness "
     "and campaign pages are editorial and preventive - handover text about hydration, "
     "vaccination days, seasonal alerts - with no symptom checker and no triage logic. "
     "Every clinical decision in the workflow is made by a human clinician; the software "
     "never suggests diagnoses or prescriptions.",
     "For real deployment I would add two governance features the demo does not need: "
     "verified doctor onboarding (licence upload and approval before an account can write "
     "records) and an explicit patient-consent screen at registration."],
    "Editorial content only in src/shared/content/campaigns.ts and awarenessDays.ts; no inference code anywhere in src/."))

story.append(h2("G. Design and accessibility (Q20-Q22)"))

story.extend(qa(20,
    "Tell me about your design system. What rules did you impose and why?",
    "Design decisions must sound like constraints, not taste.",
    ["The system is intentionally anti-generic: one tinted neutral ramp instead of many "
     "greys, three text roles, and a single accent - a medical blue - doing all the "
     "highlighting work. Elevation is flat: hierarchy comes from tonal surface shifts and "
     "one-pixel hairlines, never shadows or glass effects. Everything sits on a 4-pixel "
     "spacing grid; raw colour hexes live only in the global stylesheet, components "
     "consume tokens. Typography is fixed per role - a geometric sans for headings and "
     "labels, a workhorse sans for long-form health copy, and a mono for clinical numbers "
     "so figures align in tables; the app itself self-hosts IBM Plex including Plex Sans "
     "Arabic. Buttons are verb-led and outcome-specific by rule - \u201cregister as a "
     "patient\u201d, never \u201csubmit\u201d.",
     "I kept myself honest with an automated QA harness: it screenshots pages and scores "
     "them against these rules, producing the quality report you have in the pack."],
    "upload/saha_w_afia_design_system.md (tokens and rules); src/app/globals.css tokens; harness in scripts/unslop/."))

story.extend(qa(21,
    "How did you implement bilingual Arabic without breaking the layout?",
    "The technical i18n question; mention the flash-of-wrong-language problem.",
    ["Four mechanisms working together. Every user-visible string goes through one "
     "translate function backed by two parallel dictionaries of about 650 lines each, "
     "with placeholder interpolation - and API error codes are translated too, so a "
     "validation failure speaks the interface language. Layout uses logical CSS "
     "properties - padding-start, margin-inline, border-s - so the whole interface "
     "mirrors when direction flips to RTL; nothing is hard-coded left or right. Language "
     "state resolves before first paint, which kills the classic flash of "
     "English-then-Arabic on reload. And the Arabic font ships inside the bundle - IBM "
     "Plex Sans Arabic - so glyph rendering never depends on the network.",
     "Digits deliberately stay Western in both languages, because clinical numerals in "
     "mixed records are safer unambiguous."],
    "src/core/i18n/index.ts (useI18n, apiErrorText), en.ts / ar.ts (649 lines each), src/fonts/plex.ts (next/font/local)."))

story.extend(qa(22,
    "You audited your own landing page. What did you find?",
    "Volunteering the audit shows testing discipline - give the numbers.",
    ["I ran a browser-automation audit: six viewport widths from 320 to 1440 pixels, "
     "extracting real DOM metrics and computing WCAG contrast ratios from the rendered "
     "colours. Result: 6 out of 10 overall. The visuals scored 8 - all nine measured "
     "colour pairs passed AA, the tightest at 4.56 to 1, heading hierarchy correct - but "
     "technical delivery scored 3. Twenty-one findings, five critical: keyboard focus is "
     "effectively invisible, violating WCAG 2.4.7; the statistics tabs are not operable "
     "with arrow keys; below 768 pixels the navigation disappears with no alternative; "
     "the tab strip overflows a 320-pixel viewport by 53 pixels; and the page loads "
     "Tailwind from a development CDN, which must never reach production. High findings "
     "included eleven of twenty-two links pointing at a single placeholder anchor and "
     "unoptimised remote images.",
     "Every finding is mapped to a P0-P2 fix plan in the audit report - the first five "
     "are exactly what I would fix before any launch."],
    "Audit PDF (saha-w-afia-landing-page-review) and its scripts scripts/review_landing.py, scripts/review_a11y.py; measured, not estimated."))

story.append(h2("H. Contribution and process (Q23-Q24)"))

story.extend(qa(23,
    "What did you personally build? What role did AI tools play?",
    "Prepare your own one-liner here; the evidence below is what backs it up.",
    ["【Personalise this opening sentence in your own words - who did what, with which "
     "collaborators, over what period. Then continue:] The codebase itself is the "
     "evidence of the division of work: roughly 16,700 lines of TypeScript across 12 "
     "feature modules, the six-model schema, two 649-line language dictionaries, the seed "
     "generator, the map module and the deployment setup. AI assistants accelerated "
     "boilerplate and fixture generation, but the engineering decisions - the consent "
     "state machine, the role model, the localization rules, the single-accent design "
     "system - are documented in the repository as written specifications, which is "
     "exactly how I would demonstrate ownership to any reviewer.",
     "If pressed for the one component I would defend line by line, choose the records "
     "endpoint: authorisation branches, validation bounds and the consent union are all "
     "hand-readable in one file."],
    "Point at src/app/api/records/route.ts live, then git log statistics for the commit history."))

story.extend(qa(24,
    "What was the hardest technical problem, and how did you solve it?",
    "Pick one story and tell it as problem, approach, evidence.",
    ["The permission-gated records access. The naive design - doctors see all records - "
     "fails a medical app morally and legally, so I needed a rule that handles three "
     "situations: a patient reading their own history, a doctor continuing a treatment "
     "session, and a stranger doctor with no relationship at all. The solution models the "
     "clinical reality: a treatment session is implicit (the doctorId on any record a "
     "doctor authored), everything else requires an explicit patient-approved "
     "AccessRequest, and the doctor\u2019s global listing is the union of both. The state "
     "machine has clean 403 semantics for denied and pending, so the client always knows "
     "whether to wait or to ask.",
     "Runner-up worth mentioning if asked for a second: simplifying OCHA\u2019s official "
     "state boundaries into a 22-kilobyte SVG module that renders as an interactive map "
     "in the browser."],
    "accessiblePatientIds() union logic in src/app/api/records/route.ts; map pipeline in scripts/build_sudan_map.py -> src/shared/sudan-map-data.ts."))

story.append(h2("I. Demo and closing (Q25)"))

story.extend(qa(25,
    "If you had six more months, what would you build next?",
    "Closing question; tie every item to a gap you already admitted.",
    ["Three tracks. Security first, because I named the gaps: environment-based JWT "
     "secret with rotation, refresh tokens with revocation, rate limiting on the auth "
     "routes, and an append-only audit log of record access. Platform second: migrate to "
     "Postgres, add pagination and server-side search to the records endpoint, and cache "
     "the public statistics. Product third, where Sudan\u2019s reality bites hardest: a PWA "
     "offline mode for patchy connectivity, SMS notifications for patients without "
     "regular data access, verified doctor onboarding, and replacing the synthetic seed "
     "with a piloted facility dataset.",
     "Testing runs through all of it: Vitest on the API handlers and Playwright on the "
     "registration and consent journeys are the first commits of that period, not the "
     "last."],
    "Roadmap matches the admitted gaps in Q14, Q15 and Q22 - consistency is what the board checks."))

# ================================================================ CH 4
story.extend(h1_block(4, "Demo run sheet", [P(
    "Eight steps, roughly five minutes, in this order. The middle column is what you "
    "click; the right column is the sentence to say while it loads. Rehearse it twice "
    "against the seeded database so the timings are yours. Demo accounts: patient "
    "ahmed.elsayed@healthandbeyond.xyz / Patient@123 and doctor "
    "mohamed.alhassan@healthandbeyond.xyz / Doctor@123 (show the one-click panel by "
    "setting NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true in .env for the defense machine only).")]))
story.append(make_table(
    ["#", "Do this", "Say this"],
    [
        ["1", "Open the landing page; press the EN/AR toggle and let the interface mirror to RTL", "\u201cOne codebase, two languages - Arabic is a build-time citizen, not a translation layer.\u201d"],
        ["2", "Sign in with the one-click demo patient panel", "\u201cDemo accounts are seeded but hidden behind an environment flag for production.\u201d"],
        ["3", "Patient dashboard: stat cards and record counts", "\u201cThe patient carries the whole history - 272 seeded records and 875 vaccination rows in the demo dataset.\u201d"],
        ["4", "Open Medical records; open one record and export it to PDF", "\u201cAny history exports to a shareable PDF the patient controls.\u201d"],
        ["5", "Show the QR health card", "\u201cThis card replaces the paper file - the next scan is the doctor\u2019s side.\u201d"],
        ["6", "Switch to the doctor account; scan the patient\u2019s QR", "\u201cCheck-in pulls the profile instantly - but only what the session or consent allows.\u201d"],
        ["7", "Open a patient without a session: request access; approve it from the patient\u2019s notifications; reopen the records", "\u201cConsent is enforced in the API - a 403, not a hidden button.\u201d"],
        ["8", "Doctors page: map, distance ranking, then disease statistics by state", "\u201cDiscovery is geo-ranked by haversine distance across 21 Sudanese cities.\u201d"],
    ],
    [0.05, 0.40, 0.55]))
story.append(Spacer(1, 6))
story.append(Paragraph("Table 2 - Five-minute demo, eight steps", S["caption"]))
story.append(Spacer(1, 8))
story.append(h2("When something breaks live"))
story.append(P(
    "A demo that recovers gracefully reads better than one that never breaks. Four "
    "contingencies cover the realistic failures, and each has a one-line recovery in "
    "front of the board.", "body"))
story.append(make_table(
    ["Failure", "Recovery line"],
    [
        ["Seed data missing / empty tables", "\u201cThe database self-heals - any API call re-seeds it. Watch:\u201d then reload the page (ensureSeeded on first request)."],
        ["QR scan blocked by camera permissions", "Fall back to the patient-list flow on the doctor account, and point at the pre-captured scan screenshots in docs/screenshots."],
        ["Network drops", "\u201cThe app runs fully on localhost; fonts are self-hosted, no CDN dependency\u201d - then continue from the slides\u2019 screenshots."],
        ["Asked to see code live", "Have prisma/schema.prisma and src/app/api/records/route.ts open in tabs - the two best-annotated files in the repo."],
    ],
    [0.30, 0.70]))
story.append(Spacer(1, 6))
story.append(Paragraph("Table 3 - Live-demo contingencies", S["caption"]))

# ================================================================ CH 5
story.extend(h1_block(5, "Codebase cheat sheet", [P(
    "One page to keep beside you. When a board member asks \u201cwhere is that?\u201d, this "
    "map answers in one sentence and one path. The top block is the application itself; "
    "the second block is workspace tooling that is not shipped with the app.")]))
story.append(make_table(
    ["Folder", "What it is - one line"],
    [
        [Paragraph("<b>src/app</b>", S["cell_b"]), "Next.js entry: layout, providers, global styles, and the 19 API route handlers (auth, records, stats, access-requests, notifications, vaccinations, events, patients, doctors/near, me)."],
        [Paragraph("<b>src/core</b>", S["cell_b"]), "The app framework: hash router, typed HTTP client, i18n engine (en/ar), Zustand stores, error model, validators and formatters."],
        [Paragraph("<b>src/features</b>", S["cell_b"]), "The 12 product features (auth, dashboard, history, add-record, scan, doctors, requests, vaccinations, campaigns, events, notifications, profile) - each split into ui/, api.ts, hooks.ts."],
        [Paragraph("<b>src/shared</b>", S["cell_b"]), "Layouts (AppShell, AuthLayout) and reusable components (SudanMap, HealthCard, StatCard, CountUp, StatusDot), plus editorial content (campaigns, awareness days) and the map data module."],
        [Paragraph("<b>src/components/ui</b>", S["cell_b"]), "47 shadcn/ui primitives (Radix + Tailwind), copied into the repo so they are owned and themed by us."],
        [Paragraph("<b>src/server</b>", S["cell_b"]), "Server utilities: HS256 JWT auth, session helper, bcrypt hashing, self-healing seed, Sudan geo table, response helpers."],
        [Paragraph("<b>src/lib</b>", S["cell_b"]), "Prisma client singleton (db.ts) and the cn() style utility."],
        [Paragraph("<b>src/hooks</b>", S["cell_b"]), "Small client hooks: use-toast, use-mobile."],
        [Paragraph("<b>src/fonts</b>", S["cell_b"]), "Self-hosted IBM Plex woff2 files (Sans, Sans Arabic, Mono, OFL licence) loaded with next/font/local."],
        [Paragraph("<b>prisma/</b>", S["cell_b"]), "schema.prisma - the 6 models with indexes; provider-agnostic (SQLite now, Postgres for scale)."],
        [Paragraph("<b>db/</b>", S["cell_b"]), "custom.db - the SQLite database file, pre-seeded; backed up by copying the file."],
        [Paragraph("<b>public/</b>", S["cell_b"]), "Static assets: favicon.svg, robots.txt, og-image.png."],
        [Paragraph("<b>docs/</b>", S["cell_b"]), "README banner, 8 product screenshots (EN + AR), and DEPLOY-VERCEL.md - the serverless deployment guide."],
        [Paragraph("<b>scripts/</b>", S["cell_b"]), "Project tooling, not app code: seed generator, QA scripts (api registration test, db inspector), documentation builders, Sudan map builder, landing-page audit scripts."],
        [Paragraph("<b>tests/</b>", S["cell_b"]), "Runtime build smoke scripts (shell) used in CI-style checks."],
        [Paragraph("<b>examples/</b>", S["cell_b"]), "Starter-scaffold examples (websocket demo) - not part of the product."],
        [Paragraph("<b>upload/ · download/</b>", S["cell_b"]), "Workspace folders: received source material and generated deliverables (slides, user guide, schema report, audit)."],
        [Paragraph("<b>node_modules/ · .next/ · locks</b>", S["cell_b"]), "Installed dependencies and build output - generated, never edited."],
    ],
    [0.22, 0.78]))
story.append(Spacer(1, 6))
story.append(Paragraph("Table 4 - Folder map with one-line answers", S["caption"]))
story.append(Spacer(1, 8))
story.append(h2("Root config files worth naming"))
story.append(make_table(
    ["File", "What it tells the board"],
    [
        ["package.json", "Stack and scripts: dev, build (standalone packaging), lint, db:push; postinstall runs prisma generate."],
        ["next.config.ts", "output: standalone (single Node server), Prisma client as external package, strict TypeScript config."],
        ["tailwind.config.ts + src/app/globals.css", "Tailwind 4 with CSS-variable tokens; raw hex colours live only in globals.css."],
        ["components.json", "shadcn/ui configuration - new-york style, lucide icons, path aliases."],
        ["Caddyfile", "Production reverse proxy: forwards to localhost:3000 with forwarded headers."],
        [".env / .env.example", "The only required secret is DATABASE_URL - everything else is build-time."],
        ["eslint.config.mjs", "Lint rules (eslint-config-next) - part of the quality answer in Q8."],
        ["README.md", "The two-minute project story: features, stack, structure, demo accounts, deployment."],
    ],
    [0.30, 0.70]))
story.append(Spacer(1, 6))
story.append(Paragraph("Table 5 - Root files you may be asked about", S["caption"]))

# ================================================================ CH 6
story.extend(h1_block(6, "Rapid-fire drill", [P(
    "Ten one-liners to run aloud on the morning of the defense. If any answer takes you "
    "longer than one breath, revisit its chapter-3 question.")]))
story.append(make_table(
    ["If the board asks", "Answer in one breath"],
    [
        ["\u201cStack in one sentence?\u201d", "Next.js 16 with React 19 and TypeScript end to end, Tailwind 4 and shadcn/ui for UI, Prisma 6 over SQLite, deployed as a standalone Node server behind Caddy."],
        ["\u201cWhere are passwords stored?\u201d", "Nowhere in plaintext - bcrypt hashes at cost 10 in the User table."],
        ["\u201cHow can a doctor see a record?\u201d", "Only via an active treatment session or a patient-approved access request - enforced by 403s in the API, not by hidden buttons."],
        ["\u201cIs the data real?\u201d", "No - 100% synthetic, generated by scripts/generate-seed.ts: 146 users, 272 records, 875 vaccinations, no real persons."],
        ["\u201cHow big is the code?\u201d", "About 16,700 lines of TypeScript: 12 features, 19 API routes, 6 models, two 649-line dictionaries."],
        ["\u201cHow does Arabic work?\u201d", "Parallel 649-line dictionaries, logical CSS properties for mirroring, pre-paint language resolution, self-hosted IBM Plex Sans Arabic."],
        ["\u201cScale to 100k patients?\u201d", "Switch Prisma to Postgres (schema unchanged), paginate the records endpoint, cache public stats - indexes already match the hot queries."],
        ["\u201cBiggest weakness?\u201d", "Test coverage and the hardcoded demo JWT secret - both named, both with a fix plan in Q14."],
        ["\u201cWhere is the map from?\u201d", "Sudan\u2019s 18 states from OCHA COD-AB boundaries (CC BY 3.0 IGO), simplified to a 22 KB SVG module."],
        ["\u201cWhy hash routing?\u201d", "Deep links survive any reverse proxy without rewrite rules - portability for low-cost hosting in Sudan."],
    ],
    [0.30, 0.70]))
story.append(Spacer(1, 6))
story.append(Paragraph("Table 6 - One-breath answers for the drill", S["caption"]))
story.append(Spacer(1, 10))
story.append(P(
    "Final calibration. You are not expected to have built a production hospital system; "
    "you are expected to know exactly what you built, why each decision was made, where "
    "every feature lives, and what you would fix first. Every answer in this pack ends in "
    "one of those four places. When a question falls outside the twenty-five, answer it "
    "the same way: one spoken sentence, one number, one file path - then stop talking and "
    "let the board choose the next target."))

# ---------------------------------------------------------------- build
OUT = "/home/z/my-project/scripts/defense_body.pdf"
doc = TocDocTemplate(
    OUT, pagesize=A4,
    leftMargin=MARGIN, rightMargin=MARGIN, topMargin=TOP_M, bottomMargin=BOT_M,
    title=DOC_TITLE, author="Z.ai", creator="Z.ai",
    subject="Defense preparation: predicted Q&A, demo run sheet, codebase map")
doc.multiBuild(story, onFirstPage=on_page, onLaterPages=on_page)
print("built:", OUT)


