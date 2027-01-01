"""Plays act 4, chapters 31 to 40, the way the others play theirs: walking about with the same keys you do, both ways round, getting
every puzzle wrong once, from every place the game saves, and wandering off in the middle of each part. Then the three people in the
yard who could do with a hand. Run from the top folder: python tests/act4.py [pictures folder or -] [chapters, like 31,40, or 0 for just the yard]"""
import os,re,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
sys.argv,given=sys.argv[:1],sys.argv
from act1 import PLAYER,HURRY,Quiet
# The puzzles in this act are done by hand, in their own time, so these do them the way a hand would
MORE=r"""(()=>{const nap=s=>new Promise(r=>setTimeout(r,s*1000)),old=happening;let till=''
window.happening=async max=>{for(let T=0;T<(max||60);T+=.1){let t=$('#serve .till');if(!t)till='';if(shade.hidden&&t&&t.textContent!==till){till=t.textContent;return 'change'}if(shade.hidden&&!film&&typeof hunt!=='undefined'&&hunt&&nearGoal())return 'hunt';let r=await Promise.race([old(.05)]);if(r!=='nothing')return r;await tick(.1)}return 'nothing'}
window.fileIt=async wrong=>{if(wrong){filing.hold(true);await nap(.3);let low=99;while(filing.over<=low+1){low=filing.over;await nap(.01)}filing.hold(false);if(filing.part)throw Error('went too far and nothing happened');await nap(.3)}for(let i=0;i<3&&filing;i++){filing.hold(true);while(filing.over>1.5)await nap(.01);filing.hold(false);await nap(.15)}}
window.packAll=async wrong=>{let all=LOADS.map(([,q])=>[0,1,2,3].map(n=>spun(q,n))),pick=[],go=(i,m)=>{if(i>5)return true;for(let n=0;n<4;n++)for(let y=0;y<4;y++)for(let x=0;x<5;x++){let c=all[i][n].map(([a,b])=>(b+y)*5+a+x);if(all[i][n].some(([a,b])=>a+x>4||b+y>3)||c.some(k=>m.has(k)))continue;c.forEach(k=>m.add(k));pick[i]=[n,x,y];if(go(i+1,m))return true;c.forEach(k=>m.delete(k))}return false};go(0,new Set())
 let T=[...panel.querySelectorAll('.load')],C=[...panel.querySelectorAll('.cell')],turn=[0,1,2,1,1,3],R=panel.querySelector('.row button');if(wrong){C[6].click();if(C.filter(c=>c.classList.contains('in')).length!==4)throw Error('it didn’t go in');T[0].click();if(C.some(c=>c.classList.contains('in')))throw Error('it didn’t come out')}
 pick.forEach(([n,x,y],i)=>{T[i].click();while(JSON.stringify(spun(LOADS[i][1],turn[i]))!==JSON.stringify(spun(LOADS[i][1],n))){R.click();turn[i]=(turn[i]+1)%4}let [a,b]=spun(LOADS[i][1],n)[0];C[(y+b)*5+x+a].click()});return C.every(c=>c.classList.contains('in'))}
window.weldIt=async wrong=>{for(let n=0;n<3&&welding;n++){welding.go();while(welding&&welding.x<437){welding.y=wrong?190:seamAt(welding.x);await nap(.02)}await nap(1.5);if(wrong&&!(welding?.x<40))throw Error('it held, and it shouldn’t have');wrong=false}}
window.holdIt=async wrong=>{if(wrong){filing.hold(true);await nap(1);filing.hold(false);await nap(.2)}filing.hold(true);while(filing)await nap(.1)}
window.turnPipes=()=>{for(let b of panel.querySelectorAll('.pipe'))if(b.dataset.ok!=null)for(let n=0;n<4&&b.turn_!==+b.dataset.ok;n++)b.click()}
window.changeIt=(wrong,slow)=>{let B=$('#serve'),d=changeDue,give=()=>B.querySelector('.hot').click();if(wrong){B.querySelector('[data-k="5"]').click();B.querySelector('[data-k="5"]').click();give()}for(let v of COINS)while(d>=v){B.querySelector('[data-k="'+v+'"]').click();d-=v}give()}
// Stay in the doorway until they're past. Or don't
window.dodge=async bold=>{let T=0,caught=0,was=0;while(hunt&&T<400){let H=hunt,g=nearGoal();if(!g)break;let x=px-archX,z=pz-archZ,home=Math.hypot(x-H.back[0],z-H.back[1])<2.5,clear=H.cars.every(c=>{let D=Math.hypot(x-c.x,z-c.z),off=Math.atan2(x-c.x,z-c.z)-c.a;off=Math.abs(Math.atan2(Math.sin(off),Math.cos(off)));return D>46||off>1.5&&D>7}),go=!H.caught&&(bold&&!caught||!home||clear)
 prompt();hear();if(bold&&!caught){let c=H.cars[0];yaw=Math.atan2(c.x-x,-(c.z-z));keys={w:true,shift:true}}else if(go){let W=stage.way?.path||[[g.x,g.z]],near=1e9,i=0;W.forEach(([a,b],k)=>{let e=Math.hypot(a-x,b-z);if(e<near+.5){near=Math.min(near,e);i=k}});let [u,v]=W[Math.min(W.length-1,i+1)];yaw=Math.atan2(u-x,-(v-z));keys={w:true,shift:true}}else keys={};if(H.caught&&!was)caught++;was=H.caught;await tick(.1);T+=.1}keys={};return [Math.round(T),caught]}})()"""
