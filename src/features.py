"""Add selected OSM landmarks and open-ground fictional recreation courts."""
from pathlib import Path
import json,gzip,pickle,math
import shapely as s
P=Path('assets/places.json')
places=json.loads(P.read_text())
rows=json.load(gzip.open('assets/world.json.gz'))
city=s.union_all([s.Polygon(poly[0]) for poly in places['districts']])
obstacles=[]
for k,h,p,b in rows:
 if k in ('b','w'):
  g=s.make_valid(s.Polygon(p,holes=b if k=='w' else []))
  obstacles.append(g.buffer(.9))
 elif k in ('r','t'):
  obstacles.append(s.LineString(p).buffer(h/2+1.4))
tree=s.STRtree(obstacles)
by_id={r[3]:r for r in rows if r[0]=='b'}
names={42176429:'Orsha Central Station',62116482:'Jesuit College',96989172:'Church of St Joseph',177292665:'Orsha Bus Station',225001505:'Ice Arena',101366042:'St Elijah convent'}
land=[]
for id,name in names.items():
 if id not in by_id:continue
 _,h,p,_=by_id[id];a=s.Polygon(p).representative_point()
 q=next((s.Point(a.x+rr*math.cos(aa),a.y+rr*math.sin(aa)) for rr in range(6,200,2) for aa in [j*math.pi/12 for j in range(24)] if not len(tree.query(s.Point(a.x+rr*math.cos(aa),a.y+rr*math.sin(aa)),predicate='intersects'))),None)
 if q:land.append([name,round(a.x,2),round(a.y,2),h,round(q.x,2),round(q.y,2)])
courts=[]
for i in (0,1,2,4,6,8,10):
 a,b,*_=places['venues'][i*6+3]
 candidates=[]
 for r in range(28,350,6):
  for j in range(24):
   angle=j*math.pi/12;x=a+r*math.cos(angle);z=b+r*math.sin(angle)
   g=s.box(x-9,z-14,x+9,z+14)
   if not city.contains(g) or len(tree.query(g,predicate='intersects')):continue
   if any(math.dist((v[0],v[1]),(x,z))<25 for v in places['venues']):continue
   # Keep the original introductory courtyard clear.
   if i==0 and math.dist((x,z),places['venues'][0][:2])<60:continue
   candidates.append([round(x,2),round(z,2),i])
  if candidates:break
 if candidates:courts.append(candidates[0])
places['landmarks']=land;places['courts']=courts
P.write_text(json.dumps(places,ensure_ascii=False))
print(land,courts)
