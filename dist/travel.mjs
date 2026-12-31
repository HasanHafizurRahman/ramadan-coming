// Use the same position, bearing, gate and lens conventions as the film.
const smooth=x=>x*x*(3-2*x);
const bounded=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,u)=>a+(b-a)*u;
const ramp=(a,b,x)=>smooth(bounded((x-a)/(b-a)));
function leg(a,b,t){
 const q=smooth(bounded(t));
 const width=Math.exp(mix(Math.log(a[2]),Math.log(b[2]),q));
 // Distribute the change in aim over the visible world width so the
 // subject stays in frame as the lens moves rapidly through a small set.
 const aim=Math.abs(b[2]-a[2])<.01?q:(width-a[2])/(b[2]-a[2]);
 return [mix(a[0],b[0],q),mix(a[1],b[1],q),width,...[3,4,5].map(i=>mix(a[i],b[i],aim)),
  mix(a[6],b[6],q)];
}
export function travel(from,to,overview,close=false,fromId=-1,toId=-1){
 const a=from.slice(),b=to.slice(),m=overview.slice();
 const near=(angle,ref)=>angle+360*Math.round((ref-angle)/360);
 // Rise over the jetty at the iftar table to clear the mosque. When
 // passing the other houses the camera changes bearing at roof height.
 const river=(p,id)=>id===0&&p[2]<12&&Math.hypot(p[3]+9.8,p[4]-5.2)<3;
 const outward=river(a,fromId),inward=river(b,toId),reset=toId<0;
 const start=outward?near(26,a[0]):a[0];
 const end=near(inward?26:b[0],start);
 b[0]=near(b[0],end);
 const delta=end-start,flat=close&&Math.abs(delta)<60;
 if(flat)return {duration:1.19,change:.54,end:b,at:t=>leg(a,b,t/1.19)};
 m[1]=Math.max(29,m[1]);m[4]=6.6;m[5]=2.06;
 const wide=a[2]>=.68*m[2]&&Math.hypot(a[3],a[4]-6.6)<15;
 const out=wide?0:Math.max(1.02+.152*Math.log(Math.max(1,m[2]/a[2])),Math.abs(start-a[0])/90+.55);
 const approach=reset?.38:1.29+.195*Math.log(Math.max(1,m[2]/b[2]));
 const orbit=(wide?.12:.19)+(wide?1.36:1.025)*Math.abs(delta)/180;
 const duration=out+orbit+approach;
 // Roll the bearing over all three legs without coming to a halt at
 // the two joins. The point of interest settles before the hand action.
 const spinIn=wide?0:out*(outward?.81:.57);
 // A wider destination shortens the dolly. Give long turns enough time
 // to finish smoothly even when the pan and approach share that time.
 const spinOut=Math.min(duration,Math.max(out+orbit+approach*(reset?1:inward?.19:.42),
                       spinIn+1.5*Math.abs(delta)/116));
 const bank=(p,t)=>{
   const v=leg(m,p,t);
   const u=bounded(Math.log(15.6/v[2])/Math.log(15.6/p[2]));
   v[1]=mix(mix(m[1],54,ramp(0,.61,t)),p[1],smooth(u));
   return v;
 };
 return {duration,change:out+.39*orbit,end:b,at(t){
  if(t<=0)return a.slice();
  if(t>=duration)return b.slice();
  let v;
  if(t<out)v=outward?bank(a,1-t/out):leg(a,m,t/out);
  else if(t<out+orbit)v=wide?leg(a,m,(t-out)/orbit):m.slice();
  else{
   const u=(t-out-orbit)/approach;
   v=inward?bank(b,u):leg(m,b,u);
  }
  v[0]=a[0]+(start-a[0])*ramp(0,Math.max(.01,.82*out),t)
      +delta*ramp(spinIn,spinOut,t)+(b[0]-end)*ramp(out+orbit+.16*approach,duration,t);
  return v;
 }};
}
