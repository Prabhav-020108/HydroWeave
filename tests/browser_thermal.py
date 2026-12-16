"""Run against a disposable HydroWeave server."""
import csv
import json
import os
from uuid import uuid4
from playwright.sync_api import expect, sync_playwright


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("HYDROWEAVE_TEST_CHROMIUM"),
                                args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1440, "height": 940})
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(os.environ.get("HYDROWEAVE_TEST_URL", "http://127.0.0.1:8501"))

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    def export(name):
        with page.expect_download() as event:
            click(name)
        return event.value.path()

    title = "Thermal " + uuid4().hex[:8]
    page.locator(".heat-card").click()
    page.get_by_label("Study title").fill(title)
    click("Create Study")
    click("Run thermal cycle")
    click("Hold")
    expect(page.locator(".oven-fallback")).to_be_hidden()
    expect(page.locator("[data-sensor]").nth(2)).to_contain_text("57.67")
    page.get_by_label("Thermocouple depth").press("End")
    expect(page.locator("[data-depth]")).to_contain_text("19.8438")
    page.get_by_label("Thermal camera").uncheck()
    click("Cool")
    expect(page.locator("[data-stage]")).to_have_text("Air cooling")
    page.get_by_label("Thermal speed").select_option("100")
    click("Play thermal cycle")
    expect(page.locator("[data-clock]")).not_to_contain_text("40 min 01 s")
    click("Pause thermal cycle")
    click("End")
    click("Record observation")
    page.get_by_label("Notes (optional)").fill("Reference plate")
    click("Save observation")
    click("Lab notebook (1)")
    expect(page.get_by_role("dialog")).to_contain_text("Reference plate")
    click("Close dialog")
    click("Analysis")
    expect(page.locator('[data-chart="thermal-analysis"] .ytitle')).to_be_visible()
    expect(page.locator(".thermal-panel")).to_contain_text("86.08 min")
    assert export("Thermal PDF").read_bytes().startswith(b"%PDF")
    data = json.loads(export("Run JSON").read_text(encoding="utf8"))
    assert data["config"]["material"] == "glass"
    with export("History CSV").open() as f:
        assert float(list(csv.DictReader(f))[-1]["time_min"]) == 220
    assert len(export("Field CSV").read_bytes().splitlines()) == len(data["result"]["times"])*64+1
    page.get_by_label("Cooling air").select_option("forced")
    page.get_by_label("Cycle name").fill("Fan trial")
    click("Run thermal cycle")
    expect(page.get_by_role("heading", name="Fan trial")).to_be_visible()
    click("Compare cycles")
    click("A")
    expect(page.locator("[data-feedback]")).to_contain_text("Correct")
    click("End")
    expect(page.locator("[data-compare-core]")).to_have_count(2)
    for width in [390, 800, 1200]:
        page.set_viewport_size({"width": width, "height": 858})
        for mode in ["Analysis", "Furnace", "Compare cycles"]:
            click(mode)
            assert page.locator("#hydroweave").evaluate("e=>e.scrollWidth<=e.clientWidth"), (mode, width)
    page.get_by_label("Saved thermal cycle").select_option(index=0)
    click("Lab notebook (1)")
    click("Close dialog")
    click("Experiment Setup")
    click("Run Simulation")
    expect(page.locator("[data-run] option")).to_have_count(1)
    click("Thermal Cycling")
    expect(page.locator("[data-choose] option")).to_have_count(2)
    page.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:get.call(this,k,...a)}""")
    page.reload()
    click("Open " + title)
    click("Thermal Cycling")
    expect(page.locator(".oven-fallback")).to_be_visible()
    expect(page.locator("[data-choose] option")).to_have_count(2)
    assert not errors, errors
    browser.close()
    print("Thermal research workflow passed.")
