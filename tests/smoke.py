"""Exercise keyboard movement and conversation against the standalone game."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1152,'height':704})
 p.goto(Path('Dvor.html').resolve().as_uri())
 p.wait_for_function('window.started',timeout=90000)
 p.screenshot(path='tests/cover.jpg')
 p.get_by_text('Play story',exact=True).click()
 # Reduced test resolution keeps the keyboard traversal practical in software-rendered Chromium.
 p.evaluate('renderer.setPixelRatio(.65);renderer.shadowMap.enabled=false;resize()')
 p.wait_for_function('!!film',timeout=120000)
 # Once for the opening in 2026, and once for the start of chapter 1
 for _ in range(20):
  if p.evaluate('rope.run'):break
  p.keyboard.press('Escape');p.wait_for_timeout(2500)
 p.wait_for_function('rope.run',timeout=120000)
 p.evaluate('()=>{[px,pz]=spot(-8,0);yaw=Math.PI/2}')
 p.keyboard.down('Shift');p.keyboard.down('w');p.wait_for_function('px>archX-4.4',timeout=120000);p.keyboard.up('w');p.keyboard.up('Shift')
 p.keyboard.press('e');p.wait_for_function('!!answers',timeout=120000)
 p.screenshot(path='tests/encounter.png')
 p.keyboard.press('1');p.wait_for_function("rope.mode==='open'&&!film",timeout=120000)
 assert p.evaluate('[state.money,rope.way]')==[4,'paid']
 print('Walked up to Kirill, talked, and paid him, all with the keyboard')
 b.close()
