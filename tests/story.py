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
 # A seat at the table: signing at once, asking who they are, asking for the flat, and both. It's harder on you if you'd said no. The flat costs
 # one of the two things that matter, unless you'd left them both in, and you can say it isn't worth it
 (82,[],[0],['c82_1','c82_15','c82_9','c82_10','c82_14'],['c82_16','c82_12','c82_21'],'It’s the company’s','','!state.flat&&state.struck.length===3'),
 (82,[81],[1,0,0],['c82_2','c82_16','c82_17','c82_18','c82_19','c82_20','c82_12','c82_13','c82_10','c82_24'],['c82_1','c82_9','c82_15','c82_21'],'what I did to the market','','!state.flat&&state.struck.length===3'),
 (82,[81],[1,1,0,0],['c82_21','c82_22','c82_25','c82_10','c82_23'],['c82_9','c82_12','c82_27','c82_28','c82_26'],'It cost me the one about the books.','window.strikeOut=[0,1,3]','state.flat&&state.struck.join()==="1,3"'),
 (82,[],[1,1,0,1],['c82_21','c82_27','c82_25','c82_12','c82_13','c82_10','c82_23'],['c82_22','c82_28'],'It cost me the one about selling shares.','window.strikeOut=[1,2,3]','state.flat&&state.struck.join()==="2,3"'),
 (82,[],[1,1,1,0],['c82_22','c82_26','c82_10','c82_23'],['c82_25','c82_12'],'I didn’t like what they wanted for it','window.strikeOut=[0,1,3]','!state.flat&&state.struck.length===3'),
 (82,[],[1,0,1],['c82_12','c82_13','c82_21','c82_28','c82_10','c82_23'],['c82_22','c82_25','c82_26'],'I’d left them everything they wanted','window.strikeOut=[2,3,4]','state.flat&&state.struck.length===3'),
 # and what comes of it: page nine, the books, her share and the flat
 (84,[],[1],['c84_4','c84_5','c84_7','c84_16'],['c84_15','c84_17'],'by the back door','state.struck=[2,3,4]'),
 (84,[82],[1],['c84_7','c84_16','c84_15'],['c84_17'],'by the back door','state.struck=[1,2];state.flat=true;state.gave=0'),
 (84,[82],[1],['c84_7','c84_17'],['c84_15','c84_16'],'by the back door','state.struck=[0,2];state.flat=true;state.gave=1'),
 (85,[],[0,0],['c85_15','c85_16','c85_17'],['c85_18','c85_20'],'for twelve rubles','state.struck=[0,1,2]'),
 (85,[],[1,1],['c85_15','c85_18','c85_19'],['c85_16','c85_20'],'there at the start','state.struck=[0,1,2]'),
 (85,[],[0],['c85_20'],['c85_15','c84_15'],'ask the fund first','state.struck=[2,3,4]'),(85,[82],[0],['c85_20','c84_15'],['c85_15'],'ask the fund first','state.struck=[0,2];state.flat=true;state.gave=1'),
 (89,[84],[0],['c89_13','c89_14','c89_10','c89_15'],[],'a new lock','state.struck=[2,3,4]'),
 (89,[84],[1],['c89_13','c89_14','c89_12'],['c89_15'],'now that Kirill’s gone','state.struck=[2,3,4]'),
 (89,[84],[0],['c89_10'],['c89_13','c89_14','c89_15'],'still comes after ten','state.struck=[0,1,2]'),
 # What's whose adds up, all the way through the page and not only at the top of it
 (94,[],[0],['c94_1','c94_4'],['c94_21','c94_22'],'half each','',"!/three per cent|Lera/.test(MINE)"),(94,[],[0],['c94_21','c94_4'],['c94_1','c94_22'],'fifty-three for me',"state.share='mine'","!/half/.test(MINE)"),(94,[],[0],['c94_22','c94_4'],['c94_1','c94_21'],'three for her',"state.share='hers'","!/half|only the two/.test(MINE)&&!/only the two|half/.test(LINES.c94_22[1]+LINES.c94_4[1])"),
 (97,[],[0],[],['c97_11'],'I’d know which one',''),(97,[],[0],['c97_11'],[],'I made sure of that','state.flat=true'),(98,[],[0],['c98_16'],[],'Mum','state.flat=true'),
 (93,[],0,['c93_11'],['c93_16'],'always our arch',''),(93,[78],0,['c93_11','c93_16'],[],'back of the notebook',''),(93,[40,78],0,['c93_11'],['c93_16'],'always our arch','')]
