import asyncio, json
from playwright.async_api import async_playwright

URL = "file:///home/z/my-project/upload/saha_w_afia_landing_page.html"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        out = {}
        for name, vp in [("desktop", {"width":1440,"height":900}), ("mobile", {"width":390,"height":844})]:
            pg = await b.new_page(viewport=vp, device_scale_factor=1)
            errs = []
            pg.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type in ("error","warning") else None)
            pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
            await pg.goto(URL, wait_until="networkidle")
            await pg.wait_for_timeout(1200)
            out[name] = await pg.evaluate("""() => {
              const de = document.documentElement;
              const overflowing = [...document.querySelectorAll('*')].filter(el => {
                const r = el.getBoundingClientRect();
                return r.right > window.innerWidth + 1 || r.left < -1;
              }).slice(0,12).map(el => el.tagName + '.' + (el.className||'').toString().slice(0,60) + ' right=' + Math.round(el.getBoundingClientRect().right));
              const imgs = [...document.images].map(i => ({alt:(i.alt||'').slice(0,40), w:i.naturalWidth, h:i.naturalHeight, rendered:[Math.round(i.getBoundingClientRect().width),Math.round(i.getBoundingClientRect().height)], loading:i.loading, cls:Math.round(i.getBoundingClientRect().height)}));
              const fonts = [...document.fonts].map(f => f.family + ' ' + f.weight + ' ' + f.status);
              const h = [...document.querySelectorAll('h1,h2,h3')].map(e => e.tagName + ': ' + e.textContent.trim().slice(0,60));
              const links = [...document.querySelectorAll('a')].map(a => (a.getAttribute('href')||'') + ' | ' + a.textContent.trim().replace(/\\s+/g,' ').slice(0,40));
              const btns = [...document.querySelectorAll('button')].map(x => x.textContent.trim().replace(/\\s+/g,' '));
              return {
                scrollW: de.scrollWidth, clientW: de.clientWidth,
                docH: de.scrollHeight, vh: window.innerHeight,
                overflowing, imgs, fonts: [...new Set(fonts)], h, links, btns,
                hasMetaDesc: !!document.querySelector('meta[name=description]'),
                hasOG: !!document.querySelector('meta[property="og:title"]'),
                hasFavicon: !!document.querySelector('link[rel*="icon"]'),
                hasSkip: !!document.querySelector('a[href="#main"],a.skip-link'),
                h1Count: document.querySelectorAll('h1').length,
              };
            }""")
            out[name]["console"] = errs[:10]
            await pg.screenshot(path=f"/tmp/render/shot_{name}.png", full_page=True)
            await pg.close()
        await b.close()
        print(json.dumps(out, indent=1, ensure_ascii=False))

asyncio.run(main())
