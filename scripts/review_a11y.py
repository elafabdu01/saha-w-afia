import asyncio
from playwright.async_api import async_playwright

URL = "file:///home/z/my-project/upload/saha_w_afia_landing_page.html"

def lum(c):
    c = c.lstrip('#')
    r, g, b = [int(c[i:i+2], 16)/255 for i in (0, 2, 4)]
    def f(v): return v/12.92 if v <= 0.03928 else ((v+0.055)/1.055)**2.4
    r, g, b = f(r), f(g), f(b)
    return 0.2126*r + 0.7152*g + 0.0722*b

def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return round((hi+0.05)/(lo+0.05), 2)

pairs = [
    ("body text #191C21 on #FAF9F6", "#191C21", "#FAF9F6"),
    ("muted #424752 on #FAF9F6", "#424752", "#FAF9F6"),
    ("muted #424752 on #F2F3FB", "#424752", "#F2F3FB"),
    ("muted #424752 on #FFFFFF", "#424752", "#FFFFFF"),
    ("link #1565C0 on #FAF9F6", "#1565C0", "#FAF9F6"),
    ("link #1565C0 on #F2F3FB", "#1565C0", "#F2F3FB"),
    ("white on primary #1565C0", "#FFFFFF", "#1565C0"),
    ("white on #004D99", "#FFFFFF", "#004D99"),
    ("badge text #475C80 on #C0D5FF", "#475C80", "#C0D5FF"),
    ("tertiary #FFDFC8 on #9C5300", "#FFDFC8", "#9C5300"),
    ("success #15803D on #FFFFFF", "#15803D", "#FFFFFF"),
    ("warning #B45309 on #FFFFFF", "#B45309", "#FFFFFF"),
    ("primary #1565C0 on #F2F3FB (stat)", "#1565C0", "#F2F3FB"),
]
for name, a, b in pairs:
    print(f"{ratio(a,b):>5}:1  {name}")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto(URL, wait_until="networkidle")
        await pg.wait_for_timeout(500)

        # anchor offset under sticky header
        await pg.click('a[href="#statistics"]')
        await pg.wait_for_timeout(700)
        off = await pg.evaluate("""() => {
          const h = document.querySelector('#statistics h2');
          const hdr = document.querySelector('header');
          return {headingTop: Math.round(h.getBoundingClientRect().top), headerH: Math.round(hdr.getBoundingClientRect().height)};
        }""")
        print("anchor landing:", off)

        # focus visibility on primary CTA
        await pg.evaluate("document.querySelector('#panel-patient a').focus()")
        f = await pg.evaluate("""() => {
          const el = document.activeElement;
          const s = getComputedStyle(el);
          return {outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, outlineColor: s.outlineColor, boxShadow: s.boxShadow};
        }""")
        print("focus on hero primary CTA:", f)

        # keyboard arrow support on tablist
        kb = await pg.evaluate("""() => {
          const t = document.querySelector('#tab-patient');
          t.focus();
          const ev = new KeyboardEvent('keydown', {key:'ArrowRight', bubbles:true});
          t.dispatchEvent(ev);
          return {active: document.activeElement.id, selected: document.querySelector('#tab-doctor').getAttribute('aria-selected')};
        }""")
        print("arrow key on role tabs:", kb)

        # tab order count / focusable in header on mobile
        await pg.set_viewport_size({"width":390,"height":844})
        vis = await pg.evaluate("""() => {
          const navLinks = [...document.querySelectorAll('header nav a')];
          return navLinks.map(a => ({text:a.textContent.trim(), visible: a.getBoundingClientRect().width>0}));
        }""")
        print("mobile nav:", vis)

        # heading outline after anchor with scroll
        await pg.evaluate("window.scrollTo(0,0)")
        await b.close()

asyncio.run(main())
