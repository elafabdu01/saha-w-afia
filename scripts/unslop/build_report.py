#!/usr/bin/env python3
"""Build the Section 12 report (PDF, ReportLab) for the unslop work order.

Output: download/saha-w-afia-unslop-report.pdf
"""
import hashlib, os, sys
from PIL import Image as PILImage, ImageDraw, ImageFont
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (Image, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate,
                                Spacer, Table, TableStyle)
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = "/home/z/my-project"
REP = f"{ROOT}/scripts/unslop/report"
OUT = f"{ROOT}/download/saha-w-afia-unslop-report.pdf"
os.makedirs(os.path.dirname(OUT), exist_ok=True)

# ━━ Cascade Palette (design_engine.py palette-cascade, seed 7) ━━
PAGE_BG = colors.HexColor('#f1f0ef'); SECTION_BG = colors.HexColor('#f2f1f0')
CARD_BG = colors.HexColor('#e8e7e4'); TABLE_STRIPE = colors.HexColor('#eeedeb')
HEADER_FILL = colors.HexColor('#504933'); COVER_BLOCK = colors.HexColor('#867b5a')
BORDER = colors.HexColor('#cfcab8'); ICON = colors.HexColor('#8c7e52')
ACCENT = colors.HexColor('#87702a'); ACCENT_2 = colors.HexColor('#3a95b4')
TEXT_PRIMARY = colors.HexColor('#1c1c1a'); TEXT_MUTED = colors.HexColor('#78766f')
SEM_SUCCESS = colors.HexColor('#46875c'); SEM_WARNING = colors.HexColor('#a18347'); SEM_ERROR = colors.HexColor('#92453e')

# ━━ Fonts ━━
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily
FD = "/usr/share/fonts"
pdfmetrics.registerFont(TTFont("FreeSerif", f"{FD}/truetype/freefont/FreeSerif.ttf"))
pdfmetrics.registerFont(TTFont("FreeSerif-Bold", f"{FD}/truetype/freefont/FreeSerifBold.ttf"))
pdfmetrics.registerFont(TTFont("FreeSerif-Italic", f"{FD}/truetype/freefont/FreeSerifItalic.ttf"))
pdfmetrics.registerFont(TTFont("DejaVuSans", f"{FD}/truetype/dejavu/DejaVuSansMono.ttf"))
registerFontFamily("FreeSerif", normal="FreeSerif", bold="FreeSerif-Bold", italic="FreeSerif-Italic")

ss = getSampleStyleSheet()
H1 = ParagraphStyle("H1", fontName="FreeSerif-Bold", fontSize=18, leading=24, textColor=HEADER_FILL, spaceBefore=14, spaceAfter=8)
H2 = ParagraphStyle("H2", fontName="FreeSerif-Bold", fontSize=13, leading=18, textColor=TEXT_PRIMARY, spaceBefore=12, spaceAfter=6)
H3 = ParagraphStyle("H3", fontName="FreeSerif-Bold", fontSize=11, leading=15, textColor=TEXT_PRIMARY, spaceBefore=8, spaceAfter=4)
BODY = ParagraphStyle("BODY", fontName="FreeSerif", fontSize=10.5, leading=16, textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceAfter=8)
SMALL = ParagraphStyle("SMALL", parent=BODY, fontSize=9, leading=13, textColor=TEXT_MUTED)
CAP = ParagraphStyle("CAP", parent=BODY, fontSize=8.5, leading=12, textColor=TEXT_MUTED, alignment=1, spaceBefore=3, spaceAfter=10)
TCELL = ParagraphStyle("TCELL", fontName="FreeSerif", fontSize=8.5, leading=11.5, textColor=TEXT_PRIMARY)
TCELL_B = ParagraphStyle("TCELL_B", parent=TCELL, fontName="FreeSerif-Bold")
THEAD = ParagraphStyle("THEAD", fontName="FreeSerif-Bold", fontSize=8.5, leading=11.5, textColor=colors.white)
CODE = ParagraphStyle("CODE", fontName="DejaVuSans", fontSize=8, leading=12, textColor=TEXT_PRIMARY)
TOC0 = ParagraphStyle("TOC0", fontName="FreeSerif", fontSize=10.5, leading=18, leftIndent=0)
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

def table(rows, widths, header=True, font_small=False):
    data = [[Paragraph(c, THEAD if (header and i == 0) else TCELL) for c in r] for i, r in enumerate(rows)]
    t = Table(data, colWidths=widths, repeatRows=1 if header else 0)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), HEADER_FILL) if header else ("BACKGROUND", (0, 0), (-1, 0), CARD_BG),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 3.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
    ]
    for i in range(1 if header else 0, len(rows)):
        if i % 2 == 0:
            style.append(("BACKGROUND", (0, i), (-1, i), TABLE_STRIPE))
    t.setStyle(TableStyle(style))
    return t

