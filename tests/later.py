"""Plays acts 6 to 10 the way the others play theirs: walking about with the same keys you do, both ways round, getting every puzzle
wrong once, from every place the game saves, and wandering off in the middle of each part. tests/puzzles.js knows the answers.
Run from the top folder: python tests/later.py <act> [pictures folder or -] [chapters, like 51,60, or 0 for just the people in the yard]"""
import os,re,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
sys.argv,given=sys.argv[:1],sys.argv
from act1 import PLAYER,HURRY,Quiet
from act2 import MORE as MATCH
MORE=r"""(()=>{const old=happening;window.happening=async max=>{for(let T=0;T<(max||60);T+=.1){if(shade.hidden&&(!film||['skim','press'].includes(gameNow()))&&gameNow())return 'play';let r=await Promise.race([old(.05)]);if(r!=='nothing')return r;await tick(.1)}return 'nothing'}})()"""
act=int(given[1]);first=act*10-9;shots=given[2] if len(given)>2 and given[2]!='-' else None
only=[int(n) for n in given[3].split(',')] if len(given)>3 else list(range(first,first+10));plain=only==[0] or len(only)==10;only=[n for n in only if n]
# The people in the yard, the chapter they turn up in, and what the last part of the act before this one leads into
YARD={6:(['clock'],53,'nv'),7:(['post'],63,'nt'),8:([],0,'ns'),9:(['candles'],87,'nr'),10:([],0,'')}[act]
SAD={53:(1,"serveIt('slow')")} # losing on purpose: which part, and how
def play(E,p,j,pic=None,wrong=False):
 waits=0;js='true' if wrong else 'false'
 for turn in range(200):
  k=E('happening()')
  if k=='go':r=E('goThere()');assert not r,('stuck',r,E('[state.chapter,stage.beat,nearGoal()?.text]'))
  elif k=='play':
   g=E('gameNow()')
   if pic:E('tick(1.5)');pic(g)
   print('   '+g+':',E(f"playIt('{g}',{js})"),flush=True)
  elif k=='answer':
   if pic:pic(str(turn))
   n=E("document.querySelectorAll('#say .answers button').length");E(f"document.querySelectorAll('#say .answers button')[{j if n<3 else (turn*3+j)%n}].click()");E('tick(.05)')
  elif k=='mend':E('mend_()')
  elif k=='card':
   c=E('cardNow()')
   if pic:pic('card'+str(turn))
   if not c:
    assert E("panel.querySelector('canvas')===null||!!panel.querySelector('.pairs')"),E('panel.innerText');return E('panel.innerText').replace('\n',' / ')
   E(f'solveIt({js})');assert E('shade.hidden')
   E('tick(.1)')
  elif E("state.quest>=0&&!!film&&document.body.classList.contains('dark')") and waits<20:waits+=1;p.wait_for_timeout(500)
  else:raise AssertionError(('nothing happened',k,E('[state.chapter,stage.beat,!!film,stage.goals.length,stage.later.length]')))
 raise AssertionError('never ended')
