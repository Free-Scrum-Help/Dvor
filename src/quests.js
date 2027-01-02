// Things people in the yard could do with a hand with. They stand about waiting while you're wandering round, with a mark over their heads,
// and each one's a small scene of its own, built out of the same bits as the chapters. `was` is the old desk job it takes the place of.
const QUESTS=[
 {key:'sugar',was:0,title:'Two sugars',from:1,who:['gran',8,70],at:[-13.4,-18.3,.25],what:'Anya’s gran has run out of sugar'},
 {key:'mitten',was:3,title:'A pair of mittens',from:2,who:['tot',6,7],at:[-20.2,-2.6,1.2],what:'Dasha’s lost something'},
 {key:'whistle',was:1,title:'The silent whistle',from:3,who:['misha',2,10],at:[6.3,3.2,-1.9],what:'Misha wants to be a referee'},
 {key:'keeper',was:6,title:'Stairwell league',from:3,who:['boy',9,8],at:null,what:'Tolik wants to be a keeper'},
 {key:'note',was:2,title:'One of these is a fake',from:4,who:['zoya',12,41],at:[19.5,-6.2,-2.1],what:'Zoya’s staring at some money'},
 {key:'key',was:9,title:'Borrowed hall',from:5,who:['viktor',3,54],at:[-10.3,8.4,-2],what:'Viktor’s forgotten to hand something in'},
 {key:'soup',was:11,title:'Soup for one',from:6,who:['gran',8,70],at:[-13.4,-18.3,.25],what:'Anya’s gran has made soup'}
]
const questing=()=>state.quest>=0&&state.quest<QUESTS.length&&profile==='story'&&state.active<0&&!delivery
// There to be asked: the right time in the story, not done yet, and nobody already using that person
function openQuests(){if(profile!=='story'||state.chapter<1)return [];let used=new Set();return QUESTS.map((q,i)=>i).filter(i=>{let q=QUESTS[i];if(state.chapter<q.from||state.chapter>(q.to??20)||state.done.includes(q.was)||used.has(q.who[0])||q.if&&!q.if())return false;used.add(q.who[0]);return true})}
const placeOf=q=>q.at||[PITCH[0]-5.6,PITCH[1]+6.5,2.1]
const waiting=[]
function askersLeave(){for(let w of waiting.splice(0)){w.p.blob.parent.remove(w.p.blob);dismiss(w.p);w.gem.parent.remove(w.gem)}}
function askers(dt){ // once a frame while you're wandering about
 let on=state.roam&&!questing()&&indoors<0&&!stageRoom&&!film&&!driving&&!practice&&!delivery&&window.started;if(!on){if(waiting.length)askersLeave();return}
 if(!askers.next||clock>askers.next){askers.next=clock+.7;let want=openQuests().filter(i=>{let [x,z]=placeOf(QUESTS[i]);return dist(px-archX-x,pz-archZ-z)<85})
  for(let w of waiting.filter(w=>!want.includes(w.i))){waiting.splice(waiting.indexOf(w),1);w.p.blob.parent.remove(w.p.blob);dismiss(w.p);w.gem.parent.remove(w.gem)}
  for(let i of want)if(!waiting.some(w=>w.i===i)){let q=QUESTS[i],[x,z,a]=placeOf(q),[key,id,age]=q.who,p=character(id,age+(state.chapter>9&&!q.to?1:0));Object.assign(p,{open:0,tread:0,key,easy:true,stare:'me'});p.blob=shadow(city,0,0);city.add(p);place(p,x,z,a);let gem=sightMark('!','#f4c873');gem.visible=true;gem.scale.setScalar(.42);city.add(gem);waiting.push({i,p,gem,a})}}
 for(let w of waiting){let d=dist(px-w.p.position.x,pz-w.p.position.z);w.p.stare=d<7?'me':w.a;movePerson(w.p,dt);w.gem.position.copy(w.p.position);w.gem.position.y+=w.p.scale.y*1.72+.38+.05*Math.sin(clock*2.6)}
}
const lowly=n=>n.replace(/^(A|An|The|Another)(?= )/,m=>m.toLowerCase())
function askerPrompt(){let w=waiting.find(w=>dist(px-w.p.position.x,pz-w.p.position.z)<2.5);return w?['E · Talk to '+lowly(LINES['q_'+QUESTS[w.i].key+'_1']?.[0]||w.p.name),()=>startQuest(w.i)]:null}
function startQuest(i){let w=waiting.find(w=>w.i===i),a=w?.p.rotation.y;askersLeave();endPractice();state.quest=i;stage.from=a;stage.n=null}
function questDone(said,money=0){
 let i=state.quest,q=QUESTS[i];lens();filmEnd();stage.goals=[];document.body.classList.remove('dark');if(!state.done.includes(q.was))state.done.push(q.was);state.trust+=2;state.money+=money;signal(680)
 modal('<small>Somebody you helped</small><h1>'+q.title+'</h1><div class=paper><p class=note>'+said+'</p></div>'+(money?'<p>+'+money+(money===1?' ruble':' rubles')+'</p>':''));panel.classList.add('ending');let left=openQuests().length
 btn('Carry on',()=>{leaveQuest();closePanel()},'hot');if(SCENES[state.chapter+1])btn('Chapter '+(state.chapter+1)+': '+current().title,()=>{leaveQuest();state.roam=false;closePanel()});if(left)panel.insertAdjacentHTML('beforeend','<small>'+(left===1?'One more person could':left+' more people could')+' do with a hand</small>')
 save();return new Promise(()=>{})
}
function leaveQuest(){state.quest=-1;stageStop();recast();actor.rotation.y=PI-yaw}
// Whoever asked is already standing there, and so are you
function asker(o={}){let q=QUESTS[state.quest],[key,id,age]=q.who,[x,z,a]=placeOf(q);let p=bring(key,id,age+(state.chapter>9&&!q.to?1:0),x,z,stage.from??a,o);return p}
async function chat(p,lines){if(!film)filmStart();squareUp(p,1.5);p.stare='me';film.shot=bothOf(p);await pause(.3);let s=1;for(let [who,id] of lines){await say(who,id,{shot:shotOn(who,(who===actor?-.38:.38)*s,who===actor?1.3:1.25)});s=-s*.9}}
const carried=(c,h=.10)=>{let g=group(actor.palms[0],0,.01,.06);box(g,cloth(c,.6),0,0,0,.05,h,.10);return g}
const beside=p=>{let [a,b]=local(p),y=p.rotation.y;return [a+.95*Math.sin(y),b+.95*Math.cos(y)]}
const noteArt=ok=>{let c=document.createElement('canvas');c.width=300;c.height=150;let g=c.getContext('2d'),r=seeded(7);g.fillStyle='#cfdcc4';g.fillRect(0,0,300,150);g.strokeStyle='#7f9a78';for(let i=0;i<26;i++){g.globalAlpha=.35;g.beginPath();g.ellipse(150,75,20+i*6,8+i*3,0,0,TAU);g.stroke()}g.globalAlpha=1;g.strokeStyle='#4e6b4f';g.lineWidth=5;g.strokeRect(8,8,284,134);g.lineWidth=1;g.strokeRect(14,14,272,122);g.fillStyle='#35523d';g.font='bold 34px Georgia';g.fillText('50',24,48);g.textAlign='right';g.fillText('50',276,130)
 g.save();g.translate(150,84);if(!ok)g.scale(-1,1);g.fillStyle='#4b3b2c';g.beginPath();g.ellipse(4,0,44,20,0,0,TAU);g.fill();g.beginPath();g.ellipse(-22,-12,22,20,.2,0,TAU);g.fill();g.beginPath();g.ellipse(-46,2,14,12,.5,0,TAU);g.fill();for(let x of [-30,-16,24,38])g.fillRect(x,10,7,26);g.strokeStyle='#4b3b2c';g.lineWidth=4;g.beginPath();g.moveTo(-46,-9);g.quadraticCurveTo(-56,-22,-46,-26);g.stroke();g.beginPath();g.moveTo(46,-4);g.quadraticCurveTo(58,8,52,22);g.stroke();g.restore();return c}