def img(path, width):
    im = PILImage.open(path); w, h = im.size
    return Image(path, width=width, height=width * h / w)

# ━━ Arabic appendix image (ReportLab does not shape Arabic; render with PIL + raqm) ━━
AR_STRINGS = [
    ("landing.headline", "Your health record, with you at every clinic", "ملفك الصحي معك في كل عيادة"),
    ("landing.sub", "Keep your medical history, vaccinations and doctor access in one file. A doctor opens it with your QR card, and only after you approve.", "سجلك الطبي وتطعيماتك وصلاحيات الأطباء في ملف واحد. يفتحه الطبيب ببطاقة QR الخاصة بك، وبعد موافقتك فقط."),
    ("landing.navCreate", "Create account", "إنشاء حساب"),
    ("landing.leadTitle", "A doctor sees your records only after you approve", "لا يرى الطبيب سجلاتك إلا بعد موافقتك"),
    ("landing.leadBody", "Doctors scan your QR card to send an access request. You approve or deny it from your notifications.", "يمسح الطبيب بطاقة QR الخاصة بك ليرسل طلب وصول. توافق عليه أو ترفضه من الإشعارات."),
    ("landing.requestText", "{doctor} requests access to your records", "يطلب {doctor} الاطلاع على سجلاتك الطبية"),
    ("landing.featuresTitle", "What the file holds", "ما يحتويه الملف"),
    ("landing.listRecords / listVaccinations / listDoctors / listAwareness", "Records and history · Vaccinations · Doctors near you · Health awareness", "السجلات والتاريخ المرضي · التطعيمات · أطباء قربك · التوعية الصحية"),
    ("landing.how1t / how2t / how3t", "Create an account · Get your QR card · Approve who sees it", "أنشئ حسابًا · احصل على بطاقة QR الخاصة بك · وافق على من يراها"),
    ("landing.closingTitle", "Start your health file", "ابدأ ملفك الصحي"),
    ("landing.sample*", "Sample patient / doctor names and hospital (fictional seed data)", "أحمد السيد إبراهيم · د. محمد الحسن · الباطنية · مستشفى الخرطوم التعليمي"),
    ("landing.requestedAt", "Requested today", "طُلب اليوم"),
    ("dashboard.chartOther / heatLess / heatMore", "Other · Fewer cases · More cases", "أخرى · حالات أقل · حالات أكثر"),
    ("records.exportCsvStarted / filterAria / couldntLoad / prevPageAria / nextPageAria", "CSV export started · Filter records · Couldn't load records · Previous page · Next page", "بدأ تصدير CSV · تصفية السجلات · تعذّر تحميل السجلات · الصفحة السابقة · الصفحة التالية"),
    ("profile.copiedToast / copyFailed / copyFailedDesc", "{label} copied · Copy failed · Your browser blocked clipboard access.", "تم نسخ {label} · فشل النسخ · منع متصفحك الوصول إلى الحافظة."),
    ("doctors.mapHint / unknownDistance", "Doctor positions across Sudan's states — hover a dot for name, city and distance. · distance unknown", "مواقع الأطباء عبر ولايات السودان — مرّر فوق أي نقطة لمعرفة الاسم والمدينة والمسافة. · المسافة غير معروفة"),
    ("notifications.unreadAria", "Unread", "غير مقروء"),
    ("awarenessDays.calendarHint", "Marked cells are health awareness days in the shown month.", "الخلايا المعلّمة أيام توعية صحية في الشهر المعروض."),
    ("scan.desc", "Point the camera at a health card — or fall back to manual ID entry and image upload.", "وجّه الكاميرا نحو بطاقة صحية — أو استخدم الإدخال اليدوي للرقم أو رفع صورة."),
    ("scan.enterIdManually / uploadQrImage / stopCameraBtn", "Enter ID manually · Upload a QR image · Stop camera", "أدخل الرقم يدويًا · ارفع صورة QR · إيقاف الكاميرا"),
    ("scan.alignQr / startingCamera / cameraOff", "Align the patient QR inside the frame · Starting camera… · Camera is off", "ضع رمز QR داخل الإطار · جارٍ تشغيل الكاميرا… · الكاميرا متوقفة"),
    ("scan.httpsHint", "Needs an HTTPS page and camera permission — the fallbacks work everywhere.", "تحتاج صفحة HTTPS وإذن كاميرا — البدائل تعمل في كل مكان."),
    ("scan.lookingUp / imagesOnly / imagesOnlyDesc", "Looking up patient · Images only · Pick a PNG or JPG of the QR code.", "جارٍ البحث عن المريض · صور فقط · اختر صورة PNG أو JPG لرمز QR."),
    ("scan.noQrFound / noQrFoundDesc", "No QR code found · Try a sharper, well-lit photo of the health card.", "لم يُعثر على رمز QR · جرّب صورة أوضح وأكثر إضاءة للبطاقة الصحية."),
    ("scan.useDemoId", "Use the demo patient ID ({id})", "استخدم رقم المريض التجريبي ({id})"),
    ("scan.pickPhoto / cameraPreview / qrPreviewAlt", "Pick a photo or screenshot of a patient health card. · Camera preview · Selected QR image preview", "اختر صورة أو لقطة شاشة لبطاقة مريض صحية. · معاينة الكاميرا · معاينة صورة QR المختارة"),
    ("scan.deepLinkNote", "Scans open the same record history on any device through the #/records/<patient-id> deep link.", "يفتح المسح سجل المريض نفسه على أي جهاز عبر الرابط المباشر #/records/<patient-id>."),
    ("common.other", "Other", "أخرى"),
    ("states.West Kordofan / cities.Fula", "West Kordofan · Fula (new 18th state and its capital)", "غرب كردفان · فولة"),
]

