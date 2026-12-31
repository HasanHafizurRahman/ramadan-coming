// Check the continuous approach and the moving contact points, including
// between video frames so a bad interpolation cannot be hidden by a cut.
import assert from 'node:assert/strict';
import {view,uniforms,shots,stageTime,cutIn,runTime} from '../dist/view.mjs';
import {pose} from '../dist/rig.mjs';
import {phaseForFilm} from '../dist/chapters.mjs';
import {visits} from '../dist/visits.mjs';
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
function actor(sec){
 const joints=[],q=pose(sec,sec,joints);
 const wrist=(slot,name)=>joints.find(([s,key])=>s===slot&&key===name)?.[2];
 function transform(slot,part,xyz){
  const off=12*(slot*16+part);
  return [0,4,8].map(k=>xyz.reduce((s,x,i)=>s+q[off+k+i]*x,q[off+k+3]));
 }
 function body(slot,bone,x,y,z){
  const off=768+slot*16,[u,v,w,scale,az]=q.slice(off,off+5);
  const a=Math.cos(az),b=Math.sin(az);
  return transform(slot,bone,[u+scale*(x*a-y*b),v+scale*(x*b+y*a),w+scale*z]);
 }
 return {wrist,body,cup:()=>transform(0,15,[-9.798,5.198,1.85])};
}
assert.equal(runTime,93);
assert.equal(shots[0][1]-cutIn,32);
const bearingLoss=view(28.16)[0]-view(33.87)[0];
assert(bearingLoss>0&&bearingLoss<20);
let maxTurn=0;
for(let f=24*27;f<24*34.75;f++){
 const delta=view(f/24)[0]-view((f+1)/24)[0];
 assert(delta>=0,'azimuth reversal on approach to the boat');
 maxTurn=Math.max(maxTurn,delta*24);
}
assert(maxTurn<10);
const project=(t,p)=>{
 const m=uniforms(t,16/9);
 const dot=k=>p.reduce((v,x,j)=>v+(x-m[j])*m[k+j],0);
 return [.5+dot(8)*m[16]/dot(4),.5-dot(12)*m[17]/dot(4)];
};
for(let f=24*30;f<24*31.5;f++){
 const r=actor(f/24);
 assert(r.wrist(0,'left')&&r.wrist(1,'left')&&r.wrist(2,'left')&&r.wrist(3,'left'),'overlap lost during rooftop transit');
}
for(let f=32.5*24;f<=34.5*24;f++){
 const t=f/24,r=actor(t),m=uniforms(t,16/9);
 const a=project(t,r.wrist(0,'left'));
 const b=project(t,r.wrist(3,'left').map((v,i)=>v+(i<2?m[22+i]:0)));
 assert(b[0]>.05&&a[0]<.95&&a[0]-b[0]>.34,'shore and boat exchange sides');
 assert(a[1]>.07&&b[1]>.07&&a[1]<.92&&b[1]<.92);
}
let planted=0,air=0,impact=0;
const last=new Map();
for(let f=68*48;f<74*48;f++){
 const t=f/48,r=actor(t);
 for(const who of [0,1]){
  if(who===1&&t<70.9)continue;
  const floor=who?.922:.8885;
  for(const side of ['foot1','foot-1']){
   const p=r.wrist(who,side),k=who+side;
   assert(p[2]>=floor-1e-6,'ankle below landing at '+t);
   if(p[2]>floor+.000001){
    last.delete(k);
    if(!who&&t>=70.11&&t<71.27&&p[2]>floor+.078)air++;
   }else{
    if(last.has(k)){
     assert(dist(last.get(k),p)<.000005,'foot slid at '+t);planted++;
    }
    last.set(k,p);
   }
  }
 }
 if(t>71.47&&t<72.46){
  const head=i=>r.body(i,2,.045,0,1.57);
  assert(dist(head(1),head(0))>.269,'heads overlap');
  const contact=r.body(0,1,-.098,.217,1.169);
  assert(dist(contact,r.wrist(1,'right'))<.028,'supporting hand separated from shoulder blade');
  impact++;
 }
}
assert(air>13&&planted>360&&impact>42);
const height=t=>actor(t).body(1,1,0,0,.8)[2];
assert(height(71.39)<height(71.05)-.105&&height(71.39)<height(73.1)-.145,'knees must yield on impact');
for(const sec of [70.512,70.769,71.02,71.246]){
 const r=actor(sec);
 assert(Math.min(...[1,-1].map(j=>r.wrist(0,'foot'+j)[2]))<.888501);
}
const final=shots.at(-2),start=shots.find(([a])=>a===76.5)[0];
assert.equal(final[0]-start,3.75);
assert.equal(final[1]-final[0],6.25);
assert.equal(visits[0][0],final[0]-cutIn);
for(const [i,scene] of [5,6,4,0].entries()){
 const [a,b]=shots.at(-5+i);
 assert.equal(phaseForFilm(a+.001),scene);
 assert.equal(phaseForFilm(b-.001),scene);
}
assert(dist(actor(81.9).cup(),actor(82.31).cup())>.15);
for(let f=1966;f<=1975;f++){
 const r=actor(f/24);
 assert(dist(r.cup(),r.wrist(1,'right'))<.164,'hand misses cup');
}
assert(stageTime(85.85)>74.36&&stageTime(86.05)>74.51);
console.log({bearingLoss,maxTurn,planted,air,impact,cutawaySeconds:final[0]-start,familySeconds:final[1]-final[0]});
