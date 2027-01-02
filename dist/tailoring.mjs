// Short causal approximation of a damped cloth response. The same finite history is
// evaluated after a seek. It never combines two people sharing a slot at an edit.
// World positions include the ribcage, elbow and shoulder motion of the wearer.
function centre(p,slot,part,x,y,z){
 const o=768+slot*16,b=192*slot+part*12;
 const c=Math.cos(p[o+4]),s=Math.sin(p[o+4]),r=p[o+3];
 const X=p[o]+r*(x*c-y*s),Y=p[o+1]+r*(y*c+x*s),Z=p[o+2]+r*(z-p[o+5]);
 const dot=k=>p[k]*X+p[k+1]*Y+p[k+2]*Z+p[k+3];
 return [dot(b),dot(b+4),dot(b+8)];
}
// Damped hanging fabric measured from the moving anchor. Integrate the
// anchor-acceleration forcing at 54.5 Hz. Sample the same short history
// on every frame to keep reverse seeks and the 3D site deterministic.
export function settle(trace,omega,ratio){
 const y=[0,0,0],u=[0,0,0],dt=.055/3;
 for(let k=trace.length-2;k>=1;k--){
  for(let d=0;d<3;d++){
   const a=(2*trace[k][d]-trace[k+1][d]-trace[k-1][d])/(.055*.055);
   for(let m=0;m<3;m++){
    u[d]+=dt*(a-omega*omega*y[d]-2*ratio*omega*u[d]);
    y[d]+=dt*u[d];
   }
  }
 }
 return y;
}
export function clothProfile(frame,samples){
 const out=new Float32Array(864);
 out.set(frame);
 // Different decay rates for the inner seam and the free corners. Only changes
 // of velocity displace a freely carried panel after its initial acceleration.
 for(let i=0;i<4;i++){
   const o=768+i*16,k=832+i*8;
   const size=frame[o+3];
   if(!size)continue;
   const basis=i*192+12;
   const axis=d=>[frame[basis+d],frame[basis+4+d],frame[basis+8+d]];
   const A=axis(0),B=axis(1),C=axis(2);
   const c=Math.cos(frame[o+4]),s=Math.sin(frame[o+4]);
   const ax=A.map((x,j)=>x*c+B[j]*s),ay=B.map((y,j)=>y*c-A[j]*s);
   function follow(part,x,y,z,step){
     let q=centre(frame,i,part,x,y,z),v0=[0,0,0],delta=[0,0,0];
     const track=[q];
     for(let j=0;j<samples.length;j++){
       const old=samples[j];
       if(old[o]!==frame[o]||old[o+1]!==frame[o+1]||old[o+2]!==frame[o+2]||
          old[o+3]!==size||old[o+4]!==frame[o+4]||old[o+5]!==frame[o+5])break;
       const q0=centre(old,i,part,x,y,z);
       const v=q0.map((p,u)=>p-q[u]);
       if(Math.hypot(...v)>.245)break;
       if(j>0){
         const weight=step[j-1];
         for(let u=0;u<3;u++)delta[u]+=(v0[u]-v[u])*weight;
       }
       for(let u=0;u<3;u++)delta[u]+=.046*v[u]/(j+1);
       track.push(q0);q=q0;v0=v;
     }
     // A heavier shoulder cloth trails longer than its folded cuff.
     if(track.length>2){
       const soft=part===1&&z>1.2;
       const mass=settle(track,soft?13.8:part===1?18.4:25.1,soft?.59:.69);
       for(let d=0;d<3;d++)delta[d]=.53*delta[d]+.73*mass[d];
     }
     const at=(d)=>Math.tanh((d[0]*delta[0]+d[1]*delta[1]+d[2]*delta[2])/(.044*size));
     return [at(ax),at(ay),at(C)];
   }
   const cape=follow(1,.012,-.105,1.365,[.68,1.12,1.03,.54,.11]);
   const skirt=follow(1,0,0,.843,[.94,1.22,.714,.206,-.029]);
   const elbow=side=>follow(side>0?3:6,.032,side*.218,1.081,[1.11,.72,.21,-.026,0])[0];
   out.set([...cape,...skirt,elbow(1),elbow(-1)],k);
 }
 return out;
}
