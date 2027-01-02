import {restoreMesh} from '../../dist/mesh.mjs';
// Evaluate the quantised, animated surface from the same packet as the film.
// Coordinates of the bollard are recorded by the original set builder.
import {pose} from '../../dist/rig.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const world=restoreMesh(gunzipSync(readFileSync(new URL('../../dist/island.dat',import.meta.url))));
const n=world.readUInt32LE(4),hand=[];
for(let i=0;i<n;i++){
 const p=16+20*i;
 if(world[p+7]!=147||world[p+15]!=8||world[p+6]!=18)continue;
 hand.push([0,2,4].map(d=>world.readInt16LE(p+d)/780));
}
const a=-.83,s=.65,c=Math.cos(a),sn=Math.sin(a);
function ease(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);}
function check(time){
 const buf=pose(time),points=[],base=8*12;
 for(const [x,y,z] of hand){
  const qx=((x+11.78)*c+(y+5.44)*sn)/s;
  if(qx<.163)continue;
  const t=Math.min(1,Math.max(0,(qx-.17)/.08));
  const bend=(.004+.012*ease((time-64.85)/.39)*ease((65.79-time)/.36))*s*t*t*(3-2*t);
  const input=[x-.45*bend*c,y-.45*bend*sn,z-bend];
  const [px,py,pz]=[0,4,8].map(k=>input.reduce((sum,u,j)=>sum+u*buf[base+k+j],buf[base+k+3]));
  const radial=Math.hypot(px+12.655,py+5.744);
  if(radial<.084)points.push([pz,radial,px,py]);
 }
 points.sort((a,b)=>a[0]-b[0]);
 assert(points.length>25,'fingertips outside the post');
 const [z,radial]=points[0];
 const delta=z-1.397;
 assert(radial<.084,'point outside the post');
 if(time===65.31||time===65.47) assert(delta>.055,'hand fails to lift');
 else {
   assert(Math.abs(delta)<.009,'fingertip clearance '+delta);
   assert(Math.abs(points[20][0]-1.397)<.012,'hand misses the wood');
 }
 return delta;
}
const clearances=[65.31,65.375,65.39,65.47].map(check);
console.log('Fingertip clearance at dock [mm]',clearances.map(v=>Number((v*1000).toFixed(2))));
