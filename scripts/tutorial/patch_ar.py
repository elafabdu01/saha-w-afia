#!/usr/bin/env python3
"""Apply the remaining AR-section compressions to build_html.py (regex-safe)."""
import re

p = "build_html.py"
src = open(p, encoding="utf-8").read()

# 1. Trim AR reference intro (drop the "لتوجيه المستخدمين الجدد إلى الدور الصحيح" clause)
old_intro = re.search(
    r"ar\.append\(chapter\(\"القسم ٤[^\n]*\n"
    r"ar\.append\(\n"
    r"(\s*)'<p class=\"body-text\">.*?</p>'\n"
    r"\)",
    src, re.S)
if old_intro:
    new_block = (
        'ar.append(chapter("القسم ٤ · مرجع سريع", "الأدوار في لمحة"))\n'
        'ar.append(\n'
        "    '<p class=\"body-text\">يتشارك نوعا الحساب المنصة نفسها لكن كل منهما يراها بشكل مختلف\u00a0— '\n"
        "    'تلخص هذه المقارنة من يستطيع فعل ماذا قبل التسجيل.</p>'\n"
        '    )'.replace("    )", ")")
    )
    src = src[:old_intro.start()] + new_block + src[old_intro.end():]
    print("1. AR intro trimmed")
else:
    print("1. AR intro NOT FOUND")

# 2. Remove the AR "قراءة حملات التوعية" table row
row_pat = re.compile(r"\s*'<tr><td>قراءة حملات التوعية.*?</tr>'")
m = row_pat.search(src)
if m:
    src = src[:m.start()] + src[m.end():]
    print("2. AR table row removed")
else:
    print("2. AR table row NOT FOUND")

# 3. Shorten AR FAQ1 answer
old_a = re.search(r"'<div class=\"faq\"><div class=\"q\">لا أستطيع تسجيل الدخول.*?</div></div>'", src, re.S)
if old_a:
    new_faq = (
        "'<div class=\"faq\"><div class=\"q\">لا أستطيع تسجيل الدخول\u00a0— ماذا أفحص؟</div>'\n"
        "    '<div class=\"a\">تحقق أولًا من نوع الحساب أعلى النموذج: فلن يُقبل بريد مريض مع اختيار «طبيب». '\n"
        "    'وكلمات المرور حساسة لحالة الأحرف؛ فإن استمر الرفض فأعد كتابة كلمة المرور في محرر نصوص '\n"
        "    'عادي لاستبعاد اختلاف لوحة المفاتيح.</div></div>'"
    )
    src = src[:old_a.start()] + new_faq + src[old_a.end():]
    print("3. AR FAQ1 shortened")
else:
    print("3. AR FAQ1 NOT FOUND")

open(p, "w", encoding="utf-8").write(src)
print("saved")
