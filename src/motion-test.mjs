// Tests both the CPU contact solver and the actual packed transforms sent to GLSL.
import {pose,packet} from '../dist/rig.mjs';
import {shots,view,stageTime} from '../dist/view.mjs';
import {upright} from '../dist/portrait.mjs';
import assert from 'node:assert/strict';
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const check=(a,b,name)=>assert(dist(a,b)<.000004,name+' error '+dist(a,b));
const shift=(a,b)=>a.map((x,k)=>x+b[k]);
function solve(t){
 const points=[],buf=pose(t,t,points);
 assert.equal(buf.length,864);assert(buf.every(Number.isFinite));
 const slots=new Map(points.map(([i,k,x])=>[i+' '+k,x]));
 assert.equal(slots.size,points.length,'two actors share a channel at '+t);
 return {
  at(i,k){const a=slots.get(i+' '+k);assert(a,'missing '+k+' slot '+i+' at '+t);return a;},
  move(i,pos,part=15){
   const u=12*(16*i+part);
   return [0,4,8].map(r=>pos.reduce((s,c,k)=>s+c*buf[u+r+k],buf[u+r+3]));
  }
 };
}
let plants=0,grips=0,frames=0;
const feet=new Map();
for(let f=120;f<2352;f++){
 const sec=f/24,t=stageTime(sec),body=solve(sec);
 if(f%17===0){
  let a=packet(sec,16/9,view(sec)),b=packet(sec,9/16,upright(sec));
  assert.equal(a.length,892);assert.deepEqual(a.slice(28),b.slice(28));
 }
 if(t>=37&&t<=40.8||t>=53&&t<=54.9){
  for(let side of ['foot1','foot-1']){
   const site=body.at(0,side),z=t<42?1.86+.09*.925:1.68+.09*.716;
   const last=feet.get(side);
   if(Math.abs(site[2]-z)<1e-7&&last&&Math.abs(last[2]-z)<1e-7){
    check(site,last,'heel slip at '+t);plants++;
   }
   feet.set(side,site);
  }
 }
 if(t>=28.4&&t<69.75&&!(t>32.97&&t<34.81)){
  const i=t>=35.4&&t<48?1:3;
  const x=dist(body.at(i,'left'),body.at(i,'right'));
  assert(Math.abs(x-Math.hypot(.05,.413,.354))<1e-7,'oar grip spacing');grips++;
 }
 if(t>=37&&t<48||t>=71.5&&t<75){
  const foot=body.at(3,'foot-1'),handle=body.at(3,'right');
  assert(Math.abs(Math.hypot(foot[0]-handle[0]+.39,foot[2]-handle[2]+.881)-.172)<.000001);
 }
 if(t>=53&&t<56.5){
  const tray=body.move(0,[9.86+.356*.716,28.35,1.68+.716*1.024]);
  if(t<=55.73)check(shift(tray,[-.076,.085,-.022]),body.at(0,'left'),'giving');
  if(t>=55.72)check(shift(tray,[.073,.084,-.017]),body.at(1,'right'),'taking');
 }
 if(t>=56.5&&t<=57.92){
  const cup=body.move(0,[-9.798,5.198,1.85]);
  check(shift(cup,[.061,-.057,.117]),body.at(0,'left'),'glass');
 }
 if(sec>=83.19&&sec<86.5){
  const date=body.move(1,[-9.84,5.165,2.166]);
  if(t<=73.09)check(shift(date,[.035,-.036,-.042]),body.at(0,'left'),'offer');
  if(t>=73.067){
   const u=Math.min(1,Math.max(0,(t-73.15)/1.01)),p=u*u*(3-2*u);
   check(shift(date,[-.053+.089*p,-.011-.036*p,-.045-.034*p]),body.at(1,'right'),'receive');
   if(t>=74.29&&t<=74.5){
    const mouth=body.move(1,[-10.2,4.77+.133*1.02,1.808+.989*1.02],2);
    assert(dist(mouth,date)<.062,'fruit misses the mouth');
   }
  }
 }
 if(sec>=10.78&&sec<15.46){
  const lid=body.move(3,[-5.67,24.89,3.02]);
  check(shift(lid,[-.041,-.054,.016]),body.at(3,'right'),'lid knob');
  if(sec>11.7&&sec<14.31)assert(lid[2]>3.3);
 }
 if(sec>14.1&&sec<16.48){
  const cup=body.move(0,[-7.077,25.718,2.154]);
  assert(dist(cup,body.at(0,'right'))<.132,'cup detached');
 }
 frames++;
}
assert.equal(frames,2232);
for(const [when,id] of [[12.43,0],[14.02,2],[15.54,1]]){
 const wrist=t=>solve(t).at(id,'right')[2];
 assert(wrist(when)>wrist(when-.7)+.32,'no visible bite');
}
for(let [time,slot,hand] of [[65.39,0,'right']]){
 const z=t=>solve(t).at(slot,hand)[2];
 assert(z(time)<z(time-.08)&&z(time)<z(time+.08),'response timing');
}
// Check a bent fingertip against the solid top of the post at the dock.
for(const t of [65.375,65.39]){
 const x=.091+.128,y=-.212,a=-.83,s=.65;
 const q=[-11.78+s*(x*Math.cos(a)-y*Math.sin(a)),
          -5.44+s*(x*Math.sin(a)+y*Math.cos(a)),.833+s*(.84-.024)];
 const hit=solve(t).move(0,q,8);
 assert(Math.hypot(hit[0]+12.655,hit[1]+5.744)<.084);
 assert(Math.abs(hit[2]-1.397)<.012,'knuckles miss the post');
}
for(const [time,foot] of [[70.42,'foot-1'],[70.89,'foot1']])
 assert(Math.abs(solve(time).at(1,foot)[2]-.922)<1e-7);
assert(plants>70&&grips>870);
for(const [start] of [...shots].reverse()){
 const a=pose(start);pose(34);assert.deepEqual(pose(start),a);
}
console.log({frames,plants,grips,checks:'oar, pedals, heels, props, taps, steps, seeks and camera agreement'});
