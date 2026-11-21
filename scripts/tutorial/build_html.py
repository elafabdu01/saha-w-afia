#!/usr/bin/env python3
"""Build the bilingual Saha w Afia user-guide HTML (clean minimal, 720x1020 flow doc)."""
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tutorial.html")

CSS = """
@page { size: 720px 1020px; margin: 0; }
html, body {
  margin: 0; padding: 0; width: 720px;
  background: #ffffff; color: #0f172a;
  font-family: 'Inter', 'Liberation Sans', 'DejaVu Sans', sans-serif;
}
@media screen {
  html { height: auto; display: flex; justify-content: center; background: #ffffff; }
  body { margin: 20px auto; box-shadow: 0 2px 24px rgba(15,23,42,.18); }
}
* { box-sizing: border-box; }
p, li, td, .body-text { overflow-wrap: break-word; word-break: break-word; }
body { line-break: strict; word-break: normal; }

/* ---------- cover ---------- */
.front-page {
  width: 720px; height: 1020px; break-after: page; overflow: hidden;
  display: flex; flex-direction: column; justify-content: center; align-items: center;
  padding: 64px; text-align: center; position: relative;
}
.cover h1 { font-size: 54px; font-weight: 800; line-height: 1.12; margin: 44px 0 10px; letter-spacing: -0.5px; }
.cover h1::before {
  content: ''; display: block; width: 72px; height: 3px; background: #5b21b6;
  border-radius: 2px; margin: 0 auto 34px;
}
.front-page .brand-en { font-size: 15px; font-weight: 600; letter-spacing: 4px; text-transform: uppercase; color: #64748b; }
.front-page .brand-ar { font-family: 'Noto Sans Arabic', 'noto-arabic-var', sans-serif; font-size: 15px; font-weight: 600; color: #64748b; }
.front-page .title-ar { font-family: 'Noto Sans Arabic', 'noto-arabic-var', sans-serif; font-size: 40px; font-weight: 700; line-height: 1.4; color: #0f172a; margin: 0 0 30px; }
.front-page .subtitle { font-size: 16px; line-height: 1.65; color: #334155; max-width: 460px; }
.front-page .subtitle-ar { font-family: 'Noto Sans Arabic', 'noto-arabic-var', sans-serif; direction: rtl; font-size: 15px; line-height: 1.9; color: #334155; max-width: 460px; }
.front-page .chip { display: inline-block; border: 1px solid #e2e8f0; border-radius: 999px; padding: 5px 14px; font-size: 11.5px; color: #5b21b6; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; }
.front-page .meta { position: absolute; bottom: 46px; left: 0; right: 0; text-align: center; font-size: 11px; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; }
.front-page .corner { position: absolute; width: 120px; height: 120px; border: 1px solid #e2e8f0; }
.front-page .corner.tl { top: 40px; left: 40px; border-right: none; border-bottom: none; }
.front-page .corner.br { bottom: 40px; right: 40px; border-left: none; border-top: none; }

/* ---------- flowing content ---------- */
.main-content { padding: 54px 60px 48px; }
.chapter-header { break-after: avoid; break-inside: avoid; margin-top: 24px; }
.chapter-header:first-child { margin-top: 0; }
.section-tag {
  display: inline-block; font-size: 10.5px; font-weight: 700; letter-spacing: 2px;
  text-transform: uppercase; color: #5b21b6; border: 1px solid #e2e8f0;
  border-radius: 999px; padding: 4px 12px; margin-bottom: 10px;
}
h2 { font-size: 25px; font-weight: 800; letter-spacing: -0.3px; margin: 0; line-height: 1.25; padding-bottom: 11px; border-bottom: 1px solid #e2e8f0; margin-bottom: 14px; }
h3 { font-size: 16.5px; font-weight: 700; margin: 16px 0 6px; line-height: 1.3; break-after: avoid; }
.ar h2 { padding-bottom: 13px; margin-bottom: 16px; }
.body-text { font-size: 13.5px; line-height: 1.7; color: #334155; margin: 0 0 10px; }
.note {
  border-left: 3px solid #5b21b6; background: #f8fafc; border-radius: 0 8px 8px 0;
  padding: 10px 14px; font-size: 12.5px; line-height: 1.65; color: #334155;
  break-inside: avoid; margin: 0 0 12px;
}
.steps { margin: 0 0 12px; padding: 0; list-style: none; }
.steps li {
  position: relative; padding-inline-start: 30px; margin-bottom: 7px;
  font-size: 13px; line-height: 1.6; color: #334155; break-inside: avoid;
}
.steps li .n {
  position: absolute; inset-inline-start: 0; top: 1px;
  width: 20px; height: 20px; border-radius: 6px; background: #5b21b6; color: #ffffff;
  font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center;
}
figure.shot { break-inside: avoid; margin: 4px 0 16px; }
figure.shot .frame {
  border: 1px solid #e2e8f0; border-radius: 10px; padding: 6px; background: #ffffff;
}
figure.shot img { display: block; width: 100%; max-height: 430px; object-fit: contain; border-radius: 6px; }
figure.shot figcaption { font-size: 11px; color: #64748b; margin-top: 7px; text-align: center; }

/* roles strip */
.roles { display: flex; flex-wrap: wrap; gap: 12px; max-width: 100%; margin: 4px 0 14px; break-inside: avoid; }
.role-card {
  flex: 1 1 280px; min-width: 240px; max-width: 100%; border: 1px solid #e2e8f0;
  border-radius: 10px; padding: 14px 16px; background: #ffffff;
}
.role-card .rc-title { font-size: 13.5px; font-weight: 700; margin-bottom: 4px; color: #0f172a; }
.role-card .rc-body { font-size: 12.5px; line-height: 1.6; color: #334155; }

/* mini contents */
.toc { border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 18px; margin: 2px 0 14px; break-inside: avoid; }
.toc .toc-title { font-size: 12px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #64748b; margin-bottom: 8px; }
.toc ol { margin: 0; padding-inline-start: 20px; font-size: 13px; line-height: 1.85; color: #334155; }

/* comparison table */
table.compare { width: 100%; border-collapse: collapse; break-inside: avoid; margin: 4px 0 14px; font-size: 12.5px; }
table.compare thead { display: table-header-group; }
table.compare th {
  background: #0f172a; color: #ffffff; font-weight: 700; text-align: start;
  padding: 7px 12px; font-size: 12.5px;
}
table.compare th:first-child { border-start-start-radius: 8px; }
table.compare th:last-child { border-start-end-radius: 8px; }
table.compare td { padding: 6.5px 12px; border-bottom: 1px solid #e2e8f0; color: #334155; vertical-align: top; }
table.compare tr { break-inside: avoid; }
table.compare td.c { text-align: center; font-weight: 700; }
td.yes { color: #5b21b6; } td.no { color: #94a3b8; }

/* FAQ */
.faq { border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 15px; margin-bottom: 9px; break-inside: avoid; }
.faq .q { font-size: 13.5px; font-weight: 700; color: #0f172a; margin-bottom: 3px; }
.faq .a { font-size: 12.5px; line-height: 1.58; color: #334155; }

/* language divider */
.lang-divider { break-before: page; }

/* ---------- Arabic section ---------- */
.ar { direction: rtl; text-align: right; font-family: 'Noto Sans Arabic', 'noto-arabic-var', 'Inter', sans-serif; }
.ar .body-text, .ar .steps li, .ar .note, .ar td, .ar .faq .a { font-size: 14px; line-height: 1.95; }
.ar h2 { font-size: 27px; font-weight: 800; }
.ar h3 { font-size: 17.5px; font-weight: 700; }
.ar .steps li .n { font-size: 10.5px; }
.ar .role-card .rc-body { font-size: 13px; line-height: 1.85; }
.ar .toc ol { font-size: 13.5px; line-height: 2.05; }
.ar table.compare { font-size: 13px; }
.ar .faq .q { font-size: 14.5px; }
.ar .faq .a { font-size: 13.5px; line-height: 1.78; }
.ar .section-tag { letter-spacing: 0; }
.ar .note { border-left: none; border-right: 3px solid #5b21b6; border-radius: 8px 0 0 8px; }

/* ---------- back cover ---------- */
.ending {
  width: 720px; height: 1020px; break-before: page; overflow: hidden;
  display: flex; flex-direction: column; justify-content: center; align-items: center;
  padding: 64px; text-align: center;
}
.ending .big { font-size: 30px; font-weight: 800; line-height: 1.3; margin-bottom: 6px; }
.ending .big-ar { font-family: 'Noto Sans Arabic', 'noto-arabic-var', sans-serif; direction: rtl; font-size: 26px; font-weight: 700; margin-bottom: 28px; }
.quick { width: 480px; text-align: start; margin-bottom: 34px; }
.quick .qr-title { font-size: 12px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #64748b; margin-bottom: 12px; text-align: center; }
.quick table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.quick td { padding: 7px 10px; border-bottom: 1px solid #e2e8f0; color: #334155; }
.quick td.k { font-weight: 700; color: #0f172a; width: 46%; }
.quick-ar { direction: rtl; font-family: 'Noto Sans Arabic', 'noto-arabic-var', sans-serif; width: 480px; }
.quick-ar td { font-size: 13px; line-height: 1.8; }
.ending .meta { font-size: 11px; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; }
.ending .meta::before {
  content: ''; display: block; width: 72px; height: 3px; background: #5b21b6;
  border-radius: 2px; margin: 0 auto 30px;
}
"""

