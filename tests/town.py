"""Nothing that tools/town.py puts out may stand in a road or a path, in front of a door, or on the way the game guides you along. All over the city, not just where you start."""
import functools, http.server, os, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
CHECK = """async()=>{
 await furnishTown();let n=0;for(let s of townSquares.values()){if(!s.up)standUp(s);n++}
 let bad={way:[],door:[],path:[],road:[],rail:[],wall:[]},seen={way:0,door:0,path:0,road:0,rail:0},along=(a,b,step,f)=>{let L=dist(b[0]-a[0],b[1]-a[1]);for(let d=0;d<=L;d+=step)f(a[0]+(b[0]-a[0])*d/(L||1),a[1]+(b[1]-a[1])*d/(L||1),(b[0]-a[0])/(L||1),(b[1]-a[1])/(L||1))}
 for(let way of Object.values(routes))for(let i=1;i<way.length;i++)along(way[i-1],way[i],.5,(x,z)=>{seen.way++;if(townSolid(x,z,.3))bad.way.push([x,z])})
 for(let [x,z,u,v] of P.venues)for(let d=.8;d<5;d+=.4){seen.door++;if(townSolid(x+u*d,z+v*d,.3))bad.door.push([x,z])}
 for(let [k,w,p,bridge] of worldRows){
  if(k==='p')for(let i=1;i<p.length;i++)along(p[i-1],p[i],1,(x,z)=>{if(inStationIsland(x,z)||inMarket(x,z,1)||blocked(x,z))return;seen.path++;if(townSolid(x,z,.35))bad.path.push([x,z])})
  if(k==='r')for(let i=1;i<p.length;i++)along(p[i-1],p[i],1,(x,z,u,v)=>{for(let o of [-w/2+.3,0,w/2-.3]){seen.road++;if(townSolid(x-v*o,z+u*o,.2))bad.road.push([x-v*o,z+u*o])}})
 }
 for(let r of trackRoutes)for(let s=0;s<r.L;s+=3){let p=placeOn(r,s);seen.rail++;if(townSolid(p.x,p.z,1.5))bad.rail.push([p.x,p.z])}
 // The little building on Mira Street that used to be a blue cottage
 let kiosk=buildingsById.get(444545269),shop=[...townSquares.values()].some(s=>s.one.some(q=>q[0].startsWith('kiosk')&&dist(q[1]+1332.7,q[2]+504.5)<1)),count={};for(let s of townSquares.values())for(let k in s.up)count[k]=(count[k]||0)+s.up[k].c.length/3
 return {squares:n,seen,bad:Object.fromEntries(Object.entries(bad).map(([k,v])=>[k,[v.length,v.slice(0,4)]])),kiosk:kiosk.style==='kiosk'&&shop,count}
}"""
def main(b, url):
    p = b.new_page(); errors = []; p.on('pageerror', lambda e: errors.append(str(e))); p.set_default_timeout(240000); p.goto(url); p.wait_for_function('window.started'); r = p.evaluate(CHECK)
    print(r['squares'], 'squares', r['seen']); print(r['count']); print(r['bad'])
    assert r['kiosk'], 'the kiosk on Mira Street'; assert not any(n for n, _ in r['bad'].values()), r['bad']; assert not errors, errors
    print('Nothing stands in a road, a path, a doorway, on a track or on the way to a job')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(Path(__file__).resolve().parent.parent))); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('DVOR_CHROME'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); main(b, f'http://127.0.0.1:{s.server_port}/'); b.close()
