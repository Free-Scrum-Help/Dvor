"""Messes about: taps, skips, double-clicks, wanders off, opens the map in the middle of things, and loads the game over again, in every
chapter and every side quest. Then it goes back to the story and sees that it's still there, with no mistakes on the way.
Run from the top folder: python tests/rough.py [seed] [first chapter] [last chapter] [phone]. Chapter 0 is the side quests"""
import os,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from act1 import PLAYER,HURRY,Quiet
FUZZ=r"""(()=>{
let S=1;const rnd=()=>{S=(S*1664525+1013904223)>>>0;return S/4294967296},pick=a=>a[Math.floor(rnd()*a.length)]
window.seedIt=n=>{S=n>>>0;rnd();rnd()}
const shown=q=>[...document.querySelectorAll(q)].filter(b=>!b.disabled&&b.offsetParent!==null)
const BAD=/import|export|download|upload|erase|reset|new game|start again|start over|save file|from the beginning/i
window.log=[]
const rest=()=>new Promise(r=>setTimeout(r,0)) // real clicks never come in the middle of what the last one set off
const acts={
 wait:[9,async()=>tick(.2+rnd()*1.5)],
 tap:[9,async()=>{if(film)filmKey('tap')}],
 skip:[5,async()=>{if(film&&shade.hidden)filmKey('escape')}],
 say:[6,async()=>{let b=shown('#say .answers button');if(b.length)pick(b).click()}],
 dbl:[2,async()=>{let b=shown('#say .answers button,#panel button').filter(b=>!BAD.test(b.textContent));if(b.length){let q=pick(b);q.click();await rest();if(q.offsetParent!==null&&!q.disabled)q.click()}}],
 card:[10,async()=>{for(let i=0;i<4;i++){let b=shade.hidden?[]:shown('#panel button').filter(b=>!BAD.test(b.textContent));if(b.length){let q=pick(b);log.push('['+q.textContent.trim().slice(0,24)+']');q.click();await tick(.05)}}}],
 ptr:[4,async()=>{let c=shade.hidden?null:panel.querySelector('canvas');if(c){let r=c.getBoundingClientRect();for(let t of ['pointerdown','pointermove','pointerup','click']){let e=new PointerEvent(t,{bubbles:true,clientX:r.x+rnd()*r.width,clientY:r.y+rnd()*r.height,pointerId:1});try{c.dispatchEvent(e)}catch(x){if(!/pointer/i.test(x.message))throw x}}}}],
 key:[7,async()=>{let k=pick(['e','e','e',' ','escape','m','j','r','f','?','1','2','w','a','s','d','Enter']);dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));await tick(.1+rnd()*.5);dispatchEvent(new KeyboardEvent('keyup',{key:k,bubbles:true}))}],
 walk:[4,async()=>{if(!film&&shade.hidden){yaw=rnd()*6.28;keys={w:true,shift:rnd()<.5};await tick(rnd()*2.5);keys={}}}],
 life:[1,async()=>{if(!film&&shade.hidden)document.querySelector(pick(['#life','#mapBtn','#journalBtn','#helpBtn'])).click()}],
 go:[6,async()=>{if(!film&&shade.hidden&&acting()&&nearGoal()){let T=0,g=nearGoal();let r=await goThere()}}],
 store:[2,async()=>{save();let s=validate(JSON.parse(JSON.stringify(state))),lost=Object.keys(state).filter(k=>!['quest','works','roomSave','car','pos','stage','active','last_'].includes(k)&&JSON.stringify(s[k])!==JSON.stringify(state[k]));if(lost.length)throw Error('a save forgets '+lost.map(k=>k+'='+JSON.stringify(state[k])+'→'+JSON.stringify(s[k])));if(JSON.stringify(s)!==JSON.stringify(validate(JSON.parse(JSON.stringify(s)))))throw Error('save changes each time')}],
 reload:[1,async()=>{if(rnd()<.5){save();restore(JSON.parse(localStorage.getItem(saveKey())));}}],
 size:[1,async()=>{dispatchEvent(new Event('resize'))}],
 blur:[1,async()=>{dispatchEvent(new Event('blur'))}]}
const bag=Object.entries(acts).flatMap(([k,[w]])=>Array(w).fill(k))
window.mess=async(n)=>{log=[];for(let i=0;i<n;i++){let k=pick(bag);log.push(k);await rest();await acts[k][1]();await rest();await tick(.07);
  if(state.decisions.length!==state.chapter)throw Error('decisions '+state.decisions.length+' chapter '+state.chapter);if(!(px===px&&pz===pz))throw Error('lost')}}
window.carryOn=async ch=>{ // back to the story by the buttons, then something has to happen
 for(let i=0;i<6;i++){if(!shade.hidden&&browsing)closePanel();if(!shade.hidden&&!browsing)break;if(driving){exitCar();stopDriving?.()}if(indoors>=0)leave?.();if(profile==='sandbox')toggle();if(state.active>=0)parkJob();if(questing()||state.roam&&state.chapter<100)toggle();if(!shade.hidden)break;if(delivery)delivery=null;await tick(.1)}
 if(!shade.hidden)return 'card: '+panel.innerText.slice(0,50).replace(/\n/g,' / ');if(state.chapter>=100)return 'done';
 for(let T=0;T<150;T+=.5){if(!shade.hidden)return 'card';if(answers)return 'answer';if(!film&&acting()&&nearGoal())return 'go: '+nearGoal().text;if(typeof gameNow==='function'&&gameNow())return 'game';if(opening()&&!film)return 'rope';if(stage.tail||practice?.story)return 'busy';await tick(.5)}
 return 'NOTHING '+JSON.stringify([state.chapter,stage.beat,stage.on,!!film,state.roam,state.active,indoors,document.body.className])}
})()"""
args=sys.argv[1:];phone='phone' in args;n=[int(a) for a in args if a.isdigit()]+[1,0,100][len([a for a in args if a.isdigit()]):];seed,first,last=n
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as srv,sync_playwright() as pw:
 threading.Thread(target=srv.serve_forever,daemon=True).start();b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 def page():
  c=b.new_context(viewport={'width':390,'height':844} if phone else {'width':900,'height':600},has_touch=phone,is_mobile=phone);c.add_init_script(HURRY+';'+PLAYER);c.add_init_script(path='tests/puzzles.js');c.add_init_script(FUZZ);p=c.new_page();p.set_default_timeout(240000);p.errs=[]
  p.on('pageerror',lambda e:p.errs.append((str(e)+' '+(e.stack or ''))[:700]));p.on('dialog',lambda d:d.dismiss());p.goto(f'http://127.0.0.1:{srv.server_port}/');p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');return p
 p=page();bad=0;todo=([('quest',i) for i in range(p.evaluate('QUESTS.length'))] if first<1 else [])+[('chapter',ch) for ch in range(max(1,first),last+1)]
 for kind,i in todo:
  try:
   if kind=='quest':p.evaluate("([i,s])=>{seedIt(s);from(Math.min(99,QUESTS[i].from+2),Array.from({length:100},(_,k)=>(k*7+s)%2),'hole',0);state.roam=true;startQuest(i)}",[i,seed*1000+500+i])
   else:p.evaluate("([ch,s])=>{seedIt(s);if(ch>1)from(ch,Array.from({length:100},(_,i)=>(i*7+s)%2),s%2?'hole':'paid',s%SCENES[ch].length);else{closePanel();stageStop();state=initial();backToStreet()}}",[i,seed*1000+i])
   p.evaluate('mess(110)');r=p.evaluate('carryOn()')
  except Exception as e:r='THREW '+str(e)[:500]
  if p.errs or r.startswith(('THREW','NOTHING')):bad+=1;print('!!',kind,i,r,p.errs[:2],'\n   ',' '.join(p.evaluate('log')[-45:]),flush=True);p.context.close();p=page()
  elif i%10==0:print('  ',kind,i,r,flush=True)
 b.close();assert not bad,bad;print(len(todo),'messed about in, and all still there')