shots=given[1] if len(given)>1 and given[1]!='-' else None;only=[int(n) for n in given[2].split(',')] if len(given)>2 else list(range(31,41))
plain=not only or only==[0] or len(only)==10;only=[n for n in only if n]
def play(E,p,j,pic=None,wrong=False):
 said=[];n=0;shut=lambda:p.wait_for_function('shade.hidden',polling=150);js=lambda v:'true' if v else 'false'
 for turn in range(160):
  k=E('happening()')
  if k=='go':r=E('goThere()');assert not r,('stuck',r,E('[state.chapter,stage.beat,nearGoal()?.text]'))
  elif k=='hunt':T,seen=E(f'dodge({js(wrong)})');assert T<400 and seen>=wrong and seen<6,(T,seen);print('   across town in',T,'seconds, caught',seen,flush=True)
  elif k=='change':E(f'changeIt({js(wrong and not n)})');n+=1;E('tick(.2)')
  elif k=='answer':
   if pic:pic(str(turn))
   E(f"document.querySelectorAll('#say .answers button')[{j}].click()");E('tick(.05)')
  elif k=='mend':E('mend_()')
  elif k=='card':
   t=E('panel.innerText');seen=E("panel.querySelector('canvas,.pack,.slips,.pipes,.orders,.grip')!==null")
   if pic:pic('card'+str(turn))
   if 'reach the line' in t:E(f'fileIt({js(wrong)})');shut()
   elif 'all six into' in t:assert E(f'packAll({js(wrong)})');shut()
   elif 'flame on the join' in t:E(f'()=>{{window.hand_=weldIt({js(wrong)})}}');shut();E('hand_')
   elif 'oldest first' in t:
    if wrong:E("panel.querySelector('[data-i=\"4\"]').click()");assert E("!panel.querySelector('.slip[data-n]')")
    for i in range(6):E("i=>panel.querySelector('[data-i=\"'+i+'\"]').click()",i)
    shut()
   elif 'don’t let go' in t:E(f'holdIt({js(wrong)})');shut()
   elif 'to the radiators' in t:E('turnPipes()');shut()
   elif 'isn’t yours' in t:
    if wrong:E("panel.querySelector('.order[data-ok=\"0\"]').click()");assert E('!shade.hidden')
    E("panel.querySelector('.order[data-ok=\"1\"]').click()");shut()
   elif 'her serial' in t:
    for at in ([.5,.15,.36,.86] if wrong else []):E("x=>{tuning.at=x}",at);E("panel.querySelector('.hot').click()");assert E('!shade.hidden'),at
    E("()=>{tuning.at=.64}");E("panel.querySelector('.hot').click()");shut()
   elif 'goes to the engine' in t:
    if wrong:
     for d in (1,2,3):E("d=>panel.querySelectorAll('.plug')[(wiring.right+d)%4].click()",d);assert E('!shade.hidden');p.wait_for_timeout(650)
    E("()=>panel.querySelectorAll('.plug')[wiring.right].click()");shut()
   elif 'blade level' in t:E('()=>{grinding.push(0)}');shut()
   else:assert not seen,t;return t.replace('\n',' / '),said
   E('tick(.1)')
  else:raise AssertionError(('nothing happened',k,E('[state.chapter,stage.beat,!!film,stage.goals.length,stage.later.length]')))
 raise AssertionError('never ended')
