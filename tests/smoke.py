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
 p.keyboard.down('Shift');p.keyboard.down('w');p.wait_for_function('px>archX-5',timeout=120000);p.keyboard.up('w');p.keyboard.up('Shift')
 p.keyboard.press('e')
 p.get_by_text('Since when?',exact=True).wait_for()
 p.screenshot(path='tests/encounter.png')
 p.get_by_text('Since when?',exact=True).click()
 p.get_by_text('Ask for the caretaker',exact=True).click()
 p.get_by_text('Go find him',exact=True).click()
 assert p.evaluate('state.intro')==3
 print('Caretaker route selected')
 b.close()
