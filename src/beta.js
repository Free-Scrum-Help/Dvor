// Physical chapter finales use the same navigation data as local jobs.
const routes=routeTable
const events=[
 [3,1,'Anya','I waited at the arch like we agreed. Help me get the little ones home.','Check the crossing','Count the schoolbags','Everyone is through. I’ll wait here again tomorrow.'],
 [7,2,'Misha','They say the whistle went before the goal. Come and check the touchline.','Pick up the whistle','Find the dropped stopwatch','The display is still running. Look at those last two seconds.'],
 [4,4,'Lera','The stall closed early. Help me get today’s takings back to your gran.','Collect the receipt roll','Recover the blue bag','Your first pay. Keep that little ticket, Sasha.'],
 [19,5,'Kirill','I used to stand by the rope. Today I want to take it down.','Gather the loose cord','Put down the first cone','There. Now there’s room for everyone to play.'],
 [5,6,'Dasha','The train leaves tomorrow. Have you packed everything?','Collect your school reports','Retrieve the notebook','I remember when your whole business fitted in that bag.'],
 [31,4,'Lera','The bank total is short. Trace the two cash drops before we close.','Verify the lunch receipts','Collect the courier envelope','Every ruble accounted for. Now we decide how to spend it.'],
 [36,3,'Viktor','I’ve got the last set of keys. Walk the route as a customer would.','Measure the kerb','Inspect the entrance lip','A key is useless if you can’t reach the door.'],
 [45,10,'Yana','The two crews have never met. Show them what we are keeping.','Collect the original logo','Bring the new staff register','One sign above the door. Two teams behind it.'],
 [54,5,'Kirill','They want a speech about the money. Let’s show them where it started.','Recover the brass gear','Collect the old nameplate','A little grease on the hands might do that audience some good.'],
 [3,1,'Anya','One last walk. Do you remember where we had to stop?','Stand where the rope hung','Look back at the pitch','Now it’s your signature on the drawing. Who gets through?']
]
function route(a,b){let p=routes[Math.min(a,b)+'-'+Math.max(a,b)];return p?(a>b?p.slice().reverse():p):null}
function finale(){return !SCENES[state.chapter+1]&&!delivery&&state.active<0&&!state.roam&&!acting()&&state.chapter<100&&state.chapter%10===9&&(state.step||0)<3}
function field(){
 if(!finale())return null
 let e=events[Math.floor(state.chapter/10)],p=route(e[0],current().v),i=state.step||0
 return {e,p,i,pt:p[Math.floor((p.length-1)*[0,.37,.7][i])],title:i?e[i+3]:'Meet '+e[2]}
}
const trail=group(scene),beads=[],guide=group(city)
for(let i=0;i<40;i++){let o=oval(trail,'#ffbd32',0,.115,0,.165,.069,.165);beads.push(o)}
let navigationRetry=0,travelPath=null,contact=null,contactId=-1,guideText=null,navIndex=0,navKey='',aim=null
function routeLength(p){let len=0;for(let i=1;i<p.length;i++)len+=dist(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return len}
function localRoute(v){
 let best=24,path=null
 for(let a=6*Math.floor(v/6);a<6*Math.floor(v/6)+6;a++){
 let p=route(a,v);if(!p)continue
 let d=dist(px-p[0][0],pz-p[0][1])
 if(d<best){path=p;best=d}
 }
 if(path)return path;let [u,w,a,b]=P.venues[v];return globalRoute(px,pz,u+a*4,w+b*4)
}
function navigation(){
 let v=destination(),f=field(),id=[v,state.chapter,state.step,state.active,state.stage,!!delivery].join('/')
 trail.visible=false;guide.visible=false;aim=null
 if(opening()){navKey='';return}
 if(v<0||indoors>=0){navKey='';return}
 if(id!=navKey){
 navKey=id;navIndex=0;travelPath=f?f.p:delivery?delivery.path:localRoute(v)
 if(f){
 dismiss(contact);guide.clear();guide.position.set(f.pt[0],surfaceHeight(f.pt[0],f.pt[1]),f.pt[1])
 if(!f.i){contact=character(f.e[1],f.e[1]==3?53:current().age);guide.add(contact);shadow(guide,0,0)}
 else{contact=null;box(guide,'#be5826',0,.43,0,.74,.76,.55);box(guide,'#ffe299',0,.47,0,.14,.82,.59)}
 label(guide,f.title,0,2.4,0,'#99411e',3.4)
 }
 }
 if(f){guide.visible=true;if(contact){contact.rotation.y=Math.atan2(px-f.pt[0],pz-f.pt[1]);contact.pose(0,0,false,null,0,clock)};aim=f.pt}
 else aim=P.venues[v]
 if(!travelPath)return
 let p=travelPath,last=f?p.indexOf(f.pt):p.length-1,d=Infinity
 for(let i=0;i<=last;i++){let r=dist(px-p[i][0],pz-p[i][1]);if(r<d){d=r;navIndex=i}}
 if(d>35){if(!f&&!delivery&&clock>navigationRetry){navigationRetry=clock+3;travelPath=localRoute(v)}return}
 trail.visible=true
 for(let i=0;i<beads.length;i++){let a=p[navIndex+i+1],b=beads[i];b.visible=navIndex+i+1<=last;if(b.visible)b.position.set(a[0],terrainY(a[0],a[1])+.14,a[1])}
 if(navIndex+3<last)aim=p[navIndex+3]
}
function fieldAction(){
 let f=field();if(!f)return
 if(f.i===0){
 modal(header(f.e[2],current().title)+'<p>“'+f.e[3]+'”</p><p>Follow the gold markers and use E at each parcel. Finish at '+venueNames[current().v]+'.</p>')
 btn('Let’s go',()=>{state.step=1;closePanel()},'hot');btn('Later',closePanel)
 }else{
 state.step++;save();hud();signal(720)
 if(state.step===3){travelPath=f.p;navKey=[destination(),state.chapter,state.step,state.active,state.stage,false].join('/');toast(f.e[6]+' Head to '+venueNames[current().v])}
 else toast(f.title+' ✓')
 }
}
function startDelivery(){
 if(driving)return toast('Stop and exit the car before starting an on-foot delivery')
 let origin=indoors>=0?indoors:P.venues.map(([x,z],i)=>[dist(px-x,pz-z),i]).sort((a,b)=>a[0]-b[0])[0][1]
 let choices=[]
 for(let i=0;i<66;i++){let p=route(origin,i);if(p&&routeLength(p)>35)choices.push([i,p])}
 if(!choices.length)return toast('Select another neighbourhood')
 let [v,path]=choices[(state.runs||0)%choices.length]
 go(origin);state.roam=true;state.active=-1;state.stage=0
 delivery={v,path,end:clock+Math.ceil(routeLength(path)/Math.min(2.2,playerSpeed(true)*.88)+45)}
 closePanel();toast('Courier run · Follow the gold dots to '+venueNames[v])
}
let audioContext,muted=false
function signal(hz,ms=.11,volume=.05){
 if(muted||!audioContext||audioContext.state!='running')return
 let a=audioContext,o=a.createOscillator(),g=a.createGain()
 o.type='sine';o.frequency.value=hz;g.gain.value=volume
 g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+ms);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+ms)
}
function unlock(){try{audioContext??=new AudioContext();if(audioContext.state=='suspended')audioContext.resume()}catch{}}
addEventListener('pointerdown',unlock);addEventListener('keydown',unlock)
const REMEMBERED=['bag','won','cake','saved','sacked','debts','dry','late','asked','offer','rude','traitor','cutoff','struck','met','flat','gave','share','bid','honest','came','lastly','same','last','final','sign','end']
// What's in a save, put straight. A number that's out of range is brought back in: nobody should lose a hundred chapters over one of them.
// It only refuses what isn't a save at all
function validate(s){
 if(!s||typeof s!='object'||!Array.isArray(s.pos)||s.pos.length!==3||!s.pos.every(Number.isFinite)||Math.abs(s.pos[0])>36000||Math.abs(s.pos[1])>13500)throw Error('position')
 let ints={intro:[0,4],beat:[0,9],kept:[0,9],quest:[-1,QUESTS.length-1],chapter:[0,100],active:[-1,-1],stage:[0,1],step:[0,3],money:[0,1e10],trust:[-200,1e7],power:[0,1e7],buddy:[-1,14],runs:[0,1e7],staff:[0,12],upgrade:[0,5],turnover:[0,1e10],profit:[0,1e10],orders:[0,1e7]}
 let out=initial()
 for(let [k,[lo,hi]] of Object.entries(ints)){let n=s[k]??0;if(typeof n==='boolean')n=Number(n);if(typeof n!=='number'||!Number.isFinite(n))throw Error(k);out[k]=Math.max(lo,Math.min(hi,Math.round(n)))}
 for(let [k,max] of Object.entries({done:199,team:14,met:14,items:5,visited:65,decisions:1,cards:10,sites:10,accepted:99,scores:6})){
 let a=s[k]??[];if(!Array.isArray(a))throw Error(k)
 out[k]=k=='decisions'?Array.from({length:out.chapter},(_,i)=>a[i]?1:0):[...new Set(a)].filter(v=>Number.isInteger(v)&&v>=0&&v<=max)
 }
 // Only the favours there still are. There used to be a hundred errands as well
 out.done=out.done.filter(n=>QUESTS.some(q=>q.was===n));out.accepted=[];out.stage=0
 out.arch=typeof s.arch==='string'&&(s.arch in WAYS||s.arch==='late')?s.arch:'';out.ways=Array.isArray(s.ways)?s.ways.filter(w=>w in WAYS).slice(0,9):[];out.seen=!!s.seen
 if(out.done.includes(out.active))out.active=-1
 if(out.stage&&out.active>=0&&!out.accepted.includes(out.active))out.accepted.push(out.active)
 out.works={}
 if(s.works&&typeof s.works==='object')for(let [id,w] of Object.entries(s.works)){
 if(!/^[CS](00[1-9]|0[1-9][0-9]|100)$/.test(id)||!w||w.id!==id||![0,1,2].includes(w.phase)||![0,1,2].includes(w.streak))continue
 if(id[0]==='C'&&Number(id.slice(1))!==out.chapter+1)continue
 if(id[0]==='S'&&(!out.accepted.includes(Number(id.slice(1))-1)||out.done.includes(Number(id.slice(1))-1)))continue
 out.works[id]={id,phase:w.phase,streak:w.streak}
 }
 out.ownsCar=!!s.ownsCar
 if(out.ownsCar&&Array.isArray(s.car)&&s.car.length===3&&s.car.every(Number.isFinite)&&Math.abs(s.car[0])<36000&&Math.abs(s.car[1])<13500)out.car=s.car.slice()
 if(Array.isArray(s.roomSave)&&s.roomSave.length===4&&s.roomSave.every(Number.isFinite)&&Number.isInteger(s.roomSave[0])&&s.roomSave[0]>=0&&s.roomSave[0]<66)out.roomSave=s.roomSave.slice()
 // What the story's written down about you along the way
 let plain=v=>typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)||typeof v==='string'&&/^[a-z]{0,8}$/.test(v);for(let k of REMEMBERED){let v=s[k];if(plain(v)||Array.isArray(v)&&v.length<=20&&v.every(plain))out[k]=v}
 out.quest=-1;out.evening=s.evening!==false;out.roam=!!s.roam;out.pos=s.pos;return out
}
function snapshot(){
 if(!state.pos)return
 try{localStorage.setItem(saveKey()+'.backup',JSON.stringify(state));toast('Checkpoint saved')}catch{toast('Use Export save instead')}
}
function restore(s){
 let copy=validate(s);if(blocked(copy.pos[0],copy.pos[1]))copy.pos=null
 let inside=copy.roomSave;rope.on=rope.future=false;if(stage.on)stageStop();delivery=null;navKey='';stopDriving();state=copy;state.pos?outside(...state.pos):go(current().v)
 if(inside){enter(inside[0]);if(free(inside[1],inside[2])){px=inside[1];pz=inside[2];yaw=inside[3]}save()}
 toast('Save loaded')
}
function importGame(){
 let f=document.createElement('input');f.type='file';f.accept='.json'
 f.onchange=async()=>{try{let file=f.files[0];if(!file||file.size>150000)throw Error();let s=validate(JSON.parse(await file.text()));modal(header('Load chapter '+Math.min(100,s.chapter+1)+'?')+'<p>Current progress will be kept as a checkpoint if browser storage allows.</p>');btn('Load',()=>{snapshot();restore(s)},'hot');btn('Cancel',closePanel)}catch{toast('Invalid save · current game unchanged')}}
 f.click()
}
function titleScreen(resume){
 modal('<div class="mast"><small>ОРША  /  THE COURTYARD &nbsp; · &nbsp; CHERYOMUSHKI · 1.1.1</small><h1>ДВОР</h1><p>From a courtyard in Orsha to the banks of the Dnieper.</p></div><p>'+(resume?(LAST[state.chapter]?'<b>Last time.</b> '+LAST[state.chapter]+'</p><p>':'')+'Chapter '+Math.min(state.chapter+1,100)+' · '+current().title:'Mum leaves for work in eleven minutes, and you’ve got her keys. Two older boys have put a rope across the arch.')+'</p>')
 panel.classList.add('cover');btn(resume?'Continue':'Play story',()=>{closePanel();signal(440)},'hot')
 btn('Free roam',()=>{state.roam=true;state.active=-1;state.stage=0;closePanel()});btn('Adult free roam',()=>switchProfile('sandbox'));btn('Load save',importGame);btn('Controls',help)
}
function parkJob(){
 if(state.active>=0&&state.stage&&!state.accepted.includes(state.active))state.accepted.push(state.active)
 state.active=-1;state.stage=0
}
function trackJob(j){parkJob();state.active=j;state.stage=Number(state.accepted.includes(j))}

function switchProfile(next){
 if(profile===next)return closePanel()
 if(delivery)return toast('Finish or cancel the delivery first')
 if(driving&&!exitCar())return
 save();endPractice();profile=next
 let copy
 try{copy=validate(JSON.parse(localStorage.getItem(saveKey())))}catch{}
 if(copy){restore(copy);if(next==='sandbox'){state.roam=true;save();hud()}}
 else if(next==='sandbox'){state=initial();state.roam=true;state.intro=4;state.money=4500;state.ownsCar=true;state.team=[1,2,3,4,5,6];state.buddy=-1;go(0);locateCar();save()}
 else{state=initial();backToStreet()}
 toast(next==='sandbox'?'Adult free roam · Separate save':'Campaign restored')
}