def main(b,url):
 c=b.new_context(viewport={'width':1280,'height':720});c.add_init_script(HURRY+';'+PLAYER);c.add_init_script(MORE);p=c.new_page();p.set_default_timeout(300000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]))
 p.goto(url);p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');E=p.evaluate
 # A yard's worth of tidying up, if anything was left behind
 CLEAN="[stage.on,Object.keys(stage.who).length,!!film,!!stageRoom,city.visible,document.body.className,$('#serve')?.innerHTML||'',shoes,typeof hunt==='undefined'||hunt,actor.who.startsWith('kirill'),marketSet.kiosk.burnt.visible===(state.chapter>29&&state.chapter<45)]"
 for j,arch in ((0,'paid'),(1,'hole')):
  for ch in only:
   E("([ch,d,arch])=>from(ch,d,arch,0)",[ch,[j]*40,arch])
   def pic(n):
    if shots:E('tick(.04,true)');p.wait_for_timeout(120);p.screenshot(path=f'{shots}/{ch}-{j}-{n}.png')
   t,_=play(E,p,j,pic,wrong=j==1);print(t[:150],flush=True);assert f'CHAPTER {ch}' in t.upper();assert not errors,errors
   assert E("!game&&!sneaking&&!hunt&&!shoes&&!document.body.classList.contains('serving')&&!document.body.classList.contains('then')")
   E("[...panel.querySelectorAll('button')].find(b=>/^Next|^The end/.test(b.textContent)).click()");E('tick(.4)');assert E('[state.chapter,state.beat,state.decisions.at(-1)]')==[ch,0,j]
   if ch==40:
    assert 'END OF ACT 4' in E('panel.innerText').upper()
    if E('!SCENES[41]'):assert E('!stage.on&&!stageRoom&&city.visible')
   else:assert E('stage.on&&stage.n')==ch
   assert E('pages().length')>ch and E('LAST[state.chapter]||state.chapter===40')
   assert E('marketSet.kiosk.burnt.visible') and not E('marketSet.kiosk.shell.visible'),ch
 heard=set(E('[...keep]'));mine=[k for k in E('Object.keys(LINES)') if re.match(r'(c(3[1-9]|40)_|nw)',k)];missing=[k for k in mine if k not in heard]
 # What Kirill heard about the police depends on chapter 30, and there's only one of each
 print(len(heard),'lines heard. Not this time:',missing,flush=True)
 if len(only)==10:assert not missing,missing
 for ch in only:
  n=E(f'SCENES[{ch}].length')
  for beat in range(1,n):
   E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[beat%2]*40,beat]);play(E,p,beat%2);assert not errors,(ch,beat,errors);print(f'chapter {ch} from part {beat+1}',flush=True)
  for beat in range(n):
   for wait in (.4,6):
    E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[0]*40,beat]);E(f'tick({wait})');E('()=>{if(!shade.hidden)closePanel()}');E('toggle()');E('tick(.5)');got=E(CLEAN);assert got==[False,0,False,False,True,'','',None,None,False,True],(ch,beat,got);assert not errors,errors
 # Escape in the middle of a puzzle puts the chapter down. On the last card it does nothing, and it still shuts the map
 if 31 in only:
  E("from(31,Array(40).fill(0),'gran',1)")
  while E('happening()')!='card':E('goThere()') if E('!film&&!!nearGoal()') else E('tick(.1)')
  p.keyboard.press('Escape');E('tick(.5)');assert E('[shade.hidden,state.roam,stage.on,!!film,!!stageRoom,filing]')==[True,True,False,False,False,None]
  E('toggle()');E('tick(1)');assert E('[stage.on,stage.beat]')==[True,1];p.keyboard.press('Escape');E('tick(.2)')
  E("from(32,Array(40).fill(0),'gran',1)")
  while E('happening()')!='card':E("answers&&document.querySelector('#say .answers button').click()");E('tick(.1)')
  p.keyboard.press('Escape');E('tick(.3)');assert E('[shade.hidden,stage.on]')==[False,True];E("from(35,Array(40).fill(0),'gran',0)");E('tick(1)');p.keyboard.press('m');assert E('!shade.hidden&&browsing');p.keyboard.press('Escape');assert E('shade.hidden&&stage.on&&!browsing');print('Escape leaves a puzzle, and only a puzzle',flush=True)
 if plain:
  for wrong in (False,True):
   for i in E('QUESTS.map((q,i)=>q.to===59?i:-1).filter(i=>i>=0)'):
    E("i=>{from(36,Array(40).fill(0),'gran',0);state.roam=true;let q=QUESTS[i];state.done=QUESTS.filter((k,n)=>n!==i).map(k=>k.was);let [x,z,a]=placeOf(q);outside(archX+x+1.6*Math.sin(a),archZ+z+1.6*Math.cos(a),-a)}",i);E('tick(1.5)');got=E('[askerPrompt()?.[0],waiting.length]');assert (got[0] or '').startswith('E · Talk to'),(i,got)
    E('prompt();interact()');E('tick(.2)');assert E('state.quest')==i
    t,_=play(E,p,0,None,wrong=wrong);print(E('QUESTS[%d].key'%i),'·',t[:120],flush=True);assert 'SOMEBODY YOU HELPED' in t.upper() and not errors,(t,errors)
    E("[...panel.querySelectorAll('button')].find(b=>b.textContent==='Carry on').click()");E('tick(1.5)');assert E('[state.quest,state.roam,stage.on,waiting.length,state.chapter,!!stageRoom]')==[-1,True,False,0,35,False]
  missing=[k for k in E("Object.keys(LINES).filter(k=>QUESTS.some(q=>q.to===59&&k.startsWith('q_'+q.key+'_')))") if k not in set(E('[...keep]'))];assert not missing,missing
 assert not errors,errors;c.close()
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as s,sync_playwright() as pw:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close();print('Act 4 plays from start to finish')
