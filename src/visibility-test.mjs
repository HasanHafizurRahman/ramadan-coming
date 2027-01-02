import {restoreMesh} from '../dist/mesh.mjs';
// Exercise mobile and landscape cameras, including shots that cross between
// different spatial groups. Optionally write ranges for a native pixel check.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {view,home,uniforms} from '../dist/view.mjs';
import {upright} from '../dist/portrait.mjs';
import {sceneBatches} from '../dist/visibility.mjs';
import {packet} from '../dist/rig.mjs';
const path=process.argv[2],frames=[],ranges=[];
const raw=restoreMesh(gunzipSync(readFileSync(new URL('../dist/island.dat',import.meta.url))));
const mesh=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
const [,n,full,coarse]=new Uint32Array(mesh,0,4);
const draw=sceneBatches(mesh);
let max=0,sum=0,count=0,share=0;
function check(t,ar,cam,output){
 const u=new Float32Array(uniforms(t,ar,cam));
 if(output)frames.push(...packet(t,ar,cam));
 for(const mirror of [true,false]){
  let prev=0,used=0,r=0;
  const limit=mirror?coarse:full;
  draw(u,limit,mirror,(size,start)=>{
   assert(start%3===0&&size%3===0&&size>0&&start>=prev&&start+size<=limit);
   used+=size;prev=start+size;r++;
   if(output)ranges.push(size,start);
  });
  if(output)ranges.push(0,0);
  max=Math.max(max,r);sum+=r;share+=used/limit;count++;
  if(!mirror)assert(used>0);
 }
}
for(let ar of [16/9,9/16]){
 for(let f=120;f<2352;f+=4)check(f/24,ar,ar>1?view(f/24):upright(f/24),false);
 for(let i=0;i<24;i++){
  const camera=[...home];camera[0]+=i*15;
  check([0,14.2,28.7,35.2,43,47.2,55.9,60.5,73,76.9][i%10],ar,camera,false);
 }
}
for(const t of [1.5,14.625,21.5,29.8,33.41,39.5,42.2,46.8,48.898,51.64,55.97,57.94,65.375,70.38,73.59,76.82,78.13,80.11,81.88,84.51,89.61,96.35])
 check(t,16/9,view(t),true);
if(path){
 writeFileSync(path+'.poses',new Uint8Array(new Float32Array(frames).buffer));
 writeFileSync(path+'.ranges',new Uint8Array(new Int32Array(ranges).buffer));
}
console.log({passes:count,max,meanDraws:Math.round(sum/count),percentIndicesSkipped:Math.round(100*(1-share/count))});