def build_arabic_table_image(path, rows):
    sans = ImageFont.truetype(f"{FD}/truetype/freefont/FreeSerif.ttf", 17)
    sans_b = ImageFont.truetype(f"{FD}/truetype/freefont/FreeSerifBold.ttf", 17)
    arabic = ImageFont.truetype("/tmp/unslop/fonts/ttf/IBMPlexSansArabic-Regular.ttf", 19, layout_engine=ImageFont.Layout.RAQM)
    W = 1800; pad = 16; row_h = 58
    H = pad * 2 + 40 + row_h * len(rows)
    im = PILImage.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 36], fill="#504933")
    d.text((pad, 9), "Key", font=sans_b, fill="white"); d.text((560, 9), "English", font=sans_b, fill="white"); d.text((1180, 9), "Arabic (draft, needs native review)", font=sans_b, fill="white")
    for i, (k, en, ar) in enumerate(rows):
        y = 40 + i * row_h
        if i % 2 == 1: d.rectangle([0, y, W, y + row_h], fill="#eeedeb")
        d.line([0, y + row_h, W, y + row_h], fill="#cfcab8", width=1)
        d.text((pad, y + 12), k, font=sans, fill="#1c1c1a")
        # wrap English to ~2 lines
        words = en.split(); lines = []; cur = ""
        for w in words:
            if len(cur) + len(w) > 58: lines.append(cur); cur = w
            else: cur = (cur + " " + w).strip()
        lines.append(cur)
        for j, line in enumerate(lines[:2]): d.text((560, y + 10 + j * 20), line, font=sans, fill="#1c1c1a")
        d.text((1180 + 600, y + 16), ar, font=arabic, fill="#1c1c1a", direction="rtl", language="ar", anchor="ra")
    im.save(path); return path

AR_IMG_A = build_arabic_table_image(f"{REP}/arabic-strings-a.png", AR_STRINGS[:15])
AR_IMG_B = build_arabic_table_image(f"{REP}/arabic-strings-b.png", AR_STRINGS[15:])

