"""Orsha Central: actual map arrivals, geometry, railway collision, interior."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
URL=Path('Dvor.html').resolve().as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for mobile in (False,True):
  ctx=b.new_context(viewport={'width':390,'height':844} if mobile else {'width':1100,'height':680},is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
  p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(URL);p.wait_for_function('window.started',timeout=120000);p.get_by_text('Play story',exact=True).click()
  p.evaluate("()=>{state.roam=true;state.evening=false;renderer.setPixelRatio(.75);resize()}")
  p.locator('#mapBtn').click();p.get_by_role('button',name='Orsha Central Station',exact=True).click()
  res=p.evaluate("""()=>{let [a,b]=stationLocal(px,pz),g=civicModels.getObjectByName('Orsha-Central authentic model');let instances=0,batches=0,signs=0;g.traverse(o=>{if(o.isInstancedMesh){instances+=o.count;batches++}if(o.name==='ОРША gold station lettering')signs++});return {a,b,yaw,free:free(px,pz),instances,batches,signs,plaza:!!civicModels.getObjectByName('Orsha paved station island'),version:document.querySelector('#credit').textContent}}""")
  print('Mobile' if mobile else 'Desktop','landmark',res,flush=True)
  assert -96<res['a']<-94 and abs(res['b'])<.1 and res['free'] and res['signs']==2 and res['plaza'] and res['instances']>1500 and res['batches']<130 and '0.3.3' in res['version'],res
  p.wait_for_timeout(450);p.screenshot(path='/tmp/dvor-station-'+('mobile' if mobile else 'desktop')+'.png')
  p.locator('#mapBtn').click();p.locator('#station').select_option(label='Орша-Центральная');p.locator('#rail').click()
  p.evaluate("()=>{renderer.shadowMap.enabled=false}")
  data=p.evaluate("""()=>{function W(a,b){return [stationSite.x+a*stationCos+b*stationSin,stationSite.z-a*stationSin+b*stationCos]}let train=W(-60,-26.65),bridge=W(-146,48),stairs=W(-131,1.6),bed=W(-90,-9),plaza=W(-94,0);return {arrival:stationLocal(px,pz),trainBlocked:blocked(...train),cameraBlocked:blocked(...train,terrainY(...train)+2.5,true),bridge:surfaceHeight(...bridge)-terrainY(...bridge),stairs:surfaceHeight(...stairs)-terrainY(...stairs),bed:surfaceHeight(...bed)-terrainY(...bed),plaza:surfaceHeight(...plaza)-terrainY(...plaza)}}""")
  print('Surface and rail',data,flush=True)
  assert -96<data['arrival'][0]<-94 and data['trainBlocked'] and data['cameraBlocked'] and data['bridge']>5.8 and 2<data['stairs']<4 and .20<data['bed']<.35 and .06<data['plaza']<.09,data
  p.evaluate("()=>go(30)");p.wait_for_function('free(px,pz)&&indoors===-1',timeout=60000)
  p.evaluate('interact()');p.wait_for_function('indoors===30',timeout=60000)
  assert p.evaluate("()=>free(0,0)&&free(-1.25,2.65)&&free(1.25,2.65)&&free(0,.68)")
  p.wait_for_timeout(450);p.screenshot(path='/tmp/dvor-station-interior-'+('mobile' if mobile else 'desktop')+'.png')
  p.evaluate("()=>{px=0;pz=4.55;interact()}");p.wait_for_function('indoors===-1',timeout=60000)
  assert not errors,errors
  ctx.close()
 b.close()
