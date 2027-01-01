"""Verify every Orsha footprint and the actual rendered façade vertices."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':500});errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('Dvor.html').resolve().as_uri())
 p.wait_for_function('window.started',timeout=120000)
 result=p.evaluate("""()=>{let failures=[],n=0,slopes=0,styles={},min=Infinity;
 for(let row of buildingsById.values()){
  n++;styles[row.style]=(styles[row.style]||0)+1;
  let base=foundation(row),first=base+plinthHeight(row),p=row[2];
  if(row.groundHigh-row.groundLow>1)slopes++;
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[u,v]=p[i],d=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.9));
   for(let j=0;j<=d;j++){let a=x+(u-x)*j/d,c=z+(v-z)*j/d,y=renderedTerrainY(a,c);min=Math.min(min,first-y);if(first<y+.12){failures.push(row[3]);break}}
  }
 }
 return {n,slopes,styles,min,failures:failures.slice(0,20)}
 }""")
 print('Foundation audit:',result,flush=True)
 assert result['n']>16000 and result['slopes']>0 and not result['failures'] and result['min']>=.12
 p.get_by_text('Play story',exact=True).click()
 def inspect(x,z):
  p.evaluate('(q)=>{outside(q[0],q[1],0);state.roam=true;state.evening=false}',[x,z])
  return p.evaluate("""()=>{const ids=[0,1,2,3,4,5,...Object.values(styleIds),...houseVariants,...Object.values(wallMat)];let faces=0,min=Infinity,bad=0;
   for(let id of new Set(ids)){let m=loaded.get(id);if(!m)continue;let v=m.geometry.attributes.position;
    for(let i=0;i<v.count;i++){let gap=v.getY(i)-renderedTerrainY(v.getX(i),v.getZ(i));min=Math.min(min,gap);if(gap<.12)bad++;faces++}
   }
   return {faces,min,bad,foundation:loaded.get(foundationMat)?.geometry.attributes.position.count||0,correctMap:!!ground.material.map&&ground.material.vertexColors}
  }""")
 for q in [p.evaluate('[archX-14,archZ]'),[68.15,2534],[1122.45,748.15]]:
  res=inspect(*q);print('Rendered wall audit:',q,res,flush=True)
  assert res['faces']>0 and not res['bad'] and res['foundation']>0 and res['correctMap'],res
 assert not errors,errors
 b.close()
