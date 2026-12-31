// Keep the shared staging visible throughout each gesture. The x extent
// at the target plane is measured in the same metres as the village.
import assert from 'node:assert/strict';
import {view,tour,uniforms} from '../dist/view.mjs';
import {focusPose} from '../dist/chapters.mjs';
import {pose} from '../dist/rig.mjs';
const checks=[
 [5,17,11.699],[26.85,29.78,11.3],[31.28,34.98,14],[40.5,44,11.4],[44,49.625,7.3],[51,53,7.7],
 [53,56.5,8.8],[56.5,59,7.6],[59,62.5,11.5],[64+10/24,65.875,8],
 [69.75,74,8.44],[74,76.5,7.95],[76.5,77.75,13.1],[77.75,79.083,17.55],[79.084,80.25,28.74],[80.25,86.5,8.51]
];
const gestures=[
 [10.78,15.42,3,'right'],[11.73,12.57,0,'right'],[13.22,14.2,2,'right'],[14.04,16.54,0,'right'],[14.79,15.69,1,'right'],
 [27.25,28.67,0,'left'],[32.64,34.26,0,'left'],[33.41,34.26,3,'left'],
 [55.53,55.83,0,'left'],[55.6,55.99,1,'right'],[57.25,57.88,0,'left'],
 [65.21,65.68,0,'right'],[71.12,72.8,0,'left'],[71.23,72.6,1,'right'],[81.56,82.8,1,'right'],[84.16,84.45,0,'left'],[84.45,85.77,1,'right']
];
let n=0,visible=0;
for(let i=120;i<2352;i++){
 const t=i/24;
 const width=view(t)[2];
 const expected=checks.find(([start,end])=>t>=start&&t<end);
 if(expected)assert(width>=expected[2], 'camera too tight at '+t);
 // Pond wildlife and the food-only insert have their own framing.
 if(t<25||t>=28&&t<49.625||t>=51)assert(width>=6.4,"camera too tight at "+t);
 for(const [a,b,id,key] of gestures){
  if(t<a||t>=b)continue;
  const points=[];pose(t,t,points);
  const [,,p]=points.find(([j,k])=>j===id&&k===key);
  for(const aspect of [16/9,9/19.5]){
   const m=uniforms(t,aspect,tour(t,aspect<1));
   const dot=k=>p.reduce((sum,v,j)=>sum+(v-m[j])*m[k+j],0);
   assert(dot(4)>0);
   assert(Math.abs(m[16]*dot(8)/dot(4))<.44&&Math.abs(m[17]*dot(12)/dot(4))<.43,'gesture too near frame edge at '+t);
   visible++;
  }
 }
 n++;
}
for(const i of [0,1,5,6,8,10,11]){
 assert(focusPose(i,false)[2]>=7.2);
 assert(focusPose(i,true)[2]>6);
}
console.log('Checked wide framing in '+n+' frames and '+visible+' projected gesture positions.');
