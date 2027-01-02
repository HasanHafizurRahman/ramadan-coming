// Camera studies are independent of the original 93-second film rails.
// Each pair contains scene frames, including the five-second pre-roll.
import {view} from './view.mjs';
export const studies=[
 ['Sehri',268,370],
 ['The signal',1548,1602],
 ['Homecoming',1696,1768],
 ['Iftar',1992,2064]
];
const mix=(a,b,u)=>a+(b-a)*u;
const blend=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u));
const smooth=s=>{s=Math.max(0,Math.min(1,s));return s*s*(3-2*s);};
export function studyView(index,t,aspect=16/9){
 const [,i,j]=studies[index], u=(24*t-i)/(j-i);
 const ease=u=>smooth(u)*.72+u*.28;
 let cam;
 if(index===0){
   const track=view(t);
   const near=[track[0]+3,16.5,5.5,-7.58,25.465,2.634,2.36];
   cam=blend(track,near,smooth(.25+u*.925));
 }else if(index===1){
   cam=blend([27,12.3,4.32,-12.202,-5.101,1.625,2.67],[18.78,9,3.997,-12.226,-5.066,1.696,2.73],ease(u));
 }else if(index===2){
   cam=blend([117.49,33.68,6.4,-11.537,-5.387,1.694,2.31],[118.81,22.75,5.025,-11.636,-5.23,1.67,2.435],ease(u));
   cam[2]+=.93*smooth((u-.79)/.21);
 }else{
   cam=blend([110.3,22.1,3.048,-9.944,4.571,2.36,1.862],[103.85,30.37,3.584,-9.986,4.725,2.36,2.067],ease(u));
 }
 if(aspect<1){
   cam[2]*=[.717,.651,.695,.683][index];
   cam[6]*=1.17;
   if(index===2){
     const depart=smooth((u-.69)/.31);
     cam[1]-=5.85-2.75*smooth(u/.43);cam[2]*=1.+.124*depart;
     cam[3]-=.021+.205*depart;cam[4]+=.046+.32*depart;
     cam[5]+=.166;
   }
   if(index===3){
     cam[1]-=4;
     cam[2]*=1.086;
     cam[3]+=.037;
     cam[4]+=.082;
     cam[5]+=.09;
   }
 }
 return cam;
}
