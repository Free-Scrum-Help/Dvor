// A game of football you play, four a side with a keeper each, on one of the real pitches. You're always attacking up the screen.
// `calm` is how many seconds the keepers can't be beaten for, so that a final isn't over before it's started
//   let r=await kickOff({court:0,us:[['misha',2,11,'Misha'],…],them:[…],ours:['pasha',7,15,'Pasha'],theirs:[…],name:'Ranitsa',secs:90})   → {us,them}
// Run into the ball to take it, and E does whatever makes sense: shoot, pass, tackle, or shout for it.
let game=null
const GOALV=11.5,SIDEU=7.3,POSTS=2.62
function kickOff({court=0,us,them,ours,theirs,name='Them',secs=90,from=90,to=0,golden=false,calm=0,level=1,score=[0,0],kit='',shouts=true,ice=false}){
 let c=typeof court==='object'?court:courtViews[court],X=c.x-archX,Z=c.z-archZ;endGame();stage.far=9.6;yaw=0;pitch=.60;document.body.classList.add('timed','playing')
 let G=game={c,X,Z,t:0,secs,from,to,golden,calm,name,level,us:score[0],them:score[1],state:'wait',until:clock+1.4,ball:{u:0,v:0,y:.15,a:0,b:0,c:0,owner:null,last:null,free:0},men:[],first:null,quiet:0,shouts,ice,posts:ice?1.45:POSTS}
 if(ice){G.view=group(stage.g);let k=shape(G.view,cylinderS,paintOn('#101214',.5),0,-.085,0,.115,.045,.115);k.castShadow=true}else{G.view=makeBall(stage.g);G.view.scale.setScalar(.56)}G.view.blob=shadow(stage.g,0,0,.2)
 let ring=(col,r=.36)=>{let m=new T.Mesh(new T.RingGeometry(r-.05,r,30),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-PI/2;stage.g.add(m);return m}
 let man=(q,o)=>{let p=bring(q[0],q[1],q[2],X+o.home[0],Z+o.home[1],o.us?PI:0,{kit:q[4]??(o.us?kit:''),move:true});p.played=true;if(ice)kitted(p,{helmet:o.us?'#1f4f9a':'#9a2a26',pads:!!o.keep});let m={p,call:q[3],cool:0,dig:0,think:0,du:0,dv:0,pace:0,speed:(ice?1.34:1)*(q[5]||(o.us?2.8:2.9+.14*level)),...o,u:o.home[0],v:o.home[1]};if(o.us)m.ring=ring(0x58b4ff);G.men.push(m);return m}
 G.me={me:true,us:true,home:[0,2.2],u:0,v:2.2,cool:0,dig:0};G.me.ring=ring(0xffb53a,.42);G.men.push(G.me)
 us.forEach((q,i)=>man(q,{us:true,home:[[-4,-.2],[4,1.0],[0,6]][i]}));them.forEach((q,i)=>man(q,{us:false,home:[[0,-2.6],[-3.9,-4.2],[3.9,-5.2]][i]}))
 let K=man(ours,{us:true,keep:true,home:[0,10.7]});if(ours[0]==='pasha')gloved(K.p);man(theirs,{us:false,keep:true,home:[0,-10.7]});lineUp(true)
 return new Promise(done=>G.done=done)
}
function endGame(){
 if(!game)return;let G=game;game=null;for(let m of G.men){if(m.ring)m.ring.parent?.remove(m.ring);if(m.p){m.p.played=false;m.p.arms=G.ice?STICK:null}}G.view.parent?.remove(G.view);G.view.blob.parent?.remove(G.view.blob);stage.far=0;document.body.classList.remove('timed','playing')
}
function lineUp(mine){
 let G=game,B=G.ball;for(let m of G.men){if(!m.me){m.u=m.home[0];m.v=m.home[1];m.p.rotation.y=m.us?PI:0}m.cool=m.dig=0}
 Object.assign(B,{u:0,v:0,y:.15,a:0,b:0,c:0,owner:null,last:null,free:0});let first=mine?G.me:G.men.find(m=>!m.us&&!m.keep);px=G.c.x+(mine?0:-1.6);pz=G.c.z+(mine?.75:3);velocityX=velocityZ=0;actor.rotation.y=PI;if(!mine){first.u=0;first.v=-.7}G.state='wait';G.until=clock+1.1;G.first=first
}
// When it's the next goal that wins and you've left them to it, the others lose heart
const standingOff=()=>game.golden&&game.t>game.calm&&game.t-(game.me.touched||0)>12
const gapOf=(a,b)=>dist(a.u-b.u,a.v-b.v)
// Is there anybody from the other side in the way of a pass from here to there?
function openLane(a,b,G){let du=b.u-a.u,dv=b.v-a.v,l=dist(du,dv)||1;return !G.men.some(m=>{if(m.us===a.us||m===a)return false;let k=((m.u-a.u)*du+(m.v-a.v)*dv)/l;return k>.5&&k<l+.3&&Math.abs((m.u-a.u)*dv-(m.v-a.v)*du)/l<.85})}
function strike(m,u,v,speed,lift=0){
 let G=game,B=G.ball,du=u-B.u,dv=v-B.v,l=dist(du,dv)||1;B.owner=null;B.last=m;B.free=clock+.38;B.a=du/l*speed;B.b=dv/l*speed;B.c=lift;m.cool=clock+.38;soundBurst('kick',.11)
}
const passTo=(m,to)=>{let d=gapOf(m,to);strike(m,to.u+(to.du||0)*.35,to.v+(to.dv||0)*.35-(to.us?.5:-.5),Math.min(13,4.4+d*1.02))}
// Where you're aiming if you shoot from here: wherever you're facing, kept inside the posts
function myShot(){
 let G=game,B=G.ball,a=actor.rotation.y,s=Math.sin(a),c=Math.cos(a),far=B.v+GOALV;if(c>-.35||far>12.5)return null;let u=B.u+s/-c*far;return Math.abs(u)<6.5?Math.max(.32-G.posts,Math.min(G.posts-.32,u)):null
}
function myPass(){
 let G=game,a=actor.rotation.y,s=Math.sin(a),c=Math.cos(a),best=null,top=.55;for(let m of G.men){if(!m.us||m.me||m.keep)continue;let d=gapOf(G.me,m);if(d<1.2)continue;let k=((m.u-G.me.u)*s+(m.v-G.me.v)*c)/d+(openLane(G.me,m,G)?.12:0);if(k>top){top=k;best=m}}return best
}
function gamePrompt(){
 let G=game,B=G.ball,o=B.owner;if(G.state!=='play')return ['',null];let M=G.me
 if(o===M){let u=myShot();if(u!==null)return ['E · Shoot',()=>{strike(M,u,-GOALV-.6,13.6,1.7)}];let m=myPass();if(m)return ['E · Pass to '+m.call,()=>passTo(M,m)];return [G.ice?'E · Hit it':'E · Kick it',()=>strike(M,B.u+Math.sin(actor.rotation.y)*8,B.v+Math.cos(actor.rotation.y)*8,G.ice?11:9.5,1)]}
 if(o&&!o.us){if(gapOf(o,M)<1.55&&!o.keep)return ['E · Tackle',()=>{if(M.cool>clock)return;if(Math.random()<.8)winBall(M);else M.cool=clock+.45;sound('drop',.35)}];return ['',null]}
 if(o&&o.us&&!o.keep)return ['E · Shout for it',()=>{o.wants=true;o.think=0}]
 return ['',null]
}
function winBall(m){let B=game.ball,o=B.owner;if(o){o.cool=clock+.75;o.dig=0}B.owner=m;B.a=B.b=B.c=0;if(m.me)m.touched=game.t;B.y=.13;m.dig=0;m.got=clock;m.think=clock+.25+Math.random()*.35}
function gameFrame(dt){
 let G=game,B=G.ball,M=G.me;if(film)return
 px=Math.max(G.c.x-7.7,Math.min(G.c.x+7.7,px));pz=Math.max(G.c.z-12.1,Math.min(G.c.z+12.1,pz));let was=[M.u,M.v];M.u=px-G.c.x;M.v=pz-G.c.z;M.du=(M.u-was[0])/dt;M.dv=(M.v-was[1])/dt
 if(!looking&&!keys.q&&!keys.c)yaw+=Math.atan2(Math.sin(-yaw),Math.cos(-yaw))*(1-Math.exp(-2.2*dt))
 if(G.state==='wait'){if(clock>G.until){G.state='play';sound('whistle',.5)}else{px=Math.max(px,G.c.x-7);for(let m of G.men)if(m.p)idleAt(m,dt)}}
 else if(G.state==='goal'){for(let m of G.men)if(m.p){let won=m.us===G.ours;m.p.arms=won?[[-.35,.85,.25,-.1,.95,.15],[.35,.85,.25,.1,.95,.15]]:G.ice?STICK:null;idleAt(m,dt)}ballMoves(dt);if(clock>G.until){for(let m of G.men)if(m.p)m.p.arms=G.ice?STICK:null;if(G.golden||G.over)return fullTime();lineUp(!G.ours)}}
 else if(G.state==='play'){G.t+=dt;for(let m of G.men)if(m.p)playMan(m,dt);tussle(dt);ballMoves(dt);if(G.t>=G.secs&&!G.golden){sound('whistle',.6);G.over=true;G.state='end';G.until=clock+1.6}}
 else if(G.state==='end'){for(let m of G.men)if(m.p)idleAt(m,dt);ballMoves(dt);if(clock>G.until)return fullTime()}
 if(G.ice)stageRoom?.g.tell?.(G.us,G.them,G.golden?'0:00':leftOf(G))
 if(game!==G)return
 let o=B.owner;if(o){let a=o.me?actor.rotation.y:o.p.rotation.y,far=G.ice?.84:.46,off=G.ice?.50:0,x=o.u+Math.sin(a)*far-Math.cos(a)*off,z=o.v+Math.cos(a)*far+Math.sin(a)*off,k=1-Math.exp(-16*dt),pu=B.u,pv_=B.v;B.u+=(x-B.u)*k;B.v+=(z-B.v)*k;if(G.ice){B.u=Math.max(-SIDEU-.3,Math.min(SIDEU+.3,B.u));B.v=Math.max(-12.4,Math.min(12.4,B.v))}B.y=.13;rollBall(B.u-pu,B.v-pv_)}
 let y=floorAt(G.c.x+B.u,G.c.z+B.v);G.view.position.set(G.c.x+B.u,y+Math.max(.125,B.y),G.c.z+B.v);G.view.blob.position.set(G.c.x+B.u,y+.012,G.c.z+B.v);for(let m of G.men)if(m.ring){let x=G.c.x+m.u,z=G.c.z+m.v;m.ring.position.set(x,floorAt(x,z)+.025,z)}
}
function rollBall(du,dv){let V=game.view;if(game.ice)return;let l=dist(du,dv);if(l>1e-5)V.rotateOnWorldAxis(new T.Vector3(dv/l,0,-du/l),l/.125)}
function idleAt(m,dt){let p=m.p;p.position.x=G_(m.u);p.position.z=game.c.z+m.v;p.moving=p.gone=0;p.stare=null;turnTo(p,Math.atan2(game.ball.u-m.u,game.ball.v-m.v),dt,5)}
const G_=u=>game.c.x+u
function fullTime(){let G=game,r={us:G.us,them:G.them,won:G.us>G.them};endGame();G.done(r)}
function scored(us){
 let G=game;G.ours=us;us?G.us++:G.them++;G.state='goal';G.until=clock+2.3;signal(us?780:300,.18);if(G.t>G.secs-4&&!G.golden)G.over=true
 if(us&&G.shouts){let m=G.men.find(m=>m.p===stage.who.misha);if(m)after(.4).then(()=>shout(m.p,'f_2',3))}
}
function ballMoves(dt){
 let G=game,B=G.ball;if(B.owner)return
 for(let n=Math.max(1,Math.ceil(dt/.02)),i=0;i<n;i++){
  let d=dt/n;rollBall(B.a*d,B.b*d);B.u+=B.a*d;B.v+=B.b*d;B.c-=9.8*d;B.y+=B.c*d;if(B.y<.125){B.y=.125;B.c=B.c<-1.2?-B.c*.45:0}let k=Math.exp(-(B.y>.2?.15:G.ice?.30:.62)*d),l=dist(B.a,B.b),s=Math.max(0,l*k-(B.y>.2?0:G.ice?.16:.55)*d);if(l){B.a*=s/l;B.b*=s/l}
  if(Math.abs(B.u)>SIDEU+.3){B.u=Math.sign(B.u)*(SIDEU+.3);B.a*=-.6}
  if(Math.abs(B.v)>GOALV){let inGoal=Math.abs(B.u)<G.posts&&B.y<(G.ice?1.2:2);if(G.state==='play'&&inGoal){if(G.t<G.calm){let k=G.men.find(m=>m.keep&&m.us===B.v>0);B.v=Math.sign(B.v)*(GOALV-.7);winBall(k);k.think=clock+.95;k.u=Math.max(-.8*G.posts,Math.min(.8*G.posts,B.u));break}scored(B.v<0)}
   if(inGoal&&Math.abs(B.v)>GOALV+.95){B.v=Math.sign(B.v)*(GOALV+.95);B.a*=.3;B.b*=-.15}else if(!inGoal){B.v=Math.sign(B.v)*GOALV;B.b*=-.55}}
  // Somebody gets to it
  if(G.state!=='play')continue;let fast=dist(B.a,B.b);for(let m of G.men){if(m.cool>clock||m===B.last&&B.free>clock)continue;let du=Math.abs(m.u-B.u),dv=Math.abs(m.v-B.v),reach_=G.ice?.28:0,near=m.keep?du<(G.t<G.calm?1.5:fast>7?.92:.75)*(G.ice?.66:1)&&dv<.55:dist(du,dv)<(m.me?.78:.62)+reach_;if(!near||B.y>(m.keep?1.9:1)||!m.keep&&!m.me&&fast>10.5)continue
   if(m.keep&&fast>6){if(G.t>G.calm&&Math.random()<(m.us&&standingOff()?.9:.16+.09*(du>.6))){m.cool=clock+.5;continue}if(!G.ice)m.p.arms=[[-.4,.35,.85,-.05,.6,.8],[.4,.35,.85,.05,.6,.8]];if(m.us&&clock>G.quiet&&G.shouts){G.quiet=clock+9}}winBall(m);if(m.keep)m.think=clock+.95;break}
  if(B.owner)break
 }
}
// Two people after the same ball: stay close enough for long enough and it's yours
function tussle(dt){
 let G=game,o=G.ball.owner;if(!o||o.keep)return;for(let m of G.men){if(m.us===o.us||m.keep||m.cool>clock)continue;if(gapOf(m,o)<(G.ice?1.05:.86)){m.dig+=dt;let long=m.me?.5:o.me?1.0-.14*G.level:o.us?.5:standingOff()?9:1.9+.4*G.level;if(m.dig>long&&clock>o.got+.5){winBall(m);return}}else m.dig=Math.max(0,m.dig-dt*2)}
}
function runTo(m,u,v,speed,dt){
 if(m.us&&standingOff())speed*=.72;let p=m.p,du=u-m.u,dv=v-m.v,d=dist(du,dv),n=Math.min(d,speed*dt);m.pace+=((d>.12?speed:0)-m.pace)*(1-Math.exp(-7*dt));n=Math.min(d,m.pace*dt);if(d>.02){m.du=du/d*m.pace;m.dv=dv/d*m.pace;m.u+=du/d*n;m.v+=dv/d*n;if(d>.15)turnTo(p,Math.atan2(du,dv),dt,10)}else m.du=m.dv=0
 // Nobody stands inside anybody else
 for(let q of game.men)if(q!==m){let a=m.u-q.u,b=m.v-q.v,l=dist(a,b);if(l<.5&&l>.01){m.u+=a/l*(.5-l)*.5;m.v+=b/l*(.5-l)*.5}}
 m.u=Math.max(-SIDEU,Math.min(SIDEU,m.u));m.v=Math.max(-11.9,Math.min(11.9,m.v));let run=Math.max(0,Math.min(1,(m.pace-1.7)/1.1));p.stare=null;p.tread+=(game.ice?.42:1)*m.pace*dt/(p.scale.x*p.gaitLength(run))*TAU;p.moving=Math.min(1,m.pace/1.2);p.gone=run;p.position.x=game.c.x+m.u;p.position.z=game.c.z+m.v
}
function playMan(m,dt){
 let G=game,B=G.ball,o=B.owner,s=m.us?-1:1,goalV=s*GOALV // the way this side's going
 if(m.keep){
  if(!G.ice&&m.p.arms&&o!==m&&m.cool<clock)m.p.arms=null
  if(o===m){holdAt(m,0,dt);if(clock>m.think){if(!G.ice)m.p.arms=null;let to=G.men.filter(q=>q.us===m.us&&!q.keep).sort((a,b)=>spaceOf(b,G)+(b.me?1.2:0)-spaceOf(a,G)-(a.me?1.2:0))[0];passTo(m,to)}return}
  let side_=.8*G.posts,want=Math.max(-side_,Math.min(side_,B.u*(G.ice?.3:.45)+(dist(B.a,B.b)>6&&B.b*-s>0?(B.u+B.a*Math.min(.5,(m.v-B.v)/(B.b||1)))*.55:0))),step_=Math.sign(want-m.u)*Math.min(Math.abs(want-m.u),(G.t<G.calm?4.5:m.us?2.5:2.15+.15*G.level)*dt);m.u+=step_;m.v=m.home[1];m.p.tread+=Math.abs(step_)*5;m.p.moving=Math.abs(step_)>.004?.35:0;m.p.gone=0;m.p.position.x=G.c.x+m.u;m.p.position.z=G.c.z+m.v;m.p.stare=null;turnTo(m.p,Math.atan2(B.u-m.u,B.v-m.v),dt,7);return
 }
 if(o===m){
  let far=Math.abs(goalV-m.v),near=G.men.filter(q=>q.us!==m.us&&!q.keep).map(q=>[gapOf(q,m),q]).sort((a,b)=>a[0]-b[0])[0]
  if(clock>m.think){
   m.think=clock+.28;let give=null
   if(m.us&&standingOff()&&near[0]<4)return passTo(m,near[1])
   if(m.us&&(m.wants||near[0]<1.5&&Math.random()<.5)){let me=G.me;if(m.wants||openLane(m,me,G)&&gapOf(m,me)>1.5&&me.v<m.v+4)give=me;m.wants=false}
   if(!give&&near[0]<(m.us?1.35:1.7)&&Math.random()<(m.us?.42:.55))give=G.men.filter(q=>q.us===m.us&&!q.keep&&q!==m&&gapOf(q,m)>1.6&&openLane(m,q,G)).sort((a,b)=>s*(b.v-a.v))[0]
   if(give)return passTo(m,give)
   if(far<(m.us?5.6:8.6)&&Math.abs(m.u)<5.2&&Math.random()<(standingOff()?m.us?0:.85:far<4?.75:m.us?.22:.42)){let miss=m.us?1.5:1.55-.25*G.level,side=m.us?(Math.random()<.5?-1:1):(G.men.find(k=>k.keep&&k.us!==m.us).u>0?-1:1),aim=(G.posts/POSTS)*(side*(m.us?1.1+Math.random():1.5+Math.random()*.9)+(Math.random()-.5)*miss);m.shots=(m.shots||0)+1;return strike(m,aim,goalV+s*.6,11.2+.5*G.level,1.5)}
  }
  let u=m.u*.55,v=goalV-s*2.5;if(near[0]<2.3&&s*(near[1].v-m.v)>-.3)u+=(m.u>near[1].u?1:-1)*2.6;let d=dist(u-m.u,v-m.v)||1;return runTo(m,m.u+(u-m.u)/d*2,m.v+(v-m.v)/d*2,m.speed*(m.us?.86:.95),dt)
 }
 let mates=G.men.filter(q=>q.us===m.us&&!q.keep&&!q.me),ahead={u:B.u+B.a*.38,v:B.v+B.b*.38},ball=o&&o.us===m.us
 if(!ball){
  let first=mates.slice().sort((a,b)=>dist(a.u-ahead.u,a.v-ahead.v)-dist(b.u-ahead.u,b.v-ahead.v))[0]
  if(first===m&&!(m.us&&!o&&gapOf(G.me,{u:ahead.u,v:ahead.v})<gapOf(m,{u:ahead.u,v:ahead.v})*.8))return runTo(m,ahead.u,ahead.v-(o?s*.25:0),m.speed*(o?m.us?.9:1:1),dt)
  if(o){let marks=G.men.filter(q=>q.us!==m.us&&!q.keep&&q!==o),mine=marks.sort((a,b)=>gapOf(a,m)-gapOf(b,m))[0];if(mine)return runTo(m,mine.u*.8+m.home[0]*.2,(mine.v*.7+-goalV*.3),m.speed*.8,dt)}
 }
 let push=ball?s*3.2:-s*.6;runTo(m,m.home[0]+B.u*.18,Math.max(-9.3,Math.min(9.3,m.home[1]*.55+B.v*.55+push)),m.speed*.78,dt)
}
function holdAt(m,_,dt){let p=m.p;p.moving=p.gone=0;p.position.x=game.c.x+m.u;p.position.z=game.c.z+m.v;turnTo(p,m.us?PI:0,dt,5)}
function spaceOf(m,G){return Math.min(...G.men.filter(q=>q.us!==m.us).map(q=>gapOf(q,m)))}
// What it says at the top: the score, and how long there is
const leftOf=G=>{let s=Math.max(0,G.from+(G.to-G.from)*Math.min(1,G.t/G.secs));return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')}
const scoreBoard=(a='The yard')=>()=>{let G=game;if(!G)return '';return '<small>'+a+' v '+G.name+'</small><b>'+G.us+' : '+G.them+'</b><small>'+(G.golden?'Next goal wins':leftOf(G))+'</small>'}
