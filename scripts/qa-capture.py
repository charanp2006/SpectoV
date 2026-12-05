from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = "http://localhost:5173"
OUT = Path("docs/submission/screenshots")
OUT.mkdir(parents=True, exist_ok=True)

console_errors = []


def prepare(page, path, wait=2400):
    response = page.goto(f"{BASE}{path}", wait_until="networkidle")
    page.wait_for_timeout(wait)
    return response.status if response else None


def capture(page, name, full_page=False):
    page.screenshot(path=str(OUT / f"{name}.png"), full_page=full_page)
    print(f"captured {name}")


def scroll_to(page, selector):
    page.locator(selector).evaluate("el => el.scrollIntoView({ block: 'start' })")
    page.wait_for_timeout(350)


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, channel="chrome")
    context = browser.new_context(
        viewport={"width": 1440, "height": 960},
        device_scale_factor=1,
    )
    page = context.new_page()
    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)

    page.goto(BASE, wait_until="networkidle")
    page.evaluate("localStorage.clear()")
    status = prepare(page, "/")
    print("landing status", status)
    capture(page, "01-landing-light")

    status = prepare(page, "/access")
    print("access status", status)
    logo = page.locator(".access-logo")
    logo.screenshot(path=str(OUT / "02-access-logo-final.png"))
    logo_dimensions = logo.evaluate(
        "el => ({ width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height })"
    )
    print("access logo", logo_dimensions)
    capture(page, "03-access-light")

    status = prepare(page, "/workspace")
    print("workspace status", status)
    capture(page, "04-workspace-light")

    page.get_by_role("button", name="Today’s failures").click()
    page.get_by_role("button", name="Build review plan").click()
    page.wait_for_timeout(900)
    print("plan cards", page.locator(".plan-card").count())
    scroll_to(page, "#intent-panel")
    capture(page, "11-plan-review")
    page.locator("#intent-panel").screenshot(path=str(OUT / "11b-plan-panel.png"))

    page.get_by_role("button", name="Run plan").click()
    page.wait_for_timeout(1100)
    print("report cards", page.locator(".report-card").count())
    scroll_to(page, "#intent-panel")
    capture(page, "12-report-preview")
    page.locator(".report-card").screenshot(path=str(OUT / "12b-report-card.png"))

    page.get_by_role("button", name="Payments", exact=True).click()
    page.wait_for_timeout(700)
    page.locator("#intent-input").fill("Refund today's failed payment for Kabir Shah.")
    page.get_by_role("button", name="Build review plan").click()
    page.wait_for_timeout(700)
    scroll_to(page, "#intent-panel")
    capture(page, "13-denied-request")
    page.locator("#intent-panel").screenshot(path=str(OUT / "13b-denied-panel.png"))

    page.get_by_role("button", name="Activity", exact=True).click()
    page.wait_for_timeout(900)
    print("audit entries", page.locator(".log-entry").count())
    scroll_to(page, "#activity-panel")
    capture(page, "14-activity-with-events")
    capture(page, "05-activity-light")

    page.get_by_role("button", name="Switch to dark theme").click()
    page.wait_for_timeout(700)
    capture(page, "06-activity-dark")

    prepare(page, "/access")
    capture(page, "07-access-dark")

    page.evaluate("localStorage.setItem('intentdesk.theme.v1', 'light')")
    page.set_viewport_size({"width": 390, "height": 844})
    prepare(page, "/")
    capture(page, "08-landing-mobile")

    prepare(page, "/access")
    capture(page, "09-access-mobile")

    prepare(page, "/workspace")
    capture(page, "10-workspace-mobile")

    print("console errors", console_errors)
    context.close()
    browser.close()
