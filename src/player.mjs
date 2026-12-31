import {packet} from '../dist/rig.mjs';
import {uniforms,view,shots} from '../dist/view.mjs';
import {upright} from '../dist/portrait.mjs';
import fs from 'node:fs';
import {optics} from './optics.mjs';
const [first,last,step=1,aspect=16/9]=process.argv.slice(2).map(Number);
let out=[];
function append(t){out.push(...packet(t,aspect,aspect<1?upright(t):view(t)));if(process.env.FILM)out.push(...optics(t,aspect));}
if(process.env.SAMPLES)process.env.SAMPLES.split(',').map(Number).forEach(append);
else if(process.env.BOARDS)for(let [a,b] of shots) append(a+(b-a)*Number(process.env.BOARDS));
else for(let i=first;i<last;i+=step)append(i/24);
fs.writeFileSync(1,Buffer.from(new Float32Array(out).buffer));
