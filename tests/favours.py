"""Plays the favours from act 4 onwards, and the supper at the end: each one the easy way, then getting it wrong first, then walking off
in the middle of it. tests/favours.js knows how to do them. Run from the top folder: python tests/favours.py [favour,favour]"""
import os,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
sys.argv,given=sys.argv[:1]+['6'],sys.argv
import later
from act1 import PLAYER,HURRY,Quiet
from act2 import MORE as MATCH
KEYS=given[1].split(',') if len(given)>1 else 'race sofa domino dance fish board goal photo bulb phone drive friday taste marks table'.split()
ASK="""k=>{closePanel();state=initial();state.seen=true;let q=QUESTS.find(q=>q.key===k),n=Math.min(100,q.from+1);state.chapter=n;state.decisions=Array(n).fill(0);state.end='d';state.done=QUESTS.filter(o=>o!==q).map(o=>o.was);state.roam=true;rope.on=false;let [x,z,a]=placeOf(q);outside(archX+x+2*Math.sin(a),archZ+z+2*Math.cos(a),-a)}"""
LEFT="[stage.on,Object.keys(stage.who).length,!!film,!!stageRoom,city.visible,document.body.className.replace('touch','').trim(),!!stage.night,cardNow(),!!document.querySelector('#finder'),!!actor.arms,!!actor.squat,!!actor.base,!!actor.lift,actor.rotation.z,!!(racing||waltzing||witness||moving_||biting_||scraping||shooting||finder||hearing||phoning||fronts_||screwing||tasting||torchy_),camera.rotation.order]"
WHERE="[!!document.querySelector('#finder'),window.reports,stage.fell,stage.tick?.toString().slice(0,60),[...keep].slice(-3),spoken?.id,waits.length,!!film?.shot,!!finder&&[finder.ready,finder.now,finder.goal,finder.right()],!!phoning,clock,document.body.className]"
CLEAN=[False,0,False,False,True,'',False,'',False,False,False,False,False,0,False,'XYZ']
def main(b,url,view):
 c=b.new_context(**view);c.add_init_script(HURRY+';'+PLAYER);c.add_init_script(MATCH)
 for f in ('puzzles','favours'):c.add_init_script(path=f'tests/{f}.js')
 c.add_init_script(later.MORE);c.add_init_script("(()=>{const old=happening;window.happening=async()=>{for(let i=0,n=0;n<700&&i<5000;i++){if(finder||phoning&&!stage.goals.length){await tick(.1);await new Promise(r=>setTimeout(r,20));continue}n++;let r=await old(.1);if(r!=='nothing')return r}return 'nothing'}})()")
 p=c.new_page();p.set_default_timeout(240000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(url);p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');E=p.evaluate
 def start(k):
  E(ASK,k)
  for _ in range(30):
   E('tick(.3)');got=E('askerPrompt()?.[0]')
   if got:break
  got=got or E('[waiting.length,waiting.map(w=>[w.p.key,w.p.position.x-px,w.p.position.z-pz]),openQuests().map(i=>QUESTS[i].key),state.roam,!!film,indoors,!!practice,shade.hidden]');assert isinstance(got,str) and got.startswith('E · Talk to'),(k,got);E('interact()');E('tick(.1)');assert E('questing()&&QUESTS[state.quest].key')==k
 silent=[i for i in E('Object.keys(LINES)') if any(i.startswith(f'q_{k}_') for k in KEYS) and not os.path.exists(f'voice/{i}.mp3')];assert not silent,('no voice',silent)
 for k in KEYS:
  for j in (0,1):
   start(k)
   try:t=later.play(E,p,j,wrong=j==1)
   except AssertionError as x:raise AssertionError((k,x,E(WHERE),errors))
   assert 'SOMEBODY YOU HELPED' in t.upper(),t
   assert not errors,(k,errors);assert E('k=>state.done.includes(QUESTS.find(q=>q.key===k).was)',k);E("[...panel.querySelectorAll('button')].find(b=>b.textContent==='Carry on').click()");E('tick(.5)');got=E(LEFT);assert got==CLEAN,(k,j,got)
   assert E("k=>!openQuests().some(i=>QUESTS[i].key===k)",k)
   # It's still done when you come back tomorrow
   assert E("k=>{let c=JSON.parse(JSON.stringify(state)),v=validate(c);return v.done.includes(QUESTS.find(q=>q.key===k).was)}",k);print(k,'done the '+('hard' if j else 'easy')+' way',flush=True)
  # Walking off: in the first line, a bit later, and at every card on the way
  for wait in (.5,7):
   start(k);E(f'tick({wait})');E('toggle()');E('tick(.6)');got=E(LEFT);assert got==CLEAN and not errors,(k,'left after',wait,got,errors)
  start(k)
  for _ in range(60):
   h=E('happening()')
   if h=='card':break
   if h=='go':E('goThere()')
   elif h=='answer':E("document.querySelectorAll('#say .answers button')[0].click()");E('tick(.05)')
   else:E('tick(.2)')
  E('tick(.2)');E('toggle()');E('tick(.6)');got=E(LEFT);assert got==CLEAN and not errors,(k,'left at the card',got,errors)
 c.close()
if __name__=='__main__':
 srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=os.getcwd()));threading.Thread(target=srv.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('DVOR_CHROME'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  main(b,f'http://127.0.0.1:{srv.server_port}/index.html',dict(viewport={'width':1280,'height':720}) if not os.environ.get('UPRIGHT') else dict(viewport={'width':390,'height':780},has_touch=True,is_mobile=True))
  b.close()
 print('favours: everybody’s been helped')
