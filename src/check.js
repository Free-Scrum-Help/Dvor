()=>{
 let check=(v,t)=>{if(!v)throw Error(t)},press=t=>{let button=[...panel.querySelectorAll('button')].find(b=>b.textContent==t);check(button,'Missing button '+t);button.click()}
 let n=0,issues=[]
 state=initial();state.roam=true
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
 let k=indoors%6,id=Number(q.id.slice(1))
 if(q.puzzle)press(q.puzzle.answer)
 else if(k==0)press(['Window','Hallway','Drawer','Cupboard','Coat pocket','Kitchen table'][(id*7+2)%6])
 else if(k==1||k==3){for(let j=0;j<4;j++)press($('#slip').textContent.split(' · ')[0])}
 else if(k==2||k==5){for(let j=0;j<2;j++){mini.t=.5;mini.hit()}}
 else {let sum=6+id%9;for(let j=6;j>=1;j--){if(sum>=j){press('+'+j);sum-=j}}}
 }
 for(let path of [1,3]){
 state=initial();closePanel();indoors=-1;px=archX-3;pz=archZ;interact();press('Since when?')
 press(path===1?'Call Anya over':'Ask for the caretaker')
 if(path===3)press('Go find him')
 if(path===1){px=archX-10;pz=archZ+1;interact();press('I’ll ring. Stay with me.');px=archX-1.5;pz=archZ+2.72;interact();press('Walk home with Anya')}
 else{px=archX+10;pz=archZ+1;interact();press('Walk home together')}
 check(state.buddy===path&&state.intro===4,'escort')
 enter(0);pz=0;interact();press(current().choices[0]);check(state.chapter===1,'opening')
 }
 for(let i=1;i<100;i++){
 let q=current()
 if(finale()){
 for(let step=0;step<3;step++){
 let f=field();check(f.i===step,'field step');indoors=-1;[px,pz]=f.pt;prompt();action();if(!step)press('Let’s go')
 }
 check(!finale(),'return to door')
 }
 enter(q.v);pz=0;interact();solve(q);press(q.choices[i%2]);check(state.chapter==i+1,'chapter '+i);closePanel()
 }
 for(let i=0;i<100;i++){
 let q=extra[i];trackJob(i);enter(q.start);pz=0;interact()
 check(panel.textContent.includes('Accept and travel'),'side '+i)
 state.stage=1;parkJob();trackJob(i);check(state.stage===1,'resume');enter(q.v);pz=0;interact();solve(q)
 check(state.done.includes(i),'side completion '+i);closePanel()
 }
 let result=[state.chapter,state.done.length,state.visited.length,issues]
 state=initial();go(0);return result
}
