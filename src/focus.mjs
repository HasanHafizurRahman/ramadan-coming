import {packet} from '../dist/rig.mjs';
import fs from 'node:fs';
import {uniforms} from '../dist/view.mjs';
import {chapters,focusPose} from '../dist/chapters.mjs';
const phone=process.argv.includes('p');
const from=Number(process.argv[3]||0);
const shots=chapters.slice(from).flatMap(({time,focusTime=time},i)=>packet(focusTime,phone?9/19.5:16/9,focusPose(i+from,phone),focusTime));
fs.writeFileSync(1,Buffer.from(Float32Array.from(shots).buffer));
