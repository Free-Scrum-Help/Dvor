// Whole-city pedestrian routing from the supplied map. Snap nearby way
// junctions only when the connecting ground is actually walkable.
let navNodes=[],navCells=new Map(),navReady=false
const navCell=16
function navBucket(x,z){return Math.floor(x/navCell)*100000+Math.floor(z/navCell)}
function clearSegment(x,z,u,v){
 let d=dist(u-x,v-z),n=Math.max(1,Math.ceil(d/2))
 for(let i=0;i<=n;i++){let t=i/n;if(blocked(x+(u-x)*t,z+(v-z)*t)||yardSolid(x+(u-x)*t,z+(v-z)*t))return false}
 return true
}
function navNearby(x,z,r){
 let out=[]
 for(let i=Math.floor((x-r)/navCell);i<=Math.floor((x+r)/navCell);i++)for(let j=Math.floor((z-r)/navCell);j<=Math.floor((z+r)/navCell);j++)
 for(let k of navCells.get(i*100000+j)||[]){let n=navNodes[k],d=dist(n.x-x,n.z-z);if(d<=r)out.push([k,d])}
 return out
}
function buildNavigation(){
 if(navReady)return;navReady=true
 const exact=new Map()
 function node(x,z){
 let key=Math.round(x*2)+','+Math.round(z*2)
 if(exact.has(key))return exact.get(key)
 let id=navNodes.length;navNodes.push({x,z,edges:[]});exact.set(key,id)
 let k=navBucket(x,z);if(!navCells.has(k))navCells.set(k,[]);navCells.get(k).push(id);return id
 }
 function edge(a,b){
 if(a===b)return
 let x=navNodes[a],z=navNodes[b],d=dist(x.x-z.x,x.z-z.z)
 if(!x.edges.some(e=>e[0]===b)){x.edges.push([b,d]);z.edges.push([a,d])}
 }
 for(let [k,w,p] of worldRows){if(k!=='p'&&k!=='r')continue
 for(let i=1;i<p.length;i++){
 let [a,b]=p[i-1],[c,d]=p[i],length=dist(c-a,d-b),steps=Math.max(1,Math.ceil(length/10)),prior=-1
 for(let j=0;j<=steps;j++){
 let x=a+(c-a)*j/steps,z=b+(d-b)*j/steps
 if(blocked(x,z)){prior=-1;continue}
 let id=node(x,z)
 if(prior>=0&&clearSegment(navNodes[prior].x,navNodes[prior].z,x,z))edge(prior,id)
 prior=id
 }
 }
 }
 for(let i=0;i<navNodes.length;i++){
 let n=navNodes[i]
 for(let [j] of navNearby(n.x,n.z,6.25))if(j>i&&clearSegment(n.x,n.z,navNodes[j].x,navNodes[j].z))edge(i,j)
 }
}
function globalRoute(x,z,u,v){
 if(indoors>=0)return null
 if(!navReady)buildNavigation()
 const start=navNearby(x,z,65).sort((a,b)=>a[1]-b[1]).filter(([i])=>clearSegment(x,z,navNodes[i].x,navNodes[i].z)).slice(0,4)
 const ends=navNearby(u,v,65).sort((a,b)=>a[1]-b[1]).filter(([i])=>clearSegment(navNodes[i].x,navNodes[i].z,u,v)).slice(0,5)
 if(!start.length||!ends.length)return null
 let targets=new Map(ends),score=new Map(),from=new Map(),heap=[],found=-1
 const heuristic=i=>dist(navNodes[i].x-u,navNodes[i].z-v)
 function push(a){
 let i=heap.length;heap.push(a)
 while(i>0){let j=(i-1)>>1;if(heap[j][0]<=a[0])break;heap[i]=heap[j];i=j}heap[i]=a
 }
 function pop(){
 let a=heap[0],b=heap.pop()
 if(heap.length){let i=0
 while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=b[0])break;heap[i]=heap[j];i=j}heap[i]=b}
 return a
 }
 for(let [i,d] of start){score.set(i,d);push([d+heuristic(i),i,d]);from.set(i,-1)}
 let count=0
 while(heap.length&&count++<90000){
 let [f,i,g]=pop();if(g!==score.get(i))continue
 if(targets.has(i)){found=i;break}
 for(let [j,w] of navNodes[i].edges){let ng=g+w;if(ng<(score.get(j)??Infinity)){score.set(j,ng);from.set(j,i);push([ng+heuristic(j),j,ng])}}
 }
 if(found<0)return null
 let path=[[u,v]]
 for(let k=found;k!==-1;k=from.get(k))path.push([navNodes[k].x,navNodes[k].z])
 path.push([x,z]);path.reverse();return path
}
