"""Plays act 2, chapters 11 to 20, and everybody in the yard who could do with a hand, the way act1.py plays act 1: walking about with
the same keys you do. It plays the football matches as well, so how those come out is different every time.
Run from the top folder: python tests/act2.py [pictures folder or -] [chapters, like 11,20, or 0 for just the quests]"""
import os,re,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
sys.argv,given=sys.argv[:1],sys.argv
from act1 import PLAYER,HURRY,Quiet
import act1
MORE=r"""(()=>{let old=happening;window.happening=async max=>{for(let T=0;T<(max||60);T+=.1){if(shade.hidden&&game)return 'game';if(shade.hidden&&sneaking&&!film)return 'sneak';let r=await Promise.race([old(.05)]);if(r!=='nothing')return r;await tick(.1)}return 'nothing'}
window.keysTo=(u,v)=>{let a=Math.atan2(u,-v)-yaw,x=Math.sin(a),y=Math.cos(a);keys={w:y>.38,s:y<-.38,d:x>.38,a:x<-.38}}
// Somebody who isn't bad at football. `lose` stands well out of the way and lets them get on with it
window.football=async lose=>{let T=0,G=game;while(game===G&&T<400){prompt();hear();let B=G.ball,M=G.me,o=B.owner
  if(G.state!=='play')keys={};else if(lose){if(Math.hypot(6.5-M.u,-8-M.v)<.5)keys={};else keysTo(6.5-M.u,-8-M.v)}
  else if(o===M){let K=G.men.find(m=>m.keep&&!m.us),near=Math.min(...G.men.filter(m=>!m.us&&!m.keep).map(m=>gapOf(m,M))),to=K.u>0?-2.1:2.1;if(M.v+11.5<7.5&&myShot()!==null&&Math.abs(myShot()-K.u)>1.5)interact();else if(near<1.1&&myPass()&&myShot()===null)interact();else keysTo(to-M.u,-11.5-M.v)}
  else if(o&&!o.us&&gapOf(o,M)<1.5){interact();keysTo(o.u-M.u,o.v-M.v)}else if(o&&o.us)keysTo((o.u>0?-3:3)-M.u,Math.max(-8,o.v-3)-M.v);else keysTo(B.u+B.a*.3-M.u,B.v+B.b*.3-M.v)
  let far=Math.max(...G.men.map(m=>Math.max(Math.abs(m.u)-8,Math.abs(m.v)-12.2)));if(far>.2||![B.u,B.v,B.y].every(Number.isFinite)||Math.abs(B.u)>8||Math.abs(B.v)>13)return ['lost',far,B.u,B.v]
  await tick(.1);T+=.1}keys={};return [G.us,G.them,Math.round(T)]}
// From behind one thing to behind the next, keeping it between you and the torch, and going when he's looking the other way. `bold` just walks
window.creep=async bold=>{let T=0,s=sneaking,g=stage.goals[0],seen=0,was=0,leg=0,cover=[[5.2,5.4],[2.9,.6]].map(q=>inn(...q)),to=null,going=false;while(stage.goals.includes(g)&&T<400){let K=stage.who[s.key],[a,b]=local(K),x=px-archX,z=pz-archZ,sees=(u,v,wide=1)=>{let off=Math.atan2(u-a,v-b)-K.rotation.y;off=Math.abs(Math.atan2(Math.sin(off),Math.cos(off)));let D=Math.hypot(u-a,v-b);return D<3||off<wide&&D<15.5&&inSight(a,b,u,v)}
  if(bold)to=[g.x,g.z];else{let behind=c=>{let d=Math.hypot(c[0]-a,c[1]-b)||1;return [c[0]+(c[0]-a)/d*1.55,c[1]+(c[1]-b)/d*1.15]},next=leg<cover.length?behind(cover[leg]):[g.x,g.z],mid=[(x+next[0])/2,(z+next[1])/2];if(!going&&(!sees(...next,1.5)&&!sees(...mid,1.5)&&Math.hypot(mid[0]-a,mid[1]-b)>4.5))going=true;if(going){to=next;if(Math.hypot(next[0]-x,next[1]-z)<.5){going=false;leg++}}else to=behind(cover[Math.max(0,leg-1)])}
  let q=routeTo(x,z,...to)[1]||to;if(Math.hypot(to[0]-x,to[1]-z)>.3){yaw=Math.atan2(q[0]-x,-(q[1]-z));keys={w:true}}else keys={};if(s.caught&&!was){seen++;leg=0;going=false;T+=3}was=s.caught;if(was)T=Math.max(T,1);if(was&&!bold)leg=0;if(!was&&seen&&bold==='once')bold=false;hear();await tick(.1);T+=.1}keys={};return [Math.round(T),seen]}
let score_=score;window.score=async()=>practice.story.label==='Tolik'?(async()=>{let T=0,c=courtViews[0];while(practice?.story&&T<90){let p=practice,x=c.x+p.x,z=c.z+p.z,d=Math.hypot(x-px,z-pz);if(Math.hypot(p.vx,p.vz)<2&&p.reset<clock){if(d<1.5){yaw=Math.atan2(c.x+p.story.at-x,-(c.z-11.5-z));keys={};await tick(.05);interact();await tick(.3)}else{yaw=Math.atan2(x-px,-(z-pz));keys={w:true}}}else keys={};hear();await tick(.1);T+=.1}keys={};return Math.round(T)})():score_()
// Soup has to be walked
let there=goThere;window.goThere=async()=>{let f=isRunning;if(!stage.board||!/Soup/.test(stage.board())||window.spill)return there();isRunning=()=>false;try{return await there()}finally{isRunning=f}}})()"""
shots=given[1] if len(given)>1 and given[1]!='-' else None;only=[int(n) for n in given[2].split(',')] if len(given)>2 else list(range(11,21))
def play(E,p,j,pic=None,bold=False,wrong=False,lose=False):
 tins=[1,0,2];names=[0,1] if wrong else [1];played=[]
 for turn in range(160):
  k=E('happening()')
  if k=='go':r=E('goThere()');assert not r,('stuck',r)
  elif k=='answer':
   o=E("[...document.querySelectorAll('#say .answers button')].map(b=>b.textContent)");i=tins.pop(0) if 'red tin' in o[0] else names.pop(0) if 'seventeen' in o[-1] else (1 if lose else 0) if 'Play it again' in o[0] else 0 if len(o)==1 else j
   if pic:pic(str(turn))
   E(f"document.querySelectorAll('#say .answers button')[{i}].click()");E('tick(.05)')
  elif k=='game':
   if pic:E('tick(3)');pic('match')
   r=E(f"football({'true' if lose else 'false'})");played.append(r);assert r[0]!='lost' and r[2]<400,r;assert len(played)<12,played
  elif k=='sneak':T,seen=E(f"creep({'\"once\"' if bold else 'false'})");assert T<400 and (seen or not bold),(T,seen)
  elif k=='match':T=E('score()');assert T<130,T
  elif k=='mend':E('mend_()')
  elif k=='card':
   t=E('panel.innerText')
   if pic:pic('card'+str(turn))
   if 'eleven the same' in t:
    if wrong:E("panel.querySelector('[data-ok=\"0\"]').click()");assert E("$('#sum').textContent")=='0 of 11'
    E("panel.querySelectorAll('[data-ok=\"1\"]').forEach(b=>b.click())");p.wait_for_timeout(500)
   elif 'Three sandwiches' in t:E(f"panel.querySelectorAll('button')[{1 if wrong and not E('!!window.cut_') else 0}].click();window.cut_=1");p.wait_for_timeout(850)
   elif 'Draw it' in t:
    b=p.locator('#trace').bounding_box();at=[(b['x']+x*b['width']/320,b['y']+y*b['height']/270) for x,y in E('ARCH')]
    if wrong:[p.mouse.click(*q) for q in at]
    else:p.mouse.move(*at[0]);p.mouse.down();[p.mouse.move(*q,steps=4) for q in at[1:]];p.mouse.up()
    p.wait_for_timeout(1000)
   elif 'different?' in t:
    if wrong:E("panel.querySelector('.money').click()");assert E("!shade.hidden")
    E("panel.querySelector('.money[data-ok=\"1\"]').click()");p.wait_for_timeout(600)
   else:return t.replace('\n',' / '),played
  else:raise AssertionError(('nothing happened',E('[state.chapter,state.quest,stage.beat,!!film,stage.goals.length,stage.later.length]')))
 raise AssertionError('never ended')
