from pathlib import Path
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for w in [390,1280]:
  p=b.new_page(viewport={'width':w,'height':844});p.set_default_timeout(3000)
  p.on('pageerror',lambda e: print(e))
  p.route('https://**',lambda r:r.abort())
  p.goto((Path(__file__).resolve().parents[1] / 'index.html').as_uri())
  p.click('#hybridDemo')
  print(w,p.inner_text('#hStatus'),p.eval_on_selector('#hybrid','e=>[e.clientWidth,e.scrollWidth]'))
  assert p.is_enabled('#hExport')
  p.fill('#hGoal','29');assert not p.is_enabled('#hExport')
  p.fill('#hGoal','30')
  p.locator('select[name=mode]').nth(2).select_option('story');assert not p.is_enabled('#hExport')
  p.locator('select[name=mode]').nth(2).select_option('board')
  p.locator('[name=bridge]').first.fill('تعديل');p.click('#hSave')
  p.reload();p.click('#hybridDemo')
  with p.expect_download() as d:p.click('#hExport')
  data=json.load(open(d.value.path()));assert data['shots'][0]['bridge']=='تعديل' and data['shots'][-1]['end']==30
  p.click('#hClose');p.click('#runDemo');p.click('#hybridProject');print(p.inner_text('#hStatus'))
  assert p.input_value('#hGoal')=='150'
  for el in p.locator('article [name=visual],article [name=bridge]').all(): el.fill('مثال')
  p.click('#hSave');p.reload();p.locator('#history button').first.click();p.click('#hybridProject')
  assert p.is_enabled('#hExport')
  print('PASS')
