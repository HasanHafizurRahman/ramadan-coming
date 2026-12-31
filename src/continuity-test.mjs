// Story checks use the same transforms that the native and browser renderers receive.
import assert from 'node:assert/strict';
import {pose} from '../dist/rig.mjs';
import {view,stageTime,weather,duration,cutIn,runTime,pondJoin} from '../dist/view.mjs';
const distance=(x,y)=>Math.hypot(...x.map((v,i)=>v-y[i]));
function at(sec) {
 const events=[],body=pose(sec,sec,events);
 function point(who,part,x) {
  const offset=12*(16*who+part);
  return [0,4,8].map(r=>x.reduce((s,v,k)=>s+v*body[offset+r+k],body[offset+r+3]));
 }
 const hand=(who,side)=>events.find(([i,k])=>who===i&&side===k)?.[2];
 return {hand,point,palms(i){return (hand(i,'left')[2]+hand(i,'right')[2])/2;}};
}
assert.equal(runTime,93);
assert.deepEqual(view(duration-1/24),[116,25.8,143,0,5.38,1.58,2.44].map((x,i)=>i===2?Math.exp(Math.log(x)):x),'closing camera');
assert(pondJoin-cutIn===3 && view(cutIn)[2]>130);
assert.equal(view(pondJoin)[0],195.78);
assert(Math.abs(view(pondJoin)[2]-36.75)<1e-7);
assert(weather(cutIn+.25)[2]<0 && weather(pondJoin)[2]>.15);
for(let i=cutIn*24;i<pondJoin*24;i++)assert(view(i/24)[2]>view((i+1)/24)[2]);
const delta=1e-5;
for(let k=0;k<7;k++){
 const a=view(pondJoin-delta)[k],b=view(pondJoin)[k],c=view(pondJoin+delta)[k];
 assert(Math.abs(a-2*b+c)/delta<.005,'tangent at pond for channel '+k);
}
assert(weather(cutIn)[2]<.2 && weather(10.7)[2]>.95 && weather(duration-1/24)[2]>.99);
for(let f=cutIn*24+1;f<duration*24;f++){
 const step=stageTime(f/24)-stageTime((f-1)/24);
 assert(step>0&&step<=1/24+1e-9,'cast clock must always advance');
}
// The father's hand leaves the oar only after his son's wave.
assert(at(32.9).hand(0,'left')[2]>1.95);
assert(at(32.9).hand(3,'left')[2]<1.8);
assert(at(33.68).hand(3,'left')[2]>2.1);
assert(at(34.9).hand(3,'left')[2]<1.8);
const cup=[-9.798,5.198,1.85];
for(let f=0;f<60;f++){
 const before=56.5+f/24,after=74+f/24;
 assert(distance(view(before),view(after))<1e-9,'mat camera');
 const absent=at(before),present=at(after);
 assert(!absent.hand(1,'right') && present.hand(1,'right'),'father at the mat');
 assert(distance(present.point(0,15,cup),cup)<1e-5,'cup after arrival');
 if(before>=57.92)assert(distance(absent.point(0,15,cup),cup)<1e-5,'cup before arrival');
}
// The boy opens his arms before contact, then the father pats him once.
const span=t=>distance(at(t).hand(0,'left'),at(t).hand(0,'right'));
assert(span(70.9)>span(69.9)+.25);
assert(span(70.9)>span(71.7)+.20);
const pat=t=>at(t).hand(1,'left')[2];
assert(pat(72.1)>Math.max(pat(71.7),pat(72.45))+.10);
// Father leads the dua. The boy's palms follow with a brief delay.
const initial=at(74.32),lead=at(75.6),joined=at(76.44),breaking=at(83.62);
assert(lead.palms(1)>initial.palms(1)+.22);
assert(lead.palms(0)<initial.palms(0)+.07);
for(let i=0;i<3;i++){
 assert(joined.palms(i)>initial.palms(i)+.25);
 assert(breaking.palms(i)<joined.palms(i)-.13);
}
// The stick tip must stay put on the step until it is lifted to advance.
let last=null,planted=0;
for(let f=2076;f<2190;f++){
 const p=at(f/24),tip=p.point(1,15,[5.24,6.3,2.401]);
 const handle=p.point(1,15,[5.24,6.3,3.247]);
 assert(tip[2]>=2.401-2e-6);
 assert(distance(handle,p.hand(1,'right'))<.072,'cane grip');
 if(last&&tip[2]<2.401002&&last[2]<2.401002){
  assert(distance(tip,last)<.002,'sliding cane');planted++;
 }
 last=tip;
}
assert(planted>40);
console.log({matchedMatFrames:60,planted,checks:'waves, cup, embrace, dua, stick, opening and final camera'});
