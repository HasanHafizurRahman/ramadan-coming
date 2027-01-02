import {studies,studyView} from '../../dist/study.mjs';
import {packet} from '../../dist/rig.mjs';
import {uniforms} from '../../dist/view.mjs';
const [which='all',frame='all',gate='1.7777777777778']=process.argv.slice(2);
const ar=+gate;
const out=[];
for (const i of (which==='all'?studies.map((_,i)=>i):which.split(',').map(Number))){
 const [,first,last]=studies[i];
 const camera=t=>studyView(i,t,ar);
 function rail(t){
  const m=uniforms(t,ar,camera(t)),row=(n,s)=>{
   const a=m.slice(n,n+3).map(x=>x*s);
   return [...a,-a.reduce((sum,x,j)=>sum+x*m[j],0)];
  };
  return [...row(8,m[16]),...row(12,m[17]),...row(4,1)];
 }
 for(let k=first;k<last;k++){
   if(frame!=='all'&&!frame.split(',').map(x=>Math.round((last-first-1)*Number(x))).includes(k-first))continue;
   const t=k/24;
   out.push(...packet(t,ar,camera(t)));
   if(process.env.FILM){
     out.push(...rail(t-.01),...rail(t+.01),0,i===1?.021:i===0?.048:i===3?.085:.037,.58,0);
   }
 }
}
process.stdout.write(Buffer.from(new Float32Array(out).buffer));