FONTS_LINK = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800'
    '&family=Noto+Sans+Arabic:wght@400;600;700;800&display=swap" rel="stylesheet">'
)


def shot(src, caption, cls=""):
    return (
        f'<figure class="shot {cls}"><div class="frame">'
        f'<img src="images/{src}" alt="{caption}"></div>'
        f'<figcaption>{caption}</figcaption></figure>'
    )


def chapter(tag, title, divider=True):
    return (
        f'<div class="chapter-header"><span class="section-tag">{tag}</span>'
        f'<h2>{title}</h2></div>'
    )


# ============================= ENGLISH =============================
en = []
en.append(chapter("Part 1 · Getting started", "Welcome to Saha w Afia"))
en.append(
    '<p class="body-text">Saha w Afia keeps your whole health file in one secure place: '
    'medical records, vaccinations, doctor visits and health events — available in Arabic '
    'and English, on any phone or computer. As a <b>patient</b>, you own your history and '
    'decide who can open it. As a <b>doctor</b>, you add records, scan patient cards and '
    'follow disease trends across Sudan. This quick guide walks both roles through the '
    'first steps, with a picture of every screen along the way.</p>'
)
en.append(
    '<div class="roles">'
    '<div class="role-card"><div class="rc-title">Patient account</div>'
    '<div class="rc-body">View your history, blood group and vaccinations at any time, '
    'carry a QR health card, approve which doctors may open your records, and find '
    'available doctors near you.</div></div>'
    '<div class="role-card"><div class="rc-title">Doctor account</div>'
    '<div class="rc-body">Add visit records and prescriptions, scan patient QR cards, '
    'request access to patient files, browse disease spread by state and city, and list '
    'your clinic on the doctors-nearby map.</div></div>'
    '</div>'
)
en.append(
    '<div class="toc"><div class="toc-title">What is inside</div><ol>'
    '<li>Create your account and sign in</li>'
    '<li>For patients: dashboard, records, QR card, access requests, nearby doctors, campaigns</li>'
    '<li>For doctors: trends dashboard, adding records, scanning QR</li>'
    '<li>Roles at a glance and frequently asked questions</li>'
    '<li>The same guide in Arabic (القسم العربي في النصف الثاني)</li>'
    '</ol></div>'
)
en.append(shot("en-landing.png", "The landing page — Create your account or Sign in, with the language switch in the top bar"))

