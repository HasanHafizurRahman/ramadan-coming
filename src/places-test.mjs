// All wide orbit previews must keep all four points on the model. Check
// WebGL, phone, and landscape fallback independently in both directions.
import assert from 'node:assert/strict';
import {landmarks,projectPlaces,previewCamera} from '../dist/places.mjs';
import {chapters} from '../dist/chapters.mjs';
import {uniforms,home} from '../dist/view.mjs';
let checked=0,nearest=Infinity,maxLeader=0;
for(const [w,h] of [[1366,768],[860,390],[320,568],[412,900],[741,1030],[2560,1080]]){
 const mobile=w/h<.86;
 const aspect=mobile?9/19.5:16/9;
 for(let j=0;j<chapters.length;j++){
  for(let k=0;k<(j===0?36:24);k++){
   const pose=previewCamera(j,k,mobile);
   assert.equal(pose[0],home[0]+k*360/(j===0?36:24));
   for(const ar of [w/h,aspect]){
    const points=projectPlaces(pose,w,h,ar);
    assert.equal(points.length,landmarks.length,[w,h,j,k,ar]);
    const width=Math.min(w,h*ar),height=width/ar;
    const mat=uniforms(0,ar,pose);
    for(const q of points){
      assert.equal(q.name,chapters[q.id].name);
      const X=(q.cx-w*.5)/width/mat[16],Y=(h*.5-q.cy)/height/mat[17];
      const direction=mat.slice(4,7).map((n,i)=>n+X*mat[i+8]+Y*mat[i+12]);
      const dest=landmarks.find(b=>b[0]===q.id)[2];
      const depth=(dest[2]-mat[2])/direction[2];
      dest.forEach((n,i)=>assert(Math.abs(mat[i]+depth*direction[i]-n)<1e-7));
      const length=Math.hypot(q.cx-q.x,q.cy-q.y);
      maxLeader=Math.max(length,maxLeader);
      for(const r of points)if(r!==q)nearest=Math.min(nearest,Math.hypot(r.x-q.x,r.y-q.y));
      checked++;
    }
   }
  }
 }
}
assert.deepEqual(projectPlaces(chapters[1].pose,1440,720),[]);
assert(nearest>=46.9999&&maxLeader<=60);
console.log({checked,minimumSpacing:nearest,maximumDisplacement:maxLeader});
