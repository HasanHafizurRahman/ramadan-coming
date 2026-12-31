// Test both an isolated step of a seam and real takes. A held pose should
// fall to rest. A character change must never drag a sleeve from another rig.
import {clothProfile} from '../dist/tailoring.mjs';
import {pose} from '../dist/rig.mjs';
import assert from 'node:assert/strict';
function actor(x,home=10){
 const pose=new Float32Array(832);
 pose[768]=home;pose[771]=1;
 for(let i=0;i<16;i++){
  const n=i*12;
  pose[n]=pose[n+5]=pose[n+10]=1;
  pose[n+3]=x;
 }
 return pose;
}
const still=actor(0),previous=actor(-.073),other=actor(-.073,11);
const response=old=>clothProfile(still,old).slice(832,840);
const rest=t=>t.every(x=>x===0);
assert(rest(response(Array(6).fill(still))));
assert(rest(response(Array(6).fill(other))));
const catchUp=response(Array(6).fill(previous));
assert(catchUp[0]<-.2 && catchUp[0]!==catchUp[3]);
const trace=[12.61,28.39,32.91,47.18,56.04,58.24,69.8,70.01,70.33,70.51,71.05,71.21,71.38,71.7,72.31,75,81.6,82.33,84.18,85.71,87];
const shots=trace.map(t=>pose(t).slice(832));
for(const [i,t] of trace.entries()){
 const v=shots[i];
 assert.equal(v.length,32);
 assert(v.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));
 assert.deepEqual(v,pose(t).slice(832));
}
assert(Math.max(...shots[9].map(Math.abs))>.51);
assert(rest(shots.at(-1)));
console.log('Clothing holds at rest, responds to acceleration, resets on cuts and survives random seeks');
