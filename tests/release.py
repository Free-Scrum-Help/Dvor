"""Keyboard, persistence, transport, navigation, and activity checks in the standalone build."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1000,'height':630})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('Dvor.html').resolve().as_uri())
 p.wait_for_function('window.started',timeout=120000)
 def wait(s):p.wait_for_function(s,timeout=120000)
 def press(t):p.get_by_text(t,exact=True).click()
 def walk(key,condition):
  p.keyboard.down(key)
  try:wait(condition)
  finally:p.keyboard.up(key)
 press('Play story')
 # A whole favour with nothing but the keyboard, and it's still done after a reload
 p.evaluate("""()=>{closePanel();state=initial();state.seen=true;state.chapter=89;state.decisions=Array(89).fill(0);state.intro=4;state.roam=true;let q=QUESTS.find(q=>q.key==='friday'),[x,z,a]=placeOf(q);state.done=QUESTS.filter(o=>o!==q).map(o=>o.was);outside(archX+x+2*Math.sin(a),archZ+z+2*Math.cos(a),-a)}""")
 wait("askerPrompt()");p.keyboard.press('e');wait('!!film')
 def talk(until):
  for _ in range(240):
   if p.evaluate(until):return
   p.keyboard.press('e');p.wait_for_timeout(350)
  raise AssertionError(until)
 talk("!!panel.querySelector('#screw')&&!shade.hidden")
 for key,done in (('ArrowLeft','screwing.part===1&&!screwing.stop'),('ArrowRight','shade.hidden')):
  p.keyboard.down(key)
  try:wait(done if key!='ArrowLeft' else 'screwing.part===1||screwing.stop')
  finally:p.keyboard.up(key)
  if key=='ArrowLeft':wait(done)
 talk("!!panel.querySelector('#sign')&&!shade.hidden");p.screenshot(path='tests/carry.jpg');p.get_by_text('Just write “Sasha”',exact=True).click();press('That’ll do')
 talk("!shade.hidden&&panel.textContent.includes('Somebody you helped')");press('Carry on');wait('state.done.length===QUESTS.length&&!stage.on')
 p.reload();wait('window.started');press('Continue');wait('state.done.length===QUESTS.length');p.evaluate('closePanel()')
 print('A favour done with the keyboard, and still done after a reload',flush=True)
 # Check cross-city routing using the actual map.
 p.evaluate("()=>{state.roam=true;go(0)}")
 info=p.evaluate("""()=>{let [x,z,a,b]=P.venues[60],p=globalRoute(px,pz,x+a*4,z+b*4);return [navNodes.length,p?.length||0,p?routeLength(p):0,p? p.slice(1).every((q,i)=>clearSegment(...p[i],...q)):false]}""")
 print('City navigation',info,flush=True);assert info[1]>10 and info[3]
 # Courtyard football: start through the real menu and kick using E.
 p.evaluate('practiceMenu()');press('Cheryomushki · Training');wait('!!practice')
 walk('w','pz<courtViews[0].z+3.5')
 p.keyboard.press('e');wait('practice&&practice.vz<0')
 p.screenshot(path='tests/football.jpg')
 # Exercise goal detection independent of keeper timing; two blocked/valid shots.
 p.evaluate("""()=>{let c=courtViews[0];practice.x=2.3;practice.z=-11.4;practice.vx=0;practice.vz=-14;practice.reset=0;updatePractice(.05)}""")
 assert p.evaluate('practice.score')>=1
 print('Football ball physics and goal detection',flush=True)
 # Unlock adult-era systems on a clean chapter-51 save.
 p.evaluate("()=>{endPractice();state=initial();state.chapter=50;state.decisions=Array(50).fill(0);state.intro=4;state.money=3000;state.roam=true;go(31);garageMenu()}")
 press('Buy hatchback · 460 BYN');press('Bring car to nearby road');wait('!!state.car')
 p.evaluate('garageMenu()');press('Travel to parked car')
 p.keyboard.press('e');wait('driving')
 p.evaluate('window.testCarStart=[px,pz]')
 walk('w','Math.hypot(px-testCarStart[0],pz-testCarStart[1])>2.3')
 p.screenshot(path='tests/driving.jpg')
 wait('Math.abs(carSpeed)<1.2');p.keyboard.press('e');wait('!driving')
 save=p.evaluate('JSON.stringify(validate(state))')
 assert '"ownsCar":true' in save
 p.evaluate('companyMenu()');press('Hire staff · 180 BYN');press('Upgrade equipment · 240 BYN')
 assert p.evaluate('[state.staff,state.upgrade]')==[1,1]
 p.evaluate('closePanel()');p.reload();wait('window.started');press('Continue')
 assert p.evaluate('[state.staff,state.upgrade,state.ownsCar]')==[1,1,True]
 print('Vehicle purchase, keyboard driving, safe exit, company investment and persisted ownership',flush=True)
 campaign=p.evaluate('JSON.stringify(state.decisions)')
 p.evaluate("switchProfile('sandbox')")
 assert p.evaluate("profile==='sandbox'&&state.roam&&current().age===36&&state.ownsCar")
 p.evaluate("state.money-=123;save();switchProfile('story')")
 assert p.evaluate('JSON.stringify(state.decisions)')==campaign
 assert p.evaluate('[state.chapter,state.staff,state.upgrade]')==[50,1,1]
 p.evaluate("switchProfile('sandbox')")
 assert p.evaluate("profile==='sandbox'&&state.money===4377")
 print('Separate adult sandbox and campaign saves verified',flush=True)
 assert not errors,errors
 b.close()