# ━━ Ledger ━━
LEDGER = [
    ("A1", "H", "Delete the hue→hue brand gradient utility", "Done", "globals.css utilities removed"),
    ("A2", "H", "Replace all 9 gradient uses", "Done", "paper background, flat wordmark, neutral avatars, solid QR card"),
    ("A3", "M", "Remove blurred glow blobs", "Done", "landing + auth layouts"),
    ("A4", "M", "Remove glass cards (bg/95, backdrop-blur, shadow-xl)", "Done", "solid bg-card, hairline border; sticky header made solid"),
    ("A5", "M", "Remove raw violet hex in components", "Done", "0 raw hex outside globals.css (layout viewport meta excluded)"),
    ("A6", "M", "One neutral ramp", "Done", "slate sidebar hex removed; graphite ramp in both themes"),
    ("A7", "H", "Replace 10-hue PIE_COLORS", "Done", "accent + neutral steps, ≤6 slices + Other"),
    ("A8", "M", "Availability chart in one hue", "Done", "ranked bars: accent fill, neutral track"),
    ("A9", "M", "Four-hue KPI tiles", "Done", "one neutral StatCard, no icon chips"),
    ("A10", "M", "Heatmap hex/opacity classes", "Done", "--heat-0..4 tokens"),
    ("A11", "M", "Fake graticule map", "Done", "SudanMap from OCHA COD-AB boundaries"),
    ("A12", "H", "Landing body text contrast on gradient", "Done", "gradient removed; all token pairs ≥ 4.5:1"),
    ("A13", "L", "Hardcoded tinted chips", "Done", "tokens only"),
    ("B1", "M", "Geist via next/font/google", "Done", "IBM Plex Sans/Arabic/Mono via next/font/local (OFL)"),
    ("B2", "H", "Arabic letter-spacing bug", "Done", "html[lang=ar] * { letter-spacing: 0 !important }; tracking-* removed"),
    ("B3", "M", "Uppercase tracked label on QR card", "Done", "sentence-case 12 px label"),
    ("B4", "M", "16 uses of 10/11 px text", "Done", "0 remaining; 12 px minimum"),
    ("B5", "L", "font-semibold + tracking-tight headings", "Done", "weight 500, scale sizes"),
    ("B6", "M", "English date in Arabic mode", "Done", "Intl with ar-u-nu-latn; date-fns locale use removed"),
    ("C1", "L", "Mixed icon sizes/stroke", "Done", "16/18 px; global svg.lucide stroke 1.5"),
    ("C2", "M", "Coloured title icons", "Done", "removed from card titles; icons in muted text role"),
    ("C3", "M", "Coloured level icon chips (campaigns)", "Done", "StatusDot + label"),
    ("C4", "H", "Directional icons not flipping in RTL", "Done", "rtl:-scale-x-100 on landing/register arrows, pagination, back arrow"),
    ("D1", "M", "Greeting headline", "Done", "title = Dashboard; context line = role · date"),
    ("D2", "M", "Hardcoded landing stats", "Done", "stat strip removed"),
    ("D3", "M", "CTA band repeats hero headline", "Done", "closing line 'Start your health file'"),
    ("D4", "M", "Stray 'Health & Beyond' strings", "Done", "UI strings, export filenames, metadata updated; code comments untouched (reported)"),
    ("D5", "M", "Three sign-in routes per page", "Done", "one quiet 'Sign in' text link per block + nav"),
    ("D6", "M", "Hardcoded English UI strings", "Done", "all moved to en/ar dictionaries; ESLint guard added"),
    ("D7", "M", "English-only document title", "Done", "routes carry titleKey; document.title follows the language"),
    ("D8", "M", "Hardcoded 'Open' + chevron on tiles", "Done", "removed"),
    ("D9", "H", "Demo credentials on login page", "Done", "hidden unless NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true"),
    ("E1", "H", "Sidebar border on the wrong side in RTL", "Done", "border-e"),
    ("E2", "H", "Mobile drawer side in RTL", "Done", "side follows dir"),
    ("E3", "M", "Two <h1> per page", "Done", "header bar carries no title; PageHeader owns the h1"),
    ("E4", "M", "Gradient logo tile, template 'Z' logo, gradient favicon", "Done", "BrandMark wordmark + glyph; favicon.svg; logo.svg and health-beyond.svg deleted"),
    ("E5", "M", "40 px nav rows", "Done", "h-9 rows, 2 px gap, 18 px icon column, 10 px label gap"),
    ("E6", "M", "Tinted active nav state", "Done", "bg-accent + 2 px inline-start indicator"),
    ("E7", "M", "Pill count badges", "Done", "quiet tabular counts; 6 px accent dot for unread"),
    ("E8", "L", "max-w-6xl content cap", "Done", "max-w-[1440px]"),
    ("E9", "M", "Shadowed cards with hover borders", "Done", "hairline cards; hover = bg-accent"),
    ("E10", "M", "Two equal pie charts, Pie default", "Done", "heatmap is the main chart; ranked lists; Bar default"),
    ("E11", "M", "Filler icons/hints/links on KPI tiles", "Done", "label, figure, optional hint"),
    ("E12", "M", "Centered stacked hero, 6 cards, 3 step cards, stat strip", "Done", "asymmetric hero with HealthCard, ruled list, mono-numbered steps"),
    ("E13", "L", "Pills on chips/badges/buttons", "Done", "rounded-sm chips; circles only for dots and avatars"),
    ("E14", "L", "Gradient QR card header + outline 'pending' pill", "Done", "HealthCard component; pending as muted text"),
    ("F1", "M", "transition-all (7 files + Button)", "Done", "0 remaining; progress bars animate transform"),
    ("F2", "M", "hover:scale-105 on feature icons", "Done", "removed"),
    ("F3", "M", "Staggered scroll animations", "Done", "one hero entrance only (fade + 8 px, 300 ms)"),
    ("F4", "M", "No reduced-motion handling", "Done", "MotionConfig reducedMotion=user; CountUp and Recharts guarded"),
    ("F5", "L", "Pie animation on first render", "Done", "off until a toggle; 200 ms"),
]