def main(b,url):
 c=b.new_context(viewport={'width':1280,'height':720});c.add_init_script(HURRY+';'+PLAYER);c.add_init_script(MORE);p=c.new_page();p.set_default_timeout(300000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]))
 p.goto(url);p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');E=p.evaluate
 E("()=>{window.from=(ch,d,arch,beat)=>{closePanel();stageStop();state=initial();state.seen=true;state.arch=arch;state.chapter=ch-1;state.decisions=Array.from({length:ch-1},(_,i)=>d[i]);state.beat=beat;state.kept=d[ch-1]||0;rope.on=false;outside(archX-17,archZ-3,1.7)}}")
 acts=[n for n in only if n]
 for j,arch in ((0,'paid'),(1,'hole')):
  for ch in acts:
   E("([ch,d,arch])=>from(ch,d,arch,0)",[ch,[j]*20,arch]);E('window.cut_=0')
   def pic(n):
    if shots:E('tick(.04,true)');p.wait_for_timeout(120);p.screenshot(path=f'{shots}/{ch}-{j}-{n}.png')
   t,played=play(E,p,j,pic,bold=j==1,wrong=j==1,lose=ch==20 and j==1);print(t[:140],played or '',flush=True);assert f'CHAPTER {ch}' in t.upper();assert not errors,errors
   assert E('!stageRoom||stage.on') and E('!game&&!sneaking&&stage.far===0'),E('[!!game,!!sneaking,stage.far]')
   E("[...panel.querySelectorAll('button')].find(b=>/^Next|^The end/.test(b.textContent)).click()");E('tick(.4)');assert E('[state.chapter,state.beat,state.decisions.at(-1)]')==[ch,0,j]
   if ch==20:assert 'END OF ACT 2' in E('panel.innerText').upper();assert E('!stage.on&&!stageRoom&&city.visible')
   else:assert E('stage.on&&stage.n')==ch
   if ch>12:assert E('pages().length')>20
 heard=set(E('[...keep]'));mine=[k for k in E('Object.keys(LINES)') if re.match(r'(c(1[1-9]|20)_|ny)',k)];missing=[k for k in mine if k not in heard];print(len(heard),'lines heard. Not this time:',missing,flush=True)
 if len(acts)==10:assert not [k for k in missing if k not in('c11_10','c11_11','c13_5','c16_5','c16_6')],missing
 for ch in acts:
  for beat in range(1,E(f'SCENES[{ch}].length')):
   E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[0]*20,beat]);play(E,p,0);assert not errors,(ch,beat,errors);print(f'chapter {ch} from part {beat+1}',flush=True)
  # Wandering off in the middle, rooms and matches too, and coming back
  for beat in range(E(f'SCENES[{ch}].length')):
   E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[0]*20,beat]);E('tick(2)');E('toggle()');E('tick(.5)');got=E('[stage.on,Object.keys(stage.who).length,!!film,!!game,!!stageRoom,!!sneaking,city.visible,document.body.className,stage.far]');assert got==[False,0,False,False,False,False,True,'',0],(ch,beat,got);assert not errors,errors
 # People who could do with a hand. They wait in the yard, and each one's only there once
 if not acts or len(acts)==10:
  for wrong in (False,True):
   n=E('QUESTS.filter(q=>!q.to).length') # the market's are in act3.py
   for i in range(n):
    E("i=>{from(9,Array(20).fill(0),'gran',1);state.roam=true;let q=QUESTS[i];state.done=QUESTS.filter((k,n)=>n!==i).map(k=>k.was);let [x,z,a]=placeOf(q);outside(archX+x+1.6*Math.sin(a),archZ+z+1.6*Math.cos(a),-a)}",i);E('tick(1.5)');k=E('QUESTS[%d].key'%i);assert E('askerPrompt()')[0].startswith('E · Talk to'),k
    E('prompt();interact()');E('tick(.2)');assert E('state.quest')==i;E(f"window.spill={'true' if wrong and k=='soup' else 'false'}")
    if wrong and k=='soup':
     for _ in range(3):
      if E('happening()')=='go':E('goThere()');E('window.spill=false')
    t,_=play(E,p,0,None,wrong=wrong);print(k,'·',t[:110],flush=True);assert 'SOMEBODY YOU HELPED' in t.upper() and not errors,(t,errors)
    E("[...panel.querySelectorAll('button')].find(b=>b.textContent==='Carry on').click()");E('tick(1.5)');assert E('[state.quest,state.roam,stage.on,waiting.length,state.chapter,state.beat]')==[-1,True,False,0,8,1],E('[state.quest,state.roam,stage.on,waiting.length,state.chapter,state.beat]')
  E("from(9,Array(20).fill(0),'gran',1);state.roam=true;state.done=[];outside(archX-14,archZ-12,0)");E('tick(1.5)');E('startQuest(0)');E('tick(3)');E('toggle()');E('tick(1)');assert E('[state.quest,state.roam,stage.on,state.done.length]')==[-1,True,False,0];E('toggle()');E('tick(1)');assert E('[stage.on,stage.beat]')==[True,1];print('You can walk away from somebody, and the chapter’s where you left it',flush=True)
  missing=[k for k in E("Object.keys(LINES).filter(k=>k.startsWith('q_')&&!QUESTS.some(q=>q.to&&k.startsWith('q_'+q.key+'_')))") if k not in set(E('[...keep]'))];print('Quest lines not heard:',missing);assert not [k for k in missing if k not in('q_key_3','q_keeper_5')],missing
 assert not errors,errors;c.close()
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as s,sync_playwright() as pw:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close();print('Act 2 plays from start to finish')
