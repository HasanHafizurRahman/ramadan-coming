// The same four landmarks used by the film's projected touch gestures.
import {uniforms,home} from './view.mjs';
export const landmarks=[
  [1,'Sehri',[-7.65,25.43,3.86]],
  [3,'Pond',[-7.91,31.13,.38]],
  [6,'Bazar',[25.56,5.11,4.02]],
  [10,'Jetty',[-11.78,-5.45,1.39]]
];
// In preview mode the image is a fixed, centred rendering. Reproduce the
// exact film gate, including both its orientation and its letterbox.
export function previewCamera(phase,frame,phone){
 const cells=phase===0?36:24;
 return [home[0]+frame*360/cells,phone?30:26.4,phone?119:phase===0?134:135,
         home[3],home[4],phone?-.68:2.16,home[6]];
}
export function projectPlaces(p,w,h,frameAspect=w/h){
 if(w<=0||h<=0||p[2]<58)return [];
 const fw=Math.min(w,h*frameAspect),fh=fw/frameAspect;
 const m=uniforms(0,frameAspect,p);
 const placed=[];
 for(const [id,name,v] of landmarks){
   const row=k=>(v[0]-m[0])*m[k]+(v[1]-m[1])*m[k+1]+(v[2]-m[2])*m[k+2];
   const den=row(4);
   if(den<.8)continue;
   const cx=w*.5+fw*m[16]*row(8)/den,cy=h*.5-fh*m[17]*row(12)/den;
   if(cx<22||cx>w-22||cy<48||cy>h-37)continue;
   let x=cx,y=cy;
   // Keep two separate touch targets when the roof and pond line up.
   // A fine leader line points back to the actual point on the model.
   const valid=()=>x>=22&&x<=w-22&&y>=54&&y<=h-47&&placed.every(q=>Math.hypot(q.x-x,q.y-y)>=47);
   if(!valid()){
     const a=Math.atan2(cy-h*.5,cx-w*.5);
     for(let step=0;step<110;step++){
       const angle=a+(step%2?1:-1)*Math.floor(step%18/2)*.38;
       const r=12+Math.floor(step/18)*8;
       x=cx+Math.cos(angle)*r;y=cy+Math.sin(angle)*r;
       if(valid())break;
     }
   }
   if(valid())placed.push({id,name,cx,cy,x,y});
 }
 return placed;
}
