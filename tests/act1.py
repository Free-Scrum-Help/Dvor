"""Plays act 1, chapters 2 to 10, by walking about with the same keys you do and pressing the same buttons. First with one set of
answers and then with the other, and then it comes back to every place the game can be saved at. Only the clock's hurried.
Chapter 1 has a test of its own. Run from the top folder: python tests/act1.py [pictures folder] [chapters, like 4,9]"""
import os,re,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from chapter1 import Quiet,HURRY
PLAYER=r"""(()=>{let last='',trail=[]
window.keep=new Set()
// What's going on, as far as somebody playing can tell
window.happening=async(max=60)=>{for(let T=0;T<max;T+=.1){
 if(!shade.hidden)return mini?'mend':'card';if(spoken&&spoken.id!==last){last=spoken.id;keep.add(last)}if(!spoken)last=''
 if(answers)return 'answer';if(stage.tail)return 'follow';if(practice?.story)return 'match';if(!film&&acting()&&nearGoal())return 'go';await tick(.1)}
 return 'nothing'}
window.hear=()=>{if(spoken)keep.add(spoken.id)}
window.goThere=async()=>{let g=nearGoal(),T=0,still=0,press=0;while(stage.goals.includes(g)&&!film&&shade.hidden&&T<140){prompt();hear();let x=px-archX,z=pz-archZ,W=stage.way?.path||[[g.x,g.z]],near=1e9,i=0;W.forEach(([a,b],k)=>{let e=Math.hypot(a-x,b-z);if(e<near+.5){near=Math.min(near,e);i=k}})
 if(g.use&&Math.hypot(g.x-x,g.z-z)<g.r*.8){keys={};await tick(.1);interact();await tick(.38);T+=.5;if(++press>14)break;continue}
 let [u,v]=W[Math.min(W.length-1,i+1)];yaw=Math.atan2(u-x,-(v-z));keys={w:true,shift:true};let a=px,b=pz;await tick(.1);T+=.1;if(Math.hypot(px-a,pz-b)<.02){if(++still>25)break}else still=0}keys={};return stage.goals.includes(g)&&!film?[g.text,still,press,+(px-archX).toFixed(1),+(pz-archZ).toFixed(1)]:null}
// Keep about thirteen metres behind him, and don't move while he's looking round. `bold` walks right up behind him
window.follow=async bold=>{let T=0,K=stage.who.kirill,seen=0,was=0;trail=[];while(stage.tail&&T<300){let t=stage.tail,a=K.position.x,b=K.position.z;if(!trail.length||Math.hypot(trail.at(-1)[0]-a,trail.at(-1)[1]-b)>.5)trail.push([a,b]);let d=Math.hypot(a-px,b-pz),q=trail[Math.max(0,trail.length-1-(bold?8:26))]
 if(!t.caught&&d>(bold?4:13)&&Math.hypot(q[0]-px,q[1]-pz)>.6&&(bold||!(t.stop>0))){yaw=Math.atan2(q[0]-px,-(q[1]-pz));keys={w:true,shift:d>18}}else keys={};if(t.caught&&!was){seen++;bold=false}was=t.caught;if(was)trail=[];hear();await tick(.1);T+=.1}keys={};return [Math.round(T),seen]}
window.score=async()=>{let T=0,c=courtViews[0];while(practice?.story&&T<200){let p=practice,x=c.x+p.x,z=c.z+p.z,at=p.story.at,to=c.x+(at>0?-2.3:2.3),d=Math.hypot(x-px,z-pz);if(Math.hypot(p.vx,p.vz)<2&&p.reset<clock){if(d<1.5&&Math.abs(at)>.9){yaw=Math.atan2(to-x,-(c.z-11.5-z));keys={};await tick(.05);interact();await tick(.3)}else if(d>1.3){yaw=Math.atan2(x-px,-(z-pz));keys={w:true,shift:true}}else keys={}}else keys={};hear();await tick(.1);T+=.1}keys={};return Math.round(T)}
window.mend_=async()=>{for(let i=0;i<300&&mini;i++){await tick(.034);if(mini&&Math.abs(mini.t-.5)<.1){mini.hit();break}}}
window.from=(ch,d,arch,beat)=>{closePanel();stageStop();state=initial();state.seen=true;state.arch=arch;state.chapter=ch-1;state.decisions=Array.from({length:ch-1},(_,i)=>d[i]);state.beat=beat;state.kept=d[ch-1]||0;rope.on=false;outside(archX-17,archZ-3,1.7)}})()"""
shots=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else None;only=[int(n) for n in sys.argv[2].split(',')] if len(sys.argv)>2 else range(2,11)
def play(E,j,pic=None,bold=False,wrong=False):
 """One chapter to its last card. Gives every answer `j`, except the sums."""
 n=0
 for _ in range(120):
  k=E('happening()');n+=1
  if k=='go':r=E('goThere()');assert not r,('stuck',r)
  elif k=='answer':
   o=E("[...document.querySelectorAll('#say .answers button')].map(b=>b.textContent)");i=0 if len(o)==1 else (0 if wrong else 1) if len(o)==3 else j
   if pic:pic(f'{_}')
   E(f"document.querySelectorAll('#say .answers button')[{i}].click()");E('tick(.05)')
  elif k=='follow':T,seen=E(f"follow({'true' if bold else 'false'})");assert T<300 and seen==(1 if bold else 0),(T,seen)
  elif k=='match':T=E('score()');assert T<200,T
  elif k=='mend':E('mend_()')
  elif k=='card':
   t=E('panel.innerText')
   if 'Who paid' in t:E("panel.querySelector('.names button').click()");E("panel.querySelector('.under').click()")
   elif E("panel.classList.contains('form')"):E("()=>{let b=[...panel.querySelectorAll('button')];(window.guessed?b.find(q=>/Two boys|Kirill|A hand/.test(q.textContent)):(window.guessed=1,b.find(q=>/policeman/.test(q.textContent)))).click()}")
   else:
    if pic:pic('end')
    return t.replace('\n',' / ')
  else:raise AssertionError(('nothing happened',E('[state.chapter,stage.beat,!!film,stage.goals.length,stage.later.length]')))
 raise AssertionError('never ended')
