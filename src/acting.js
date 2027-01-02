// Acting: who looks at whom, how people listen, and what their faces and hands do about what's being said. Nobody has to be told. It's worked
// out from who's talking, which way they're standing and the words themselves, and a scene that wants something else only has to say so:
//   p.play('wave')          once, now          p.look=[turn,down]   they look where they've been told to, and nowhere else
//   p.face={smile:.8}       until next time    p.calm=true          leave this one alone
const heardLast={who:null,at:-99}
const mentions=(t,...w)=>w.some(q=>q.test(t))
// How a line's meant, from the words in it
function toneOf(text,id=''){
 let t=text.toLowerCase(),n=t.split(/\s+/).length,sad=mentions(t,/\b(sorry|died|dead|funeral|hospital|lonely|crying|cried|frightened|scared|goodbye|empty|never came|can’t sleep|missed|gone)\b/),glad=mentions(t,/\b(thank you|thanks|well done|we won|we did it|i saved it|love|lovely|brilliant|beautiful|happy|goal!|proud|best|finally)\b/,/\b(good lad|good boy|good girl)\b/,/^(yes!|ha\b)/),cross=mentions(t,/\b(shut up|get out|thief|stole|liar|lying|how dare|stop it|let go|leave (him|her|them|me|us)|don’t you dare|put that down|enough)\b/),loud=t.includes('!'),asks=t.trim().endsWith('?')
 return {n,sad,glad:glad&&!sad,cross:cross&&!glad,loud,asks}
}
const BYWORD=[
 [/^(no|nope|never|not (yet|me|today|now|a chance)|nothing|nobody)\b/i,t=>t.n<5?'no':'no2'],
 [/^(yes|yeah|yep|all right|okay|good|fine|deal|right|of course|i know|exactly|done|told you|go on, then|agreed)\b/i,t=>t.n<5?'nod':'nod2'],
 [/\b(don’t know|no idea|who knows|i suppose|maybe|doesn’t matter|whatever|how should i|can’t remember)\b/i,()=>'shrug'],
 [/(^|\s)(ha|haha)\b/i,()=>'laugh'],
 [/^(hello|hi|hey|oi|over here|bye|goodbye|see you|good morning)\b/i,()=>'wave'],
 [/\b(let me think|hm+|i wonder|how did|what if)\b/i,()=>'think']]
