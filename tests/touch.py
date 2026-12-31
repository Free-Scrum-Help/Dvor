"""Exercise the same gait with held keyboard and real emulated touch events."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
URL=Path('Dvor.html').resolve().as_uri()
def run(b,mobile):
 ctx=b.new_context(viewport={'width':390,'height':844} if mobile else {'width':900,'height':600},is_mobile=mobile,has_touch=mobile,device_scale_factor=1)
 p=ctx.new_page();errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(URL);p.wait_for_function('window.started',timeout=120000);p.evaluate('actor.dressed')
 p.get_by_text('Play story',exact=True).click()
 p.evaluate("()=>{renderer.setPixelRatio(.65);renderer.shadowMap.enabled=false;resize();state.roam=true;outside(archX-16,archZ,Math.PI/2)}")
 def step(running):
  p.evaluate("window.gaitStart=[px,pz,stride];window.stood=actor.skeleton.bones.map(b=>b.quaternion.clone())")
  if mobile:
   # The stick goes where you put your thumb. A little push walks, and all the way runs.
   c=ctx.new_cdp_session(p);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':110,'y':730}]})
   c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':110,'y':664 if running else 704}]})
  else:
   if running:p.keyboard.down('Shift')
   p.keyboard.down('w')
  try:
   p.wait_for_function('Math.hypot(px-gaitStart[0],pz-gaitStart[1])>.65&&actor.gait.v===1',timeout=90000)
   result=p.evaluate("""()=>{let feet=actor.footing(),turned=Math.max(...actor.skeleton.bones.map((b,i)=>b.quaternion.angleTo(stood[i]))),skins=0;actor.traverse(o=>{if(o.isSkinnedMesh&&o.material.map&&o.material.map.image.width)skins++})
    return {running:actor.gait.running,sole:feet.map(f=>f.low-f.ground),turned,skins,rendered:actor.visible&&skins>=2,stride:stride-gaitStart[2],speed:Math.hypot(velocityX,velocityZ),npcSkin:walkers.length?walkers.every(w=>w.g.isGroup):true}}""")
   assert result['rendered'] and result['turned']>.12 and result['npcSkin'],result
   assert result['running']==running and result['stride']>0,result
   assert min(result['sole'])>-.02 and (running or min(result['sole'])<.03),result   # nobody wades, and nobody floats
   print(('Touch' if mobile else 'Desktop'),result,flush=True)
   if mobile:p.screenshot(path='/tmp/dvor-mobile-'+('run' if running else 'walk')+'.png')
  finally:
   if mobile:c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   else:
    p.keyboard.up('w')
    if running:p.keyboard.up('Shift')
  p.wait_for_function('actor.gait.v===0&&!keys.w&&!stick.on',timeout=90000)
  return result
 walk=step(False);jog=step(True);assert jog['speed']>walk['speed']*1.7
 assert not errors,errors
 ctx.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 run(b,False);run(b,True);b.close()
