"""Plays chapter 1 every way there is: paying, the buttons by the door, the ball, the hole in the fence, the long way
round, being caught, and being late. It walks with the same keys you do, and talks with the same buttons; only the clock's
hurried, so that it doesn't take all day on a computer without a graphics card. Run from the top folder: python tests/chapter1.py [pictures folder]"""
import os,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(s,*a):pass
HURRY="""(()=>{const raf=requestAnimationFrame.bind(window);let cb=null,t=0,mine=false;window.requestAnimationFrame=f=>mine?(cb=f,1):raf(q=>{if(mine){cb=f;return}t=q;f(q)})
window.takeOver=async()=>{mine=true;await new Promise(r=>raf(()=>raf(r)))}
window.tick=async(s,draw)=>{let R=renderer.render,n=Math.max(1,Math.round(s*30));for(let i=0;i<n;i++){let f=cb;cb=null;t+=1000/30;renderer.render=draw&&i===n-1?R:()=>{};try{f(t)}finally{renderer.render=R}await 0;if(i%30===29)await new Promise(r=>setTimeout(r,0))}}
// Walk to a spot in the yard, steering round nothing: if it says you can't, you can't
window.walkTo=async(x,z,{run=true,near=.6,max=40,stop=()=>false}={})=>{let T=0,still=0;while(T<max&&shade.hidden&&!film&&!stop()){let u=archX+x-px,v=archZ+z-pz;if(Math.hypot(u,v)<near)break;yaw=Math.atan2(u,-v);keys={w:true,shift:run};let a=px,b=pz;await tick(.1);T+=.1;if(Math.hypot(px-a,pz-b)<.02&&++still>12)break}keys={};return [+(px-archX).toFixed(1),+(pz-archZ).toFixed(1),+T.toFixed(1)]}
// Let whoever's talking finish, up to the next thing there is to decide
window.listen=async(max=60)=>{let T=0;while((film||spoken)&&!answers&&T<max){await tick(.2);T+=.2}return [...document.querySelectorAll('#say .answers button')].map(b=>b.textContent)}
window.answer=async t=>{let b=[...document.querySelectorAll('#say .answers button')].find(b=>b.textContent.includes(t));if(!b)throw Error('no answer '+t);b.click();await tick(.1);return listen()}
window.minutes=()=>+(rope.left/MINUTE).toFixed(1)})()"""
shots=sys.argv[1] if len(sys.argv)>1 else None
def main(b,url):
 c=b.new_context(viewport={'width':1280,'height':720});c.add_init_script(HURRY);p=c.new_page();p.set_default_timeout(240000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]))
 p.goto(url);p.wait_for_function('window.started');p.evaluate('takeOver()')
 E=p.evaluate
 def pic(n):
  if shots:E('tick(.04,true)');p.wait_for_timeout(120);p.screenshot(path=f'{shots}/{n}.png')
 def fresh():
  E("()=>{closePanel();state=initial();state.seen=true;rope.on=false;outside(archX-17,archZ-3,1.7)}");E('tick(.3)');assert E("rope.run&&minutes()>10.9&&rope.mode==='guard'"),E('[rope.run,minutes(),rope.mode]')
 def home(way,first='Ring for'):
  at=E('walkTo(HOME[0]-1,HOME[1]+.4)');left=E('minutes()');assert E('!!film'),('not home',way,at,left,E('rope.mode'));E('listen()');pic('home-'+way);E(f"answer('{first}')");E('listen()')
  assert E('rope.way')==way,(way,E('rope.way'));text=E("panel.innerText.replace(/\\n+/g,' / ')");assert 'The rope' in text or 'THE ROPE' in text.upper(),text;pic('done-'+way);print(f'{way:5}',left,'minutes left |',text[:120],flush=True)
  E("[...panel.querySelectorAll('button')].find(b=>b.textContent.startsWith('On to')).click()");E('tick(.3)');assert E('[state.chapter,opening(),!!film,document.body.className]')==[1,False,False,'story'],E('[state.chapter,opening(),!!film,document.body.className]');return left
 # The film, once, all the way through
 p.get_by_text('Play story',exact=True).click();E('tick(.5)');assert E('!!film');E('listen(240)');assert E('rope.run&&!film');print('The film plays and hands over',flush=True)
 # You can't just walk round the arch any more, or through the rope or the gate
 for x,z in [(3,0),(3,-9),(3,9),(3,-14.5),(3,24)]:
  fresh();E(f'walkTo(-3.5,{z},{{stop:()=>rope.mode!=="guard"}})');at=E(f'walkTo({x},{z},{{stop:()=>rope.mode!=="guard"}})');assert at[0]<0,('walked through at',z,at)
 print('No way through the wall, the gate or the rope',flush=True)
 fresh();E('walkTo(-3.4,0)');pic('arch');E('tick(.2);interact()');said=E('listen()');assert len(said)==3,said;E("answer('Since when')");E("answer('Pay')");assert E('state.money')==4;E('walkTo(4,0)');home('paid')
 fresh();E('walkTo(DOOR[0]+.9,DOOR[1]+1.6)');E('tick(.3)');assert 'buttons' in p.locator('#hint').text_content();E('interact()');E("bellKey('1');bellKey('7')");E('tick(2)');assert E("spoken?.id")=='n1';E('listen()');assert E("rope.mode")=='guard'
 E('tick(.3);interact()');E("bellKey('3')");pic('bell');E("bellKey('2')");E('tick(1.6)');assert E('!!film');E('tick(6)');pic('gran');E('listen()');assert E("rope.mode")=='gone';pic('sorry');E('walkTo(-3,0)');E('walkTo(4,0)');home('gran')
 fresh();E('walkTo(-18.6,3.6,{near:.4})');E("()=>{yaw=Math.atan2(16,-10)}");E('tick(.2)');assert 'ball' in p.locator('#hint').text_content();E('interact()');E('tick(1.4)');assert E("rope.mode")=='ball',E('rope.mode');pic('ball');E('walkTo(-3,-.4)');pic('ball2');E('walkTo(4,-.4)');home('ball')
 fresh();E('walkTo(-26,14)');E('walkTo(-2.2,17.8,{run:false,stop:()=>rope.mode!=="guard"})');E('tick(.1)')
 for _ in range(80): # wait until Pasha looks the other way
  if E("Math.sin(rope.since*.55)<-.35"):break
  E('tick(.2)')
 E('walkTo(3.4,17.8,{run:false,near:.4,stop:()=>rope.mode!=="guard"})');pic('hole');assert E("rope.mode")=='guard',E('[rope.mode,rope.notice]');home('hole')
 fresh();E('walkTo(-14,22)');E('walkTo(-3,33)');E('walkTo(4,34)');pic('long');home('long','Take the')
 # Caught: run at the hole while Pasha's looking, then stand still
 fresh();E('walkTo(-14,14)')
 for _ in range(80):
  if E("Math.sin(rope.since*.55)>.2&&Math.cos(rope.since*.55)>0"):break
  E('tick(.2)')
 E('walkTo(1.8,17.8,{stop:()=>rope.mode!=="guard"})')
 for _ in range(60):
  if E('rope.mode')=='chase' or E('!!film'):break
  E('tick(.2)')
 pic('chase');before=E('minutes()')
 for _ in range(60):
  if E('!!film'):break
  E('tick(.2)')
 pic('caught');E('listen()');assert E('[rope.toll,rope.mode]')==[2,'guard'],E('[rope.toll,rope.mode]');print('Caught: the toll goes up to 2, and it costs a minute',before,'→',E('minutes()'),flush=True)
 # Chased, but Viktor's nearer
 E('walkTo(-6,12)');E("()=>{px=archX+2;pz=archZ+17.8;rope.side=1;rope.crossed='hole';startChase()}");E('walkTo(14,9.5)');assert E('rope.mode')=='open',E('rope.mode');E('tick(.4)');pic('viktor');home('hole');print('Viktor calls Kirill off',flush=True)
 # Late
 fresh();E('rope.left=1');E('tick(1.6)');assert not E('shade.hidden');pic('late');E("[...panel.querySelectorAll('button')][0].click()");E('tick(.3)');assert E('rope.run&&minutes()>10.9')
 E('rope.left=1');E('tick(1.6)');E("[...panel.querySelectorAll('button')][1].click()");E('listen()');E("answer('Ring for')");E("[...panel.querySelectorAll('button')].find(b=>b.textContent.startsWith('On to')).click()");E('tick(.3)');assert E('[state.chapter,state.arch,state.trust]')==[1,'late',1],E('[state.chapter,state.arch,state.trust]');print('Late: try again, or go home and face it',flush=True)
 saved=E('save(),JSON.stringify([validate(state).arch,validate(state).chapter])');assert saved=='["late",1]',saved
 assert not errors,errors;c.close()
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as s,sync_playwright() as pw:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close();print('Chapter 1 plays through every way')
