from pathlib import Path
from tempfile import gettempdir

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "docs" / "submission" / "IntentDesk-SpectoV.html"
PDF = ROOT / "docs" / "submission" / "IntentDesk-SpectoV.pdf"
PREVIEW = Path(gettempdir()) / "opencode" / "intentdesk-deck"
PREVIEW.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, channel="chrome")
    context = browser.new_context(
        viewport={"width": 1280, "height": 720},
        device_scale_factor=1,
    )
    page = context.new_page()
    page.goto(HTML.as_uri(), wait_until="load")
    page.evaluate(
        """async () => {
          await document.fonts.ready;
          await Promise.all(Array.from(document.images).map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            });
          }));
        }"""
    )
    page.wait_for_timeout(500)

    slides = page.locator(".slide")
    count = slides.count()
    print("slides", count)
    for index in range(count):
        path = PREVIEW / f"slide-{index + 1:02d}.png"
        slides.nth(index).screenshot(path=str(path))
        print("preview", path)

    page.pdf(
        path=str(PDF),
        width="13.333in",
        height="7.5in",
        print_background=True,
        prefer_css_page_size=True,
        margin={"top": "0", "right": "0", "bottom": "0", "left": "0"},
    )
    print("pdf", PDF, PDF.stat().st_size, "bytes")
    context.close()
    browser.close()