en.append('<h3>Create your account</h3>')
en.append(
    '<p class="body-text">Registration takes under a minute and works for both roles from '
    'the same form. Choose your role first — the form adapts to show patient or doctor '
    'fields — then submit, and you are signed in automatically.</p>'
)
en.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>Open the website and press <b>Create your account</b>.</li>'
    '<li><span class="n">2</span>Pick <b>Patient</b> or <b>Doctor</b> at the top of the form.</li>'
    '<li><span class="n">3</span>Fill in your name, email and a password of at least 8 characters.</li>'
    '<li><span class="n">4</span>Press <b>Create account</b> — you land on your dashboard, signed in.</li>'
    '</ol>'
)
en.append(shot("en-register.png", "The registration form with the role switch at the top"))

en.append('<h3>Sign in</h3>')
en.append(
    '<p class="body-text">Returning users sign in from the same landing page. Make sure the '
    'account type at the top matches your role — a patient email with the Doctor toggle '
    'selected will not sign in. If the session expires while you are browsing, the app '
    'brings you back to this screen automatically.</p>'
)
en.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>Press <b>Sign in</b> on the landing page.</li>'
    '<li><span class="n">2</span>Select your account type: <b>Patient</b> or <b>Doctor</b>.</li>'
    '<li><span class="n">3</span>Enter your email and password, then press <b>Sign in</b>.</li>'
    '</ol>'
)
en.append(shot("en-login.png", "The sign-in screen — choose the account type, then enter your email and password"))

# --- Part 2: patients
en.append(chapter("Part 2 · For patients", "Your health file"))
en.append(
    '<p class="body-text">Everything a patient needs lives behind the left navigation: '
    'the dashboard for a daily overview, your records for the full history, notifications '
    'for reminders and access requests, and the profile page for your QR health card.</p>'
)

en.append('<h3>1 · The dashboard</h3>')
en.append(
    '<p class="body-text">The dashboard is your home screen. It summarises your records, '
    'doctors, vaccination progress and any pending access requests in one glance, and it '
    'lists upcoming health events in your city so you never miss a screening camp or '
    'awareness day.</p>'
)
en.append(shot("en-patient-dashboard.png", "The patient dashboard — key numbers, vaccination progress and upcoming events"))

en.append('<h3>2 · Medical records and vaccinations</h3>')
en.append(
    '<p class="body-text">Open <b>My Records</b> to see every visit added by your doctors: '
    'diagnosis, medicines, notes and the date of each visit. Vaccinations are listed with '
    'their dose count, status and the date of the next dose, so you can plan the next '
    'clinic visit in good time.</p>'
)
en.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>Open <b>My Records</b> from the navigation.</li>'
    '<li><span class="n">2</span>Use the filters to search by doctor, disease or date.</li>'
    '<li><span class="n">3</span>Open a record to read the full visit details.</li>'
    '<li><span class="n">4</span>Export the visible history as a PDF from the export button.</li>'
    '</ol>'
)
en.append(shot("en-records.png", "My Records — the visit history with filters and a PDF export"))

en.append('<h3>3 · Your QR health card</h3>')
en.append(
    '<p class="body-text">Your profile page carries a personal QR health card that encodes '
    'your 12-digit patient ID. Download it, keep it on your phone or print it — any doctor '
    'in the network can scan it to find your file in seconds, even if you arrive '
    'unconscious or without papers.</p>'
)
en.append(shot("en-profile.png", "Profile — your details and the QR health card with the Download QR button"))