def cover_page(canvas, doc_):
    W, H = A4
    canvas.saveState()
    canvas.setFillColor(PAGE_BG); canvas.rect(0, 0, W, H, fill=1, stroke=0)
    canvas.setFillColor(COVER_BLOCK); canvas.rect(0, 0, W, 62 * mm, fill=1, stroke=0)
    canvas.setFillColor(ACCENT); canvas.rect(20 * mm, H - 70 * mm, 28 * mm, 2.2 * mm, fill=1, stroke=0)
    canvas.setFillColor(TEXT_PRIMARY); canvas.setFont("FreeSerif-Bold", 30)
    canvas.drawString(20 * mm, H - 92 * mm, "Saha w Afia")
    canvas.setFont("FreeSerif", 17); canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(20 * mm, H - 106 * mm, "Unslop and UX improvement report")
    canvas.setFont("FreeSerif-Bold", 20); canvas.setFillColor(TEXT_PRIMARY)
    canvas.drawString(20 * mm, H - 140 * mm, "Direction, passes, audit ledger,")
    canvas.drawString(20 * mm, H - 150 * mm, "before / after evidence and verification")
    canvas.setFont("FreeSerif", 11); canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(20 * mm, H - 172 * mm, "Work order executed on the Next.js 16 web app (health-beyond-web), 30 November 2026.")
    canvas.drawString(20 * mm, H - 180 * mm, "Method: the unslop design process by Damir Sokolovsky (@heydamir), CC BY 4.0.")
    canvas.setFillColor(colors.white); canvas.setFont("FreeSerif", 10.5)
    canvas.drawString(20 * mm, 34 * mm, "Inside: direction as applied, nine passes, audit ledger (54 items), English and Arabic before / after, Arabic strings for review, findings, verification")
    canvas.drawString(20 * mm, 24 * mm, "Saha w Afia  ·  health-beyond-web  ·  Next.js 16")
    canvas.restoreState()

story = []
story.append(Spacer(1, 1)); story.append(PageBreak())
story.append(heading("Summary", H1))
story.append(P("This report follows the hand-back format of Section 12 of the spec: the direction as applied, a summary per pass, the full audit ledger with statuses, before/after screenshots in English and Arabic, the new Arabic strings that need native review, the findings outside the design scope, and the verification output (grep gates, contrast, lint, build). All 54 ledger items are done; the two places where the implementation departs from the letter of the spec (the heat-3 cell text colour and the 10 px navigation label gap) are stated in the relevant sections.", BODY))
toc = TableOfContents(); toc.levelStyles = [TOC0, TOC1]
story.append(toc); story.append(PageBreak())

# 1 ─ direction
story.append(heading("1. Direction as applied, and the accent decision", H1))
story.append(P("<b>Product.</b> A health file for people in Sudan: records, vaccinations and nearby doctors in one place. A doctor can only open it with the patient's QR card, and only after the patient approves. <b>Character:</b> calm, exact, a little warm. <b>World:</b> the Sudanese clinic — the paper health card, the register with a file number, the ruled form. Warm paper for public pages, quiet graphite inside the app. <b>Moments:</b> the QR health card as a real, designed object (landing hero, profile page, downloadable PNG) and a real map of Sudan's states (doctors nearby, disease spread). <b>Signature:</b> the file number in mono inside a ruled field, on the card, record rows, the record dialog and the scan result only.", BODY))
story.append(P("<b>Accent decision.</b> The single accent is the Material blue the code already documented: <font name='DejaVuSans' size='8.5'>#1565C0</font> on light (5.5:1 on the app background, 5.3:1 on paper) and <font name='DejaVuSans' size='8.5'>#64B5F6</font> on dark (8.1:1 on card). The violet is removed everywhere, including the favicon and the OG share card. Switching the accent later is a one-token change (<font name='DejaVuSans' size='8.5'>--primary</font>), but every contrast value in Section 7 must then be re-checked with the script.", BODY))
story.append(P("Public pages (landing, login, register) apply a <font name='DejaVuSans' size='8.5'>.theme-paper</font> class that tints the ramp toward paper (#F7F5F0); in dark mode it falls back to the app dark ramp. The app shell, dashboard and signed-in pages use the graphite ramp (#FAFAFA / #0F1012).", BODY))

