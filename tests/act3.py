"""Plays act 3, chapters 21 to 30, the way act1.py and act2.py play theirs: walking about with the same keys you do, both ways round,
from every place the game saves, and wandering off in the middle of each part. Then the people at the market who could do with a hand.
Run from the top folder: python tests/act3.py [pictures folder or -] [chapters, like 21,30, or 0 for just the market]"""
import os,re,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
sys.argv,given=sys.argv[:1],sys.argv
from act1 import PLAYER,HURRY,Quiet
import act1
# Which bag the dill's in is something you have to watch, so this watches
MORE=r"""(()=>{let old=happening;window.happening=async max=>{for(let T=0;T<(max||60);T+=.1){if(shade.hidden&&document.body.classList.contains('serving'))return 'serve';let r=await Promise.race([old(.05)]);if(r!=='nothing')return r;await tick(.1)}return 'nothing'}
window.hand=async wrong=>{let id=serveWant.id,B=$('#serve'),give=()=>[...B.querySelectorAll('button')].at(-1).click();hear();if(wrong){B.querySelector('[data-k=tomatoes]').click();give();await tick(.1);if(!document.body.classList.contains('serving'))return 'lost'}for(let k in serveWant)for(let i=0;i<serveWant[k];i++)B.querySelector('[data-k='+k+']').click();await tick(.3);give();await tick(.1);return document.body.classList.contains('serving')?'still there':id}})()"""
shots=given[1] if len(given)>1 and given[1]!='-' else None;only=[int(n) for n in given[2].split(',')] if len(given)>2 else list(range(21,31))
plain=not only or only==[0] or len(only)==10;only=[n for n in only if n]
last="[...panel.querySelectorAll('button')].at(-1)"
def play(E,p,j,pic=None,wrong=False):
 said=[];bad=set();tries=0
 for turn in range(200):
  k=E('happening()')
  if k=='go':r=E('goThere()');assert not r,('stuck',r,E('[state.chapter,stage.beat,nearGoal()?.text]'))
  elif k=='serve':
   r=E(f"hand({'true' if wrong and 'serve' not in bad else 'false'})");bad.add('serve');assert r.startswith('c26'),r;said.append(r)
  elif k=='answer':
   o=E("[...document.querySelectorAll('#say .answers button')].map(b=>b.textContent)")
   if 'left one' in o[0]:i=(tries+(0 if wrong else 1))%3;tries+=1;assert tries<9
   else:i=j
   if pic:pic(str(turn))
   E(f"document.querySelectorAll('#say .answers button')[{i}].click()");E('tick(.05)')
  elif k=='mend':E('mend_()')
  elif k=='card':
   t=E('panel.innerText')
   if pic:pic('card'+str(turn))
   pick=lambda kind:(wrong and kind not in bad and (bad.add(kind),E(f"panel.querySelector('.{kind}[data-ok=\"0\"]').click()")),E(f"panel.querySelector('.{kind}[data-ok=\"1\"]').click()"))
   if 'Which bag’s theirs' in t:pick('sack')
   elif 'the half that fits' in t:pick('half');p.wait_for_timeout(720)
   elif 'Turn the key' in t:
    for _ in range(6):E("panel.querySelector('.row button').click()")
    if wrong:E(last+'.click()');assert E('!shade.hidden')
    # Once round with the buttons, and once by taking hold of the long hand
    if wrong:
     for _ in range(19):E("panel.querySelectorAll('.row button')[1].click()")
    else:
     b=p.locator('#dial').bounding_box();import math;X,Y,R=b['x']+b['width']/2,b['y']+b['height']/2,b['width']*.32;at=lambda m:(X+R*math.sin(m*math.pi/30),Y-R*math.cos(m*math.pi/30));p.mouse.move(*at(5));p.mouse.down();[p.mouse.move(*at(5+m)) for m in range(1,98)];p.mouse.up()
    E(last+'.click()');assert E('shade.hidden'),'the clock'
   elif 'find the pairs' in t:
    E("()=>{let B=[...panel.querySelectorAll('.sock')];B[0].click();B.find(b=>b.dataset.k!==B[0].dataset.k).click()}");p.wait_for_timeout(1000);assert E("$('#sum').textContent").startswith('0 of 6')
    for i in range(6):E("k=>[...panel.querySelectorAll('.sock')].filter(b=>b.dataset.k==k).forEach(b=>b.click())",i)
    p.wait_for_timeout(800)
   elif 'lying' in t:
    # One against another, until one of them goes up
    light=E('''async()=>{let W=()=>[...panel.querySelectorAll('.weight')];for(let i=0;i<4;i++){for(let b of W())while(!b.classList.contains('w0'))b.click();W()[i].click();W()[i+1].click();W()[i+1].click();await new Promise(r=>setTimeout(r,500));let c=$('#beam').getContext('2d').getImageData(0,0,420,190).data,top=(a,b)=>{for(let y=0;y<190;y++)for(let x=a;x<b;x++)if(c[(y*420+x)*4+3]>200)return y};let l=top(20,90),r=top(330,400);if(Math.abs(l-r)>6)return l<r?i:i+1}return -1}''');assert light>=0
    if wrong:E("panel.querySelector('.row button').click()");E("panel.querySelector('.weight[data-ok=\"0\"]').click()");assert E('!shade.hidden')
    E("panel.querySelector('.row button').click()");E(f"panel.querySelectorAll('.weight')[{light}].click()");assert E('shade.hidden'),'the hollow one'
   elif 'twelve rubles' in t:
    if wrong:E("panel.querySelector('.rub').click()");E(last+'.click()');assert E('!shade.hidden');E("panel.querySelector('.rub').click()")
    want=12;
    for i,v in enumerate(E("[...panel.querySelectorAll('.rub')].map(b=>+b.dataset.v)")):
     if v<=want:want-=v;E(f"panel.querySelectorAll('.rub')[{i}].click()")
    assert want==0;E(last+'.click()');assert E('shade.hidden'),'twelve rubles'
   else:return t.replace('\n',' / '),said
   E('tick(.1)')
  else:raise AssertionError(('nothing happened',k,E('[state.chapter,stage.beat,!!film,stage.goals.length,stage.later.length]')))
 raise AssertionError('never ended')