en.append('<h3>4 · Approving a doctor\u2019s access request</h3>')
en.append(
    '<p class="body-text">Privacy is the default: a doctor who scans your card cannot open '
    'your history until you say so. Their request lands in <b>Notifications → Requests</b>, '
    'where you approve or deny it. Approve only doctors you actually met — you stay in '
    'control of the file at all times.</p>'
)
en.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>Open <b>Notifications</b> and switch to the <b>Requests</b> tab.</li>'
    '<li><span class="n">2</span>Read the doctor\u2019s name and the request date.</li>'
    '<li><span class="n">3</span>Press <b>Approve</b> to grant access, or <b>Deny</b> to refuse it.</li>'
    '</ol>'
)
en.append(shot("en-notifications.png", "Notifications → Requests — pending requests with the Approve and Deny buttons"))

en.append('<h3>5 · Finding doctors near you</h3>')
en.append(
    '<p class="body-text"><b>Doctors Nearby</b> lists available doctors sorted by distance '
    'from your city, with their specialty, hospital and years of experience. Call ahead '
    'using the listed number before travelling to another town.</p>'
)
en.append(shot("en-doctors.png", "Doctors Nearby — available doctors ranked by distance, with specialty and hospital"))

en.append('<h3>6 · Awareness campaigns</h3>')
en.append(
    '<p class="body-text">The <b>Awareness</b> page explains the most widespread diseases '
    'in Sudan and how to protect your family from each of them. Campaigns and health '
    'events are added regularly — the ones closest to your city also appear on your '
    'dashboard.</p>'
)
en.append(shot("en-campaigns.png", "Awareness campaigns — disease guides and protection steps"))

# --- Part 3: doctors
en.append(chapter("Part 3 · For doctors", "Working with patient files"))
en.append(
    '<p class="body-text">Doctor accounts add three tools on top of the patient view: a '
    'trends dashboard, a structured record form, and the QR scanner that opens a patient '
    'file at the bedside.</p>'
)

en.append('<h3>1 · The trends dashboard</h3>')
en.append(
    '<p class="body-text">The doctor dashboard keeps the patient overview and adds '
    'disease-spread charts by state and city, plus a count of available doctors in your '
    'region. Use it to spot outbreaks early and to check where your patients travel from.</p>'
)
en.append(shot("en-doctor-dashboard.png", "The doctor dashboard — activity overview and disease-spread charts"))

en.append('<h3>2 · Adding a patient record</h3>')
en.append(
    '<p class="body-text">After a visit, open <b>Add Patient Record</b> from the '
    'navigation (or the dashboard shortcut). The form captures the diagnosis, medicines, '
    'visit notes and the patient\u2019s city and state — the data that powers the '
    'disease-trend charts for every doctor on the platform.</p>'
)
en.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>Open <b>Add Patient Record</b>.</li>'
    '<li><span class="n">2</span>Fill the visit fields: diagnosis, medicines, notes.</li>'
    '<li><span class="n">3</span>Confirm the city and state of the visit.</li>'
    '<li><span class="n">4</span>Submit — the record appears instantly in the patient\u2019s history.</li>'
    '</ol>'
)
en.append(shot("en-add-record.png", "Add Patient Record — the structured visit form"))

en.append('<h3>3 · Scanning a patient QR card</h3>')
en.append(
    '<p class="body-text"><b>Scan Patient QR</b> opens a file in seconds, three ways: '
    'live camera scan of the card, manual entry of the 12-digit patient ID, or upload of '
    'a photo of the QR code. If you have no approved access to that patient yet, the app '
    'guides you to send an access request instead.</p>'
)
en.append(shot("en-scan.png", "Scan Patient QR — camera, Enter ID and Upload QR tabs, with the demo ID filled in"))

# --- Part 4: table + FAQ
en.append(chapter("Part 4 · Reference", "Roles at a glance"))
en.append(
    '<p class="body-text">Both account types share the same platform but see it '
    'differently — this table summarises who can do what before registering.</p>'
)
en.append(
    '<table class="compare"><thead><tr><th>Capability</th><th>Patient</th><th>Doctor</th></tr></thead><tbody>'
    '<tr><td>View a full medical history</td><td class="c yes">Own only</td><td class="c yes">Approved patients</td></tr>'
    '<tr><td>Add records, scan QR, request access</td><td class="c no">No</td><td class="c yes">Yes</td></tr>'
    '<tr><td>Approve or deny access requests</td><td class="c yes">Yes</td><td class="c no">No</td></tr>'
    '<tr><td>Browse disease trends by state</td><td class="c no">No</td><td class="c yes">Yes</td></tr>'
    '<tr><td>Carry a QR health card</td><td class="c yes">Yes</td><td class="c no">No</td></tr>'
    '</tbody></table>'
)

en.append('<h3>Frequently asked questions</h3>')
en.append(
    '<div class="faq"><div class="q">I cannot sign in — what should I check?</div>'
    '<div class="a">Check the account type at the top of the form first: a patient email '
    'with the Doctor toggle selected is rejected. Passwords are case-sensitive; if the form '
    'still refuses, retype the password in a plain text editor to rule out keyboard mix-ups.</div></div>'
    '<div class="faq"><div class="q">My doctor cannot see my records. Why?</div>'
    '<div class="a">Doctors open your history only after you approve their access '
    'request. Open Notifications → Requests — if the request is not there, ask the doctor '
    'to scan your QR card again; the request is sent automatically.</div></div>'
    '<div class="faq"><div class="q">How do I switch the interface to Arabic or English?</div>'
    '<div class="a">Use the language button in the top bar of any screen. The whole '
    'interface — menus, forms and layout direction — switches immediately, and your '
    'choice is remembered for the next visit.</div></div>'
    '<div class="faq"><div class="q">Where do I get my QR health card?</div>'
    '<div class="a">Open Profile and scroll to the Health card section, then press '
    'Download QR. Keep the image on your phone or print it and keep it with your '
    'documents.</div></div>'
    '<div class="faq"><div class="q">Who can see my medical data?</div>'
    '<div class="a">Only you, and the doctors whose requests you approved. Nobody else — '
    'not even other patients — can open your file, and a doctor you denied sees nothing.</div></div>'
    '<div class="faq"><div class="q">Can I use my account on another device?</div>'
    '<div class="a">Yes. Sign in from any phone, tablet or computer with the same email '
    'and password — your whole health file travels with you, including your QR card.</div></div>'
)

