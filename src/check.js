()=>{
 let check=(v,t)=>{if(!v)throw Error(t)},press=t=>{let button=[...panel.querySelectorAll('button')].find(b=>b.textContent==t);check(button,'Missing button '+t);button.click()}
 let n=0,issues=[]
 filmCancel();closeBell();state=initial();state.roam=true
 for(let v=0;v<66;v++){
 let [x,z,u,w]=P.venues[v];px=x+u*4;pz=z+w*4;indoors=-1
 if(!free(px,pz))issues.push('spawn '+v)
 prompt();check(action,'door '+v);action();check(indoors==v,'entry '+v+' got '+indoors)
 for(let z=3.15;z>=0;z-=.2)check(free(0,z),'route '+v)
 px=0;pz=0;prompt();check(action,'desk '+v)
 pz=4.55;prompt();check(action,'exit '+v)
 }
 for(let [name,x,z] of P.stations)check(!blocked(x,z),'stop '+name)
 let solve=q=>{
  press('Start task')
  let w=activeWork(q);check(w&&w.phase===0,'start work '+q.id)
  check(workStations.length===3,'station count '+q.id)
  for(let st of workStations)check(free(st.x,st.z),'station reachable '+q.id)
  let wrong=workStations.find(s=>s.name!==correctWork(q));px=wrong.x;pz=wrong.z;interact()
  check(w.phase===0,'wrong item rejected '+q.id)
  let right=workStations.find(s=>s.name===correctWork(q));px=right.x;pz=right.z;interact()
  check(w.phase===1,'item collected '+q.id)
  px=0;pz=0;interact()
  if(workMode(q)==='repair'){check(!!mini,'repair '+q.id);for(let j=0;j<2;j++){mini.t=.5;mini.hit()}}
 }
 // The acts that are scenes have tests of their own: chapter1.py, act1.py, act2.py, act3.py, act4.py, act5.py and later.py. That's all of them, so what's left for this is anything that isn't one yet, and the favours.
 let first=chap.findIndex((q,i)=>i&&!SCENES[i+1]);if(first<0)first=100;state=initial();state.intro=4;state.chapter=first;state.decisions=Array(first).fill(0);state.roam=first===100;state.team=[1,2,3];closePanel()
 for(let i=first;i<100;i++){
 let q=current()
 if(finale()){
 for(let step=0;step<3;step++){
 let f=field();check(f.i===step,'field step');indoors=-1;[px,pz]=f.pt;prompt();action();if(!step)press('Let’s go')
 }
 check(!finale(),'return to door')
 }
 enter(q.v);pz=0;interact();solve(q);press(q.choices[i%2]);check(state.chapter==i+1,'chapter '+i);closePanel()
 }
 // And the favours: each one's got somebody to ask, somewhere to stand, a scene, and words that exist
 check(new Set(QUESTS.map(q=>q.was)).size===QUESTS.length,'two favours with one number')
 for(let q of QUESTS){let [x,z,a]=placeOf(q);check(q.beats?.length>0&&LINES['q_'+q.key+'_1']&&[x,z,a].every(Number.isFinite)&&q.title&&q.what&&q.who.length===3,'favour '+q.key);check(Array.from({length:8},(_,i)=>clearAt(x+1.5*Math.sin(i*PI/4),z+1.5*Math.cos(i*PI/4))).filter(Boolean).length>2,'nobody could get near them: '+q.key)}
 let result=[state.chapter,state.done.length,state.visited.length,issues]
 state=initial();go(0);return result
}
