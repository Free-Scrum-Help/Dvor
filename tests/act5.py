"""Plays act 5, chapters 41 to 50, the way the others play theirs: walking about with the same keys you do, both ways round, getting
every puzzle wrong once, from every place the game saves, and wandering off in the middle of each part. It pushes the snow off the ice,
plays the hockey match (and loses one on purpose) and finds Vanya by ear. Then the two people who could do with a hand.
Run from the top folder: python tests/act5.py [pictures folder or -] [chapters, like 41,50, or 0 for just the yard]"""
import math,os,re,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
sys.argv,given=sys.argv[:1],sys.argv
from act1 import PLAYER,HURRY,Quiet
from act2 import MORE as MATCH
MORE=r"""(()=>{const nap=s=>new Promise(r=>setTimeout(r,s*1000)),old=happening
window.happening=async max=>{for(let T=0;T<(max||60);T+=.1){if(shade.hidden&&!film&&typeof sweeping_!=='undefined'&&sweeping_)return 'sweep';if(shade.hidden&&!film&&nearGoal()?.text.startsWith('Knock three'))return 'listen';let r=await Promise.race([old(.05)]);if(r!=='nothing')return r;await tick(.1)}return 'nothing'}
// Up and down in lanes, and leaning into the turn early, because it's ice. `some` is how much of it to do before you get bored
window.sweepIt=async some=>{let T=0,L=[],i=0;for(let u=-6.9,k=0;u<7.3;u+=2.3,k++)L.push(...(k%2?[[u,11.6],[u,-11.6]]:[[u,-11.6],[u,11.6]]));while(sweeping_&&!film&&T<400&&sweeping_.share<some){let u=px-archX-INN[0],v=pz-archZ-INN[1],[a,b]=L[i%L.length];hear();if(Math.hypot(a-u,b-v)<1.3){i++;continue}if(Math.abs(u)>8.6&&Math.abs(v)>1.3||Math.abs(v)>13.2)throw Error('went through the boards at '+u+','+v);yaw=Math.atan2(a-u-velocityX*.55,-(b-v-velocityZ*.55));keys={w:true,shift:true};await tick(.1);T+=.1}keys={};return Math.round(T)}
// Knock, listen, and go the way it says and no other
window.listenIt=async()=>{let T=0,n=0,g=nearGoal(),said='';while(stage.goals.includes(g)&&T<300){keys={};prompt();interact();n++;stage.say='';for(let t=0;t<14&&!stage.say;t+=.1){hear();await tick(.1);T+=.1}if(!stage.goals.includes(g))break;said=stage.say;if(!/^(Very|Quite) close|^A long way off/.test(said))throw Error('it said “'+said+'”');yaw+=said.includes('left')?-PI/2:said.includes('right')?PI/2:said.includes('behind')?PI:0;let far=said.startsWith('A long')?5:said.startsWith('Quite')?2.4:1.1,[x,z]=local(actor),t=0;keys={w:true};while(t<5&&stage.goals.includes(g)){await tick(.1);t+=.1;T+=.1;let [u,v]=local(actor);if(Math.hypot(u-x,v-z)>far)break;if(t>1.2&&Math.hypot(velocityX,velocityZ)<.3){yaw+=.9;t+=1}}keys={};await tick(2.4);T+=2.4}return [Math.round(T),n]}
window.playTune=async wrong=>{let T=0,missed=0;while(!shade.hidden&&T<90){let n=busking?busking.next:-1;if(n<0){await nap(.05);T+=.05;continue}let R=panel.querySelectorAll('.reed');if(wrong&&!missed){missed=1;R[(n+1)%5].click();if(busking.mine)throw Error('nobody minded');continue}R[n].click();await nap(.03)}return [T,missed]}
})()"""
shots=given[1] if len(given)>1 and given[1]!='-' else None;only=[int(n) for n in given[2].split(',')] if len(given)>2 else list(range(41,51))
plain=not only or only==[0] or len(only)==10;only=[n for n in only if n]
def play(E,p,j,pic=None,wrong=False):
 said=[];waits=0;shut=lambda:p.wait_for_function('shade.hidden',polling=150);js=lambda v:'true' if v else 'false';tap=lambda q:E("q=>panel.querySelector(q).click()",q);still=lambda w:E('!shade.hidden') or (_ for _ in ()).throw(AssertionError(('that shouldn’t have worked',w)))
 for turn in range(160):
  k=E('happening()')
  if k=='go':r=E('goThere()');assert not r,('stuck',r,E('[state.chapter,stage.beat,nearGoal()?.text]'))
  elif k=='sweep':
   if pic:E('sweepIt(.3)');pic('sweep')
   T=E('sweepIt(9)');assert 20<T<200,T;print('   the ice took',T,'seconds',flush=True)
  elif k=='listen':
   if pic:pic('dark')
   T,n=E('listenIt()');assert T<200 and n<16,(T,n);print('   found him in',T,'seconds and',n,'knocks',flush=True)
  elif k=='game':
   if pic:E('tick(3)');pic('match')
   r=E(f'football({js(wrong)})');assert r[0]!='lost' and r[2]<300,r;assert not wrong or r[0]<=r[1]+1,r;print('   hockey:',r,flush=True)
  elif k=='answer':
   if pic:pic(str(turn))
   E(f"document.querySelectorAll('#say .answers button')[{j}].click()");E('tick(.05)')
  elif k=='mend':E('mend_()')
  elif k=='card':
   t=E('panel.innerText');T=t.upper();seen=E("panel.querySelector('canvas,.rack,.veg,.table_,.clause,.keeps,.reeds')!==null")
   if pic:pic('card'+str(turn))
   if 'WET FOOT' in T:
    for n in range(4):
     if wrong:E("()=>{let R=panel.querySelector('.rack');[...R.children].find(b=>!b.disabled&&+b.dataset.i!==R.right).click()}");still('skate')
     E("()=>{let R=panel.querySelector('.rack');R.querySelector('[data-i=\"'+R.right+'\"]').click()}");p.wait_for_timeout(750)
    shut()
   elif 'WATCH THE RIVETS' in T:
    if wrong:tap('.rivet[data-ok="0"]');still('rivet')
    tap('.row button');tap('.rivet[data-ok="1"]');p.wait_for_function("shade.hidden||mini",polling=100)
   elif 'ORSHA NEWS' in T:
    w,l=E("()=>{let c=panel.querySelector('.pic canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set;for(let i=0;i<d.length;i+=400)s.add(d[i]>>3);return [c.width,s.size]}");assert w==560 and l>(3 if E('!stage.pic') else 12),('a blank photograph',w,l);tap(':scope>button');shut()
   elif 'DILL GOES IN LAST' in T and E("!!panel.querySelector('.veg')"):
    if wrong:tap('.veg [data-i="4"]');tap('.veg [data-i="3"]');still('carrots');assert E("!panel.querySelector('.veg button:disabled')")
    for i in (4,0,2,3,1):tap(f'.veg [data-i="{i}"]')
    shut()
   elif 'WAY HIS IS LAID' in T:
    for n in range(6):
     if wrong:E("()=>{let W=panel.querySelector('.table_');W.querySelector('[data-i=\"'+(W.next+1)%6+'\"]').click()}");still('place')
     E("()=>{let W=panel.querySelector('.table_');W.querySelector('[data-i=\"'+W.next+'\"]').click()}")
    shut()
   elif 'THE FIVE OF US' in T and 'SIGN' not in T and seen and E("!!panel.querySelector('.clause')"):
    if wrong:
     for b in range(4):E("b=>panel.querySelectorAll('.clause[data-ok=\"0\"]')[b].click()",b);still('clause')
    tap('.clause[data-ok="1"]');shut()
   elif 'SIGN YOUR NAME' in T:
    assert E("panel.querySelector('.hot').disabled")
    if wrong:E("panel.querySelectorAll('.row button')[1].click()")
    else:
     b=p.locator('#sign').bounding_box();f=b['width']/520;p.mouse.move(b['x']+120*f,b['y']+90*f);p.mouse.down()
     for i in range(44):p.mouse.move(b['x']+(120+i*6)*f,b['y']+(90+30*math.sin(i*.55)-i*.4)*f)
     p.mouse.up()
    tap('.hot');shut();assert E('state.sign.length')==(2 if wrong else 1) and E('state.sign[0].length>1')
   elif 'THREE MORE THINGS' in T:
    for i in (range(6) if wrong else (1,4,5)):E("i=>panel.querySelectorAll('.keep_')[i].click()",i)
    tap('.hot');shut();assert E('state.bag')==([0,1,2] if wrong else [1,4,5])
   elif 'WHOSE WRITING' in T:
    if wrong:
     for b in (0,1):E("b=>panel.querySelectorAll('.hand_[data-ok=\"0\"]')[b].click()",b);still('writing')
    tap('.hand_[data-ok="1"]');shut()
   elif seen and 'HALF A TUNE' in T:T,m=E(f'playTune({js(wrong)})');assert T<85 and m==wrong,(T,m);shut()
   elif 'BITS OF HIM' in T:
    at=lambda x,y:E("([x,y])=>{let c=panel.querySelector('.old canvas'),r=c.getBoundingClientRect();return [r.left+x*r.width/c.width,r.top+y*r.height/c.height]}",[x,y])
    if wrong:p.mouse.click(*at(40,200));assert E("leftBehind.every(s=>!s.got)")
    for i in range(3):p.mouse.click(*at(*E("i=>[leftBehind[i].x,leftBehind[i].y]",i)))
    shut()
   else:assert not seen,t;return t.replace('\n',' / '),said
   E('tick(.1)')
  # People have to put their clothes on before they can have their picture taken, and that takes as long as it takes
  elif E("state.quest>=0&&!!film&&document.body.classList.contains('dark')") and waits<20:waits+=1;p.wait_for_timeout(500)
  else:raise AssertionError(('nothing happened',k,E('[state.chapter,stage.beat,!!film,stage.goals.length,stage.later.length]')))
 raise AssertionError('never ended')
