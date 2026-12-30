"""Install Playwright and Chromium. Run from repository root with python tests/check.py."""
import os, threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server,sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':550})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(f'http://127.0.0.1:{server.server_port}/')
 p.wait_for_function('window.started',timeout=90000)
 p.get_by_text('Play story',exact=True).click()
 bad=p.evaluate("""()=>{let bad=[];for(let [k,p] of Object.entries(routes))for(let i=1;i<p.length;i++){let [x,z]=p[i-1],[a,b]=p[i];for(let j=0;j<=5;j++){let u=x+(a-x)*j/5,w=z+(b-z)*j/5;if(!free(u,w)||yardSolid(u,w)){bad.push(k);break}}}return [...new Set(bad)]}""")
 print('Obstructed paths:',bad,flush=True)
 res=p.evaluate(Path('src/check.js').read_text())
 print('Story, side, doors, issues:',res,flush=True)
 assert res==[100,100,66,[]] and not errors,errors
 p.evaluate("""()=>{state=initial();state.intro=1;outside(archX-10,archZ+1,1);interact();panel.querySelector('button').click();save()}""")
 assert p.evaluate("[state.intro,state.buddy]")==[2,1]
 p.reload();p.wait_for_function('window.started',timeout=90000)
 assert p.evaluate('[state.intro,state.buddy]')==[2,1]
 print('Anya checkpoint restored')
 assert not bad and not errors,errors
 b.close()