def main(b,url):
 c=b.new_context(viewport={'width':1280,'height':720});c.add_init_script(HURRY+';'+PLAYER);c.add_init_script(MATCH);c.add_init_script(path='tests/puzzles.js');c.add_init_script(MORE);p=c.new_page();p.set_default_timeout(300000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]))
 p.goto(url);p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');E=p.evaluate
 # The trains take longer to come than anything else, and the chapters with one in would only be waiting for it
 if act in (6,10):E('runTrain');p.evaluate("()=>{outside(archX+plat(-10,16)[0],archZ+plat(-10,16)[1],0)}")
 for _ in range(200 if act in (6,10) else 0):
  if E('!!rollSet.tank'):break
  E('tick(.2)');p.wait_for_timeout(500)
 CLEAN="[stage.on,Object.keys(stage.who).length,!!film,!!stageRoom,city.visible,document.body.className,!!stage.night,!!stage.train,gameNow(),cardNow(),!!document.querySelector('#eleven'),!!actor.arms,!!actor.squat,stage.far]";NONE=[False,0,False,False,True,'',False,False,'','',False,False,False,0]
 for j,arch in ((0,'paid'),(1,'hole')):
  for ch in only:
   E("([ch,d,arch])=>from(ch,d,arch,0)",[ch,[j]*100,arch])
   def pic(n):
    if shots:E('tick(.04,true)');p.wait_for_timeout(120);p.screenshot(path=f'{shots}/{ch}-{j}-{n}.png')
   t=play(E,p,j,pic,wrong=j==1);print(t[:150],flush=True);assert f'CHAPTER {ch}' in t.upper();assert not errors,errors
   E("[...panel.querySelectorAll('button')].find(b=>/^Next|^The end/.test(b.textContent)).click()");E('tick(.4)')
   if ch<100:assert E('[state.chapter,state.beat,state.decisions.at(-1)]')==[ch,0,j],E('[state.chapter,state.beat,state.decisions.at(-1)]')
   if ch==first+9:
    assert ('THE END' if ch==100 else f'END OF ACT {act}') in E('panel.innerText').upper(),E('panel.innerText')
    if ch<100 and E(f'!SCENES[{ch+1}]'):assert E('!stage.on&&!stageRoom&&city.visible')
   else:assert E('stage.on&&stage.n')==ch
   assert ch==100 or E('pages().length')>ch and E('LAST[state.chapter]')==E('LAST[%d]'%ch)
 # Every ending, and the one you can only have if people still talk to you
 if 100 in only:
  for who,n,ends in ((0,4,'abcd'),(1,3,'abc')):
   for i,e in enumerate(ends):
    E("([ch,d])=>from(ch,d,'paid',1)",[100,[who]*99]);seen=0
    for _ in range(400):
     k=E('happening()')
     if k=='answer':
      assert E("document.querySelectorAll('#say .answers button').length")==n,(who,e);E(f"document.querySelectorAll('#say .answers button')[{i}].click()");E('tick(.05)');seen=1
     elif k=='card':break
     else:E('tick(.1)')
    assert seen and E('state.end')==e,(who,e,E('state.end'))
    if shots:p.screenshot(path=f'{shots}/end-{who}-{e}.png')
    E("[...panel.querySelectorAll('button')].find(b=>/^The end/.test(b.textContent)).click()");E('tick(.3)');t=E('panel.innerText');assert 'THE END' in t.upper() and len(E('fates()'))==10 and not errors,(t,errors)
    E("[...panel.querySelectorAll('button')].find(b=>b.textContent==='Go back to the arch').click()");E('tick(1)');assert E('[state.chapter,state.beat,stage.on,stage.n]')==[99,1,True,99],E('[state.chapter,state.beat,stage.on,stage.n]');print('ending',e,'with',('people','hardly anybody')[who],flush=True)
  assert E('endsSeen().sort().join("")')=='abcd'
 heard=set(E('[...keep]'));mine=[k for k in E('Object.keys(LINES)') if re.match(r'(c(%s)_|%s)'%('|'.join(str(n) for n in range(first,first+10)),YARD[2] or '$^'),k)]
 # Nobody can hear all of it in two goes: some of it's for other answers, and the rest is only said when you're slow
 missing=[k for k in mine if k not in heard];print(len(heard),'lines heard. Not this time:',missing,flush=True)
 silent=[k for k in E('Object.keys(LINES)') if (k in mine or any(k.startswith(f'q_{q}_') for q in YARD[0])) and not os.path.exists(f'voice/{k}.mp3')];assert not silent,('no voice',silent)
 for ch in only:
  n=E(f'SCENES[{ch}].length')
  for beat in range(1,n):
   E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[beat%2]*100,beat]);play(E,p,beat%2);assert not errors,(ch,beat,errors);print(f'chapter {ch} from part {beat+1}',flush=True)
  for beat in range(n):
   for wait in (.4,6):
    E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[0]*100,beat]);E(f'tick({wait})');E('()=>{if(!shade.hidden)closePanel()}');E('toggle()');E('tick(.5)');got=E(CLEAN);assert got==NONE,(ch,beat,wait,got);assert not errors,(ch,beat,errors)
  if ch in SAD:
   beat,how=SAD[ch];E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[0]*100,beat])
   while not E('gameNow()'):E('tick(.1)')
   E(how);print('lost on purpose:',ch,flush=True);play(E,p,0);assert not errors,errors
 # Escape in the middle of a puzzle puts the chapter down
 for ch in only:
  E("([ch,d])=>from(ch,d,'gran',0)",[ch,[0]*100])
  for _ in range(400):
   k=E('happening()')
   if k=='card':break
   E('goThere()') if k=='go' else E("document.querySelector('#say .answers button').click()") if k=='answer' else E("playIt(gameNow(),false)") if k=='play' else E('tick(.1)')
  if E('cardNow()'):p.keyboard.press('Escape');E('tick(.5)');assert E('[shade.hidden,state.roam,stage.on,!!film,!!stageRoom,cardNow()]')==[True,True,False,False,False,''],ch
 # Closing the page and coming back doesn't make anybody forget what you did
 got=E("()=>{Object.assign(state,{traitor:'lera',cutoff:'lera',came:['anya','pasha'],lastly:[0,2],bid:9e6,honest:2,end:'c',sacked:[1,3,5],same:false,offer:'<img>'});save();let s=validate(JSON.parse(localStorage.getItem(saveKey())));return [s.traitor,s.cutoff,s.came,s.lastly,s.bid,s.honest,s.end,s.sacked,s.same,s.offer??null]}");assert got==['lera','lera',['anya','pasha'],[0,2],9000000,2,'c',[1,3,5],False,None],got
 keys,when,_=YARD
 if plain and keys:
  for wrong in (False,True):
   for i in E("keys=>QUESTS.map((q,i)=>keys.includes(q.key)?i:-1).filter(i=>i>=0)",keys):
    E("([i,n])=>{from(n,Array(n-1).fill(0),'gran',0);state.roam=true;let q=QUESTS[i];state.done=QUESTS.filter((k,n)=>n!==i).map(k=>k.was);let [x,z,a]=placeOf(q);outside(archX+x+1.6*Math.sin(a),archZ+z+1.6*Math.cos(a),-a)}",[i,when]);E('tick(1.5)');got=E('[askerPrompt()?.[0],waiting.length]');assert got[0] and got[1]==1,got
    E('prompt();interact()');E('tick(.2)');assert E('state.quest')==i
    t=play(E,p,0,None,wrong=wrong);print(E('QUESTS[%d].key'%i),'·',t[:120],flush=True);assert 'SOMEBODY YOU HELPED' in t.upper() and not errors,(t,errors)
    E("[...panel.querySelectorAll('button')].find(b=>b.textContent==='Carry on').click()");E('tick(1.5)');assert E('[state.quest,state.roam,stage.on,waiting.length,state.chapter,!!stageRoom]')==[-1,True,False,0,when-1,False]
 assert not errors,errors;c.close()
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as s,sync_playwright() as pw:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close();s.shutdown()
 print(f'Act {act} plays from start to finish, both ways')
