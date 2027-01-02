// Additional cameras for the weave and embroidery contact sheet. These do
// not replace the 16A study cameras or any of the approved long film.
import {packet,pose} from '../../dist/rig.mjs'
import {optics} from '../optics.mjs'
const [ids='0,1,2',ratio='1.5']=process.argv.slice(2)
const candidates=[
 [65.5,0,14,7,1.32,.172],
 [65.45,2,57,7,1.357,.223],
 [70.927,1,9.3,9,1.702,.326],
 [65.213,0,48.6,9.5,1.14,.216],
 [65.69,2,9.67,6,1.271,.173],
 [70.91,1,136.12,9,1.47,.241],
 [66.152,0,26.66,11.2,1.273,.185],
 [65.86,2,71.21,8,1.368,.208],
 [71.25,1,47.38,14,1.735,.33],
 [65.426,0,64,7,1.173,.139],
 [65.717,2,34,7,1.275,.188],
 [13.97,0,196.53,6.8,1.423,.188]
]
function point(p,i,b,x,y,z){
 const o=768+16*i,origin=p.slice(o,o+3),angle=p[o+4],s=p[o+3];
 const C=Math.cos(angle),S=Math.sin(angle);
 const a=[origin[0]+s*(x*C-y*S),origin[1]+s*(y*C+x*S),origin[2]+s*(z-p[o+5])]
 return [0,4,8].map(k=>a.reduce((r,f,d)=>r+f*p[192*i+12*b+k+d],p[192*i+12*b+k+3]))
}
const out=[]
for(const index of ids.split(',').map(Number)){
 const [sec,slot,yaw,down,width,dz]=candidates[index]
 const p=pose(sec), a=point(p,slot,2,.058,0,1.596), b=point(p,slot,1,.051,0,1.184)
 const focus=a.map((v,i)=>v+(b[i]-v)*dz/.412)
 const ar=Number(ratio)
 const camera=[yaw,down,width,...focus,2.84]
 out.push(...packet(sec,ar,camera))
 const shutter=optics(sec,ar)
 shutter[24]=0;shutter[25]=.014;shutter[26]=0;
 out.push(...shutter)
}
process.stdout.write(Buffer.from(new Float32Array(out).buffer))
