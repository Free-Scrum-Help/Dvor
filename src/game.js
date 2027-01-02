const $=s=>document.querySelector(s),panel=$('#panel'),shade=$('#shade'),key='dvor.orsha.beta1',dist=Math.hypot
const initial=()=>({chapter:0,intro:0,evening:false,step:0,beat:0,kept:0,accepted:[],done:[],active:-1,stage:0,roam:false,money:5,trust:0,power:0,team:[],decisions:[],won:0,quest:-1,items:[],met:[],visited:[],buddy:-1,pos:null,works:{},staff:0,upgrade:0,turnover:0,profit:0,orders:0,arch:'',ways:[],seen:false,ownsCar:false,car:null,roomSave:null})
let profile='story';const saveKey=()=>key+(profile==='sandbox'?'.sandbox':'')
let state=initial(),px=0,pz=0,yaw=0,pitch=.31,indoors=-1,last=[0,0],actor,buddy,shadowA=shadow(actors,0,0),shadowB=shadow(actors,0,0),clock=0,stride=0,keys={},action=null,mini=null,toastId,saveOK=true
const touchy=matchMedia('(pointer:coarse)').matches
const actNames=['The arch','Away games','Market day','The workshop','Borrowed ice','Left luggage','Twelve keys','The takeover','Cold storage','Right of way']
function current(){return chap[profile==='sandbox'?99:Math.min(state.chapter,99)]}
function destination(){if(delivery)return delivery.v;if(acting())return -1;if(finale())return events[Math.floor(state.chapter/10)][0];return state.active>=0?(state.stage?extra[state.active].v:extra[state.active].start):!state.roam&&state.chapter<100?current().v:-1}
function save(){state.roomSave=indoors>=0?[indoors,px,pz,yaw]:null;try{localStorage.setItem(saveKey(),JSON.stringify(state))}catch{saveOK=false}}
function toast(msg){clearTimeout(toastId);$('#flash').textContent=msg;$('#flash').hidden=false;toastId=setTimeout(()=>$('#flash').hidden=true,3000)}
function modal(html,wide=false){keys={};letGo();panel.className='glass'+(wide?' wide':'');panel.innerHTML=html;shade.hidden=false;panel.scrollTop=0;mini=null}
let browsing=false // looking at the map or the journal, rather than at something in the story
function closePanel(){shade.hidden=true;browsing=false;panel.classList.remove("cover","speech","live");mini=null;keys={};hud();save()}
function btn(label,fn,cls='',parent=panel){let b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;parent.appendChild(b);return b}
function header(title,sub='ДВОР  /  ORSHA'){return '<small>'+sub+'</small><h1>'+title+'</h1>'}
function hud(){
 document.body.classList.toggle('rope',opening());document.body.classList.toggle('story',acting())
 let v=destination(),q=state.active>=0?extra[state.active]:current(),d=questing()?'Somebody who needs a hand':state.active>=0?'Side quest '+q.id:state.roam||state.chapter>=100?'Free roam':'Chapter '+(state.chapter+1)+' / 100 · Age '+q.age
 $('#card').innerHTML='<small>'+d+'</small><h2>'+(questing()?QUESTS[state.quest].title:delivery?'Timed delivery':v>=0||acting()?q.title:indoors>=0?venueNames[indoors]:closestArea())+'</h2>'+(opening()?'Get home before Mum leaves':acting()?stage.goals[0]?.text||'':finale()?field().title+' · '+(state.step+1)+'/3':v>=0?venue(v):'Explore Orsha · '+state.visited.length+' / 66 places')+'<small>'+state.money.toLocaleString('en-GB')+' BYN · '+state.team.length+' friends · '+QUESTS.filter(q=>state.done.includes(q.was)).length+' / '+QUESTS.length+' favours</small>'
 $('#modeBtn').textContent=profile==='sandbox'?'Campaign R':state.roam?'Story R':'Roam R';if(driving)$('#card').insertAdjacentHTML('beforeend','<small>'+Math.round(Math.abs(carSpeed)*3.6)+' km/h</small>')
}
function closestArea(){return P.areas.reduce((a,b)=>dist(px-a[2],pz-a[3])<dist(px-b[2],pz-b[3])?a:b)[0]}
let shoes=null // somebody else, for as long as you're playing them: [who, how old, in what]
// What he's got on when nothing's been said about it
const usual=()=>profile!=='story'?'':state.chapter>19&&state.chapter<30?'older':state.chapter>39&&state.chapter<50?'late':''
function recast(){
 dismiss(actor);dismiss(buddy)
 actor=shoes?character(...shoes):character(current().age<19?0:15,current().age,acting()&&wearing||usual());actor.easy=true;actors.add(actor)
 buddy=null
 if(state.buddy>0&&!acting()){buddy=character(state.buddy,state.buddy===3?53:current().age);buddy.easy=true;actors.add(buddy)}
 shadowB.visible=!!buddy
}
function outside(x,z,angle=0){
 if(delivery){delivery=null;toast("Travel cancelled the timed run")}filmCancel();closeBell()
 stopDriving();endPractice()
 px=x;pz=z;yaw=angle;indoors=-1;room.visible=false;city.visible=true
 last=[px,pz];stream(px,pz);state.pos=[px,pz,yaw];recast();actor.rotation.y=PI-yaw;syncWork(true);showCar();closePanel()
}
function go(v){
 if(delivery)return toast("Finish or cancel the timed run first");if(driving&&!exitCar())return
 let [x,z,a,b]=P.venues[v];outside(x+a*4,z+b*4,Math.atan2(-a,b))
}
function travel(){if(opening())return toast('Get home first. Mum’s waiting for her keys.');if(acting())return stageTravel();if(delivery)return toast('Finish the delivery on foot or cancel it in City life');let v=destination();if(v>=0)go(v);else mapMenu()}
function enter(v){
 if(driving)return toast("Stop and exit your car first")
 if(delivery){if(v===delivery.v&&clock<=delivery.end){let pay=28+10*(state.sites||[]).length;state.money+=pay;state.runs=(state.runs||0)+1;earnBusiness("courier");delivery=null;save();toast('Delivered · +'+pay+' BYN');hud();return}else return toast('Deliver to '+venueNames[delivery.v]+' first')}
 
 state.pos=[px,pz,yaw];indoors=v;city.visible=false;room.visible=true;roomLights.visible=true;sun.target.position.set(0,0,0);sun.position.set(8,16,7);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;px=0;pz=3.15;yaw=0;pitch=.24;actor.rotation.y=PI
 soundBurst('door');buildRoom(v);syncWork(true);if(!state.visited.includes(v))state.visited.push(v)
 closePanel();toast(venue(v))
}
function leave(){outside(...state.pos)}
function toggle(){if(questing()){leaveQuest();closePanel();return toast('You can come back to that')}if(profile==='sandbox')return switchProfile('story');if(delivery)return toast('Cancel the run in City life first');endPractice();state.roam=!state.roam;parkJob();closePanel();toast(state.roam?'Free roam · Chapter saved':'Story resumed')}
function finishChoice(j){
 let n=state.chapter,q=current(),a=Math.floor(n/10);stage.n=-1
 state.trust+=j?-1:2;state.power+=j?2:1
 state.money+=Math.round((a<5?1:10**(a-4))*(j?1.6:1))
 state.decisions.push(j)
 let msg=q.choices[j]+(j?' · +2 influence, −1 trust. ':' · +1 influence, +2 trust. ')
 let recruit={1:1,4:2,6:3,12:7,21:4,30:5,40:6}[n]
 if(recruit&&(!j||n===1)&&!state.team.includes(recruit)){state.team.push(recruit);state.buddy=recruit;msg+=cast[recruit]+' joined your circle. '}
 if(n===50&&state.team.includes(4)){state.money+=100;msg+='Lera’s ledger secures a 100 BYN advance. '}
 if(n===68&&state.team.includes(5)){state.power+=5;msg+='Kirill supplies replacement hinges. +5 influence. '}
 delete state.works[q.id];state.chapter++;state.step=state.beat=state.kept=0;careerMilestone();syncWork(true);signal(680);recast();actor.rotation.y=PI-yaw;closePanel();if(n===99&&SCENES[100]){state.roam=true;stageStop();save();return theEnd()}if(SCENES[n+1]){if(n%10===9)actOver((n+1)/10);return}
 toast(msg)
 if(state.chapter==100){state.roam=true;save();ending()}
 else if(state.chapter%10===0){modal(header(actNames[a+1],'Act '+(a+2)+' · Age '+current().age)+'<p>'+current().brief+'</p>');btn('Continue on foot',closePanel);btn('Travel to next chapter',travel,'hot')}
}
function ending(){
 if(SCENES[100])return theEnd()
 let title=state.trust>=65?'The open courtyard':state.power>=155?'The gatekeeper':'The silent partner'
 modal(header(title,'Chapter 100 · Oligarch')+'<p>Your holding company controls distribution and land across the city. '+(!state.decisions[99]?'The residents take the vote. Their first motion protects the pitch.':!state.decisions[98]?'The pitch stays, but only on your word.':'The builders move in on Monday.')+'</p><p>'+(!state.decisions[97]?'The shortcut is protected.':!state.decisions[99]?'The residents overturn the gate order.':'A child asks who opens the gate when you are away.')+'</p><p>'+state.team.length+' friends · '+state.trust+' trust · '+state.power+' influence</p>')
 btn('Keep exploring Orsha',closePanel,'hot')
}
function choice(){
 let q=current()
 modal(header(q.title,q.id+' · Age '+q.age)+'<p>'+q.brief+'</p><p>'+q.task+' ✓</p>')
 q.choices.forEach((s,j)=>btn(s,()=>finishChoice(j),'full'))
}
function quest(){
 if(indoors!==destination()||finale())return
 if(opening())return
 if(state.active>=0){
 let q=extra[state.active]
 if(!state.stage){
 modal(header(q.title,q.id+' / '+venueNames[q.start])+'<p>'+q.task+'.</p><p>Carry the request to '+venue(q.v)+'.</p>')
 let take=()=>{state.stage=1;if(!state.accepted.includes(state.active))state.accepted.push(state.active);save()}
 btn('Accept and leave on foot',()=>{take();leave()},'hot')
 btn('Accept and travel',()=>{take();travel()})
 btn('Later',closePanel);return
 }
 return workBench(q)
 }
 return workBench(current())
}
function challenge(q,done){
 let n=Number(q.id.slice(1)),kind=indoors%6
 modal(header(q.title,q.id+' / '+venueNames[indoors])+'<p>'+(q.brief||'Complete the request for '+venueNames[q.start]+'.')+'</p><h2>'+q.task+'</h2><div id="test"></div>')
 let test=$('#test')
 function enterTest(){
 test.innerHTML=''
 if(q.puzzle){
 let a=q.puzzle,order=a.options.slice(),shift=(n*37+Math.floor(n/3)*2)%3
 test.innerHTML='<p>'+a.prompt+'</p>'
 for(let t of order.slice(shift).concat(order.slice(0,shift))){
 let button=btn(t,()=>{if(t==a.answer)done();else{button.disabled=true;button.style.opacity=.42;toast('Check the clue again')}},'full',test)
 }
 }else if(kind==0){
 let names=['Window','Hallway','Drawer','Cupboard','Coat pocket','Kitchen table'],index=(n*7+2)%6,clues=['Look where the light comes in.','Look by the front door.','Check the sliding compartment.','Try the shelf behind the wooden door.','Check the lining of the jacket.','Look where the family eats.']
 test.innerHTML='<p>'+clues[index]+'</p>'
 names.forEach((name,i)=>btn(name,()=>{if(i==index)done();else toast('Try another spot')},'',test))
 }else if(kind==4){
  let target=6+n%9,parts=[1,2,3,4,5,6],total=0
  test.innerHTML='<p>Pack exactly '+target+' units. Use each bundle once.</p><h2 id=sum>0 / '+target+'</h2>'
  for(let part of parts){let b=btn('+'+part,()=>{b.disabled=true;b.style.opacity=.3;total+=part;$('#sum').textContent=total+' / '+target;if(total===target)done();else if(total>target)enterTest()},'',test)}
  btn('Reset',enterTest,'',test)
 }else if(kind==1||kind==3){
  let names=kind==1?['Tea','Water','Bread','Milk']:['Blue','Red','Gold','Green'],order=Array.from({length:4},(_,i)=>names[(n+i*i+(i%2)*2+Math.floor(i/2))%4]),j=0
  test.innerHTML='<p>Repeat the order on the slip.</p><h2 id=slip>'+order.join(' · ')+'</h2>'
  names.forEach(name=>btn(name,()=>{if(name!=order[j]){j=0;toast('Start the sequence again')}else j++;if(j===order.length)done();else $('#slip').textContent=order.slice(j).join(' · ')},'',test))
 }else{
  test.innerHTML='<p>Stop the marker in the green band twice to align the '+(kind==2?'tool':'stamp')+'.</p><div id=progress><b></b><i id=needle></i></div>'
  let hits=0;mini={t:0,hit:()=>{if(Math.abs(mini.t-.5)<=.14){if(++hits==2){mini=null;done()}else{b.textContent='One more · Space';mini.offset+=PI/2;mini.t=0}}else toast('Try again when the marker turns green')},offset:0}
  let b=btn('Stop · Space',()=>mini.hit(),'hot',test)
 }
 }
 enterTest();panel.append(document.createElement('hr'));btn('Assisted completion',()=>{mini=null;done()});btn('Back',closePanel)
}
function service(){
 let k=indoors%6
 modal(header(venueNames[indoors],types[k]+' / '+P.areas[Math.floor(indoors/6)][0])+'<p>'+['Take a break and save your progress.','A warm meal gives a permanent walking boost.','Fit better trainers for faster running.','Invite someone from your circle to join you.','Buy a street guide to widen the radar.','Pick up a small paid shift matching paperwork.'][k]+'</p>')
 if(k==0)btn('Rest and save',()=>{closePanel();toast(saveOK?'Progress saved':'Storage unavailable')},'hot')
 if([1,2,4].includes(k)){
 let cost=k==2?18:4
 btn(state.items.includes(k)?'Already owned':'Buy · '+cost+' BYN',()=>{if(!state.items.includes(k)&&state.money>=cost){state.money-=cost;state.items.push(k);closePanel()}else toast('Already owned or insufficient funds')},'hot')
 }
 if(k==3)btn('Courtyard football',practiceMenu);if(k==2&&current().age>=19)btn('Garage',garageMenu);if(k==5)btn('Company accounts',companyMenu);if(k==3){if(!state.team.length)panel.insertAdjacentHTML('beforeend','<p>Meet friends in the story or speak to pedestrians with E.</p>');state.team.forEach(id=>btn(cast[id],()=>{state.buddy=id;recast();closePanel()}))}
 if(k==5)btn('Work a shift',()=>challenge({id:'W01',title:'Office shift',brief:'Check the incoming dispatch sheet.',task:'Align the date stamp'},()=>{state.money+=6;closePanel();toast('+6 BYN')}),'hot')
 btn('Back',closePanel)
}
const postcards=['A skipping rope under a lit window','The first stitched badge','Lera’s numbered ticket','A gear cut from brass','A pair of blue skates','The clock above Orsha Central','Twelve keys on one ring','A handwritten pink slip','A lime tree above the Dnieper','A model of the city','The Orshitsa meets the Dnieper']
let delivery=null
function roamPanel(){
 modal(header('City life','Free roam / '+(state.cards||[]).length+' of 11 postcards')+'<p>Collect the orange post box beside each club. Each postcard is worth 8 BYN. Try a timed delivery on foot or acquire collection points once you turn 19.</p>')
 if(delivery)btn('Cancel delivery',()=>{delivery=null;closePanel()})
 else btn('Start a timed delivery',()=>{parkJob();startDelivery()},'hot')
 if(!delivery)btn('Visit next postcard',()=>{let j=P.areas.findIndex((_,i)=>!(state.cards||[]).includes(i));if(j>=0)go(j*6+3);else toast('Collection complete')})
 if(!delivery&&profile==='story'&&state.chapter>0){let n=openQuests().length;btn(n?'Available favours ('+n+')':'Favours',()=>journal(true));if(state.roam&&state.chapter<100&&!questing())btn('Resume chapter '+(state.chapter+1),()=>{state.roam=false;parkJob();closePanel()})}
 btn('Courtyard football',practiceMenu);btn('Company accounts',companyMenu);btn('Garage',garageMenu);btn('Close',closePanel)
 panel.insertAdjacentHTML('beforeend','<hr><small>Collection points / '+(state.sites||[]).length+' owned · '+(state.runs||0)+' deliveries</small>')
 for(let j=0;j<11;j++){
 let price=100+50*j,own=(state.sites||[]).includes(j)
 btn(P.areas[j][0]+' · '+(own?'Owned':price+' BYN'),()=>{
 if(own)return toast('You own this point')
 if(current().age<19)return toast('Unlocks at age 19')
 if(state.money<price)return toast('Insufficient funds')
 state.money-=price;(state.sites??=[]).push(j);state.power+=3;save();roamPanel()
 },own?'hot':'')
 }
 panel.insertAdjacentHTML('beforeend','<p>Each site adds 10 BYN to every completed delivery.</p><small>Postcard album</small>')
 for(let i of state.cards||[])panel.insertAdjacentHTML('beforeend','<p>'+P.areas[i][0]+' · '+postcards[i]+'</p>')
}
