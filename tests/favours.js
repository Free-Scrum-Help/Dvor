// Knows how to do the favours in favours.js and lastfavours.js, for the tests. wrong does each one badly first
(()=>{const nap=s=>new Promise(r=>setTimeout(r,s*1000)),$$=q=>[...panel.querySelectorAll(q)],was=window.cardNow,solve=window.solveIt,CARDS={sofa:'sofa',bones:'domino',beats:'dance',float:'fish',scrape:'board',taste:'taste',bulbs:'bulb',fronts:'drive',screw:'screw',sign:'sign',torchy:'marks',feet:'feet'}
window.cardNow=()=>{if(shade.hidden)return '';if(panel.querySelector('.pairs.two'))return 'keep';for(let k in CARDS)if(panel.querySelector('#'+k))return CARDS[k];return was()}
const DO={
 async sofa(wrong){let T=performance.now(),to=async(i,u,v,ok)=>{let t=performance.now();while(moving_&&!ok(moving_.at,moving_.ends())&&performance.now()-t<9000){moving_.pull(i,[u,v]);await nap(.02)}moving_?.let_();return !!moving_}
  if(wrong)await to(1,5,3.5,()=>performance.now()-T>1500)
  await to(1,.66,.60,(a,E)=>E[1][1]<.72);await to(1,1.9,.60,(a,E)=>E[1][0]>1.5||E[0][1]<1.9);await to(0,.66,.9,(a,E)=>E[0][1]<1.25&&false||E[0][1]<1.7)
  for(let k=0;k<14&&moving_;k++){let E=moving_.ends(),s=E[0][1];if(Math.abs(E[0][1]-E[1][1])<.06)break;await to(1,E[1][0]+.5,.68,(a,e)=>e[1][0]>E[1][0]+.35);if(!moving_)break;await to(0,Math.max(.5,E[0][0]-.1),.68,(a,e)=>e[0][1]<s-.3)}
  await to(1,6.2,.69,(a,E)=>E[1][0]>6);await to(0,5,.69,(a,E)=>E[0][0]>4.5)},
 async domino(wrong){if(wrong){await nap(2.2);if(witness&&!witness.wrong)witness.shout()}let T=0;while(witness&&T<90){if(witness.wrong){if(wrong&&T>4){wrong=false;await nap(2.6);T+=2.6;continue}await nap(.35);witness?.shout()}await nap(.05);T+=.05}},
 async dance(wrong){let T=0,k=-1;if(wrong){while(waltzing&&waltzing.t<waltzing.BAR*2.4)await nap(.02);waltzing?.step()}while(waltzing&&T<80){let b=Math.round(waltzing.t/waltzing.BAR);if(b!==k&&b>1&&Math.abs(waltzing.t-b*waltzing.BAR)<.06){k=b;waltzing.step()}await nap(.012);T+=.012}},
 async fish_(){}}
Object.assign(DO,{
 async fish(wrong){let T=0;if(wrong){await nap(.5);biting_?.pull()}while(biting_&&T<90){if(biting_.under){await nap(.25);biting_?.pull()}await nap(.04);T+=.04}},
 async board(wrong){let T=0;while(scraping&&T<60){let N=scraping.part?[2]:[0,1].filter(i=>!scraping.got[i]);if(scraping.stop||!N.length){await nap(.2);T+=.2;continue}let [a,b,w,h]=NOTICE[N[0]];for(let y=b+12;y<b+h&&scraping&&!scraping.stop&&!scraping.got[N[0]];y+=34){scraping.rub(a+6,y,a+w-6,y);await nap(.06);T+=.06}await nap(.1);T+=.1}}})
Object.assign(DO,{
 async keep(){$$('button')[0].click()},
 async bulb(wrong){if(wrong){hearing.press((hearing.ok+1)%4);await nap(.3);if(!hearing)throw Error('took the wrong feet')}await nap(1.4);hearing.press(hearing.ok)},async feet(wrong){return DO.bulb(wrong)},
 async drive(wrong){if(wrong){fronts_.choose((fronts_.ok+1)%3);if(!fronts_)throw Error('took the wrong shop');await nap(.3)}await nap(.5);fronts_.choose(fronts_.ok)},
 async screw(wrong){let T=0;if(wrong){for(let i=0;i<30;i++)screwing.twist(-.3);if(screwing.part)throw Error('came out the wrong way')}while(screwing&&T<40){if(!screwing.stop)screwing.twist(screwing.part?-.16:.16);await nap(.02);T+=.02}},
 async sign(wrong){let B=$$('button');if(!B[0].disabled)throw Error('nothing signed yet');B[1].click();await nap(.3);B[0].click()},
 async taste(wrong){if(wrong)tasting.taste();await nap(1);for(let [i,[,w]] of TASTE.entries())while(tasting&&tasting.v[i]!==w){tasting.step(i,w-tasting.v[i]);await nap(.1)}tasting.taste()},
 async marks(wrong){if(wrong){torchy_.shine(40,40);torchy_.rub();if(torchy_.found.size)throw Error('found something in the dark')}for(let i=0;i<7&&torchy_;i++){let [,u,v,s]=MARKS[i];torchy_.shine(u+s*78,v);await nap(.35);torchy_.rub();if(torchy_&&!torchy_.found.has(i))throw Error('could not find '+MARKS[i][0]);await nap(.3)}}})
// The two that aren't on a card: turning a camera, and following a noise
// A picture's still a picture when the tests have turned drawing off to save time
let real=null
setInterval(()=>{if(typeof snap_==='function'&&!real&&window.started){real=renderer.render;let S=snap_;window.snap_=(...a)=>{let R=renderer.render;renderer.render=real;try{return S(...a)}finally{renderer.render=R}}}
 if(window.byHand||typeof finder==='undefined')return
 if(finder?.ready){let {now,goal}=finder;for(let i=0;i<3;i++)now[i]+=(goal[i]-now[i])*.12;if(finder.right())finder.take()}
 if(phoning&&!film&&!stage.goals.length){let [x,z]=phoning.at,a=px-archX,b=pz-archZ,W=routeTo(a,b,x,z),q=W.find(([u,v],i)=>i&&Math.hypot(u-a,v-b)>.3)||[x,z];yaw=Math.atan2(q[0]-a,b-q[1]);keys={w:true,shift:true};phoning.walking=1}else if(phoning?.walking){keys={};phoning.walking=0}},60)
window.favourDo=DO
window.solveIt=async(wrong)=>{let k=window.cardNow();if(!DO[k])return solve(wrong);await DO[k](wrong);for(let i=0;i<120&&!shade.hidden;i++)await nap(.1);if(!shade.hidden)throw Error(k+' did not finish');return k}
})()
