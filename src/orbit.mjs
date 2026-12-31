import {packet} from '../dist/rig.mjs';
import fs from 'node:fs';
import {home,uniforms} from '../dist/view.mjs';
import {chapters} from '../dist/chapters.mjs';
const portrait=process.argv.includes('portrait');
const data=[];
for(let i=portrait?0:1;i<chapters.length;i++){
 const {time}=chapters[i], frames=i===0?36:24;
 for(let k=0;k<frames;k++){
  const p=home.slice();p[0]+=k*360/frames;p[1]=portrait?30:26.4;p[2]=portrait?119:135;p[5]=portrait?-.68:2.16;
  data.push(...packet(time,portrait?9/19.5:16/9,p,time));
 }
}
fs.writeFileSync(1,Buffer.from(Float32Array.from(data).buffer));