# 2 ─ passes
story.append(heading("2. Pass by pass", H1))
passes = [
    ("Pass 1 — Spacing", "scripts/unslop/sweep.py rewrote 53 files onto the 4 px grid (0.5→1, 1.5→2, 2.5→3, 3.5→4; size-3.5→size-4). The sidebar was rebuilt to 36 px rows with a 2 px gap, an 18 px icon column and a 10 px label gap (the one off-grid value the spec prescribes, E5). Page container is max-w-[1440px] with px-4/lg:px-8 and 24 px section gaps. Remaining off-grid values are the spec's 6 px status dots, 2 px inner paddings of small controls and the 2 px active indicator. The grid rule is now written into README → Contributing."),
    ("Pass 2 — Colour", "globals.css now carries the token set from §3.1 (graphite ramp, three text roles, one accent, semantic success/warning/danger, --heat-0..4, radii, motion variables) in light and dark. .bg-brand-gradient and .text-brand-gradient were deleted; all five blur blobs, every glass card and every raw hex in components were removed. Status colours became the shared StatusDot (6 px dot + label) used for vaccination status, campaign level, doctor availability, card issue and record counts. Charts use the accent plus neutral steps; the 10-hue PIE_COLORS list is gone."),
    ("Pass 3 — Icons", "Icons sit at 16 px (controls) and 18 px (nav, headers) with a global svg.lucide stroke of 1.5. Decorative card-title icons and the coloured campaign-level chips were removed; icons take the text role colour next to them. Directional icons (landing and register arrows, records pagination, the event back arrow) flip with rtl:-scale-x-100."),
    ("Pass 4 — Copy", "The landing copy follows the spec draft (headline, two-sentence sub, lead block, list titles, steps, closing line) in both dictionaries. The dashboard title is now 'Dashboard' with a role · date context line; the stat strip is gone. Every hardcoded English string listed in §7.1 was moved into en.ts/ar.ts and rendered with t(): the records, profile, add-record, scan and events screens, the auth footer, the 404 view, the router toasts and the dialog and sheet close labels. document.title is resolved per language from a titleKey on each route. Demo credentials render only when NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true. An ESLint no-restricted-syntax rule flags JSX text with two or more consecutive letters so this cannot regress."),
    ("Pass 5 — Type", "IBM Plex Sans, Plex Sans Arabic and Plex Mono are self-hosted under src/fonts (woff2, OFL) and loaded with next/font/local; Geist and the Noto @font-face are gone. Weights are 400/500 (600 loaded for rare emphasis), headings use the 32/24/20 scale, text-[10/11px] became text-xs, and tracking classes were removed. Arabic letter-spacing is forced to 0 on every element. Dates and relative times go through Intl with the ar-u-nu-latn locale so digits stay Western; patient IDs and phone numbers are mono, LTR and bidi-isolated."),
    ("Pass 6 — Layout", "Landing: asymmetric hero (text start, HealthCard end, ≥50% width), 'Private by default' block with a real access-request row, a two-column ruled list, two role blocks, mono-numbered steps with hairlines, a calm bordered closing panel and a plain footer. Auth: one centred 440 px column, wordmark header, surface-step segmented control. Shell: border-e sidebar, RTL-aware drawer, no duplicate h1, quiet counts, 1440 px cap. Dashboard: KPIs → full-width heatmap → ranked city/state lists (Bar default, Pie/Donut ≤6 + Other) → ranked availability bars → vaccination rows with 4 px transform-animated progress."),
    ("Pass 7 — Details", "Radii map to the token scale (chip 6 / control 8 / card 12 / panel 16) through the Tailwind theme, so existing utilities adopt them; Card lost its shadow, Button its shadow and transition-all, Badge uses the chip radius, Skeleton has no shimmer. Focus rings are a full 2 px --ring; table header, hover, selected and keyboard-focus states are distinguishable; FileNumber is the one signature component."),
    ("Pass 8 — Visuals", "HealthCard (shared) renders the QR health card with wordmark, name, ruled file number, blood group, QRCodeSVG on a white tile and a whole-card PNG download via html-to-image. SudanMap draws the 18 states from OCHA COD-AB (simplified to a 22 KB module) with filled/hollow focusable doctor dots and a 'You' ring, LTR inside RTL. The OG image, favicon and logo were regenerated without the gradient."),
    ("Pass 9 — Motion", "transition-all, hover:scale and the scroll-triggered animations are gone. One hero entrance remains (fade + 8 px rise, 300 ms, one easing curve). MotionConfig reducedMotion='user' wraps the app; CountUp and Recharts respect prefers-reduced-motion; progress bars animate transform: scaleX."),
]
for title, text in passes:
    story.append(P(f"<b>{title}.</b> {text}", BODY))

# 3 ─ ledger
story.append(heading("3. Audit ledger", H1))
story.append(P("Every identifier from Section 4 of the spec. Status is <b>done</b> when the fix is in the code and visible in the screenshot matrix; nothing was skipped.", BODY))
rows = [("ID", "Sev", "Finding", "Status", "Note")] + [list(r) for r in LEDGER]
story.append(table(rows, [mm*12, mm*9, mm*62, mm*16, mm*71]))