const handsFree=p=>!p.arms&&!p.squat&&!p.base&&!p.palms.some(q=>q.children.length)
// These lines have a particular dramatic context; literal keyword matching is misleading.
const restrainedLines=new Set(['c46_3','c46_4','c46_6','c46_12','c82_6','c82_8','c82_9','c82_13','c82_16','c82_17','c82_20','c82_25','c82_26','c82_28','c98_3','c98_5','c98_6','c98_7','c98_9','c98_10','c98_13','c98_14','c98_15'])
function perform(p,id,text){
 if(p.calm||!p.play)return
 if(restrainedLines.has(id)){
  p.face={smile:0,brow:(id==='c98_5'||id==='c98_10')?.28:.08,frown:(id==='c46_3'||id==='c46_6'||id==='c82_20')?.25:.06}
  p.faceTill=clock+1.2+text.length*.07;p.fast=null;return
 }
 let t=toneOf(text,id),gleb=p.who?.startsWith('mytnik')||p.who==='gleb_care',h=[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)
 p.face={smile:t.sad?-.85:t.glad?.9:gleb?.42:t.cross?0:t.asks?.12:.18,brow:t.asks?.65:t.sad?.15:t.loud&&!t.cross?.45:0,frown:t.cross?.9:gleb?.18:t.sad?0:t.loud?.25:0};p.faceTill=clock+1.2+text.length*.07
 p.fast=t.cross||t.loud&&t.n>5?(isHer(p.who)?'fangry':'angry'):h%3===0&&!t.sad&&/misha|pasha|sasha_teen|sasha_kid|busker|tolik|heavy|rival|boy/.test(p.who)?'cool2':null
 let free=handsFree(p);if(t.sad||!free)p.fast=null
 let hit=BYWORD.find(([r])=>r.test(text)),name=hit&&hit[1](t);if(name==='wave'&&(!free||p!==actor&&dist(p.position.x-px,p.position.z-pz)<3.2))name='nod';if(name==='laugh'&&!free)name='nod'
 if(name&&moves.clips[name])if(free||name!=='shrug'&&name!=='think')p.play(name,{head:!free,much:.95})
}
// Somebody they're talking to: whoever they're turned towards, and whoever spoke last
function spokenTo(p,all){
 let best=null,low=9;for(let q of all){if(q===p||!q.visible)continue;let dx=q.position.x-p.position.x,dz=q.position.z-p.position.z,d=dist(dx,dz);if(d>9||d<.2)continue;let off=Math.abs(turnOf(Math.atan2(dx,dz)-p.rotation.y)),s=off*1.1+d*.10-(q===heardLast.before?.7:0)-(q===actor?.25:0);if(off<2.2&&s<low){low=s;best=q}}return best
}
function attend(dt){
 let who=spoken?.who||null;if(who&&!stage.on&&!film&&!rope.on){let d=dist(who.position.x-px,who.position.z-pz);if(d<8)actor.gaze=who}let all=(stage.on||film||rope.on?[actor,...Object.values(stage.who),...(rope.on?Object.values(rope.cast):[])]:[actor]).filter(p=>p?.brow&&p.play)
 if(who&&who!==heardLast.who){heardLast.before=heardLast.who;heardLast.who=who}if(who)heardLast.at=clock
 if(heardLast.line&&heardLast.line!==spoken){ // somebody's just finished. Whoever it was for might nod
  let s=heardLast.line,to=s.who&&spokenTo(s.who,all),h=s.id.length*7+s.text.length;if(to&&!to.calm&&!spoken&&!restrainedLines.has(s.id)&&s.text.length>34&&!s.text.endsWith('?')&&h%2===0&&handsFree(to)&&!to.playing)to.play('nod',{much:.8})}
 heardLast.line=spoken
 for(let p of all){
  if(p.calm||!p.face)continue
  if(p.faceTill&&clock>p.faceTill){p.faceTill=0;p.face={smile:(p.face.smile||0)*.25,brow:0,frown:0}}
  let d=who?dist(p.position.x-who.position.x,p.position.z-who.position.z):9
  if(p.look)p.gaze=null
  else if(who&&p!==who&&d<10)p.gaze=who
  else if(who)p.gaze=spokenTo(p,all)
  else if(clock-heardLast.at>2.6)p.gaze=p===actor?nearby(all):p.stare==='me'&&dist(p.position.x-px,p.position.z-pz)<8?actor:p.stare?.position?p.stare:null
  p.hears=who&&p!==who&&d<7&&!p.path&&!p.arms&&!p.squat?1:0
 }
}
// Walking about, you look at somebody when they're close and in front of you
function nearby(all){
 let best=null,low=4.2;for(let q of [...all,...waiting.map(w=>w.p),...residents.map(w=>w.p),...walkers.map(w=>w.g)]){if(q===actor||!q.visible)continue;let dx=q.position.x-px,dz=q.position.z-pz,d=dist(dx,dz);if(d<low&&Math.abs(turnOf(Math.atan2(dx,dz)-actor.rotation.y))<1.1){low=d;best=q}}return best
}
// Turning round on the spot is done with your feet
function shuffle(p,dt){
 let a=turnOf(p.rotation.y-(p.faced??p.rotation.y)),w=dt>0?Math.min(.62,Math.max(0,Math.abs(a)/dt-.35)*.30):0;p.faced=p.rotation.y;p.turning=(p.turning||0)+(w-(p.turning||0))*(1-Math.exp(-dt*(w>(p.turning||0)?14:5)));if(p.turning<.02)p.turning=0;return [Math.abs(a)*1.35,p.turning]
}
// What your hands do when you press the button: knock on it, or reach out for it
function reachFor(use){let u=typeof use==='function'?use():use;if(!actor?.play||actor.arms||actor.base||film)return;if(/knock|bang/i.test(u))rap(0);else if(/^(pick|take|give|hand|put|leave|fetch|borrow|open|get|have a look|collect|hang|drop|post|pull|push|switch|turn)/i.test(u))actor.play('take',{upper:true,rate:1.35})}
const KNUCKLES=[[-.10,-.30,.92,.05,.80,.55],null],KNOCKED=[[-.10,-.22,.95,.06,.42,.90],null]
function rap(v=1){if(v)sound('knock',v);if(!actor||actor.base||actor.arms&&![KNUCKLES,KNOCKED].includes(actor.arms))return;let n=rap.n=(rap.n||0)+1;actor.arms=KNOCKED;soon(()=>{if(rap.n===n&&actor.arms===KNOCKED)actor.arms=KNUCKLES},150);soon(()=>{if(rap.n===n&&actor.arms===KNUCKLES)actor.arms=null},900)}