# ============================= ARABIC =============================
ar = []
ar.append(chapter("القسم ١ · بدء الاستخدام", "مرحبًا بك في صحة وعافية"))
ar.append(
    '<p class="body-text">تحتفظ منصة «صحة وعافية» بملفك الصحي كاملًا في مكان واحد آمن: '
    'السجلات الطبية والتطعيمات وزيارات الأطباء والفعاليات الصحية — بالعربية والإنجليزية، '
    'على أي هاتف أو حاسوب. بصفتك <b>مريضًا</b> فأنت تملك سجلك وتقرر من يستطيع الاطلاع عليه، '
    'وبصفتك <b>طبيبًا</b> تضيف السجلات وتمسح بطاقات المرضى وتتابع انتشار الأمراض في السودان. '
    'يأخذك هذا الدليل المختصر في أول الخطوات بالصورتين مع كل شاشة.</p>'
)
ar.append(
    '<div class="roles">'
    '<div class="role-card"><div class="rc-title">حساب المريض</div>'
    '<div class="rc-body">اطّلع على تاريخك المرضي وفصيلة دمك وتطعيماتك في أي وقت، واحمل بطاقة QR الصحية، '
    'ووافق على من يفتح سجلك من الأطباء، واعرف الأطباء المتاحين قربك.</div></div>'
    '<div class="role-card"><div class="rc-title">حساب الطبيب</div>'
    '<div class="rc-body">أضف سجلات الزيارات والوصفات، وامسح بطاقات QR للمرضى، واطلب الاطلاع على ملفاتهم، '
    'وتابع انتشار الأمراض حسب الولاية والمدينة، واعرض عيادتك على خريطة الأطباء القريبين.</div></div>'
    '</div>'
)
ar.append(
    '<div class="toc"><div class="toc-title">ماذا يوجد في الدليل</div><ol>'
    '<li>إنشاء حسابك وتسجيل الدخول</li>'
    '<li>للمرضى: لوحة المعلومات، السجلات، بطاقة QR، طلبات الوصول، الأطباء القريبون، حملات التوعية</li>'
    '<li>للأطباء: لوحة تتبع الأمراض، إضافة السجلات، مسح بطاقة QR</li>'
    '<li>مقارنة الأدوار والأسئلة الشائعة</li>'
    '</ol></div>'
)
ar.append(shot("ar-landing.png", "الصفحة الرئيسية — أنشئ حسابك أو سجّل الدخول، وزر تبديل اللغة في الشريط العلوي", "ar"))

ar.append('<h3>إنشاء حسابك</h3>')
ar.append(
    '<p class="body-text">يستغرق إنشاء الحساب أقل من دقيقة ويعمل للحسابين من النموذج نفسه. '
    'اختر دورك أولًا فيتكيّف النموذج ليعرض حقول المريض أو الطبيب، ثم أرسله ليتم تسجيل '
    'دخولك تلقائيًا.</p>'
)
ar.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>افتح الموقع واضغط <b>أنشئ حسابك</b>.</li>'
    '<li><span class="n">2</span>اختر <b>مريض</b> أو <b>طبيب</b> أعلى النموذج.</li>'
    '<li><span class="n">3</span>أدخل اسمك وبريدك الإلكتروني وكلمة مرور من 8 أحرف على الأقل.</li>'
    '<li><span class="n">4</span>اضغط <b>إنشاء الحساب</b> — ستصل إلى لوحة المعلومات مسجّلًا دخولك.</li>'
    '</ol>'
)
ar.append(shot("ar-register.png", "نموذج إنشاء الحساب مع مبدّل الدور في الأعلى", "ar"))

ar.append('<h3>تسجيل الدخول</h3>')
ar.append(
    '<p class="body-text">يسجّل المستخدمون الدخول من الصفحة الرئيسية نفسها. تأكد من أن نوع '
    'الحساب في الأعلى يطابق دورك — فلن يُقبل بريد مريض مع اختيار «طبيب». وإذا انتهت '
    'الجلسة أثناء التصفح فسيعيدك التطبيق إلى هذه الشاشة تلقائيًا.</p>'
)
ar.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>اضغط <b>تسجيل الدخول</b> في الصفحة الرئيسية.</li>'
    '<li><span class="n">2</span>اختر نوع الحساب: <b>مريض</b> أو <b>طبيب</b>.</li>'
    '<li><span class="n">3</span>أدخل بريدك وكلمة المرور ثم اضغط <b>تسجيل الدخول</b>.</li>'
    '</ol>'
)
ar.append(shot("ar-login.png", "شاشة تسجيل الدخول — اختر نوع الحساب ثم أدخل البريد وكلمة المرور", "ar"))

