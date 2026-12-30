// World-space mission stations, persistent work phases, and an adult career.
const stationsGroup=group(room),parcelGroup=group(actors)
let workStations=[],workSignature=''
const workKinds=['home','food','repair','sport','stock','office']
const missionMode=q=>/straighten|repair|file the replacement|fit |fix |patch|stitch|reset|replace|align|test the|check the thermostat|trace the faulty|inspect the service/.test(q.task.toLowerCase())?'repair':/sort |divide |pack |collect |carry |gather |retrieve|set out|wrap |arrange|count |pair |prepare /.test(q.task.toLowerCase())?'carry':'inspect'
function trackedWork(){
 if(opening()||finale()||indoors<0||indoors!==destination())return null
 if(state.active>=0){if(!state.stage)return null;return extra[state.active]}
 return !state.roam&&state.chapter<100?current():null
}
function activeWork(q=trackedWork()){
 return q&&(state.works||{})[q.id]||null
}
function beginWork(q){
 let w=activeWork(q)
 if(!w){state.works??={};state.works[q.id]={id:q.id,phase:0,streak:0};w=state.works[q.id]}
 syncWork(true);closePanel();return w
}
function workMode(q){
 if(q.id[0]==='C')return missionMode(q)
 if(/repair|fix|straighten|cut |reset|fit |replace|test |tune|restore/.test(q.task.toLowerCase()))return 'repair'
 if(/register|confirm|submit|file|verify|compare|identify|count|book|reserve|check|allocate/.test(q.task.toLowerCase()))return 'inspect'
 return 'carry'
}
function workChoices(q){
 if(q.puzzle){
 let a=q.puzzle.options,shift=(Number(q.id.slice(1))*7)%3
 return a.slice(shift).concat(a.slice(0,shift))
 }
 let kind=workMode(q)
 return ['Match the request','Wrong recipient','Damaged or incomplete']
}
function workClue(q){
 return q.puzzle?q.puzzle.prompt:workMode(q)==='repair'?'Check the item against the work order. Only the complete, matching kit is suitable for repair.':'The delivery note must match the original request. Inspect the three labelled items and collect the correct one.'
}
function correctWork(q){return q.puzzle?q.puzzle.answer:'Match the request'}
function workBrief(q){
 let w=activeWork(q)
 if(w&&w.phase>=2)return finishWork(q)
 if(w){syncWork(true);closePanel();return}
 modal(header(q.title,q.id+' / '+venueNames[indoors])+'<p>'+(q.brief||q.task+'.')+'</p><h2>'+q.task+'</h2><p class=clue>'+workClue(q)+'</p><p>Walk to the marked items, inspect the labels and press E to collect the matching one. Bring it back to the workbench.</p>')
 btn('Start task',()=>beginWork(q),'hot');btn('Later',closePanel)
}
function prop(g,kind,colour='#a77e49',scale=1){
 let a=group(g)
 if(kind==='repair'){
 box(a,'#49545d',0,.055,0,.6,.11,.37);box(a,colour,0,.16,0,.44,.08,.29)
 shape(a,new T.TorusGeometry(.126,.035,8,16),'#97a1a4',.08,.23,.015,1,1,1).rotation.x=PI/2
 box(a,'#c7c5af',-.13,.23,0,.28,.043,.057).rotation.y=.46
 }else if(kind==='inspect'){
 box(a,'#62614d',0,.052,0,.50,.10,.36)
 box(a,'#f3e9cf',0,.112,0,.43,.026,.31)
 for(let j=0;j<4;j++)box(a,'#758396',-.04,.129,-.104+j*.061,.26,.008,.012)
 box(a,'#973b34',.12,.139,.105,.09,.008,.058)
 }else{
 box(a,colour,0,.16,0,.48,.32,.36);box(a,'#e7cf99',0,.328,0,.066,.02,.36)
 box(a,'#eae4ce',.14,.263,.184,.15,.10,.008)
 }
 a.scale.setScalar(scale);return a
}
function clearWorkScene(){
 for(let p of workStations)if(p.ring){p.ring.geometry.dispose();p.ring.material.dispose()}
 stationsGroup.clear();workStations=[]
}
function syncWork(force=false){
 let q=trackedWork(),w=activeWork(q),sig=[indoors,q&&q.id,w&&w.phase,w&&w.id].join('/')
 if(!force&&sig===workSignature)return
 workSignature=sig;clearWorkScene()
 if(!q||!w||w.phase!==0)return
 let choices=workChoices(q),kind=workMode(q)
 // Leave the central aisle and entry/exit path unobstructed. Slots are
 // reachable from the aisle even in the six different furniture layouts.
 const slots=[[-1.25,2.65],[1.25,2.65],[0,.68]]
 choices.forEach((name,i)=>{
 let [x,z]=slots[i],g=group(stationsGroup,x,.05,z)
 box(g,'#57615d',0,.31,0,.66,.62,.58);box(g,'#ae9a79',0,.635,0,.72,.08,.64)
 let a=group(g,0,.68,0);prop(a,kind,['#986744','#5f7b72','#a99359'][i])
 let ring=shape(g,new T.RingGeometry(.51,.56,32),new T.MeshBasicMaterial({color:0xffc365,side:T.DoubleSide}),0,.012,0,1,1,1);ring.rotation.x=PI/2
 label(g,name,0,1.5,0,'#1b3c42',Math.min(3.7,Math.max(1.6,name.length*.087)))
 workStations.push({x,z,g,name,ring})
 })
}
function collectWork(q,station){
 let w=activeWork(q);if(!w||w.phase!==0)return
 if(station.name!==correctWork(q)){
 w.streak=0;save();signal(210);return toast('That does not match the note. '+workClue(q))
 }
 w.phase=1;syncWork(true);save();hud();signal(660);toast('Collected · Return to the workbench')
}
function repairWork(q){
 let w=activeWork(q)
 modal(header(q.title,'Work bench / '+venueNames[indoors])+'<p>Align the replacement. Stop the marker in the green band twice.</p><div id=progress><b></b><i id=needle></i></div>')
 let hits=w.streak||0
 let b=btn(hits?'One more · Space':'Align · Space',()=>mini&&mini.hit(),'hot')
 mini={t:0,offset:0,hit:()=>{
 if(Math.abs(mini.t-.5)>.14){signal(250);toast('Keep trying');return}
 w.streak=++hits;save();signal(620)
 if(hits>=2){mini=null;w.phase=2;save();finishWork(q);return}
 b.textContent='One more · Space';mini.offset+=PI/2
 }}
 btn('Return later',closePanel)
}
function workBench(q){
 let w=activeWork(q)
 if(!w)return workBrief(q)
 if(w.phase===0){modal(header(q.title,'Task in progress')+'<p>'+workClue(q)+'</p><p>Inspect the three stations on the floor.</p>');btn('Return',closePanel,'hot');return}
 if(w.phase===1&&workMode(q)==='repair')return repairWork(q)
 w.phase=2;save();finishWork(q)
}
function finishWork(q){
 if(q.id[0]==='C')return choice()
 let i=state.active,pay=12+(i%5)*4
 state.money+=pay;state.trust++;state.done.push(i);state.accepted=state.accepted.filter(n=>n!==i)
 state.active=-1;state.stage=0;delete state.works[q.id];earnBusiness('request');syncWork(true);closePanel();signal(550)
 modal(header(q.title,'Completed · +'+pay+' BYN · +1 trust')+'<p>'+q.result+'</p>');btn('Back to the room',closePanel,'hot');btn('Side quests',()=>journal(true))
}
function workPrompt(){
 syncWork()
 let q=trackedWork(),w=activeWork(q)
 if(!w)return null
 if(w.phase===0){
 let s=workStations.find(s=>dist(s.x-px,s.z-pz)<1.06)
 if(s)return ['E · Inspect '+s.name,()=>collectWork(q,s)]
 if(dist(px,pz+1.3)<2.45)return ['E · Review task',()=>workBench(q)]
 return ['Find the matching item · '+q.task,null]
 }
 if(dist(px,pz+1.3)<2.45)return [w.phase===2?'E · Finish task':'E · Use workbench',()=>workBench(q)]
 return ['Bring the item to the workbench',null]
}
let carrySig=''
function updateParcel(){
 let q=trackedWork(),w=activeWork(q)
 let kind=w&&w.phase===1?workMode(q):state.active>=0&&state.stage&&indoors<0?'carry':''
 if(kind!==carrySig){parcelGroup.clear();carrySig=kind;if(kind)prop(parcelGroup,kind,'#b2a270',.82)}
 parcelGroup.visible=!!kind&&!driving
 if(parcelGroup.visible){let a=actor.rotation.y,r=.39*actor.scale.y
 parcelGroup.position.set(px+Math.sin(a)*r,surfaceHeight(px,pz)+.72*actor.scale.y,pz+Math.cos(a)*r);parcelGroup.rotation.y=a}
}
// Fictional business progression. Profits are paid for operating completed
// jobs rather than for leaving the game open or repeatedly opening a menu.
const careerTiers=[{n:50,name:'Courtyard Dispatch',capital:1200,margin:25},{n:60,name:'Orsha Collection Co.',capital:2500,margin:55},{n:70,name:'Dvor Retail Network',capital:5500,margin:110},{n:80,name:'Dvor Logistics',capital:12000,margin:220},{n:90,name:'Dvor Holdings',capital:24000,margin:400},{n:100,name:'Dvor Group',capital:50000,margin:650}]
function career(){return profile==='sandbox'?careerTiers.at(-1):careerTiers.filter(t=>state.chapter>=t.n).at(-1)}
function earnBusiness(reason){
 let b=career();if(!b)return 0
 let own=(state.sites||[]).length,staff=state.staff||0,upgrade=state.upgrade||0
 let gross=b.margin+own*18+upgrade*35+staff*20,wages=staff*6,net=gross-wages
 state.money+=net;state.turnover=(state.turnover||0)+gross;state.profit=(state.profit||0)+net;state.orders=(state.orders||0)+1
 return net
}
function careerMilestone(){
 let t=careerTiers.find(t=>state.chapter===t.n)
 if(t){state.money+=t.capital;toast(t.name+' opened · '+t.capital.toLocaleString('en-GB')+' BYN capital')}
 return earnBusiness('chapter')
}
function companyMenu(){
 let b=career(),owned=(state.sites||[]).length
 if(!b){modal(header('Your future business','Age '+current().age)+'<p>Build your circle and complete the school years. The dispatch company unlocks at chapter 51, when Sasha is 19.</p>');btn('Return',closePanel,'hot');return}
 let staff=state.staff||0,upgrade=state.upgrade||0,margin=b.margin+owned*18+upgrade*35+staff*14
 modal(header(b.name,'Company accounts')+'<div class=accounts><div><small>Cash</small><strong>'+state.money.toLocaleString('en-GB')+' BYN</strong></div><div><small>Operating profit</small><strong>'+(state.profit||0).toLocaleString('en-GB')+' BYN</strong></div><div><small>Orders completed</small><strong>'+(state.orders||0)+'</strong></div><div><small>Net per completed job</small><strong>'+margin+' BYN</strong></div></div><p>'+owned+' collection points · '+staff+' staff · Level '+(upgrade+1)+' equipment</p><p>Income is added when you finish story chapters, neighbourhood requests or courier runs. New companies open as the story advances.</p>')
 btn(staff>=12?'Staff at capacity':'Hire staff · 180 BYN',()=>{if(staff>=12||state.money<180)return toast('Not available or insufficient funds');state.money-=180;state.staff=staff+1;save();companyMenu()},'hot')
 btn(upgrade>=5?'Equipment fully upgraded':'Upgrade equipment · '+(240*(upgrade+1))+' BYN',()=>{let cost=240*(upgrade+1);if(upgrade>=5||state.money<cost)return toast('Not available or insufficient funds');state.money-=cost;state.upgrade=upgrade+1;save();companyMenu()})
 btn('Collection points',roamPanel);btn('Garage',garageMenu);btn('Return',closePanel)
}
