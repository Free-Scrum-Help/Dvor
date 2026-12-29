import json,gzip
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
from skimage.graph import MCP_Geometric
P=json.loads(Path('assets/places.json').read_text())
world=json.load(gzip.open('assets/world.json.gz'))
rows=[]
for k,h,p,b in world:
 if k=='t' or k=='g':continue
 xs,zs=zip(*p);rows.append((min(xs),min(zs),max(xs),max(zs),k,h,p,b))
routes={}
for offset in range(0,66,6):
 points=[(x+u*4,z+v*4) for x,z,u,v,i in P['venues'][offset:offset+6]]
 xs,zs=zip(*points);X=int(min(xs))-90;Z=int(min(zs))-90;W=int(max(xs))+91-X;H=int(max(zs))+91-Z
 def local(p):return [(round(x-X),round(z-Z)) for x,z in p]
 image=Image.new('L',(W,H),17);d=ImageDraw.Draw(image)
 nearby=[r for r in rows if r[0]<=X+W and r[1]<=Z+H and r[2]>=X and r[3]>=Z]
 for k in ['r','p','w','b']:
  for l,t,r,bot,kind,h,p,b in nearby:
   if k!=kind:continue
   if k in ('b','w'):d.polygon(local(p),0)
   else:d.line(local(p),fill=10 if k=='p' else 22,width=max(2,int(h)))
 a=np.array(image);dist=distance_transform_edt(a)
 cost=np.where(dist<=(1.0 if offset==30 else 1.5),np.inf,a+np.maximum(0,4-dist)*4)
 pts=[(z,x) for x,z in local(points)]
 for j,pt in enumerate(pts[:-1]):
  solver=MCP_Geometric(cost)
  sums,_=solver.find_costs([pt],pts[j+1:])
  for k in range(j+1,6):
   if not np.isfinite(sums[pts[k]]):continue
   line=solver.traceback(pts[k])
   path=[points[j]]+[(X+x,Z+z) for z,x in line[1:-1:2]]+[points[k]]
   routes[str(offset+j)+'-'+str(offset+k)]=[[round(float(u),2),round(float(v),2)] for u,v in path]
 print(offset,len(routes),flush=True)
Path('assets/routes.json').write_text(json.dumps(routes,separators=(',',':')))