ar.append(chapter("القسم ٢ · للمرضى", "ملفك الصحي"))
ar.append(
    '<p class="body-text">كل ما يحتاجه المريض يقع خلف قائمة التنقل: لوحة المعلومات '
    'لنظرة يومية شاملة، والسجلات للتاريخ الكامل، والإشعارات للتذكيرات وطلبات الوصول، '
    'والملف الشخصي لبطاقة QR الصحية.</p>'
)

ar.append('<h3>١ · لوحة المعلومات</h3>')
ar.append(
    '<p class="body-text">لوحة المعلومات هي شاشتك الرئيسية. تجمع لك عدد سجلاتك وأطباءك '
    'وتقدّم التطعيمات وطلبات الوصول المعلّقة في نظرة واحدة، وتعرض الفعاليات الصحية '
    'القادمة في مدينتك كي لا يفوتك مخيم فحص أو يوم توعية.</p>'
)
ar.append(shot("ar-patient-dashboard.png", "لوحة معلومات المريض — الأرقام الرئيسية وتقدّم التطعيمات والفعاليات القادمة", "ar"))

ar.append('<h3>٢ · السجلات الطبية والتطعيمات</h3>')
ar.append(
    '<p class="body-text">افتح <b>سجلاتي</b> لترى كل زيارة أضافها أطباؤك: التشخيص والدواء '
    'والملاحظات وتاريخ كل زيارة. وتُعرض التطعيمات مع عدد الجرعات وحالتها وتاريخ الجرعة '
    'القادمة لتخطط لزيارتك للعيادة في الوقت المناسب.</p>'
)
ar.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>افتح <b>سجلاتي</b> من قائمة التنقل.</li>'
    '<li><span class="n">2</span>استخدم المرشحات للبحث حسب الطبيب أو المرض أو التاريخ.</li>'
    '<li><span class="n">3</span>افتح أي سجل لقراءة تفاصيل الزيارة كاملة.</li>'
    '<li><span class="n">4</span>صدّر السجل الظاهر كملف PDF من زر التصدير.</li>'
    '</ol>'
)
ar.append(shot("ar-records.png", "سجلاتي — تاريخ الزيارات مع المرشحات وزر تصدير PDF", "ar"))

ar.append('<h3>٣ · بطاقة QR الصحية</h3>')
ar.append(
    '<p class="body-text">تحمل صفحة ملفك الشخصي بطاقة QR تُشفّر رقمك التعريفي المكوّن من '
    '12 رقمًا. حمّلها واحتفظ بها في هاتفك أو اطبعها — فأي طبيب في الشبكة يمسحها ليجد '
    'ملفك في ثوانٍ حتى لو وصلت المستشفى دون أوراق.</p>'
)
ar.append(shot("ar-profile.png", "الملف الشخصي — بياناتك وبطاقة QR الصحية مع زر التحميل", "ar"))

ar.append('<h3>٤ · الموافقة على طلب وصول الطبيب</h3>')
ar.append(
    '<p class="body-text">الخصوصية هي الأصل: لا يستطيع الطبيب الذي يمسح بطاقتك فتح سجلك '
    'قبل موافقتك. يصلك طلبه في <b>الإشعارات ← الطلبات</b> حيث توافق أو ترفض. وافق فقط '
    'على الأطباء الذين قابلتهم فعلًا — فالقرار يبقى لك في كل وقت.</p>'
)
ar.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>افتح <b>الإشعارات</b> وانتقل إلى تبويب <b>الطلبات</b>.</li>'
    '<li><span class="n">2</span>اقرأ اسم الطبيب وتاريخ الطلب.</li>'
    '<li><span class="n">3</span>اضغط <b>موافقة</b> لمنح الوصول أو <b>رفض</b> لرفضه.</li>'
    '</ol>'
)
ar.append(shot("ar-notifications.png", "الإشعارات ← الطلبات — الطلبات المعلّقة مع زرّي الموافقة والرفض", "ar"))

ar.append('<h3>٥ · الأطباء القريبون</h3>')
ar.append(
    '<p class="body-text">تعرض صفحة <b>الأطباء القريبون</b> الأطباء المتاحين مرتّبين حسب '
    'المسافة من مدينتك، مع تخصص كل منهم ومستشفاه وسنوات خبرته. اتصل بالرقم المعروض '
    'قبل السفر إلى مدينة أخرى.</p>'
)
ar.append(shot("ar-doctors.png", "الأطباء القريبون — متاحون حسب المسافة مع التخصص والمستشفى", "ar"))

ar.append('<h3>٦ · حملات التوعية</h3>')
ar.append(
    '<p class="body-text">تشرح صفحة <b>التوعية</b> أكثر الأمراض انتشارًا في السودان وكيف '
    'تحمي أسرتك من كل منها. وتُضاف الحملات والفعاليات الصحية باستمرار — وأقربها إلى '
    'مدينتك يظهر أيضًا في لوحة معلوماتك.</p>'
)
ar.append(shot("ar-campaigns.png", "حملات التوعية — أدلة الأمراض وخطوات الوقاية", "ar"))

