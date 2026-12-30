import json,shapely as s,math,gzip,pickle
from pyproj import Transformer
from pathlib import Path
bounds,points,rows=pickle.load(open('orsha.pkl','rb'))
tr=Transformer.from_crs(4326,32636,always_xy=True)
X,Y=tr.transform(30.42,54.51)
def xy(a,b):
 x,y=tr.transform(a,b)
 return [round(x-X,1),round(y-Y,1)]
border=s.geometry.shape(bounds['Орша'])
districts=[[[[x,-y] for x,y in [xy(*p) for p in g.exterior.coords]]] for g in border.geoms]
city=s.union_all([s.Polygon(poly[0]) for poly in districts])
print('extent',city.bounds,city.area/1e6)
s.prepare(city)
hubs=json.loads(Path('src/hubs.json').read_text())
data=[];polys=[];build=[];walk=[];roads=[];water=[]
for k,i,n,t,h,src,p,holes in rows:
  p=[[a,-b] for a,b in p]
  if not s.contains_xy(city,*p[0]):
   if k=='building' or not city.intersects(s.LineString(p)):continue
  if k=='rail' and t=='subway':continue
  if k=='building':
   g=s.Polygon(p)
   if g.area<1:continue
   polys.append(g);build.append((g,i,p,h));row=['b',min(h,160),p,i]
  elif k=='road' or k=='path' or k=='rail':
   width=1.7 if k=='path' else 2.6 if k=='rail' else 4 if t in ('service','living_street') else 10 if t.startswith(('primary','trunk','motorway')) else 7
   row=['p' if k=='path' else 'r' if k=='road' else 't',width,p,1 if h>0 else 0]
   if k=='path':walk.append(s.LineString(p))
   elif k=='road':roads.append(s.LineString(p))
  else:
   if p[0]!=p[-1] or len(p)<4:continue
   holes=[[[x,-y] for x,y in q] for q in holes]
   row=['w' if k=='water' else 'g',0,p,holes]
   if k=='water':water.append(s.Polygon(p,holes))
  data.append(row)
tree=s.STRtree(polys+water);foot=s.STRtree(walk);road=s.STRtree(roads)
def clear(pt,d=1):return len(tree.query(pt,predicate='dwithin',distance=d))==0
def safe(x,y):
 for r in range(0,110,2):
  for j in range(12):
   q=s.Point(x+r*math.cos(j*.524),y+r*math.sin(j*.524))
   if clear(q,1.2):return [round(q.x,2),round(q.y,2)]
 raise ValueError()
venues=[];areas=[]
for hub in hubs:
 name,local,x,y=hub
 areas.append([name,local,x,y]);options=[]
 for idxb in tree.query(s.Point(x,y),predicate='dwithin',distance=850):
  if idxb>=len(build):continue
  g,i,p,h=build[idxb]
  if g.area<68 or h<4:continue
  for (a,b),(c,d) in zip(p,p[1:]):
   length=math.hypot(c-a,d-b)
   if length<5:continue
   for sign in [-1,1]:
    dx=sign*(b-d)/length;dy=sign*(c-a)/length
    u=(a+c)/2;v=(b+d)/2
    q=s.Point(u+dx*3,v+dy*3)
    if not clear(q,2.65) or not clear(s.Point(u+dx*6,v+dy*6),2):continue
    score=math.hypot(u-x,v-y)+min(35,walk[foot.nearest(q)].distance(q))*3+max(0,6-roads[road.nearest(q)].distance(q))*5
    options.append((score,[round(t,3) for t in [u,v,dx,dy]]+[i]))
 selected=[]
 for score,q in sorted(options):
  if len(areas)==1 and not selected:
   if q[2]>-.55:continue
   X0,Z0=q[0]+4*q[2]-25,q[1]+4*q[3]+13
   if tree.query(s.box(X0-18,Z0-5,X0+13,Z0+5),predicate='intersects').size or tree.query(s.LineString([(X0+10,Z0+1),(X0+25,Z0-13)]).buffer(.9),predicate='intersects').size:continue
  if any(q[4]==r[4] for r in venues):continue
  if any(q[4]==r[4] or math.dist(q[:2],r[:2])<28 for r in selected):continue
  selected.append(q)
  if len(selected)==6:break
 assert len(selected)==6,hub
 print(name,[round(math.dist(q[:2],(x,y))) for q in selected])

 venues.extend(selected)
stations=[]
for k,n,x,y,i in points:
 if k not in ('bus_stop','station','halt') or not n or not city.contains(s.Point(x,-y)):continue
 if any(n==a[0] for a in stations):continue
 stations.append([n,*safe(x,-y)])
stations.sort()
print('stops',len(stations))
Path('assets/places.json').write_text(json.dumps(dict(areas=areas,venues=venues,stations=stations,districts=districts),ensure_ascii=False))
gzip.open('assets/world.json.gz','wt',compresslevel=5).write(json.dumps(data,separators=(',',':')))
print(len(data),len(build))
