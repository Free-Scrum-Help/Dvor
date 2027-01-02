"""What happens when something's wrong: no 3D graphics, an old browser, no connection, a mistake in the middle of a scene, a keyboard
set to Russian. Run from the top folder: python tests/trouble.py"""
import os,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from act1 import PLAYER,HURRY,Quiet
ON=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as srv,sync_playwright() as pw:
 threading.Thread(target=srv.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{srv.server_port}/'
 def start(says,args=ON,prep=None,at=url):
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=args);p=b.new_page(viewport={'width':390,'height':844});p.set_default_timeout(120000)
  if prep:prep(p)
  p.goto(at,wait_until='commit');p.wait_for_function('window.started||window.stuck');t=p.evaluate("document.querySelector('.sorry')?.innerText||''")
  assert says in t and p.evaluate('!window.started'),(says,t);r=p.evaluate("(r=>[r.left>=0,r.right<=innerWidth,r.top>=0,r.bottom<=innerHeight])(document.querySelector('.sorry').getBoundingClientRect())");assert all(r),r;print('Says so:',t.split('\n')[0],flush=True);b.close()
 start('needs 3D graphics',['--disable-gpu','--disable-3d-apis'])
 start('too old',prep=lambda p:p.add_init_script('delete window.DecompressionStream'))
 start('didn’t arrive',prep=lambda p:p.route('**/assets/streets.z*',lambda r:r.abort()))
 start('couldn’t start',prep=lambda p:p.route('**/src/market.js*',lambda r:r.fulfill(status=404,body='no')))
 start('open Dvor.html',at='file://'+os.path.abspath('index.html'))
 b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=ON);c=b.new_context(viewport={'width':1000,'height':600});c.add_init_script(HURRY+';'+PLAYER);p=c.new_page();p.set_default_timeout(120000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:200]));E=p.evaluate
 p.goto(url);p.wait_for_function('window.started');E('loadAutos().then(()=>furnishTown())');E('takeOver()')
 key=lambda t,k,code,more='':E("([t,k,code,more])=>dispatchEvent(new KeyboardEvent(t,{key:k,code,bubbles:true,cancelable:true,...(more?{[more]:true}:{})}))",[t,k,code,more])
 go="from(8,Array(100).fill(0),'hole',0)"
 # The same keys, whichever alphabet they're printed in
 E(go);assert E('happening()')=='go'
 for k,code,same in (('ц','KeyW','w'),('ф','KeyA','a'),('ы','KeyS','s'),('в','KeyD','d')):
  key('keydown',k,code);assert E('k=>keys[k]===true',same),k;key('keyup',k,code);assert not E('k=>keys[k]',same),k
 x=E('[px,pz]');key('keydown','Ц','KeyW');E('tick(1)');key('keyup','Ц','KeyW');y=E('[px,pz]');assert abs(x[0]-y[0])+abs(x[1]-y[1])>1,(x,y);print('You can walk about with a Russian keyboard',flush=True)
 # Ctrl and R is the browser's, and so is F5
 for more in ('ctrlKey','metaKey'):
  key('keydown','r','KeyR',more);assert not E('state.roam')
 E("from(4,Array(100).fill(0),'hole',0)");E('tick(.3)');E('filmStart()');assert key('keydown','F5','F5') and not key('keydown',' ','Space');print('Reloading the page doesn’t put the chapter down',flush=True)
 # One bad frame doesn't stop it, and if they're all bad it owns up
 E(go);E('tick(.5)');E("()=>{let f=groundPerson,n=0;window.was=f;groundPerson=(...a)=>{if(n++<3)throw Error('trip');return f(...a)}}");t=E('clock');E('tick(2)');assert E('clock')>t+1.5 and E('shade.hidden') and errors and all('trip' in e for e in errors),errors;errors.clear();assert E("document.querySelector('#load').hidden")
 E("()=>{groundPerson=()=>{throw Error('fall')}}");E('tick(4)');assert 'gone wrong' in E('panel.innerText'),E('panel.innerText');assert E("JSON.parse(localStorage.getItem(saveKey())).chapter")==7;E("()=>{groundPerson=was;closePanel()}");errors.clear();print('A bad frame doesn’t stop it, and a lot of them get an apology',flush=True)
 # A mistake in a scene starts that part again, once
 E("()=>{let b=SCENES[8][0],n=0;window.goes=0;SCENES[8][0]=async()=>{goes++;if(n++<1)throw Error('forgot my lines');return b()}}");E(go);E('tick(2)');assert E('goes')==2 and E('stage.on&&stage.n')==7 and E('shade.hidden') and 'forgot' in errors.pop(),errors
 E("()=>{SCENES[8][0]=async()=>{throw Error('again')}}");E(go);E('tick(2)');assert 'gone wrong' in E('panel.innerText');print('A scene that goes wrong starts again, and the second time it owns up',flush=True)
 errors.clear()
 # Nothing that can get into a save stops it loading again: the lot, as it was, or the nearest thing to it
 for odd,then in (("won=5","won===5"),("won=83","won===83"),("kept=3","kept===3"),("chapter=101","chapter===100"),("decisions=[1,0]","decisions.length===40"),("trust=-9999","trust===-200"),("money=12.6","money===13")):
  E("odd=>{from(41,Array(100).fill(1),'hole',0);state.roam=true;(0,eval)('state.'+odd);save()}",odd);p.reload();p.wait_for_function('window.started');got=E("then=>[(0,eval)('state.'+then),state.chapter]",then);assert got[0] and got[1]>=40,(odd,got)
 print('A save with something odd in it still loads',flush=True)
 assert not errors,errors
 b.close()