ar.append(chapter("القسم ٣ · للأطباء", "العمل مع ملفات المرضى"))
ar.append(
    '<p class="body-text">تضيف حسابات الأطباء ثلاث أدوات فوق عرض المريض: لوحة تتبع '
    'الأمراض، ونموذج سجل منظّم، وقارئ QR الذي يفتح ملف المريض عند سريره.</p>'
)

ar.append('<h3>١ · لوحة الطبيب وتتبع الأمراض</h3>')
ar.append(
    '<p class="body-text">تحافظ لوحة الطبيب على نظرة المرضى العامة وتضيف مخططات انتشار '
    'الأمراض حسب الولاية والمدينة، مع عدد الأطباء المتاحين في منطقتك. استخدمها لرصد '
    'الأوبئة مبكرًا ومعرفة من أين يأتي مرضاك.</p>'
)
ar.append(shot("ar-doctor-dashboard.png", "لوحة الطبيب — نظرة النشاط ومخططات انتشار الأمراض", "ar"))

ar.append('<h3>٢ · إضافة سجل مريض</h3>')
ar.append(
    '<p class="body-text">بعد الزيارة افتح <b>إضافة سجل مريض</b> من قائمة التنقل أو من '
    'اختصار اللوحة. يلتقط النموذج التشخيص والدواء وملاحظات الزيارة ومدينة المريض '
    'وولايته — وهي البيانات التي تغذّي مخططات انتشار الأمراض لكل الأطباء على المنصة.</p>'
)
ar.append(
    '<ol class="steps">'
    '<li><span class="n">1</span>افتح <b>إضافة سجل مريض</b>.</li>'
    '<li><span class="n">2</span>املأ حقول الزيارة: التشخيص والأدوية والملاحظات.</li>'
    '<li><span class="n">3</span>أكّد مدينة الزيارة وولايتها.</li>'
    '<li><span class="n">4</span>أرسل النموذج — يظهر السجل فورًا في تاريخ المريض.</li>'
    '</ol>'
)
ar.append(shot("ar-add-record.png", "إضافة سجل مريض — نموذج الزيارة المنظّم", "ar"))

ar.append('<h3>٣ · مسح بطاقة QR</h3>')
ar.append(
    '<p class="body-text">تفتح صفحة <b>مسح QR للمريض</b> الملف في ثوانٍ وبثلاث طرق: مسح '
    'البطاقة بالكاميرا مباشرة، أو إدخال الرقم التعريفي يدويًا، أو رفع صورة لرمز QR. '
    'وإن لم يكن لديك وصول معتمد لذلك المريض فسيوجّهك التطبيق لإرسال طلب وصول بدلًا من ذلك.</p>'
)
ar.append(shot("ar-scan.png", "مسح QR — تبويبات الكاميرا وإدخال الرقم ورفع الصورة، مع الرقم التجريبي مُدخلًا", "ar"))

ar.append(chapter("القسم ٤ · مرجع سريع", "الأدوار في لمحة"))
ar.append(
    '<p class="body-text">يتشارك نوعا الحساب المنصة نفسها لكن كل منهما يراها بشكل مختلف — '
    'تلخص هذه المقارنة من يستطيع فعل ماذا قبل التسجيل.</p>'
)
ar.append(
    '<table class="compare"><thead><tr><th>القدرة</th><th>المريض</th><th>الطبيب</th></tr></thead><tbody>'
    '<tr><td>الاطلاع على تاريخ طبي كامل</td><td class="c yes">سجله فقط</td><td class="c yes">المرضى المعتمدون</td></tr>'
    '<tr><td>إضافة سجلات الزيارات وتعديلها</td><td class="c no">No</td><td class="c yes">نعم</td></tr>'
    '<tr><td>مسح بطاقة QR لمريض</td><td class="c no">No</td><td class="c yes">نعم</td></tr>'
    '<tr><td>طلب الاطلاع على السجلات</td><td class="c no">No</td><td class="c yes">نعم</td></tr>'
    '<tr><td>الموافقة على طلبات الوصول أو رفضها</td><td class="c yes">نعم</td><td class="c no">No</td></tr>'
    '<tr><td>تصفّح انتشار الأمراض حسب الولاية</td><td class="c no">No</td><td class="c yes">نعم</td></tr>'
    '<tr><td>إيجاد الأطباء المتاحين قريبًا</td><td class="c yes">نعم</td><td class="c yes">نعم</td></tr>'
    '<tr><td>حمل بطاقة QR صحية</td><td class="c yes">نعم</td><td class="c no">No</td></tr>'
    '</tbody></table>'
)

