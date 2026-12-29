import json,shapely as s,math,gzip
from pathlib import Path
root=Path('../Yard/data')
idx=json.loads((root/'index.json').read_text())
hubs=json.loads(Path('../Yard/story.json').read_text())[:11]
data=[];polys=[];build=[];walk=[];roads=[];water=[]
for tile in idx['tiles']:
 for k,i,n,t,h,src,p,holes in json.loads((root/(tile+'.json')).read_text()):
  p=[[a,-b] for a,b in p]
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
 x,y=hub['xy'];y=-y
 areas.append([hub['place'],hub['district'],x,y]);options=[]
 for idxb in tree.query(s.Point(x,y),predicate='dwithin',distance=1100 if hub["place"]=="Loshitsa" else 700):
  if idxb>=len(build):continue
  g,i,p,h=build[idxb]
  if g.area<95 or h<4:continue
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
  if any(q[4]==r[4] or math.dist(q[:2],r[:2])<28 for r in selected):continue
  selected.append(q)
  if len(selected)==6:break
 assert len(selected)==6,hub
 print(hub['place'],[round(math.dist(q[:2],(x,y))) for q in selected])
 if len(areas)==6:selected[3]=[-740,1020.35,.293,-.956,1161993902]
 venues.extend(selected)
stations=[[n,*safe(x,-y)] for k,n,x,y,i in idx['points'] if k=='station']
districts=[[[[x,-y] for x,y in g[0][::3]] for g in ps] for ps in idx['districts'].values()]
Path('assets/places.json').write_text(json.dumps(dict(areas=areas,venues=venues,stations=stations,districts=districts),ensure_ascii=False))
gzip.open('assets/world.json.gz','wt',compresslevel=5).write(json.dumps(data,separators=(',',':')))
print(len(data),len(build))
