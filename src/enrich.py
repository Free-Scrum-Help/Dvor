"""Reproducible visual enrichment, retaining existing quests and road geometry.
Usage: python src/enrich.py Copernicus_DSM_COG_10_N54_00_E030_00_DEM.tif
Requires numpy, scipy, rasterio, pyproj. OSM extract from src/extract.py.
"""
import base64,collections,gzip,json,math,pickle,sys
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
import rasterio
from pyproj import Transformer
_,_,raw=pickle.load(open('orsha.pkl','rb'))
rows=json.load(gzip.open('assets/world.json.gz'))
by_id={r[1]:r for r in raw if r[0]=='building'}
lookup={}
for k,i,name,t,h,src,p,holes in raw:
 if k in ('road','path','rail') and p:
  lookup[(k,round(p[0][0],1),round(-p[0][1],1),len(p))]=(name,t)
types={};heights={};named={};roads={};stats=collections.Counter()
landmarks={42176429:'station',62116482:'college',96989172:'church',177292665:'bus',225001505:'arena'}
for i,(k,h,p,b) in enumerate(rows):
 if k=='b':
  _,_,name,t,raw_h,src,*_=by_id[b]
  area=abs(sum(a[0]*c[1]-c[0]*a[1] for a,c in zip(p,p[1:]))/2)
  if b in landmarks:style=landmarks[b]
  elif t in ('garage','garages','shed','service','transformer_tower','farm_auxiliary','roof','greenhouse') or (t=='yes' and src=='guess' and area<38):style='garage'
  elif t in ('house','detached','semidetached_house','farm','terrace','bungalow') or (t=='yes' and h<=6.3 and area<240):style='house'
  elif t in ('industrial','warehouse','manufacture','storage_tank') or (t=='yes' and h<=9.4 and area>1500):style='industrial'
  elif t in ('apartments','dormitory','residential') or (t=='yes' and h>6.3):style='apartment'
  elif t in ('retail','commercial','supermarket','kiosk'):style='shop'
  elif t in ('church','chapel','cathedral'):style='religious'
  else:style='public'
  types[str(b)]=style;stats[style]+=1
  if name and style not in ('garage',):named[str(b)]=name
  # Only change inferred heights. Untagged small utility structures and
  # single-storey houses should not look like 2-storey apartment blocks.
  if src=='guess':
   if style=='garage':heights[str(b)]=2.7
   elif style=='house':heights[str(b)]=3.4 if area<175 else 5.6
 if k in ('r','p','t'):
  q=lookup.get(({'r':'road','p':'path','t':'rail'}[k],round(p[0][0],1),round(p[0][1],1),len(p)))
  if q and (q[0] or k=='r'):roads[str(i)]=list(q)
# 40 m grid from the actual Copernicus GLO-30 surface model, low-pass filtered
# to minimise artefacts from tree canopies and individual buildings.
step=40;points=np.array([p for r in rows for p in r[2]])
lo=np.floor(points.min(axis=0)/step).astype(int)*step-480
hi=np.ceil(points.max(axis=0)/step).astype(int)*step+480
xs=np.arange(lo[0],hi[0]+step,step);zs=np.arange(lo[1],hi[1]+step,step)
X,Z=np.meshgrid(xs,zs)
fwd=Transformer.from_crs(4326,32636,always_xy=True);inv=Transformer.from_crs(32636,4326,always_xy=True)
ox,oy=fwd.transform(30.42,54.51);lon,lat=inv.transform(X+ox,oy-Z)
with rasterio.open(sys.argv[1]) as ds:
 arr=ds.read(1);c,r=(~ds.transform)*(lon,lat)
 elev=map_coordinates(arr,[r-.5,c-.5],order=1,mode='nearest')
elev=gaussian_filter(elev,1.15)
base=170;quant=np.rint((elev-base)*4).astype('<i2')
detail={'source':'OSM building and road tags, 2026-12-28; Copernicus DEM GLO-30 (smoothed DSM)','styles':types,'heights':heights,'names':named,'roads':roads,'terrain':{'x':int(lo[0]),'z':int(lo[1]),'step':step,'w':len(xs),'h':len(zs),'base':base,'samples':base64.b64encode(quant.tobytes()).decode()}}
Path('assets/city-detail.json').write_text(json.dumps(detail,ensure_ascii=False,separators=(',',':')))
print(stats,'named',len(named),'roads',len(roads),'terrain',quant.shape,'actual elevation',float(elev.min()),float(elev.max()))