# One answer after another
class Answers:
 def __init__(self,l):self.l=list(l)
 def __str__(self):return str(self.l.pop(0) if self.l else 0)
def main(b,url):
 c=b.new_context(viewport={'width':1280,'height':720});c.add_init_script(HURRY+';'+PLAYER);c.add_init_script(later.MATCH);c.add_init_script(path='tests/puzzles.js');c.add_init_script(later.MORE);p=c.new_page();p.set_default_timeout(300000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)[:400]))
 p.goto(url);p.wait_for_function('window.started');p.evaluate('loadAutos().then(()=>furnishTown())');p.evaluate('takeOver()');E=p.evaluate;later.p=p
 for ch,second,j,said,never,note,also,*more in ROUTES:
  E("([ch,s,also])=>{from(ch,Array.from({length:100},(_,i)=>+s.includes(i+1)),'paid',0);keep.clear();window.strikeOut=null;if(also)new Function(also)()}",[ch,second,also])
  later.play(E,p,Answers(j) if isinstance(j,list) else j);heard=set(E('[...keep]'));assert not errors,errors
  assert not [k for k in said if k not in heard],(ch,second,'not said',[k for k in said if k not in heard])
  assert not [k for k in never if k in heard],(ch,second,'shouldn’t have said',[k for k in never if k in heard])
  E("[...panel.querySelectorAll('button')].find(b=>/^Next|^The end/.test(b.textContent)).click()");E('tick(.3)')
  t=E('pages().map(q=>q.join(" ")).join("\\n")');assert note in t,(ch,second,'not in the notebook',note,t[-900:]);assert not more or E('([n,q])=>{let MINE=pages().filter(p=>p[0]===n).map(p=>p.slice(1).join(" ")).join(" ");return new Function("MINE","return "+q)(MINE)}',[ch,more[0]]),(ch,second,more,E('[state.struck,state.flat,state.gave]'));print('chapter',ch,'after',second or 'nothing','says',', '.join(said),flush=True)
 # Two hundred lives, and a notebook without any holes in it
 E('stageStop()')
 for n in range(200):
  got=E("""n=>{let r=seeded(n+1);state=initial();state.chapter=100;state.arch=['paid','gran','ball','hole','long','dash','late'][n%7];state.decisions=Array.from({length:100},()=>r()<.5?0:1);if(n%3){let l=[0,1,2,3,4,5,6];for(let i=0;i<4;i++)l.splice(Math.floor(r()*l.length),1);Object.assign(state,{struck:l,late:n%2,offer:n%5?8e6:900,bid:2e7,honest:n%4,saved:[40,3e6],debts:[n%2,1],flat:n%4>1,gave:n%4===1?9:n%4>1?(l.includes(0)?1:l.includes(1)?0:2):undefined,met:!!(n%2),share:['mine','hers','theirs'][n%3]})}let t=pages().map(q=>q.slice(1).join(' '));return [t.length,t.filter(q=>/undefined|NaN|null|\\[object| {2}|\\.\\.(?!\\.)/.test(q)||!/[.?!”]$/.test(q.trim()))]}""",n);assert got[0]>150 and not got[1],(n,got)
 print('200 notebooks, and nothing missing in any of them');c.close()
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='.')) as s,sync_playwright() as pw:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  b=pw.chromium.launch(executable_path=os.getenv('DVOR_CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);main(b,f'http://127.0.0.1:{s.server_port}/');b.close();s.shutdown()
 print('Everybody only says what follows from what you did')