def main(b,url):
 c=b.new_context(viewport={'width':1280,'height':720});c.add_init_script(HURRY+';'+PLAYER);p=c.new_page();p.set_default_timeout(240000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]))
 p.goto(url);p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');E=p.evaluate
 # Every line has a voice, and nobody's got a line that isn't written down
 assert E('Object.keys(LINES).filter(k=>!voiceURLs[k])')==[],E('Object.keys(LINES).filter(k=>!voiceURLs[k])');assert E('Object.keys(voiceURLs).filter(k=>!LINES[k])')==[]
 for j,arch in ((0,'paid'),(1,'hole')):
  for ch in only:
   E("([ch,d,arch])=>from(ch,d,arch,0)",[ch,[j]*10,arch])
   def pic(n):
    if shots:E('tick(.04,true)');p.wait_for_timeout(120);p.screenshot(path=f'{shots}/{ch}-{j}-{n}.png')
   t=play(E,j,pic,bold=j==1,wrong=j==1);print(t[:150],flush=True);assert f'CHAPTER {ch}' in t.upper();assert not errors,errors
   # On to the next one, which starts by itself
   E("[...panel.querySelectorAll('button')].find(b=>/^Next|^The end/.test(b.textContent)).click()");E('tick(.4)');assert E('[state.chapter,state.beat,state.decisions.at(-1)]')==[ch,0,j]
   if ch==10:assert 'END OF ACT 1' in E('panel.innerText').upper();assert E('!state.roam&&!stage.on&&shade.hidden===false');E("[...panel.querySelectorAll('button')].find(b=>/^Act 2/.test(b.textContent)).click()");E('tick(.4)');assert E('stage.on&&stage.n')==10
   else:assert E('stage.on&&stage.n')==ch
   saved=E('save(),(s=>[s.chapter,s.beat,s.decisions.length])(validate(JSON.parse(localStorage.getItem(saveKey()))))');assert saved==[ch,0,ch],saved
 heard=set(E('[...keep]'));mine=[k for k in E('Object.keys(LINES)') if re.match(r'(c([2-9]|10)_|nx)',k)];missing=[k for k in mine if k not in heard]
 if len(list(only))==9:assert not [k for k in missing if k not in('c3_5','c3_6','c6_14','c6_15','c8_18')],missing
 print(len(heard),'lines heard. Only when something goes wrong:',missing,flush=True)
 # Coming back to it half way through: every beat of every chapter, and wandering off and back
 for ch in only:
  for beat in range(1,E(f'SCENES[{ch}].length')):
   E("([ch,d,beat])=>from(ch,d,'gran',beat)",[ch,[0]*10,beat]);play(E,0);assert not errors,(ch,beat,errors);print(f'chapter {ch} from part {beat+1}',flush=True)
  E("([ch,d])=>from(ch,d,'gran',0)",[ch,[0]*10]);E('tick(1)');E('toggle()');E('tick(.5)');assert E('[stage.on,Object.keys(stage.who).length,!!film,document.body.className]')==[False,0,False,''],E('[stage.on,Object.keys(stage.who).length,!!film,document.body.className]');E('toggle()');E('tick(.5)');assert E('stage.on')
 # When it goes wrong: running out of time on the pitch, wandering off in the middle of it, knocking badly, and losing Kirill
 if 3 in only:
  E("([d])=>from(3,d,'gran',1)",[[0]*10]);E('tick(1)');E('practice.end=clock+.2');E('tick(2)');assert E('happening()')=='answer' and E("keep.has('c3_5')");E("document.querySelector('#say .answers button').click()");E('tick(.5)');assert E('!!practice?.story&&practice.score===0')
  E('outside(...spot(-20,0),0)');E('tick(.5)');assert E('!!practice?.story&&dist(px-archX-PITCH[0],pz-archZ-PITCH[1])<9');play(E,0);print('The match starts again if you run out of time, or go off on the map',flush=True)
 if 6 in only:
  E("([d])=>from(6,d,'gran',1)",[[0]*10]);E('tick(.5)')
  for place in ('DOORSTEP','SEVENTEEN'):
   E(f'stand(...{place},0)')
   for gap in (.2,.9):E('prompt();interact()');E(f'tick({gap})')
   E('prompt();interact()');E('tick(.8)');E('hear()')
   for _ in range(40):
    if not E('!!spoken'):break
    E('tick(.3)')
  assert E("keep.has('c6_14')&&keep.has('c6_15')&&stage.goals.length===3");play(E,0);print('Uneven knocks don’t open any doors',flush=True)
 if 4 in only:
  E("([d])=>from(4,d,'gran',1)",[[0]*10]);E('tick(1)')
  for _ in range(60):
   if E("document.querySelector('#flash').textContent").startswith('You lost him'):break
   E('tick(1)')
  assert E("stage.tail.from")>=1 and E('dist(local(stage.who.kirill)[0]-px+archX,local(stage.who.kirill)[1]-pz+archZ)')<22;play(E,0);print('Lose Kirill and you get another go from the last corner',flush=True)
 # What you've just answered is still there if you stop half way
 if 6 in only:E("([d])=>from(6,d,'gran',1)",[[0]*5+[1]+[0]*4]);E('tick(.5)');E('save()');assert E('validate(JSON.parse(localStorage.getItem(saveKey()))).kept')==1
 # Skipping: Escape takes you straight to the next thing there is to do
 E("([d])=>from(10,d,'gran',0)",[[0]*10]);E('tick(1)');E("filmKey('escape')");E('tick(1)');assert E('!!answers');print('Escape skips to the answer',flush=True)
 assert not errors,errors;c.close()
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as s,sync_playwright() as pw:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close();print('Act 1 plays from start to finish')
