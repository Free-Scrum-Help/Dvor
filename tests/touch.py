"""Exercise the same gait with held keyboard and real emulated touch events."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
URL=Path('Dvor.html').resolve().as_uri()
def run(b,mobile):
 ctx=b.new_context(viewport={'width':390,'height':844} if mobile else {'width':900,'height':600},is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
 p=ctx.new_page();errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(URL);p.wait_for_function('window.started',timeout=120000)
 p.get_by_text('Play story',exact=True).click()
 p.evaluate("()=>{renderer.setPixelRatio(.65);renderer.shadowMap.enabled=false;resize();state.roam=true;outside(archX-16,archZ,Math.PI/2)}")
 def step(running):
  p.evaluate("window.gaitStart=[px,pz,stride];window.initialMesh=Array.from(actor.cpuMesh.geometry.attributes.position.array)")
  if mobile:
   if running:p.locator('#run').tap()
   assert p.locator('#run').get_attribute('aria-pressed')==('true' if running else 'false')
   pos=p.locator('[data-key=w]').bounding_box();assert pos
   c=ctx.new_cdp_session(p);point={'x':pos['x']+pos['width']/2,'y':pos['y']+pos['height']/2}
   c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point]})
  else:
   if running:p.keyboard.down('Shift')
   p.keyboard.down('w')
  try:
   p.wait_for_function('Math.hypot(px-gaitStart[0],pz-gaitStart[1])>.65&&actor.gait.v===1',timeout=90000)
   result=p.evaluate("""()=>{let m=actor.children[0],display=actor.cpuMesh,o=new T.Vector3(),height=surfaceHeight(px,pz),f=m.skeleton.bones.map((b,i)=>b.name.startsWith('Foot')?i:-1).filter(i=>i>=0);actor.updateMatrixWorld(true);let min=[Infinity,Infinity],diff=0;for(let j=0;j<m.geometry.attributes.position.count;j++){let k=f.indexOf(m.geometry.attributes.skinIndex.getX(j));if(k<0)continue;o.fromBufferAttribute(display.geometry.attributes.position,j);diff=Math.max(diff,Math.hypot(o.x-initialMesh[j*3],o.y-initialMesh[j*3+1],o.z-initialMesh[j*3+2]));display.localToWorld(o);min[k]=Math.min(min[k],o.y-height)}return {running:actor.gait.running,planted:actor.gait.targets.map(t=>t.planted),sole:min,stride:stride-gaitStart[2],speed:playerSpeed(isRunning()),rendered:display.visible&&!m.visible&&display.isMesh&&actor.visible&&display.geometry.attributes.position.version>0,diff,npcSkin:m.material.skinning}}""")
   assert result['rendered'] and result['diff']>.07 and result['npcSkin'],result
   assert result['running']==running and result['stride']>0,result
   for k,planted in enumerate(result['planted']):
    if planted:assert abs(result['sole'][k])<.004,result
   print(('Touch' if mobile else 'Desktop'),result,flush=True)
   if mobile:p.screenshot(path='/tmp/dvor-mobile-'+('run' if running else 'walk')+'.png')
  finally:
   if mobile:c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   else:
    p.keyboard.up('w')
    if running:p.keyboard.up('Shift')
  p.wait_for_function('actor.gait.v===0&&!keys.w',timeout=90000)
  return result
 walk=step(False);jog=step(True);assert jog['speed']>walk['speed']*1.7
 assert not errors,errors
 ctx.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 run(b,False);run(b,True);b.close()