ar.append('<h3>الأسئلة الشائعة</h3>')
ar.append(
    '<div class="faq"><div class="q">لا أستطيع تسجيل الدخول — ماذا أفحص؟</div>'
    '<div class="a">تحقق أولًا من نوع الحساب أعلى النموذج: فلن يُقبل بريد مريض مع اختيار «طبيب». '
    'وكلمات المرور حساسة لحالة الأحرف؛ فإن استمر الرفض فأعد كتابة كلمة المرور في محرر نصوص '
    'عادي لاستبعاد اختلاف لوحة المفاتيح.</div></div>'
    '<div class="faq"><div class="q">طبيبي لا يرى سجلاتي — لماذا؟</div>'
    '<div class="a">يفتح الأطباء سجلك بعد موافقتك على طلبهم فقط. افتح الإشعارات ← الطلبات — '
    'وإن لم يكن الطلب موجودًا فاطلب من الطبيب مسح بطاقة QR مرة أخرى؛ يُرسل الطلب تلقائيًا.</div></div>'
    '<div class="faq"><div class="q">كيف أبدّل الواجهة بين العربية والإنجليزية؟</div>'
    '<div class="a">استخدم زر اللغة في الشريط العلوي من أي شاشة. تتبدّل الواجهة كاملة — '
    'القوائم والنماذج واتجاه التصميم — في الحال، ويُحفظ اختيارك للزيارة القادمة.</div></div>'
    '<div class="faq"><div class="q">من أين أحصل على بطاقة QR الصحية؟</div>'
    '<div class="a">افتح الملف الشخصي وانتقل إلى قسم بطاقة QR ثم اضغط تحميل. احتفظ بالصورة '
    'في هاتفك أو اطبعها واحملها مع أوراقك.</div></div>'
    '<div class="faq"><div class="q">من يستطيع رؤية بياناتي الطبية؟</div>'
    '<div class="a">أنت فقط، والأطباء الذين وافقت على طلباتهم. لا أحد غيرهم — ولا حتى '
    'المرضى الآخرون — يستطيع فتح ملفك، والطبيب الذي رفضت طلبه لا يرى شيئًا.</div></div>'
    '<div class="faq"><div class="q">هل أستطيع استخدام حسابي من جهاز آخر؟</div>'
    '<div class="a">نعم. سجّل الدخول من أي هاتف أو حاسوب بالبريد وكلمة المرور نفسهما — '
    'ينتقل معك ملفك الصحي كاملًا بما فيه بطاقة QR.</div></div>'
    '<div class="faq"><div class="q">هل أستطيع تصدير سجلاتي كملف PDF؟</div>'
    '<div class="a">نعم. من صفحة سجلاتي اضغط زر التصدير لتحميل السجل الظاهر على الشاشة — '
    'بعد تطبيق المرشحات — كملف PDF جاهز للطباعة أو الإرسال.</div></div>'
)

# ============================= ASSEMBLE =============================
html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Saha w Afia — New User Guide</title>
{FONTS_LINK}
<style>{CSS}</style>
</head>
<body>

<div class="front-page">
  <div class="corner tl"></div>
  <div class="corner br"></div>
  <div class="brand-en">Saha w Afia</div>
  <div class="brand-ar">صحة وعافية</div>
  <h1>New User Guide</h1>
  <div class="title-ar">دليل المستخدم الجديد</div>
  <p class="subtitle">A quick, picture-first tour of the platform for patients
  and doctors — accounts, records, the QR health card, access requests and more.</p>
  <p class="subtitle-ar">جولة سريعة بالصور في المنصة للمرضى والأطباء — الحسابات والسجلات
  وبطاقة QR الصحية وطلبات الوصول وغيرها.</p>
  <div class="chip" style="margin-top: 26px;">English · دليل عربي في النصف الثاني</div>
  <div class="meta">Saha w Afia · November 2026</div>
</div>

<div class="main-content">
{''.join(en)}
</div>

<div class="main-content ar lang-divider">
{''.join(ar)}
</div>

<div class="ending">
  <div class="corner tl"></div>
  <div class="corner br"></div>
  <div class="big">Keep this guide close</div>
  <div class="big-ar">احتفظ بهذا الدليل في متناول يدك</div>
  <div class="quick">
    <div class="qr-title">Quick reference</div>
    <table>
      <tr><td class="k">Create an account</td><td>Landing page → Create your account</td></tr>
      <tr><td class="k">Download your QR card</td><td>Profile → Health card → Download QR</td></tr>
      <tr><td class="k">Approve a doctor</td><td>Notifications → Requests → Approve</td></tr>
      <tr><td class="k">Find a doctor</td><td>Doctors Nearby</td></tr>
      <tr><td class="k">Switch language</td><td>Language button, top bar</td></tr>
    </table>
  </div>
  <div class="quick quick-ar">
    <div class="qr-title">مرجع سريع</div>
    <table>
      <tr><td class="k">إنشاء حساب</td><td>الصفحة الرئيسية ← أنشئ حسابك</td></tr>
      <tr><td class="k">تحميل بطاقة QR</td><td>الملف الشخصي ← بطاقة QR ← تحميل</td></tr>
      <tr><td class="k">الموافقة على طبيب</td><td>الإشعارات ← الطلبات ← موافقة</td></tr>
      <tr><td class="k">إيجاد طبيب</td><td>الأطباء القريبون</td></tr>
      <tr><td class="k">تبديل اللغة</td><td>زر اللغة في الشريط العلوي</td></tr>
    </table>
  </div>
  <div class="meta">Saha w Afia · صحة وعافية</div>
</div>

</body>
</html>
"""

with open(OUT, "w", encoding="utf-8") as f:
    # Bind em-dashes to the preceding word (NBSP) so a line never starts with "—"
    html = html.replace(" — ", "\u00a0— ")
    f.write(html)
print(f"wrote {OUT} ({len(html)} chars)")
