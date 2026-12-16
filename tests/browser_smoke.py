"""End-to-end smoke test. Start HydroWeave with a fresh temporary database."""
import csv
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('HYDROWEAVE_TEST_CHROMIUM'))
    page=browser.new_page(viewport={'width':1280,'height':720},accept_downloads=True)
    errors=[]
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.on('console', lambda m: errors.append(m.text) if m.type=='error' else None)
    page.goto(os.environ.get('HYDROWEAVE_TEST_URL', 'http://127.0.0.1:8501'))
    page.get_by_role('button',name='Start with published data').click()  # Fresh test workspace
    page.get_by_role('button',name='Create Study',exact=True).click()
    expect(page.get_by_role('heading',name='Experiment Setup')).to_be_visible()
    page.get_by_role('button',name='Preview Published',exact=True).click()
    expect(page.get_by_role('dialog')).to_contain_text('1st_absorb_weight.csv')
    page.get_by_role('button',name='Close dialog').click()
    page.get_by_role('button',name='Validate Inputs',exact=True).click()
    expect(page.get_by_role('status').filter(has_text='Inputs passed')).to_be_visible()
    page.get_by_role('button',name='Run Simulation',exact=True).click()
    expect(page.get_by_role('heading',name='Virtual Laboratory')).to_be_visible()
    page.get_by_role('slider',name='Simulation time').press('ArrowRight')
    expect(page.locator('[data-average]')).not_to_have_text('0%')
    page.get_by_role('button',name='Reset to time zero').click()
    expect(page.locator('[data-average]')).to_have_text('0%')
    page.get_by_role('button',name='Change Parameters',exact=True).click()
    page.get_by_role('button',name='Research Brief',exact=True).click()
    page.get_by_label('Describe the experiment').fill('Run cycle 10 for 12 hours')
    page.get_by_role('button',name='Interpret Brief',exact=True).click()
    expect(page.get_by_role('dialog')).to_contain_text('720 min')
    page.get_by_role('button',name='Apply to Setup').click()
    expect(page.get_by_label('Exposure time (min)',exact=True)).to_have_value('720')
    page.get_by_label('Scenario name').fill('Cycle 10 comparison')
    page.get_by_role('button',name='Run Simulation',exact=True).click()
    expect(page.get_by_role('heading',name='Virtual Laboratory')).to_be_visible()
    page.get_by_role('button',name='Results Studio').last.click()
    expect(page.get_by_role('heading',name='Results Studio')).to_be_visible()
    plot=page.locator('[data-chart="uptake"]')
    expect(plot.locator('.g-ytitle .ytitle')).to_be_visible()
    page.get_by_role('button',name='Scenario Comparison').click()
    expect(page.get_by_role('heading',name='Difference at shared time')).to_be_visible()
    expect(page.locator('[data-delta]')).to_contain_text('720 min')
    page.get_by_role('button',name='Export Report').click()
    with page.expect_download() as event:
        page.get_by_role('button',name='Simulation Curve · CSV').click()
    row=list(csv.DictReader(event.value.path().open()))[-1]
    assert float(row['time_min'])==720.0, row
    with page.expect_download() as event:
        page.get_by_role('button',name='Download Durability Passport').click()
    assert event.value.path().read_bytes().startswith(b'%PDF')
    page.get_by_role('button',name='Experiment Setup',exact=True).click()
    page.get_by_role('button',name='Upload or drop CSV').click()
    page.locator('input[type=file][name=csv]').set_input_files({
        'name':'synthetic-browser-fixture.csv','mimeType':'text/csv',
        'buffer':b'time_min,uptake_pct,specimen_id\n0,0,demo\n10,1,demo\n20,1.6,demo\n60,3,demo\n100,4,demo\n'})
    page.get_by_role('checkbox').check()
    page.get_by_role('button',name='Validate and Attach').click()
    expect(page.get_by_role('status').filter(has_text='Imported 5')).to_be_visible()
    page.get_by_role('button',name='Preview CSV').click()
    expect(page.get_by_role('dialog')).to_contain_text('synthetic-browser-fixture.csv')
    page.get_by_role('button',name='Close dialog').click()
    page.locator('#hw-image').set_input_files(str(Path.cwd()/'static'/'flax.webp'))
    expect(page.get_by_alt_text('Attached specimen photograph')).to_be_visible()
    page.get_by_role('button',name='Run Simulation').click()
    expect(page.get_by_role('heading',name='Virtual Laboratory')).to_be_visible()
    expect(page.get_by_text('User-supplied measurements.',exact=False)).to_be_visible()
    page.get_by_role('button',name='Balance',exact=True).click()
    expect(page.get_by_text('Mass records unavailable')).to_be_visible()
    expect(page.get_by_role('button',name='Record observation')).to_be_disabled()
    page.reload()
    expect(page.get_by_role('heading',name='Research Workspace')).to_be_visible()
    page.get_by_role('button',name='Open Flax Composite Ageing').click()
    expect(page.get_by_label('Scenario name')).to_have_value('Cycle 10 comparison')
    page.locator('aside.sidebar').get_by_role('button',name='Data & Sources',exact=True).click()
    page.get_by_role('button',name='Mechanical Evidence',exact=True).click()
    page.get_by_role('button',name='Load Stress–Strain Curve').click()
    expect(page.get_by_role('heading',name='Published Stress–Strain Curve')).to_be_visible()
    page.get_by_label('Direction',exact=True).select_option('transverse')
    page.get_by_role('button',name='Load Stress–Strain Curve').click()
    expect(page.get_by_text('4-Tensile Property/strain-stress/W-20-dry-1.csv',exact=False)).to_be_visible()
    page.set_viewport_size({'width':390,'height':844})
    page.get_by_role('button',name='Research Workspace',exact=True).click()
    expect(page.get_by_role('heading',name='Research Workspace')).to_be_visible()
    assert page.locator('#hydroweave').evaluate('el => el.scrollWidth <= el.clientWidth'), 'mobile horizontal overflow'
    assert not errors, errors
    print('Advanced browser workflow passed.',flush=True)
    browser.close()
