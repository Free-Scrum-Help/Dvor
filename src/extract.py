"""Run with python extract.py belarus.osm.pbf in an empty build directory."""
import osmium as o, sys,json,shapely as s, re
from pyproj import Transformer
from collections import defaultdict
from pathlib import Path
tr=Transformer.from_crs(4326,32636,always_xy=True)
X,Y=tr.transform(30.42,54.51)
def xy(a,b):
 x,y=tr.transform(a,b)
 return [round(x-X,1),round(y-Y,1)]
def local(p):return p.valid() and 30.22<p.lon<30.65 and 54.38<p.lat<54.65
def name(t):return t.get('name:ru',t.get('name',''))
def num(x):
 m=re.match(r'^(\d+(?:\.\d+)?)(?: ?m)?$',x or '')
 return float(m[1]) if m else 0
factory=o.geom.WKBFactory()
bounds={}; points=[]; data=[]
fp=o.FileProcessor(sys.argv[1]).with_locations('sparse_mem_array').with_areas(o.filter.KeyFilter('boundary','natural','leisure','landuse')).with_filter(o.filter.KeyFilter('boundary','building','natural','leisure','landuse','railway','highway','waterway','station','place'))
print(fp.header.get('osmosis_replication_timestamp'),flush=True)
for w in fp:
 t=w.tags
 if w.is_node():
  if local(w.location) and name(t) and (t.get('railway') in ('station','halt') or t.get('highway')=='bus_stop' or t.get('place')):
   points.append([t.get('railway',t.get('highway',t.get('place'))),name(t),*xy(w.lon,w.lat),w.id])
  continue
 if w.is_area():
  if w.from_way():continue
  try: g=s.from_wkb(factory.create_multipolygon(w))
  except Exception:continue
  if g.is_empty or not (30.22<g.centroid.x<30.65 and 54.38<g.centroid.y<54.65):continue
  if t.get('boundary')=='administrative':
   if name(t) in ('Орша','Орша (город)','Ворша') or 'Орша' in name(t):
    print(w.orig_id(),name(t),t.get('admin_level'),g.bounds,flush=True)
    bounds[name(t)]=s.geometry.mapping(g)
   continue
  if t.get('natural')=='water':k='water'
  elif t.get('leisure')=='park' or t.get('landuse')=='forest' or t.get('natural')=='wood':k='green'
  else:continue
  for poly in g.geoms:
   data.append([k,-w.orig_id(),name(t),'area',0,'',[xy(*p) for p in poly.exterior.coords],[[xy(*p) for p in ring.coords] for ring in poly.interiors]])
  continue
 if not w.is_way() or len(w.nodes)<2 or not local(w.nodes[0].location):continue
 h=0;src='';n=name(t);typ=''
 if 'building' in t and w.is_closed() and t['building'] not in ('no','ruins'):
  k='building';typ=t['building'];h=num(t.get('height'));src='height'
  if not h:
   h=round(num(t.get('building:levels'))*3.1,1);src='levels'
  if not h:
   h={'apartments':27,'residential':15,'garage':3,'garages':3,'industrial':9,'office':18,'commercial':10,'school':12,'house':6,'detached':6,'shed':3}.get(typ,6);src='guess'
  if typ in ('residential','house','apartments','detached','yes'):n=''
 elif 'highway' in t and t['highway'] not in ('proposed','construction','platform','raceway'):
  typ=t['highway'];k='path' if typ in ('footway','cycleway','steps','pedestrian','path','bridleway') else 'road'
  h=num(t.get('layer')) or (-1 if 'tunnel' in t else 1 if 'bridge' in t else 0);src=t.get('oneway','')
 elif t.get('railway') in ('tram','subway','rail','light_rail'):k='rail';typ=t['railway']
 elif t.get('natural')=='water' or t.get('waterway') in ('river','canal','stream'):k='water';typ=t.get('waterway','area')
 elif w.is_closed() and (t.get('landuse') in ('forest','grass','recreation_ground') or t.get('leisure') in ('park','garden') or t.get('natural')=='wood'):k='green'
 else:continue
 try:coords=[xy(a.lon,a.lat) for a in w.nodes]
 except o.InvalidLocationError:continue
 data.append([k,w.id,n,typ,h,src,coords,[]])
print(len(data),len(points),flush=True)
import pickle
pickle.dump((bounds,points,data),open('orsha.pkl','wb'))