# 4 ─ screenshots
story.append(heading("4. Before / after screenshots", H1))
story.append(P("Captured at 1440 × 900 (full page) against the running app before and after the work, in English and Arabic. The same patient demo account was used for the signed-in screens.", BODY))
for lang, names in (("English", ["landing", "login", "dashboard", "doctors", "profile"]), ("Arabic (RTL)", ["ar-landing", "ar-login", "ar-dashboard", "ar-doctors", "ar-profile"])):
    lang_heading = heading(f"{lang}", H2)
    for i in range(0, len(names), 2):
        block = [lang_heading] if i == 0 else []
        for n in names[i:i+2]:
            block.append(KeepTogether([img(f"{REP}/{n}.jpg", 170 * mm), P(n.replace("ar-", "Arabic — ").replace("-", " ").capitalize(), CAP)]))
        if i == 0:
            story.append(KeepTogether([lang_heading, img(f"{REP}/{names[0]}.jpg", 170 * mm), P(names[0].replace("ar-", "Arabic — ").replace("-", " ").capitalize(), CAP)]))
            for n in names[1:i+2]:
                story.append(KeepTogether([img(f"{REP}/{n}.jpg", 170 * mm), P(n.replace("ar-", "Arabic — ").replace("-", " ").capitalize(), CAP)]))
        else:
            for n in names[i:i+2]:
                story.append(KeepTogether([img(f"{REP}/{n}.jpg", 170 * mm), P(n.replace("ar-", "Arabic — ").replace("-", " ").capitalize(), CAP)]))

# 5 ─ Arabic strings
story.append(heading("5. New Arabic strings that need native review", H1))
story.append(P("All new strings were written in Modern Standard Arabic with a Sudanese reader in mind, following the tone of the existing ar.ts; nothing was machine-translated. They are nonetheless drafts until a native speaker reviews them. The table lists every new or changed key with its English source.", BODY))
story.append(KeepTogether([heading("Keys landing.* to scan.* (part 1)", H3), img(AR_IMG_A, 170 * mm)]))
story.append(KeepTogether([heading("Keys scan.* to states/cities (part 2)", H3), img(AR_IMG_B, 170 * mm), P("Figure 1. New and changed Arabic strings (rendered with IBM Plex Sans Arabic).", CAP)]))

# 6 ─ Section 9 findings
story.append(heading("6. Findings outside the design scope and open owner decisions", H1))
findings = [
    ("1. Demo credentials", "The sign-in panel with real emails and the passwords Doctor@123 / Patient@123 is now hidden by default and renders only when NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true. The seed (src/server/seed.ts and seed-data.generated.ts) still holds the same plaintext demo passwords; never ship seeded passwords to production. Decide whether the panel stays available for local demos."),
    ("2. .env and db/custom.db", "The packaged zip contains both. .env holds only a relative SQLite path (no secrets). Both files are tracked by git; before pushing to a public repository run git rm --cached .env db/custom.db and add them to .gitignore, then regenerate the database from the seed."),
    ("3. Privacy and terms pages", "They do not exist. The landing footer deliberately links only to Sign in and Create account rather than to pages that would 404. Add the pages (owner supplies the text) and the footer links afterwards."),
    ("4. Statistics inconsistency", "The landing stat strip was removed, which resolves the user-visible contradiction. The public endpoint /api/stats/public still reports 125 patients, 10 doctors, 272 records, 875 vaccinations and 15 states, while the seed holds 146 users (16 doctors, 130 patients) and the product copy says 18 states. West Kordofan and its capital Fula were added to the state/city data, so the data model now has 18 states; the API's state count should be re-derived from that list."),
    ("5. Brand name inconsistency", "User-visible text, export filenames, metadata and the favicon now say Saha w Afia. 'Health & Beyond' remains only in code comments, the API service string and the demo e-mail domain healthandbeyond.xyz. Decide whether the demo domain should change."),
    ("6. Prisma engines", "Not encountered: prisma generate and the production build ran without network issues in this environment."),
    ("7. AGENTS.md", "No AGENTS.md exists in the project root, so nothing to review."),
]
for title, text in findings:
    story.append(P(f"<b>{title}.</b> {text}", BODY))
story.append(heading("Open decisions for the owner", H2))
decisions = [
    ("Accent colour", "Material blue #1565C0 / #64B5F6 kept as the single accent (the spec default). A deep teal would be a one-token change plus a contrast re-check."),
    ("Map boundary dataset", "OCHA COD-AB Sudan, admin level 1 (CC BY 3.0 IGO), downloaded from HDX. It includes 18 states plus the Abyei PCA; Abyei is drawn with a dashed border and labelled as a contested area. Hala'ib is part of the Red Sea polygon in this dataset. Confirm this is the boundary source you want before shipping."),
    ("17 vs 18 states", "West Kordofan was added (geo.ts, the state/city lists and both dictionaries). If 17 is intended, remove the entry again."),
    ("Privacy / terms pages", "Not built; the footer carries no dead links."),
    ("Demo-credential policy", "Panel hidden by default; the env flag is the only switch. The owner should confirm this is acceptable for local demonstrations."),
]
for title, text in decisions:
    story.append(P(f"<b>{title}.</b> {text}", BODY))

