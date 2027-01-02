"""Plays the turnings an outside reader found holes in (docs/story-review.md): what people say has to follow from what you did, and nobody
can remind you of something you never said. It plays each of those chapters with the decisions that matter, listens to who says what, and
then reads the whole notebook for two hundred different lives.
Run from the top folder: python tests/story.py"""
import os,sys,threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
sys.argv=[sys.argv[0],'6']
from act1 import PLAYER,HURRY,Quiet
import later
# Chapter, the decisions that were the second answer, which answer to give now, what has to be said and what mustn't be, and what the notebook has to say
ROUTES=[(8,[],0,['c8_10'],['c8_18'],'gave him what I could',''),(8,[],0,['c8_18'],['c8_10'],'gave him what I could','state.money=1'),
 (59,[],0,['c59_11'],['c59_12'],'in an envelope',''),(59,[58],0,['c59_11','c59_12'],[],'all put in eighty',''),
 (64,[],0,['c64_14'],['c64_1'],'wouldn’t buy a loaf',''),(64,[63],0,['c64_1'],['c64_14'],'I’d paid the bank',''),
 (66,[],0,['c66_7','c66_14'],[],'one shelf left',''),
 (70,[],0,['c70_20','c70_21'],['c70_1','c70_22'],'swapped our van',''),(70,[27,69],0,['c70_1','c70_22'],['c70_20','c70_21'],'his money',''),
 (78,[40,72],0,['c78_14','c78_15','c78_9'],['c78_8'],'the day before they did',''),
 (80,[30,49,52,56],0,['c80_k9'],['c80_k4'],'Kirill',''),(80,[30,49,52,56,62],0,['c80_k4'],['c80_k9'],'Kirill',''),(80,[30,49,52,56,61],0,['c80_k2'],['c80_k4','c80_k9'],'Kirill',''),
 (82,[81],1,['c82_2','c82_15','c82_13','c82_10','c82_11'],['c82_1'],'I chose',''),
 (93,[],0,['c93_11'],['c93_16'],'always our arch',''),(93,[78],0,['c93_11','c93_16'],[],'back of the notebook',''),(93,[40,78],0,['c93_11'],['c93_16'],'always our arch','')]
def main(b,url):
 c=b.new_context(viewport={'width':1280,'height':720});c.add_init_script(HURRY+';'+PLAYER);c.add_init_script(later.MATCH);c.add_init_script(path='tests/puzzles.js');c.add_init_script(later.MORE);p=c.new_page();p.set_default_timeout(300000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]))
 p.goto(url);p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');E=p.evaluate;later.p=p
 for ch,second,j,said,never,note,also in ROUTES:
  E("([ch,s,also])=>{from(ch,Array.from({length:100},(_,i)=>+s.includes(i+1)),'paid',0);keep.clear();if(also)new Function(also)()}",[ch,second,also])
  later.play(E,p,j);heard=set(E('[...keep]'));assert not errors,errors
  assert not [k for k in said if k not in heard],(ch,second,'not said',[k for k in said if k not in heard])
  assert not [k for k in never if k in heard],(ch,second,'shouldn’t have said',[k for k in never if k in heard])
  E("[...panel.querySelectorAll('button')].find(b=>/^Next|^The end/.test(b.textContent)).click()");E('tick(.3)')
  t=E('pages().map(q=>q.join(" ")).join("\\n")');assert note in t,(ch,second,'not in the notebook',note,t[-900:]);print('chapter',ch,'after',second or 'nothing','says',', '.join(said),flush=True)
 # Two hundred lives, and a notebook without any holes in it
 E('stageStop()')
 for n in range(200):
  got=E("""n=>{let r=seeded(n+1);state=initial();state.chapter=100;state.arch=['paid','gran','ball','hole','long','dash','late'][n%7];state.decisions=Array.from({length:100},()=>r()<.5?0:1);if(n%3){let l=[0,1,2,3,4,5,6];for(let i=0;i<4;i++)l.splice(Math.floor(r()*l.length),1);Object.assign(state,{struck:l,late:n%2,offer:n%5?8e6:900,bid:2e7,honest:n%4,saved:[40,3e6],debts:[n%2,1]})}let t=pages().map(q=>q.slice(1).join(' '));return [t.length,t.filter(q=>/undefined|NaN|null|\\[object| {2}|\\.\\.(?!\\.)/.test(q)||!/[.?!”]$/.test(q.trim()))]}""",n);assert got[0]>150 and not got[1],(n,got)
 print('200 notebooks, and nothing missing in any of them');c.close()
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as s,sync_playwright() as pw:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close();s.shutdown()
 print('Everybody only says what follows from what you did')
