// The market when you're just wandering about: everybody at their stalls, and four of them who could do with a hand.
const jobAt=(x,z,a)=>[...mk(x,z),mka(a)]
QUESTS.push(
 {key:'socks',was:25,title:'Odd socks',from:21,to:39,who:['rita',14,33],at:jobAt(9.2,-3.1,.2),what:'Lera’s mum has got twelve socks and no pairs'},
 {key:'scales',was:21,title:'Scales of justice',from:22,to:39,who:['oleg',13,42],at:jobAt(-8.0,-3.1,-.2),what:'Oleg’s having an argument with his scales'},
 {key:'hen',was:22,title:'Margarita',from:23,to:39,who:['andrei',11,35],at:jobAt(-7.0,2.1,PI+.2),what:'Andrei’s looking under things'},
 {key:'lost',was:28,title:'Somebody’s lost',from:24,to:39,who:['vanya',9,6],at:jobAt(-12.4,-.4,1.3),what:'There’s a small boy by himself at the market'})
// ---- Behind the stalls
const traders=[]
function tradersGo(){for(let p of traders.splice(0)){p.blob.parent.remove(p.blob);dismiss(p)}}
function tradersFrame(dt){
 let n=state.chapter,on=profile==='story'&&n>19&&state.roam&&!questing()&&indoors<0&&!stageRoom&&!film&&!driving&&!delivery&&window.started&&dist(px-MARKET.x,pz-MARKET.z)<75;if(!on){if(traders.length)tradersGo();return}
 if(!traders.length){let busy=openQuests().map(i=>QUESTS[i].who[0]),list=Object.entries(SELLERS).filter(([k])=>!busy.includes(k)&&(k!=='nina'||n<27)).map(([k,[id,age,i]])=>{let [x,z,a]=STALLS[i];return [k,id,age,x,z+(a?1.0:-1.0),a]});if(n<30)list.unshift(['grandma',18,68,.1,-4.66,0]);if(mobileGraphics)list=list.slice(0,4)
  for(let [k,id,age,x,z,a] of list){let p=character(id,age);Object.assign(p,{open:0,tread:0,key:k,easy:true,stare:mka(a),rest_:mka(a)});p.blob=shadow(city,0,0);city.add(p);place(p,...mk(x,z),mka(a));traders.push(p)}}
 for(let p of traders){p.stare=dist(px-p.position.x,pz-p.position.z)<4?'me':p.rest_;movePerson(p,dt)}
}
const jobBeats=(key,...beats)=>Object.assign(QUESTS.find(q=>q.key===key),{beats})
// ---- Odd socks: turn over two at a time
const SOCKS=[['#b5382f','stripes','#f0e6d0'],['#2f5f9a','dots','#f4efe0'],['#3f7c52','zigzag','#e9d27a'],['#6d4a86','checks','#d9c4e6'],['#d08a2a','plain','#7a3a1a'],['#2b2e33','hearts','#d9473a']]
function sockArt([c,kind,d],back){
 let o=document.createElement('canvas');o.width=120;o.height=150;let g=o.getContext('2d');g.beginPath();g.moveTo(40,8);g.lineTo(84,8);g.lineTo(84,78);g.bezierCurveTo(86,96,96,104,108,116);g.bezierCurveTo(118,132,104,144,86,140);g.bezierCurveTo(62,134,40,118,38,92);g.closePath();g.fillStyle=back?'#8f8b80':c;g.fill();g.save();g.clip()
 if(back){g.strokeStyle='#00000018';for(let i=0;i<30;i++){g.beginPath();g.moveTo(0,i*6);g.lineTo(120,i*6+5);g.stroke()}}
 else{g.fillStyle=g.strokeStyle=d;g.lineWidth=6;if(kind==='stripes')for(let y=30;y<150;y+=18)g.fillRect(0,y,120,8);if(kind==='dots')for(let y=34;y<150;y+=17)for(let x=(y/17%2|0)?44:52;x<118;x+=17){g.beginPath();g.arc(x,y,4.4,0,TAU);g.fill()}if(kind==='zigzag')for(let y=36;y<160;y+=22){g.beginPath();for(let x=30;x<124;x+=11)g.lineTo(x,y+(x/11%2|0)*10);g.stroke()}if(kind==='checks'){g.globalAlpha=.75;for(let i=0;i<10;i++){if(i%2){g.fillRect(30+i*11,24,11,130);g.fillRect(0,24+i*13,120,13)}}g.globalAlpha=1}if(kind==='plain'){g.beginPath();g.arc(42,108,20,0,TAU);g.fill();g.beginPath();g.arc(106,132,18,0,TAU);g.fill()}if(kind==='hearts')for(let [x,y] of [[52,42],[72,62],[52,82],[74,102],[92,126],[60,116]]){g.beginPath();g.moveTo(x,y+7);g.bezierCurveTo(x-13,y-3,x-5,y-11,x,y-3);g.bezierCurveTo(x+5,y-11,x+13,y-3,x,y+7);g.fill()}}
 g.restore();g.fillStyle=back?'#7d796e':d;g.fillRect(38,8,48,15);g.fillStyle='#0002';for(let x=40;x<86;x+=5)g.fillRect(x,8,2,15);return o
}
const pairUp=()=>inScene(done=>{
 modal('<small>Odd socks</small><h2>Turn over two at a time, and find the pairs</h2><div class=socks></div><p id=sum>0 of 6 pairs</p>');panel.classList.add('speech');let r=seeded(Math.floor(clock*10)+3),lot=[0,0,1,1,2,2,3,3,4,4,5,5];for(let i=11;i;i--){let j=Math.floor(r()*(i+1));[lot[i],lot[j]]=[lot[j],lot[i]]}let B=panel.querySelector('.socks'),up_=[],n=0,wait=false
 lot.forEach((k,i)=>{let b=btn('',()=>{if(wait||b.classList.contains('up')||b.disabled)return;b.classList.add('up');sound('cloth',.6);up_.push([b,k]);if(up_.length<2)return;let [[a,x],[c,y]]=up_;up_=[];if(x===y){a.disabled=c.disabled=true;sound('coin',.4);$('#sum').textContent=++n+' of 6 pairs';if(n===6)soon(()=>{closePanel();done()},600)}else{wait=true;soon(()=>{a.classList.remove('up');c.classList.remove('up');wait=false},850)}},'sock',B);b.dataset.k=k;b.setAttribute('aria-label','Sock '+(i+1));let f=sockArt(SOCKS[k]),q=sockArt(SOCKS[k],true);f.className='front';q.className='back';b.append(f,q)})
})
jobBeats('socks',async()=>{let R=asker();await chat(R,[[R,'q_socks_1'],[actor,'q_socks_2'],[R,'q_socks_3']]);await pairUp();await chat(R,[[R,'q_socks_4']]);await pause(.5);await questDone('Lera’s mum gave me a pair for nothing. They don’t match.',2)})
// ---- Scales of justice: five weights, and one of them's hollow
const findLight=()=>inScene(done=>{
 let where=[0,0,0,0,0],bad=[1,3,4,0,2][Math.floor(clock)%5],tilt=0,ask=false,raf=0;modal('<small>Scales of justice</small><h2 id=ck></h2><canvas id=beam width=420 height=190></canvas><div class=weights></div><div class=row></div>');panel.classList.add('speech');let c=$('#beam'),g=c.getContext('2d'),W=panel.querySelector('.weights'),R=panel.querySelector('.row'),heft=i=>i===bad?.55:1,side=s=>where.reduce((a,w,i)=>a+(w===s?heft(i):0),0)
 let draw=()=>{let to=Math.max(-1,Math.min(1,(side(2)-side(1))*1.1));tilt+=(to-tilt)*.16;g.clearRect(0,0,420,190);let a=tilt*.20,X=210,Y=46,L=140,ends=[-1,1].map(s=>[X+s*L*Math.cos(a),Y+s*L*Math.sin(a)]);g.strokeStyle='#8d979a';g.lineCap='round';g.lineWidth=9;g.beginPath();g.moveTo(X,Y);g.lineTo(X,172);g.stroke();g.fillStyle='#8d979a';g.beginPath();g.ellipse(X,176,62,9,0,0,TAU);g.fill();g.strokeStyle='#c9a24a';g.lineWidth=7;g.beginPath();g.moveTo(...ends[0]);g.lineTo(...ends[1]);g.stroke();g.fillStyle='#c9a24a';g.beginPath();g.arc(X,Y,10,0,TAU);g.fill()
  ends.forEach(([x,y],k)=>{g.strokeStyle='#b9c0c2';g.lineWidth=1.5;for(let s of [-1,1]){g.beginPath();g.moveTo(x,y);g.lineTo(x+s*46,y+76);g.stroke()}g.fillStyle='#c9a24a';g.beginPath();g.ellipse(x,y+80,52,9,0,0,TAU);g.fill();let on=where.map((w,i)=>w===k+1?i:-1).filter(i=>i>=0);on.forEach((i,n)=>{let u=x+(n-(on.length-1)/2)*25,v=y+76;g.fillStyle='#4b5356';g.fillRect(u-10,v-26,20,26);g.fillRect(u-4,v-34,8,9);g.fillStyle='#e9e4d2';g.font='bold 13px Georgia';g.textAlign='center';g.fillText(i+1,u,v-8)})});raf=Math.abs(to-tilt)>.004?requestAnimationFrame_(draw):0}
 let again=()=>{if(!raf)raf=requestAnimationFrame_(draw)},words=()=>{$('#ck').textContent=ask?'Which one’s hollow?':'They all say one kilo. One of them’s lying.';W.querySelectorAll('button').forEach((b,i)=>{b.className='weight w'+where[i];b.querySelector('small').textContent=ask?'this one?':['on the table','on the left','on the right'][where[i]]});R.innerHTML='';btn(ask?'Let me weigh them again':'I know which one it is',()=>{ask=!ask;words()},'hot',R)}
 for(let i=0;i<5;i++){let b=btn('',()=>{if(ask){if(i===bad){closePanel();done()}else{b.classList.add('no');sound('drop');toast('That one’s solid. Weigh them again');ask=false;words()}return}where[i]=(where[i]+1)%3;sound('knock',.3);words();again()},'weight',W);b.dataset.ok=+(i===bad);b.innerHTML='<b>'+(i+1)+'</b><small></small>'}words();draw()
})
const requestAnimationFrame_=f=>setTimeout(f,16)
jobBeats('scales',async()=>{let O=asker();await chat(O,[[O,'q_scales_1'],[actor,'q_scales_2'],[O,'q_scales_3']]);await findLight();await chat(O,[[O,'q_scales_4']]);await pause(.5);await questDone('Oleg’s been selling everybody short since March. He’s been round to every one of them since, with a bag of potatoes.',2)})
// ---- Margarita, who's a hen
function makeHen(){
 let g=group(stage.props),c=paintOn('#8a4a24',.9),d=paintOn('#5f2f16',.9),y=paintOn('#d9a53a',.6),red=paintOn('#c22f24',.6);ovalS(g,c,0,.19,0,.085,.080,.125);for(let i=-2;i<3;i++){let t=ovalS(g,i%2?d:c,i*.016,.275-Math.abs(i)*.012,-.135,.014,.085,.040);t.rotation.x=-.55}g.wings=[-1,1].map(s=>ovalS(g,d,s*.080,.20,-.01,.018,.055,.095));let h=g.head=group(g,0,.25,.09);ovalS(h,c,0,.035,.015,.040,.075,.042);ovalS(h,c,0,.105,.032,.034,.034,.038);for(let i=0;i<3;i++)ovalS(h,red,0,.143-.004*i,.052-.020*i,.007,.016,.012);ovalS(h,red,0,.078,.062,.008,.018,.008);let b=shape(h,new T.ConeGeometry(.012,.032,8),y,0,.102,.078,1,1,1);b.rotation.x=PI/2;for(let s of [-1,1])ovalS(h,paintOn('#15100c',.2),s*.029,.112,.045,.006,.007,.007)
 g.legs=[-1,1].map(s=>{let l=group(g,s*.034,.12,0);box(l,y,0,-.055,0,.009,.11,.009);for(let t of [-.5,0,.5]){let q=box(l,y,.014*Math.sin(t),-.110,.016,.006,.006,.042);q.rotation.y=t}return l});g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g
}
jobBeats('hen',async()=>{
 let A=asker();sellers('zoya','oleg','yana','rita','ilya');await chat(A,[[A,'q_hen_1']]);let H=makeHen(),u=1.5,v=-.6,a=1,step_=0,fly=0,goal=null,turn=0,put=()=>{let [x,z]=mk(u,v),y=surfaceHeight(archX+x,archZ+z);H.position.set(x,y-yard.position.y+.35*Math.sin(Math.min(1,fly)*PI),z);H.rotation.y=mka(a)};put();film.shot=shotFrom(mkh(u+.9,.7,v+1.1),mkh(u+.7,.6,v+.9),mkh(u,.22,v),4);await pause(.6);await say(actor,'q_hen_2');await say(A,'q_hen_3',{shot:shotOn(A,-.35,1.2)});filmEnd()
 // She hears you coming if you run. If you walk, she only strolls off
 stage.tick=dt=>{
  let [x,z]=meMk(),d=dist(u-x,v-z),moving=dist(velocityX,velocityZ)>.4,loud=moving&&isRunning(),v_=0;fly=Math.max(0,fly-dt*1.6);if(film)return
  if(loud&&d<6.5||fly>0){a=Math.atan2(u-x,v-z)+.5*Math.sin(clock*2.3);v_=5.2;if(loud&&d<4&&!fly){fly=1;sound('cloth',.5)}}else if(moving&&d<2.6){a=Math.atan2(u-x,v-z)+.7*Math.sin(clock*1.3);v_=.85}else{turn-=dt;if(turn<0){turn=1.2+2*Math.random();a+=(Math.random()-.5)*2}v_=Math.sin(clock*.9)>.2?.32:0}
  let k=v_*dt,nu=u+Math.sin(a)*k,nv=v+Math.cos(a)*k,ok=Math.abs(nu)<13.5&&nv>-3.2&&nv<2.4;if(ok){u=nu;v=nv}else{a=Math.atan2(-u*.6-u*.0+(Math.random()-.5)*4,-.3-v+(Math.random()-.5)*2);u=Math.max(-13.4,Math.min(13.4,u));v=Math.max(-3.1,Math.min(2.3,v))}
  step_+=k*26;H.legs.forEach((l,i)=>l.rotation.x=v_?.7*Math.sin(step_+i*PI):0);H.head.rotation.x=v_?.10*Math.sin(step_*2):Math.sin(clock*1.7)>.55?.95:0;H.head.position.z=.09+(v_?.016*Math.sin(step_*2):0);H.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(fly?.9+.7*Math.sin(clock*40):0));put();if(goal){[goal.x,goal.z]=mk(u,v);if(stage.way&&clock>stage.way.at+.5)stage.way=null}
  stage.say=loud&&d<7?'She can hear you running':''
 }
 for(let n=0;n<2;n++){let got=errand(...mk(u,v),n?'Try again, and go gently':'Catch the hen. Walk, don’t run',{use:'Pick her up',r:1.35});goal=stage.goals.at(-1);await got;goal=null;if(!n){sound('cloth');sound('drop',.4);fly=1;let [x,z]=meMk();a=Math.atan2(u-x,v-z);toast('She’s slipped out of your arms');await after(1.6)}}
 stage.tick=null;stage.say='';H.parent.remove(H);H.position.set(.10,-.04,.10);H.rotation.set(-PI/2,0,0);H.legs.forEach(l=>l.visible=false);H.wings.forEach(w=>w.rotation.z=0);actor.palms[0].add(H);let tuck=[[-.10,-.75,.62,.55,.02,.82],[.12,-.75,.62,-.50,.05,.84]];actor.arms=tuck;await errand(...beside(A),'Take her back to Andrei',{use:'Give her back'});await chat(A,[[actor,'q_hen_4'],[A,'q_hen_5']]);actor.palms[0].remove(H);actor.arms=null;await pause(.5);await questDone('Her name’s Margarita, and she bites people she likes. Everybody in the market’s been bitten except Gleb.',2)
})
// ---- Somebody's lost
jobBeats('lost',async()=>{
 let V=asker();sellers('zoya','oleg','yana','andrei','ilya');let R=bring('rita',14,33,...mk(8.0,-2.9),mka(.3),{move:true}),L=bring('lady',24,31,...mk(13.2,-1.2),mka(.5),{move:true}),K=bring('klava',26,81,...mk(-2.2,1.6),mka(PI),{move:true});R.stare=mka(.3);L.stare=mka(.5);K.stare=mka(PI)
 await chat(V,[[V,'q_lost_1'],[actor,'q_lost_2'],[V,'q_lost_3']]);filmEnd();V.follow=[1.5,.45];let found=null,ask=(p,id,name)=>errand(...beside(p),name,{use:'Ask if he’s hers',r:1.8}).then(async()=>{await chat(p,[[p,id]]);if(p===L){found=true;stage.goals=[]}filmEnd();p.stare=p===L?'me':p.rotation.y})
 let Y=stage.who.yana,[yx,yz]=mk(5.6,-3.1);for(let [p,id,name] of [[K,'q_lost_8','The old lady in blue'],[R,'q_lost_7','The woman by the socks']])ask(p,id,name);errand(yx,yz,'The woman with the bread',{use:'Ask if he’s hers',r:1.8}).then(async()=>{filmStart();Y.stare='me';film.shot=over(Y,.36,1.2);await pause(.3);await say(Y,'q_lost_4');filmEnd()});ask(L,'q_lost_5','The woman at the far end')
 await until(()=>found&&!film);filmStart();V.follow=null;let [lx,lz]=inMk(L);place(V,...mk(lx-.95,lz+.35),mka(1.6));V.stare=L;L.stare=V;mstand(lx-1.6,lz+1.5,2.0);film.shot=bothOf(L,V,{back:2.3});await pause(.8);V.stare='me';await say(V,'q_lost_6',{shot:shotOn(V,-.35,1.1)});await pause(.6);await questDone('Vanya’s mum was lost for eleven minutes. He was very brave about it.')
})