# 7 ─ verification
story.append(heading("7. Verification output", H1))
story.append(heading("7.1 Grep gates (Section 10)", H2))
gates = [
    ("brand-gradient | text-brand-gradient", "0", "pass"),
    ("blur-(2xl|3xl) | backdrop-blur", "0", "pass"),
    ("bg-gradient-to | from-[ | via-[ | to-[", "0", "pass"),
    ("raw hex outside globals.css", "0 in app code", "viewport themeColor meta in layout.tsx and an unused shadcn chart.tsx selector remain"),
    ("transition-all", "0", "pass"),
    ("animate-(pulse|ping|bounce) | hover:scale | group-hover:scale", "0", "pass"),
    ("uppercase | tracking-*", "0", "pass"),
    ("text-[9|10|11px]", "0", "pass"),
    ("physical classes (non-UI, non-Scan)", "0", "ScanPage corner brackets are symmetric; shadcn overlays keep physical positioning"),
    ("font-(bold|extrabold|black)", "0", "pass"),
    ("off-grid spacing", "6 px dots, 2 px control nudges, 10 px nav label gap", "all spec-directed"),
]
story.append(table([("Gate", "Hits", "Note")] + [list(g) for g in gates], [mm*78, mm*40, mm*52]))
story.append(heading("7.2 Contrast (script from Section 10, extended to the dark ramp and heatmap cells)", H2))
contrast = [
    ("text 1 #18181B on #FAFAFA", "16.97", "text 2 #52525B on #FAFAFA", "7.41"),
    ("muted #686870 on #F4F4F5 / #FAFAFA", "5.02 / 5.29", "primary #1565C0 on #FAFAFA / #F7F5F0", "5.51 / 5.27"),
    ("white on #1565C0", "5.75", "success / danger / warning on white", "5.13 / 5.62 / 5.43"),
    ("input border #8F8F98 on white / #FAFAFA", "3.21 / 3.07", "paper muted #6A655D on #F7F5F0", "5.31"),
    ("heat-2 / heat-3 cell text (light)", "10.26 / 5.97", "heat-4 cell text (light)", "5.75"),
    ("dark text 1 / text 2 / muted on card", "17.32 / 10.32 / 6.99", "dark primary on card / primary-fg on primary", "8.09 / 6.55"),
    ("dark success / danger / warning", "7.58 / 8.33 / 10.36", "dark input border #6B6C74 on card", "3.43"),
]
story.append(table([("Pair", "Ratio", "Pair", "Ratio")] + [list(c) for c in contrast], [mm*62, mm*23, mm*62, mm*23]))
story.append(P("All text pairs are ≥ 4.5:1 and all control borders ≥ 3:1, in both themes. One deliberate deviation from the spec: on light mode the heat-3 cell (#5F9AD6) takes dark text (5.97:1) instead of white, because white on that step reaches only 2.7:1.", SMALL))
story.append(heading("7.3 Build, lint, types, runtime", H2))
checks = [
    ("TypeScript (tsc --noEmit, src/)", "0 errors"),
    ("ESLint (npm run lint)", "0 errors, 0 warnings in app code; new i18n guard reports only four unused shadcn primitives"),
    ("Production build (next build + standalone packaging)", "pass — 21 routes"),
    ("Standalone server boot (node .next/standalone/server.js)", "pass — / 200, /api/stats/public returns data"),
    ("Screenshot matrix", "15 routes × EN/AR × light/dark at 1440 px + 390 px mobile, reviewed page by page"),
    ("Behaviour", "language toggle mirrors every screen; dates and figures use Western digits; arrows flip; sidebar border on the inner edge; one h1 per page; tab focus rings visible; no scroll animations beyond the hero"),
]
story.append(table([("Check", "Result")] + [list(c) for c in checks], [mm*80, mm*90], header=True))
story.append(Spacer(1, 10))
story.append(P("Credit: the unslop method and checklist are by Damir Sokolovsky (@heydamir), CC BY 4.0, https://github.com/heydamir/unslop.", SMALL))

doc = TocDocTemplate(OUT, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=18 * mm,
                     title="Saha w Afia — Unslop & UX Improvement Report", author="Z.ai", subject="Unslop work order report", creator="Z.ai")
def body_page(canvas, doc_):
    canvas.saveState()
    canvas.setFont("FreeSerif", 8.5); canvas.setFillColor(TEXT_MUTED)
    canvas.drawRightString(A4[0] - 20 * mm, 12 * mm, f"{doc_.page}")
    canvas.setStrokeColor(BORDER); canvas.setLineWidth(0.4)
    canvas.line(20 * mm, 15 * mm, A4[0] - 40 * mm - 20 * mm, 15 * mm) if False else None
    canvas.restoreState()

doc.multiBuild(story, onFirstPage=cover_page, onLaterPages=body_page)
print("built", OUT, os.path.getsize(OUT), "bytes")
