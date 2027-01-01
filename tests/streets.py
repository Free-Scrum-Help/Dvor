"""The ground you see is the ground you stand on: at thousands of spots along Orsha's streets, the height feet use is held up against
the height that's drawn. Then: no grass growing out of a pavement, no lamp post in a path, no car parked across a crossing, no wagon inside another,
and up a kerb goes smoothly. Run from the top folder: python tests/streets.py"""
import os,threading
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(s,*a):pass
PLACES={'Mira Street':[-1322,-470],'Tekstilshchikov Avenue':[-966,1262],'Karl Marx Street':[735,-90],'the yard':[-1300,-425],'Lenin Street':[1066,-1188],'out of town':[-4010,541],'the railway':[-2660,-1290],'the market':[178,2460],'the goods yard':[-2560,-1560]}
STAND="""([x,z])=>{outside(x,z,0);px=x;pz=z;stream(x,z);last=[x,z];city.updateMatrixWorld(true)
 let R=seeded(7),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),off=[],n=0,worst=[0],kinds={},set=['kerb','pave','slab','lawn','road','ballast','trackbed','boards'].map(k=>streetMeshes[k]).filter(Boolean),flat=[ground,loaded.get(7)].filter(Boolean)
 // Only the triangles close by, or it takes all day
 const near=m=>{let g=m.geometry,p=g.attributes.position.array,ix=g.index?.array,N=ix?ix.length:p.length/3,o=[];for(let i=0;i<N;i+=3){let a=ix?ix[i]*3:i*3,b=ix?ix[i+1]*3:i*3+3,c=ix?ix[i+2]*3:i*3+6;if(Math.min(Math.abs(p[a]-x),Math.abs(p[b]-x),Math.abs(p[c]-x))<62&&Math.min(Math.abs(p[a+2]-z),Math.abs(p[b+2]-z),Math.abs(p[c+2]-z))<62)o.push([p[a],p[a+1],p[a+2],p[b],p[b+1],p[b+2],p[c],p[c+1],p[c+2]])}return o}
 let tris=[...set,...flat].flatMap(near),grid={};for(let t of tris){let i0=Math.floor(Math.min(t[0],t[3],t[6])/4),i1=Math.floor(Math.max(t[0],t[3],t[6])/4),j0=Math.floor(Math.min(t[2],t[5],t[8])/4),j1=Math.floor(Math.max(t[2],t[5],t[8])/4);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)(grid[i+','+j]??=[]).push(t)}
 for(let q=0;q<5000;q++){let a=x+(R()-.5)*90,b=z+(R()-.5)*90;if(blocked(a,b)||inStationIsland(a,b)||stationBridgeOffset(a,b)||inCourt(a,b)||Math.abs(a-(archX-3))<20&&Math.abs(b-archZ)<2.2)continue
  let top=-1e9;for(let t of grid[Math.floor(a/4)+','+Math.floor(b/4)]||[]){let d=(t[5]-t[8])*(t[0]-t[6])+(t[6]-t[3])*(t[2]-t[8]);if(Math.abs(d)<1e-7)continue;let u=((t[5]-t[8])*(a-t[6])+(t[6]-t[3])*(b-t[8]))/d,v=((t[8]-t[2])*(a-t[6])+(t[0]-t[6])*(b-t[8]))/d;if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue;top=Math.max(top,u*t[1]+v*t[4]+(1-u-v)*t[7])}
  if(top<-1e8)continue;let k=underfoot(a,b).k||'grass',e=surfaceHeight(a,b)-top;n++;off.push(Math.abs(e));kinds[k]=(kinds[k]||0)+1;if(Math.abs(e)>Math.abs(worst[0]))worst=[+e.toFixed(3),k,+(a).toFixed(1),+(b).toFixed(1)]}
 off.sort((a,b)=>a-b);return {n,kinds,middle:off[n>>1],most:off[Math.floor(n*.98)],worst}}"""
CLEAR="""()=>{let bad={grass:0,posts:0,cars:0,wagons:0},m=new T.Matrix4(),v=new T.Vector3(),count=0;turf.clear();blades=null;patches.clear();turfAt=null;grassNear(px,pz,true)
 for(let i=0;i<blades.count;i++){blades.getMatrixAt(i,m);v.setFromMatrixPosition(m);count++;let k=underfoot(v.x,v.z).k;if(['road','rails','kerb','pave','path','edge'].includes(k))bad.grass++}
 let posts=0,cars=0;for(let t of streetTiles.values())for(let p of t.posts){posts++;if(!t.binned)continue;let k=underfoot(p[0],p[1]).k;if(k==='road'||k==='path'||k==='kerb'||k==='rails')bad.posts++}
 for(let g of fleet.children){if(traffic.some(q=>q.g===g))continue;cars++;if(zebraNear(g.position.x,g.position.z,2.4)||['rails','path'].includes(underfoot(g.position.x,g.position.z).k))bad.cars++}
 let all=[];for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)all.push(...(stockTiles.get((Math.floor(px/cell)+i)*10000+Math.floor(pz/cell)+j)||[]));let wagons=all.length
 // No two wagons in the same place: the ends of each against the sides of the rest
 for(let q of all)for(let r of all){if(q===r||dist(q.x-r.x,q.z-r.z)>26)continue;for(let e of [-.46,0,.46]){let x=q.x+Math.sin(q.a)*q.L*e-r.x,z=q.z+Math.cos(q.a)*q.L*e-r.z,s=Math.sin(r.a),c=Math.cos(r.a);if(Math.abs(x*c-z*s)<2.9&&Math.abs(x*s+z*c)<r.L/2-.3){bad.wagons++;break}}}
 return {bad,count,posts,cars,wagons}}"""
def main(b,url):
 p=b.new_context(viewport={'width':1000,'height':600}).new_page();p.set_default_timeout(240000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]));p.goto(url);p.wait_for_function('window.started');p.evaluate("()=>{state.intro=4;state.roam=true;recast();closePanel();window.requestAnimationFrame=()=>1;return loadAutos().then(loadRolling)}");p.wait_for_timeout(300)
 for name,at in PLACES.items():
  r=p.evaluate(STAND,at);c=p.evaluate(CLEAR);print(f"{name:23}",r['n'],'spots, off by',round(r['middle']*100,1),'cm in the middle,',round(r['most']*100,1),'cm for 98 in 100, worst',r['worst'],r['kinds'],c)
  assert r['middle']<.01 and r['most']<(.08 if name=='the railway' or name=='the goods yard' else .05) and abs(r['worst'][0])<.24,r
  assert not any(c['bad'].values()),c
 assert not errors,errors
if __name__=='__main__':
 s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.'));threading.Thread(target=s.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('DVOR_CHROME'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close()
 s.shutdown();print('Feet, grass, lamp posts, wagons and parked cars are all where they should be')
