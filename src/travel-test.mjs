// Enumerate every pair, both orientations and the exact hours of the film.
// Distances are measured against the camera gate. The end must be the
// requested pose, except for an integer number of turns around the pole.
import assert from 'node:assert/strict';
import {home,view,shots,tour,uniforms} from '../dist/view.mjs';
import {travel} from '../dist/travel.mjs';
import {chapters,focusPose} from '../dist/chapters.mjs';
import {visitsPlayer,visits} from '../dist/visits.mjs';
const tol=1e-6;
const exact=(a,b)=>a.forEach((x,i)=>assert(Math.abs(x-b[i]-(i?0:360*Math.round((x-b[i])/360)))<tol));
let routes=0,largest=0,peakTurn=0;
for(const phone of [true,false]){
 const ar=phone?9/19.5:16/9;
 const wide=home.slice();
 if(phone){wide[1]=30;wide[2]=119;wide[5]=-.68;}
 for(let i=-1;i<chapters.length;i++)for(let j=-1;j<chapters.length;j++){
   if(i===-1&&j===-1)continue;
   const start=i===-1?wide:focusPose(i,phone);
   const end=j===-1?wide:focusPose(j,phone);
   const close=i===6&&j===9||i===9&&j===6;
   const path=travel(start,end,wide,close,i,j);
   exact(path.at(0),start);exact(path.at(path.duration),end);
   assert(path.duration<5.45&&path.change<path.duration);
   let p=start,max=0;
   for(let n=1;n<=300;n++){
     const q=path.at(n*path.duration/300);
     const data=uniforms(chapters[j]?.time??84.13,ar,q);
     assert(data.every(Number.isFinite)&&data[18]>2.5);
     assert(q[1]>=4&&q[1]<=74);
     peakTurn=Math.max(peakTurn,Math.abs(q[0]-p[0])*300/path.duration);
     assert(peakTurn<125);
     assert(Math.abs(Math.log(q[2]/p[2]))<.101);
     if(close)assert(q[2]<=Math.max(start[2],end[2])+tol);
     if(j===0&&q[2]>17&&q[2]<46&&n>220)assert(q[1]>35);
     max=Math.max(q[2],max);
     largest=Math.max(largest,path.duration);p=q;
   }
   if(!close)assert(max>108);
   routes++;
 }
 for(const [start,stop] of shots){
   assert(Math.abs(start*24-Math.round(start*24))<tol);
   for(let f=Math.round(start*24)+1;f<Math.round(stop*24);f++){
     const a=tour((f-1)/24,phone),b=tour(f/24,phone);
     assert(Math.abs(a[0]-b[0])<2.9);
     assert(Math.abs(Math.log(a[2]/b[2]))<.126);
   }
 }
}
// A stale browser media event can never reveal the wrong chapter.
let visible=false,id=0;
const requests=new Map();
let video={classList:{add(){visible=true;},remove(){visible=false;}},seeking:false,readyState:0,
  getAttribute(key){return this[key];},pause(){this.playing=false;},play(){this.playing=true;return Promise.resolve();},
  load(){this.currentTime=0;this.readyState=0;}};
const vp=visitsPlayer(video,f=>{requests.set(++id,f);return id;},k=>requests.delete(k));
function step(){for(const [k,f] of [...requests]){requests.delete(k);f();}}
assert.equal(visits.length,chapters.length);
vp.begin(6);
const old=video.onloadedmetadata;
vp.begin(9);
video.readyState=3;video.onloadedmetadata();old();step();
assert.equal(video.currentTime,visits[9][0]);assert.equal(video.src,'./film.mp4');assert(visible&&video.playing);
video.currentTime=visits[9][1]-.046;step();assert(!video.playing);assert.equal(requests.size,0);
vp.stop();assert(!visible);assert(video.muted);
video.seekable={length:0};
const saved=globalThis.fetch;
let count=0;
globalThis.fetch=async()=>{count++;return {ok:true,blob:async()=>new Blob(['testing'])};};
vp.begin(8);await new Promise(done=>setImmediate(done));
assert(video.src.startsWith('blob:'));
video.readyState=3;video.onloadedmetadata();step();
assert(visible);assert.equal(video.currentTime,visits[8][0]);
vp.begin(9);step();assert.equal(video.currentTime,visits[9][0]);assert.equal(count,1);
vp.dispose();assert.equal(requests.size,0);globalThis.fetch=saved;
console.log({routes,peakTurn,maximumDuration:largest,shots:shots.length,visits:visits.length});
