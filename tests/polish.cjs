// The chapter 72 selection rules and the two-thumb ownership rules, without a browser.
// Run: node tests/polish.cjs. Rendered gameplay still needs tests/later.py and tests/touch.py.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=n=>fs.readFileSync('src/'+n+'.js','utf8');
function element(tag='div'){
 const e={tag,children:[],attributes:{},style:{},className:'',classList:{add(){},remove(){}},hidden:false,disabled:false,textContent:'',
 append(...kids){this.children.push(...kids)},appendChild(k){this.append(k);return k},replaceChildren(...kids){this.children=kids},setAttribute(k,v){this.attributes[k]=v},focus(){this.focused=true},
 querySelector(s){if(s==='button:last-child')return this.children.flatMap(x=>x.children||[]).filter(x=>x.tag==='button').at(-1);if(s==='button')return this.children.flatMap(x=>x.children||[]).find(x=>x.tag==='button');return null},
 click(){if(!this.disabled)this.onclick?.()}
 };
 if(tag==='canvas')e.getContext=()=>new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 return e
}
const fields=Object.fromEntries(['#fd','#label-count','.labels','.evidence-tools','.evidence-detail'].map(k=>[k,element()]));
const panel=element();panel.querySelector=k=>fields[k];let messages=[],timers=[],complete=0,closed=0;
const C=vm.createContext({document:{createElement:element},panel,$:s=>fields[s],modal(){},sound(){},toast:t=>messages.push(t),inScene:f=>f(()=>complete++),soon:(f,ms)=>timers.push([f,ms]),closePanel:()=>closed++,btn(label,fn,cls,parent){const e=element('button');e.textContent=label;e.onclick=fn;e.className=cls;e.dataset={};parent.append(e);return e}});
let a=read('acteight');vm.runInContext(a.slice(a.indexOf('const STICKERS='),a.indexOf('SCENES[72]'))+'\nfalseDates()',C);
const L=fields['.labels'].children,detail=fields['.evidence-detail'],toggle=fields['.evidence-tools'].children[0];
assert.equal(L.length,12);assert.equal(L.filter(x=>x.dataset.ok===1).length,5);
L[0].click();assert.equal(messages.at(-1),'There’s nothing wrong with that one');assert(!L[0].disabled);
toggle.click();assert(fields['.labels'].hidden&&!detail.hidden);
let row=()=>detail.children.at(-1);
row().children[2].click(); // carton 2
assert(detail.children[0].textContent.startsWith('Carton 2'));
row().children[1].click();assert(L[1].disabled);
assert.equal(fields['#label-count'].textContent,'1 of 5 marked');
assert(row().children[1].disabled);
row().children[2].click();row().children[2].click(); // carton 4: older label
assert(detail.children[2].textContent.includes('12.03.2015'));
row().children[1].click();assert(L[3].disabled);
toggle.click();assert(!fields['.labels'].hidden&&detail.hidden);
for(const b of L)if(b.dataset.ok===1)b.click();
assert.equal(L.filter(x=>x.disabled).length,5);assert.equal(fields['#label-count'].textContent,'5 of 5 marked');
assert.equal(timers.length,1);timers[0][0]();assert.equal(complete,1);assert.equal(closed,1);
console.log('Chapter 72: twelve labels, five marked; both inspection modes share state and wrong labels do not count.');
// Run the actual pointer handlers with small substitutes for the DOM canvas and pad.
const canvas=element('canvas'),pad=element(),nub=element();pad.firstElementChild=nub;canvas.setPointerCapture=()=>{};
const events={},docEvents={};const input=vm.createContext({canvas,film:null,filmKey(){},innerWidth:400,stick:{x:0,y:0,on:false},keys:{w:true},yaw:0,pitch:0,dist:Math.hypot,$:()=>pad,addEventListener:(k,f)=>events[k]=f,document:{hidden:false,addEventListener:(k,f)=>docEvents[k]=f}});
let m=read('motion');vm.runInContext(m.slice(m.indexOf('let looking=null,walking=null'),m.indexOf('sayBox.onclick')),input);
const touch=(id,x,y)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:y});
canvas.onpointerdown(touch(1,60,300));canvas.onpointermove(touch(1,60,250));assert(input.stick.on&&input.stick.y<-.9);
canvas.onpointerdown(touch(2,300,200));canvas.onpointerdown(touch(3,310,200));
canvas.onpointermove(touch(3,380,220));assert.equal(input.yaw,0);
canvas.onpointermove(touch(2,320,220));assert(input.yaw>0);
canvas.onpointerup(touch(2,320,220));assert(input.stick.on);
input.document.hidden=true;docEvents.visibilitychange();assert(!input.stick.on&&!input.keys.w);
console.log('Touch: third pointer does not steal look; releasing look leaves movement alone; hiding page releases movement.');
// All content-specific cues must point to existing recorded lines.
const lines=read('lines'),acting=read('acting').match(/const restrainedLines=new Set\(([^\n]+)\)/)[1];
for (const id of vm.runInNewContext(acting)) {assert(lines.includes(id+':['));assert(fs.existsSync('voice/'+id+'.mp3'),id)}
console.log('All explicit acting cue IDs and recordings exist.');