def main(b,url):
 c=b.new_context(viewport={'width':1280,'height':720});c.add_init_script(HURRY+';'+PLAYER);c.add_init_script(MORE);p=c.new_page();p.set_default_timeout(300000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]))
 p.goto(url);p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');E=p.evaluate
 E("()=>{window.from=(ch,d,arch,beat)=>{closePanel();stageStop();state=initial();state.seen=true;state.arch=arch;state.chapter=ch-1;state.decisions=Array.from({length:ch-1},(_,i)=>d[i]);state.beat=beat;state.kept=d[ch-1]||0;rope.on=false;outside(archX-17,archZ-3,1.7)}}")
 heard=set()
 for j,arch in ((0,'paid'),(1,'hole')):
  for ch in only:
   E("([ch,d,arch])=>from(ch,d,arch,0)",[ch,[j]*30,arch])
   def pic(n):
    if shots:E('tick(.04,true)');p.wait_for_timeout(120);p.screenshot(path=f'{shots}/{ch}-{j}-{n}.png')
   t,said=play(E,p,j,pic,wrong=j==1);heard|=set(said);print(t[:150],flush=True);assert f'CHAPTER {ch}' in t.upper();assert not errors,errors
   assert E('!game&&!sneaking&&stage.far===0&&!document.body.classList.contains("serving")')
   E("[...panel.querySelectorAll('button')].find(b=>/^Next|^The end/.test(b.textContent)).click()");E('tick(.4)');assert E('[state.chapter,state.beat,state.decisions.at(-1)]')==[ch,0,j]
   if ch==30:assert 'END OF ACT 3' in E('panel.innerText').upper();assert E('!!SCENES[31]||!stage.on&&!stageRoom&&city.visible')
   else:assert E('stage.on&&stage.n')==ch
   assert E('pages().length')>ch and E('LAST[state.chapter]||state.chapter===30')
   assert E('[marketSet.kiosk.shell.visible,marketSet.kiosk.burnt.visible,marketSet.stalls[2].visible]')==[ch<30,ch>=30,ch<27],ch
 heard|=set(E('[...keep]'));mine=[k for k in E('Object.keys(LINES)') if re.match(r'(c(2[1-9]|30)_|nz)',k)];missing=[k for k in mine if k not in heard];print(len(heard),'lines heard. Not this time:',missing,flush=True)
 if len(only)==10:assert not missing,missing
 for ch in only:
  n=E(f'SCENES[{ch}].length')
  for beat in range(1,n):
   E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[beat%2]*30,beat]);play(E,p,beat%2);assert not errors,(ch,beat,errors);print(f'chapter {ch} from part {beat+1}',flush=True)
  for beat in range(n):
   for wait in (.4,6):
    E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[0]*30,beat]);E(f'tick({wait})');E('toggle()');E('tick(.5)');got=E("[stage.on,Object.keys(stage.who).length,!!film,!!stageRoom,city.visible,document.body.className,$('#serve')?.innerHTML||'',marketSet.kiosk.shell.visible]");assert got==[False,0,False,False,True,'','',True],(ch,beat,got);assert not errors,errors
 # People at the market who could do with a hand, and the market with nobody asking for anything
 if plain:
  E("()=>{let there=goThere;window.goThere=async()=>{let g=nearGoal();if(!/hen|gently/.test(g?.text||''))return there();let f=isRunning;isRunning=()=>!!window.runAtHer;try{return await there()}finally{isRunning=f}}}")
  for wrong in (False,True):
   for i in E('QUESTS.map((q,i)=>q.to===39?i:-1).filter(i=>i>=0)'):
    E("i=>{from(26,Array(30).fill(0),'gran',0);state.roam=true;let q=QUESTS[i];state.done=QUESTS.filter((k,n)=>n!==i).map(k=>k.was);let [x,z,a]=placeOf(q);outside(archX+x+1.6*Math.sin(a),archZ+z+1.6*Math.cos(a),-a)}",i);E('tick(1.5)');k=E('QUESTS[%d].key'%i);got=E('[askerPrompt()?.[0],traders.length,waiting.length]');assert (got[0] or '').startswith('E · Talk to') and got[1]>3,(k,got,E('[state.roam,state.quest,stage.on,!!film,driving,!!delivery,indoors,!!practice,state.done]'))
    E('prompt();interact()');E('tick(.2)');assert E('state.quest')==i and E('traders.length')==0
    t,_=play(E,p,0,None,wrong=wrong);print(k,'·',t[:120],flush=True);assert 'SOMEBODY YOU HELPED' in t.upper() and not errors,(t,errors)
    E("[...panel.querySelectorAll('button')].find(b=>b.textContent==='Carry on').click()");E('tick(1.5)');assert E('[state.quest,state.roam,stage.on,waiting.length,state.chapter]')==[-1,True,False,0,25]
  missing=[k for k in E("Object.keys(LINES).filter(k=>QUESTS.some(q=>q.to===39&&k.startsWith('q_'+q.key+'_')))") if k not in set(E('[...keep]'))];print('Market lines not heard:',missing);assert not [k for k in missing if k not in('q_lost_4','q_lost_7','q_lost_8')],missing
 # Going back to an old chapter puts the market back the way it was
 E("from(30,Array(30).fill(0),'gran',1)");E('tick(3)');E("from(21,Array(30).fill(0),'gran',0)");E('tick(1)');got=E('[marketSet.kiosk.shell.visible,marketSet.kiosk.shell.scale.y,marketSet.kiosk.burnt.visible,marketSet.stalls[2].visible]');assert got==[True,1,False,True],got
 assert not errors,errors;c.close()
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as s,sync_playwright() as pw:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close();print('Act 3 plays from start to finish')