const findFake=()=>inScene(done=>{
 modal('<small>One of these is a fake</small><h2>Which one’s different?</h2><div class=notes></div>');panel.classList.add('speech');let N=panel.querySelector('.notes');[1,1,0,1].forEach((ok,i)=>{let b=btn('',()=>{if(ok){b.classList.add('no');toast('That one’s the same as the others')}else{b.classList.add('got');soon(()=>{closePanel();done()},500)}},'money',N);b.setAttribute('aria-label','Note '+(i+1));b.append(noteArt(ok));b.dataset.ok=ok?0:1})
})
Object.assign(QUESTS.find(q=>q.key==='sugar'),{beats:[async()=>{ // there's sugar, but it takes some getting
 let G=asker(),Z=bring('zoya',12,41,-25.2,3.4,1.1),V=bring('viktor',3,54,-10.3,8.4,-2);sweeping(V);await chat(G,[[G,'q_sugar_1']]);filmEnd()
 await errand(...beside(Z),'Ask Zoya for some sugar',{use:'Ask for some sugar'});await chat(Z,[[Z,'q_sugar_2']]);filmEnd();await errand(...beside(V),'Ask Viktor',{use:'Ask about the sugar'});filmStart();V.act=V.arms=null;V.broom.visible=false;await chat(V,[[V,'q_sugar_3']]);filmEnd()
 await errand(...beside(G),'Ask Anya’s gran for some tea',{use:'Ask for some tea'});await chat(G,[[G,'q_sugar_4']]);filmEnd();let c=carried('#6b4a2f');await errand(...beside(V),'Take Viktor his tea',{use:'Give him the tea'});c.parent.remove(c);await chat(V,[[V,'q_sugar_5']]);filmEnd();sweeping(V);c=carried('#e8e4da',.12);await errand(...beside(G),'Take the sugar back',{use:'Give her the sugar'});c.parent.remove(c);await chat(G,[[G,'q_sugar_6']]);await pause(.6);await questDone('Anya’s gran had tea and no sugar. Viktor had sugar and no tea. Now they’ve both got both.')
}]})
Object.assign(QUESTS.find(q=>q.key==='mitten'),{beats:[async()=>{ // it's always in the last place you look
 let D=asker();await chat(D,[[D,'q_mitten_1'],[actor,'q_mitten_2'],[D,'q_mitten_3']]);filmEnd();let n=0,wrong=['q_mitten_4','q_mitten_5']
 let spotAt=async(x,z,text)=>{let X=archX+x,Z=archZ+z,y=surfaceHeight(X,Z)-yard.position.y,s=glint(stage.props,x,y+.12,z);await errand(x,z,text,{use:'Have a look',r:1.7});s.visible=false;filmStart();let [a,b]=local(actor),f=towards(a,b,x,z);stand(x-.75*Math.sin(f),z-.75*Math.cos(f),f);actor.squat={down:.44,back:.07,lean:.34,knees:.4};actor.arms=KNEES
  let g=group(stage.props,x,y+.03,z),last=++n===3;if(last){let w=cloth('#b83a34',.95);oval(g,w,0,0,0,.045,.022,.07);oval(g,w,.045,0,-.01,.018,.016,.032);box(g,cloth('#efe8d8',.95),0,0,-.075,.085,.034,.03)}else if(n===1){let w=cloth('#c9ced0',.3);oval(g,w,0,0,.06,.022,.008,.034);box(g,w,0,0,-.03,.010,.007,.14)}else{let w=cloth('#4f6a86',.95);box(g,w,0,0,0,.05,.014,.16);box(g,w,.03,0,.085,.10,.014,.055)}
  film.shot=shotFrom(high(x+.35,.55,z+.45),high(x+.25,.38,z+.32),high(x,.04,z),4);await pause(.9);await say(actor,last?'q_mitten_6':wrong[n-1]);actor.squat=actor.arms=null;if(last)stage.goals=[];filmEnd();return last}
 await Promise.all([spotAt(-25.2,-2.2,'The sandpit'),spotAt(-22.3,6.4,'Under the carpets'),spotAt(-11.2,1.95,'By the bench')]);let c=carried('#b83a34',.05);await errand(...beside(D),'Take it back to Dasha',{use:'Give it back'});c.parent.remove(c);await chat(D,[[D,'q_mitten_7']]);await pause(.5);await questDone('Dasha’s mum knitted those mittens, and she counts them. There are two again.')
}]})
Object.assign(QUESTS.find(q=>q.key==='whistle'),{beats:[async()=>{
 let M=asker();await chat(M,[[M,'q_whistle_1']]);let h=handOf(M,0);M.arms=GIVE;await pause(.4);await mend('Something’s stuck in it. Tap it when the marker’s in the green.',0,'The silent whistle','Tap it');sound('knock',.3);await pause(.3);await mend('It’s moving. Once more.',1,'The silent whistle','Tap it');sound('whistle',.5);M.arms=null;await pause(.6);await say(actor,'q_whistle_2',{shot:shotOn(actor,-.38,1.2)});await say(M,'q_whistle_3',{shot:shotOn(M,.35,1.1)});await pause(.6);await questDone('There was a sunflower seed in Misha’s whistle. It was his own sunflower seed.')
}]})
Object.assign(QUESTS.find(q=>q.key==='keeper'),{beats:[async()=>{ // you're meant to let him have one
 let [x,z]=PITCH,K=asker();await chat(K,[[K,'q_keeper_1'],[actor,'q_keeper_2'],[K,'q_keeper_3']]);filmEnd();toast('Three shots. See that he saves one.')
 for(;;){
  let over=null,saves=0,shots=0,near=0;place(K,x,z-10.4,0);K.stare=null;stand(x,z+1.5,PI)
  practice={i:0,score:0,end:clock+120,x:0,z:-1.5,vx:0,vz:0,reset:0,story:{at:0,fast:1.1,label:'Tolik',win:()=>over=true,lose:()=>over=true,saved:()=>{near=.6;saves++;over=true},scored:()=>{if(++shots>2)over=true}}};courtViews[0].ball.visible=true
  K.act=dt=>{let s=practice?.story;if(!s)return;K.position.x=archX+x+s.at;K.position.z=archZ+z-10.45;K.rotation.y=0;K.stare=0;K.tread+=dt*6;K.moving=.3;near=Math.max(0,near-dt);K.arms=near?[[-.5,.1,.8,-.1,.7,.7],[.5,.1,.8,.1,.7,.7]]:[[-.55,-.6,.45,-.25,-.1,.95],[.55,-.6,.45,.25,-.1,.95]]}
  await until(()=>over||!practice);if(!over)continue;await after(.8);endPractice();K.act=null;K.arms=null;stand(x+.2,z-8.9,PI);filmStart();if(saves){K.arms=[[-.35,.85,.25,-.1,.95,.15],[.35,.85,.25,.1,.95,.15]];await chat(K,[[K,'q_keeper_4']]);K.arms=null;break}await chat(K,[[K,'q_keeper_5']]);filmEnd()
 }
 await pause(.6);await questDone('Tolik saved one. He’s told everybody on his stairs, and it gets harder to save every time he tells it.')
}]})
Object.assign(QUESTS.find(q=>q.key==='note'),{beats:[async()=>{
 let Z=asker();await chat(Z,[[Z,'q_note_1']]);await findFake();await chat(Z,[[Z,'q_note_2'],[actor,'q_note_3'],[Z,'q_note_4']]);film.shot=shotOn(actor,-.3,1.1);await pause(1.5);await questDone('Somebody paid Zoya with a fake fifty. He was young, he had a white car, and he was very polite.',3)
}]})
Object.assign(QUESTS.find(q=>q.key==='key'),{beats:[async()=>{
 let V=asker();sweeping(V);V.act=V.arms=null;V.broom.visible=false;let [dx,dz]=schoolDoor(),W=bring('nina',8,45,dx+1.0,dz-1.9,PI);await chat(V,[[V,'q_key_1']]);filmEnd()
 for(;;){
  let c=carried('#c9a24a',.02),end=clock+62,got=null;stage.board=()=>'<small>They lock up in</small><b>'+Math.max(0,Math.ceil(end-clock))+'</b><small>seconds</small>';document.body.classList.add('timed');let run=errand(dx+.9,dz-3.0,'Get the key to the school before they lock up',{r:2.4}).then(()=>got=true);await until(()=>got||clock>end);stage.board=null;document.body.classList.remove('timed');c.parent?.remove(c);if(got)break
  stage.goals=[];filmStart();dark(true);await pause(.6);stand(-11.4,7.4,towards(-11.4,7.4,-10.3,8.4));dark(false);await chat(V,[[V,'q_key_3']]);filmEnd()
 }
 await chat(W,[[W,'q_key_2']]);film.shot=shotFrom(high(dx-2.2,1.5,dz-3.4),high(dx-1.6,1.45,dz-2.9),high(dx,1.2,dz),4);await pause(1.6);await questDone('The side door of the sports hall never shuts properly. You have to kick it.',2)
}]})
Object.assign(QUESTS.find(q=>q.key==='soup'),{beats:[async()=>{ // walk, and don't turn too fast
 let G=asker(),[sx,sz]=SEVENTEEN,N=bring('ill',13,38,sx,sz+.2,.3);await chat(G,[[G,'q_soup_1']]);filmEnd()
 for(;;){
  let g=group(actor.palms[0],.02,.03,.09),pot=cloth('#d9ded9',.3);shape(g,new T.CylinderGeometry(.085,.065,.08,22,1,true),new T.MeshStandardMaterial({color:0xd9ded9,side:T.DoubleSide,roughness:.3}),0,0,0,1,1,1);let top=shape(g,new T.CylinderGeometry(.078,.078,.006,22),cloth('#c8702a',.3),0,.026,0,1,1,1);g.rotation.x=PI/2;actor.arms=[[-.12,-.72,.68,.10,-.02,1,1.2],[.12,-.72,.68,-.12,-.02,1,-1.2]]
  let full=1,was=yaw,got=null;stage.tick=dt=>{if(film)return;let v=dist(velocityX,velocityZ),turn=Math.abs(Math.atan2(Math.sin(actor.rotation.y-was),Math.cos(actor.rotation.y-was)))/Math.max(dt,.001);was=actor.rotation.y;full-=dt*((v>2?.20:0)+(v>.3&&turn>2.2?.11:0));stage.say=full<.99?'':'';top.position.y=.026-.05*(1-full)};stage.board=()=>'<small>Soup</small><b>'+Math.max(0,Math.round(full*100))+'%</b><small>walk, don’t run</small>';document.body.classList.add('timed')
  let go_=errand(...beside(N),'Take the soup to number seventeen',{r:1.9}).then(()=>got=true);await until(()=>got||full<=.35);stage.tick=null;stage.board=null;document.body.classList.remove('timed');g.parent?.remove(g);actor.arms=null;if(got)break
  stage.goals=[];filmStart();sound('drop');dark(true);await pause(.7);stand(...beside(G),0);dark(false);await chat(G,[[G,'q_soup_2']]);filmEnd()
 }
 await chat(N,[[N,'q_soup_3'],[N,'q_soup_4']]);await pause(.6);await questDone('The man at number seventeen hasn’t got a cold. He’d like some more soup tomorrow, for the cold he hasn’t got.')
}]})
