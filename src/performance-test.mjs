import {restoreMesh} from '../dist/mesh.mjs';
// Check anatomical labels, scaled rest positions and expression timing on
// the final packed geometry.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {pose} from '../dist/rig.mjs';
import {reaction,reactions,view,uniforms} from '../dist/view.mjs';
import {upright} from '../dist/portrait.mjs';
const file=restoreMesh(gunzipSync(readFileSync(new URL('../dist/island.dat',import.meta.url))));
const count=file.readUInt32LE(4), groups=new Map();
for(let k=0;k<count;k++){
 const start=16+k*20,i=file[start+7],joint=file[start+15];
 if(i<11||i>24&&i<76||i>78&&i<123||i>133&&i<135||i>140&&i<142||i===145||i===146||i>149&&i!==152&&i!==170&&i<178)continue;
 if(!groups.has(i))groups.set(i,{labels:new Set(),min:[100,100,100],max:[-100,-100,-100]});
 const g=groups.get(i);g.labels.add(joint);
 if(i>=180||i<=24||i>=123&&i<=131)assert(file[start+11]>100,'missing scale '+i);
 for(let c=0;c<3;c++){
   const v=file.readInt16LE(start+2*c)/780;
   g.min[c]=Math.min(g.min[c],v);
   g.max[c]=Math.max(g.max[c],v);
 }
}
let background=0;
for(const [i,g] of groups){
 for(let k=0;k<3;k++)assert(g.max[k]-g.min[k]<2.16,'unbounded geometry '+i);
 for(let k=1;k<=8;k++)assert(g.labels.has(k),'missing upper-body part '+i+' '+k);
 if(i===152||i>=180||i<=24||i>=123&&i<=131){
   background++;
   if(i<210||i>=238)for(let k=9;k<15;k++)assert(g.labels.has(k),'missing walking part '+i+' '+k);
 }
}
assert.equal(background,87);
for(const id of [76,77,78,132,133,138,139,142,143,144,147,148,149,178,179,152,245])
 for(let k=16;k<=23;k++)assert(groups.get(id).labels.has(k),'missing face section '+k+' for '+id);
function expression(t,slot){return [...pose(t).slice(768+16*slot+8,768+16*slot+16)];}
assert(groups.get(140).labels.has(15),'lid control missing');
for(const [at,slot] of [[12.43,0],[15.54,1],[14.02,2]]){
 assert(expression(at,slot)[5]>.48,'bite');
 assert(expression(at-.89,slot)[4]<expression(at+.19,slot)[4],'eyes follow plate');
 assert(expression(at+.423,slot)[0]>.86,'blink');
}
assert(expression(28.53,0)[3]>.29&&expression(28.53,1)[3]<-.29);
assert(expression(55.971,0)[1]>.77&&expression(55.971,1)[1]>.72);
assert(expression(64.865,0)[1]>expression(63.244,0)[1]+.5);
assert(expression(85.795,1)[5]>.75);
for(const [a,b]of reactions){
 const start=Math.round(a*24),end=Math.round(b*24);
 for(let i=start;i<end;i++){
   const t=i/24;
   const w=uniforms(t,16/9,view(t)),p=uniforms(t,9/16,upright(t));
   assert(reaction(t)&&reaction(t,true));
   assert(w.every(Number.isFinite)&&p.every(Number.isFinite));
   assert(Math.abs(w[18]-p[18])<1.e-6);
 }
}
console.log({background,insertShots:reactions.length,checked:'rest bounds, ensemble limbs, lids, gaze, smiles and cameras'});
