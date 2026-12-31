// Check the physical camera and the film-only shutter samples in every frame.
import assert from 'node:assert/strict';
import {view,shots,uniforms} from '../dist/view.mjs';
import {pose} from '../dist/rig.mjs';
import {optics} from './optics.mjs';
const ar=16/9;
let frames=0,rate=0,turn=0,aim=0,subjects=0;
function projected(t,p){
 const m=uniforms(t,ar);
 const row=k=>p.reduce((s,x,i)=>s+(x-m[i])*m[k+i],0);
 assert(row(4)>0);
 return [.5+row(8)*m[16]/row(4),.5-row(12)*m[17]/row(4)];
}
function inFrame(t,p,label,margin=.06){
 const uv=projected(t,p);
 assert(uv.every(x=>x>margin&&x<1-margin),label+' outside safe frame at '+t+' '+uv);
 subjects++;
}
for(const [a,b] of shots){
 let previous;
 for(let f=Math.round(a*24);f<Math.round(b*24);f++){
  const t=f/24,x=view(t),sh=optics(t,ar);
  assert(sh.length===28&&sh.every(Number.isFinite));
  assert(sh[25]>.05&&sh[25]<.16&&Math.abs(sh[24])<.12);
  if(previous){
   rate=Math.max(rate,Math.abs(Math.log(previous[2]/x[2])));
   turn=Math.max(turn,Math.abs(x[0]-previous[0]));
   aim=Math.max(aim,1280*Math.hypot(...x.slice(3,6).map((v,i)=>v-previous[i+3]))/previous[2]);
  }
  // A cut must never leak the outgoing camera into the new exposure.
  if(t===a){
    const p=x.slice(3,6);
    for(const k of [0,4]) assert(Math.abs(p.reduce((s,v,i)=>s+v*sh[k+i],sh[k+3]))<1e-6);
  }
  if(t>=24.55&&t<26.8)for(let i=0;i<6;i++){
   const phase=.171*t-4.36+.013*i;
   inFrame(t,[-10.57-i*.62+4.152+3.94*Math.sin(phase),
      30.8+.54*Math.sin(i*1.26)+.62*Math.cos(phase*2)+.079*Math.cos(i+3*t),.13],'pond '+i,.025);
  }
  frames++;previous=x;
 }
}
for(const [t,slot,hand] of [[11.8,3,'right'],[12.43,0,'right'],[14.02,2,'right'],[15.25,0,'right'],[15.54,1,'right'],
 [55.73,0,'left'],[55.73,1,'right'],[57.84,0,'left'],[65.39,0,'right'],
 [84.38,0,'left'],[84.38,1,'right'],[85.77,1,'right']]){
 const points=[];pose(t,t,points);
 const p=points.find(([s,h])=>s===slot&&h===hand);
 assert(p);
 inFrame(t,p[2],'hand');
}
assert.equal(frames,2232);
assert(rate<.05&&turn<1.35&&aim<19);
assert.equal(shots[0][0],5);
assert.equal(shots[0][1],37);
assert.equal(shots.length,20);
// A view can ease past a mark, but no channel may jump, even in velocity.
for (const t of [8, 17, 25, 28, 31, 34.85, 35]){
 const dt=1e-5,a=view(t-dt),b=view(t),c=view(t+dt);
 for(let k=0;k<7;k++){
    assert(Math.abs(a[k]+c[k]-2*b[k])/dt<.01,'camera tangent '+t+' channel '+k);
 }
}
console.log({frames,subjects,peakChangeInLogWidth:rate,peakBearingDegrees:turn,peakAimPixels:aim});
