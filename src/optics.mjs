// Derive a 172.8 degree shutter from the real rail, independently per frame.
// The lens cannot see a neighbouring edit. At a hard cut only the incoming
// rail is sampled. Each row maps a world position to the other film gate.
import {tour,shots,uniforms} from '../dist/view.mjs';
function frameAt(time,ar){
 const m=uniforms(time,ar,tour(time,ar<1));
 const row=(n,scale)=>{
  const a=m.slice(n,n+3).map(x=>x*scale);
  return [...a,-a.reduce((s,x,j)=>s+x*m[j],0)];
 };
 return [...row(8,m[16]),...row(12,m[17]),...row(4,1)];
}
export function optics(t,ar){
 const [a,b]=shots.find(([a,b])=>t>=a&&t<b)||shots.at(-1);
 const e=.24/24;
 let z=0,iris=.148,strength=1;
 const ease=(a,b)=>{const s=Math.max(0,Math.min(1,(t-a)/(b-a)));return s*s*(3-2*s);};
 // Focus offsets use the shot gate as a unit. Positive travels away.
 if(t<8){
   z=-.018-.039*ease(5.42,6.56)+.042*ease(6.72,7.89);
   iris=.127+.017*ease(6.95,7.91);
 }else if(t<37){
   // The same depth-of-field envelope travels with the continuous lens.
   // Focus passes from the wakes to the top step before reaching the page.
   z=-.015-.016*ease(8.2,9.3)+.038*ease(9.49,11.28)
    -.046*ease(15.5,17.9)+.041*ease(19.64,21.25)
    -.037*ease(25.59,26.22)+.133*ease(26.22,26.93)-.098*ease(26.95,27.67)
    +.032*ease(30.1,31.14)-.067*ease(31.24,32.48)+.038*ease(33.1,34.12)-.003*ease(34.12,36.64);
   iris=.144-.023*ease(9.75,11.91)+.024*ease(14.95,18.03)
      -.065*ease(21.5,25.68)+.044*ease(28.6,30.91)-.041*ease(31.3,32.71)+.039*ease(34.52,36.46);
 }else if(t<44){
   z=.04-.08*ease(41.41,43.81);iris=.114;
 }else if(t<49.625){
   z=.023-.042*ease(46.46,47.6)+.066*ease(48.96,49.6);iris=.123-.056*ease(46,48.22);
 }else if(t<51){
   z=-.06+.126*ease(49.69,50.9);iris=.069;
 }else if(t<53){
   z=.063-.112*ease(51.15,51.92);iris=.08;
 }else if(t<59){
   z=-.014;iris=.111;
 }else if(t<65.875){
   z=-.04+.046*ease(61.8,62.44);iris=.111;
 }else if(t<69.75){
   z=-.078+.09*ease(67.1,69.32);iris=.139;
 }else if(t<74){
   z=-.022+.025*ease(70.4,71.46);iris=.127;
 }else if(t<76.5){
   z=-.014;iris=.111;
 }else if(t<77.75){
   z=-.018;iris=.106;
 }else if(t<80.25){
   z=.012;iris=.128;
 }else if(t<86.5){
   z=-.011+.035*ease(81.2,82.12)-.044*ease(82.4,83.43)+.032*ease(84.18,85.47);iris=.091;
 }else{
   z=.025*(1-ease(88.9,91.7))-.036*ease(94.2,97.25);iris=.128+.012*ease(94.2,97.25);
 }
 return [...frameAt(Math.max(a,t-e),ar),...frameAt(Math.min(b-1e-7,t+e),ar),z,iris,strength,0];
}