def main(b,url):
 c=b.new_context(viewport={'width':1280,'height':720});c.add_init_script(HURRY+';'+PLAYER);c.add_init_script(MATCH);c.add_init_script(MORE);p=c.new_page();p.set_default_timeout(300000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]))
 p.goto(url);p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');E=p.evaluate
 # A yard's worth of tidying up, if anything was left behind
 CLEAN="[stage.on,Object.keys(stage.who).length,!!film,!!stageRoom,city.visible,document.body.className,!!stage.night,!!sweeping_,!!game,!!busking,!!actor.hat,!!actor.arms,stage.far]"
 for j,arch in ((0,'paid'),(1,'hole')):
  for ch in only:
   E("([ch,d,arch])=>from(ch,d,arch,0)",[ch,[j]*50,arch])
   def pic(n):
    if shots:E('tick(.04,true)');p.wait_for_timeout(120);p.screenshot(path=f'{shots}/{ch}-{j}-{n}.png')
   t,_=play(E,p,j,pic,wrong=j==1);print(t[:150],flush=True);assert f'CHAPTER {ch}' in t.upper();assert not errors,errors
   assert E("!game&&!sweeping_&&!document.body.classList.contains('serving')")
   E("[...panel.querySelectorAll('button')].find(b=>/^Next|^The end/.test(b.textContent)).click()");E('tick(.4)');assert E('[state.chapter,state.beat,state.decisions.at(-1)]')==[ch,0,j]
   if ch==50:
    assert 'END OF ACT 5' in E('panel.innerText').upper()
    if E('!SCENES[51]'):assert E('!stage.on&&!stageRoom&&city.visible')
   else:assert E('stage.on&&stage.n')==ch
   assert E('pages().length')>ch and E('LAST[state.chapter]||state.chapter===50')
   if E('!!stageRoom?.g.sponsor'):assert E('stageRoom.g.sponsor.visible')==(ch+1>41) and E('stageRoom.g.blank.visible')!=(ch+1>41)
 heard=set(E('[...keep]'));mine=[k for k in E('Object.keys(LINES)') if re.match(r'(c(4[1-9]|50)_|nu)',k)];missing=[k for k in mine if k not in heard]
 print(len(heard),'lines heard. Not this time:',missing,flush=True)
 if len(only)==10:assert not missing,missing
 for ch in only:
  n=E(f'SCENES[{ch}].length')
  for beat in range(1,n):
   E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[beat%2]*50,beat]);play(E,p,beat%2);assert not errors,(ch,beat,errors);print(f'chapter {ch} from part {beat+1}',flush=True)
  for beat in range(n):
   for wait in (.4,6):
    E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[0]*50,beat]);E(f'tick({wait})');E('()=>{if(!shade.hidden)closePanel()}');E('toggle()');E('tick(.5)');got=E(CLEAN);assert got==[False,0,False,False,True,'',False,False,False,False,False,False,0],(ch,beat,wait,got);assert not errors,(ch,beat,errors)
 # Halfway through the snow, and halfway through the match, and off you go. It's all still there when you come back
 if 41 in only:
  E("from(41,Array(50).fill(0),'gran',1)")
  while E('happening()')!='sweep':E('goThere()') if E('!film&&!!nearGoal()') else E('tick(.1)')
  E('sweepIt(.3)');E('toggle()');E('tick(.5)');assert E(CLEAN)[:8]==[False,0,False,False,True,'',False,False],E(CLEAN)
  E('toggle()');E('tick(1)');assert E('[stage.on,stage.beat]')==[True,1]
 if 47 in only:
  E("from(47,Array(50).fill(0),'gran',1)")
  while E('happening()')!='game':E('tick(.1)')
  E('tick(6)');E('toggle()');E('tick(.5)');got=E(CLEAN);assert got==[False,0,False,False,True,'',False,False,False,False,False,False,0],got
 # Escape in the middle of a puzzle puts the chapter down
 if 42 in only:
  E("from(42,Array(50).fill(0),'gran',0)")
  while E('happening()')!='card':E('goThere()') if E('!film&&!!nearGoal()') else E('tick(.1)')
  p.keyboard.press('Escape');E('tick(.5)');assert E('[shade.hidden,state.roam,stage.on,!!film,!!stageRoom]')==[True,True,False,False,False]
 if plain:
  for wrong in (False,True):
   for i in E("QUESTS.map((q,i)=>['tune','fewer'].includes(q.key)?i:-1).filter(i=>i>=0)"):
    E("i=>{from(47,Array(50).fill(0),'gran',0);state.roam=true;let q=QUESTS[i];state.done=QUESTS.filter((k,n)=>n!==i).map(k=>k.was);let [x,z,a]=placeOf(q);outside(archX+x+1.6*Math.sin(a),archZ+z+1.6*Math.cos(a),-a)}",i);E('tick(1.5)');got=E('[askerPrompt()?.[0],waiting.length]');assert got[0] and got[1]==1,got
    E('prompt();interact()');E('tick(.2)');assert E('state.quest')==i
    t,_=play(E,p,0,None,wrong=wrong);print(E('QUESTS[%d].key'%i),'·',t[:120],flush=True);assert 'SOMEBODY YOU HELPED' in t.upper() and not errors,(t,errors)
    E("[...panel.querySelectorAll('button')].find(b=>b.textContent==='Carry on').click()");E('tick(1.5)');assert E('[state.quest,state.roam,stage.on,waiting.length,state.chapter,!!stageRoom]')==[-1,True,False,0,46,False]
  missing=[k for k in E("Object.keys(LINES).filter(k=>/^q_(tune|fewer)_/.test(k))") if k not in set(E('[...keep]'))];assert not missing,missing
 assert not errors,errors;c.close()
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as s,sync_playwright() as pw:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close();s.shutdown()
 print('Act 5 plays from start to finish, both ways')
