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
 # An errand from before there was a story, once the story's over, to go from door to bench with the keyboard
 job=p.evaluate("extra.findIndex(q=>workMode(q)!=='repair')")
 p.evaluate("i=>{state=initial();state.chapter=100;state.decisions=Array(100).fill(0);state.intro=4;state.roam=true;trackJob(i);state.accepted=[i];state.stage=1;go(extra[i].v)}",job)
 p.keyboard.press('e');wait('indoors===trackedWork().v')
 walk('w','pz<1.03');p.keyboard.press('e');press('Start task')
 wait('workStations.length===3')
 # Over to whichever's the right one, going round the desk
 tx,tz=p.evaluate("(s=>[s.x,s.z])(workStations.find(s=>s.name===correctWork(trackedWork())))")
 walk('s',f'pz>{max(2.05,tz)-.1}')
 if abs(tx)>.3:walk('a' if tx<0 else 'd',f'px<{tx+.5}' if tx<0 else f'px>{tx-.5}')
 if tz<1.6:walk('w',f'pz<{tz+.9}')
 p.keyboard.press('e');wait('activeWork().phase===1')
 p.screenshot(path='tests/carry.jpg')
 p.reload();wait('window.started');press('Continue')
 wait('indoors===trackedWork().v&&activeWork().phase===1')
 walk('s','pz>1.9') if p.evaluate('pz<1.9') else None;walk('d','px>-.12') if p.evaluate('px<-.12') else walk('a','px<.12');walk('w','pz<.95')
 p.keyboard.press('e');wait(f'state.done.includes({job})');p.evaluate('closePanel()')
 print('Keyboard mission completed; collected item and room restored after reload',flush=True)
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
