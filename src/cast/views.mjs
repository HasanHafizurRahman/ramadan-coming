// Renders with the actual light, full pose, and live renderer.
// Camera width is measured at the focus plane. Times include 5 s preroll.
import {packet} from '../../dist/rig.mjs';
import {view} from '../../dist/view.mjs';
import {upright} from '../../dist/portrait.mjs';
import {optics} from '../optics.mjs';
const studies=[
 [65.18,[25.1,8.1,2.93,-12.24,-4.994,1.721,2.73]],
 [70.98,[12.5,16,3.521,-11.758,-5.178,1.736,2.34]],
 [71.71,[29.5,15.54,3.338,-11.805,-5.167,1.552,2.27]],
 [13.11,[162.25,16.845,4.592,-7.553,25.421,2.583,2.29]],
 [83.1,[33.18,24.9,4.19,-9.736,5.53,2.31,2.44]],
 [55.15,[169.5,12.2,3.121,15.702,28.351,2.36,2.48]],
 [65.18,[15.1,8.1,1.481,-12.397,-5.436,1.804,2.65]],
 [65.18,[81.45,6.1,1.673,-12.22,-4.309,2.044,3.5]],
 [70.94,[4.11,9.06,1.874,-11.674,-5.99,2.069,2.93]],
 [28.18,[131.55,20.48,3.38,-7.523,25.341,2.657,2.4]],
 [65.69,[21.7,19.4,2.756,-12.18,-4.769,1.661,2.77]]
];
const [select='0,1,2,3',ratio='1.7777777778']=process.argv.slice(2);
const ar=Number(ratio);
let out=[];
for(const s of select.split(',')){
 let [sec,frame]=studies[Number(s)];
 out.push(...packet(sec,ar,frame));
 if(process.env.FILM){
  const x=optics(sec,ar);
  x[24]=0;x[25]=.028;x[26]=0;
  out.push(...x);
 }
}
process.stdout.write(Buffer.from(new Float32Array(out).buffer));
