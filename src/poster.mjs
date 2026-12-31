import {packet} from '../dist/rig.mjs';
import {uniforms,home} from '../dist/view.mjs';
import fs from 'node:fs';
let [aspect,count]=process.argv.slice(2).map(Number);
let out=[];for(let i=0;i<count;i++) {
 const v=home.slice();v[0]+=360*i/count;
 if(count>1){v[1]=26.4;v[2]=134.;v[5]=2.16;}
 if(aspect<1){v[2]=112;v[1]=30;v[5]=2.29;}
 out.push(...packet(84.13,aspect,v,84.13));
}
fs.writeFileSync(1,Buffer.from(new Float32Array(out).buffer));
