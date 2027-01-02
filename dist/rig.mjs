// Two-link joint solver for the miniature figures. All aim points and lengths are in
// diorama metres. Pose evaluation has no previous-frame state, including seeks.
import {clothProfile} from './tailoring.mjs';
import {perform} from './performance.mjs';
import {uniforms,stageTime} from './view.mjs';
const {sin,cos,sqrt,PI,exp,abs}=Math;
const tau=2*PI, clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>(x=clamp(x),x*x*(3-2*x));
const O=[0,0,0],X=[1,0,0],Y=[0,1,0],Z=[0,0,1],I=[X,Y,Z];
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
const mul=(a,k)=>a.map(x=>x*k), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const unit=a=>mul(a,1/Math.max(1e-8,Math.hypot(...a)));
const mix=(a,b,k)=>add(a,mul(sub(b,a),k));
const turn=t=>[[cos(t),-sin(t),0],[sin(t),cos(t),0],Z];
const lean=t=>[[cos(t),0,sin(t)],Y,[-sin(t),0,cos(t)]];
const roll=t=>[X,[0,cos(t),-sin(t)],[0,sin(t),cos(t)]];
const vec=(m,x)=>m.map(r=>dot(r,x)), trans=m=>I.map((_,i)=>m.map(c=>c[i]));
const product=(a,b)=>a.map(row=>vec(trans(b),row));
const matrix=(yaw=0,pitch=0,tilt=0)=>product(turn(yaw),product(lean(pitch),roll(tilt)));
const frame=(p,m)=>({p,m,at:x=>add(p,vec(m,x))});
const pivot=(a,b,r)=>frame(sub(b,vec(r,a)),r);
// A bone follows the solved endpoints. Its transverse basis is always unit
// length, so the cuffs and kneecaps keep their volume at large bends.
function link(a,b,c,d){
 const e=sub(b,a), f=sub(d,c), u=unit(e),v=unit(f), w=cross(u,v);
 const axis=abs(u[0])<.9?X:Y;
 const turn=x=>add(x,add(cross(w,x),mul(cross(w,cross(w,x)),1/Math.max(.000001,1+dot(u,v)))));
 const h=unit(cross(u,axis)),k=cross(u,h);
 const m=product(trans([mul(v,Math.hypot(...f)/Math.hypot(...e)),turn(h),turn(k)]),[u,h,k]);
 return pivot(a,c,m);
}
function joint(a,b,north,l1,l2){
 const ab=sub(b,a),dir=unit(ab),side=unit(sub(north,mul(dir,dot(north,dir))));
 const d=Math.min(l1+l2-.001,Math.max(abs(l1-l2)+.001,Math.hypot(...ab)));
 const u=(d*d+l1*l1-l2*l2)/(2*d);
 return add(add(a,mul(dir,u)),mul(side,sqrt(Math.max(.0,l1*l1-u*u))));
}
function write(out,slot,bone,e){
 const k=(slot*16+bone)*12;
 for(let i=0;i<3;i++){out.set(e.m[i],k+i*4);out[k+i*4+3]=e.p[i];}
}
function solve(t,clock=t,report=null){
 const sec=t;t=stageTime(sec);
 const on=(a,b)=>ease((sec-a)/(b-a)),span=(a,b,d,e)=>on(a,b)*(1-on(d,e));
 const buf=new Float32Array(832);
 for(let i=0;i<64;i++)buf[i*12]=buf[i*12+5]=buf[i*12+10]=1;
 const c=(a,b)=>ease((t-a)/(b-a)),hold=(a,b,d,e)=>c(a,b)*(1-c(d,e));
 const hit=(a,k)=>exp(-((t-a)**2)*k*k);
 const wave=(hz,phase=0)=>sin(clock*hz+phase);
 function actor(slot,base,s,a,opts={}){
  const family=opts.family;
  const male=family==="father", young=family==="son";
  // In fitted meshes, arms bind at a relaxed 9 degree angle and the palm
  // has its own neutral frame. Existing targets remain in dock / prop space.
  const shoulderHalf=young?.164:male?.186:.169;
  const shoulderHeight=young?1.34:male?1.363:1.354;
  const sit=opts.sit,h=sit?.54:0, face=opts.face??a, d=opts.distance??0;
  const world=opts.root||base, weight=opts.gait??0;
  const stride=d/(1.22*s), phase=tau*stride;
  const target=frame(world,turn(face));
  const W=p=>target.at(mul(p,s)),L=p=>mul(vec(turn(-face),sub(p,world)),1/s);
  const rest=p=>add(base,vec(turn(a),mul(p,s)));
  const act=perform(t,clock,slot,base,s<.8,sit,weight,phase);
  const {blink,smile,brow,look,height,jaw,tilt,nod,yaw,rotate,pitch,settle,breath,balance,lag}=act;
  buf.set([...base,s,a,h,weight,phase,blink,smile,brow,look,height,jaw,breath,lag],768+slot*16);
  const atTable=sit&&t<17?span(9.51,10.2,16.41,16.98):0;
  const breathing=(.0093+.0048*atTable)*breath;
  // Pelvic shift and counterbalance belong to the torso. The sole targets
  // and the points of contact with utensils are independent of it.
  const support=opts.support||0,weightDrop=opts.compression||0;
  // A weight transfer precedes the passing foot. The pelvis and shoulders
  // counter-rotate. Keep both planted soles and any held object in world space.
  const hips=[.007*weight*cos(phase*2),.038*weight*sin(phase+.42)+balance*(sit?.25:1)+support,
   .022*weight*sin(2*phase-.29)+breathing*.16-weightDrop];
  const shoulderSway=-.121*sin(phase-.26)*weight;
  const ribcage=pivot([0,0,.8-h],add([0,0,.8-h],hips),
   matrix((opts.twist||0)+shoulderSway+rotate+balance,
   (opts.bend||0)+pitch+breathing+.072*weight,
   (opts.tilt||0)-.044*weight*sin(phase+.542)-.66*support-balance+settle*.67));
  const neck=[.027,0,1.482-h];
  const head=pivot(neck,add(ribcage.at(neck),[-.003*breath,-support*.2,.004*breath]),
   matrix((opts.look||0)+.014*wave(1.77,slot)+yaw-.026*lag,
    (opts.nod||0)+.011*wave(2.91,slot)+nod+.029*weight*cos(2*phase-.579),
    (opts.roll||0)+tilt-.027*lag+.015*wave(1.39,slot)));
  function bind(i,m){
   const linear=product(turn(face),product(m.m,turn(-a)));
   write(buf,slot,i,pivot(base,W(m.p),linear));
  }
  bind(0,frame(O,I));bind(1,ribcage);bind(2,head);
  const point=(q,k)=>{if(report)report.push([slot,k,W(q)]);};
  for(let j of [1,-1]){
   const k=j>0?3:6;
   const shoulder=family?[0,j*shoulderHalf,shoulderHeight-h]:[0,j*.195,1.373-h];
   const elbow=family?[.021,j*(shoulderHalf+.036),shoulderHeight-.295-h]:[.032,j*.218,1.081-h];
   const wrist=family?[.079,j*(shoulderHalf+.033),shoulderHeight-.552-h]:opts.row?[.324,j*.223,1.162]:sit||opts.carry?[.346,j*.102,1.01-h]:[.091,j*.212,.84];
   // The clavicle lifts with the feeding arm. Its small forward roll
   // lets the palm reach the platter without stretching the upper arm.
   const feeding=t<17&&sit&&j<0;
   const biteTime=slot===2?14.02:slot===0?12.43:15.54;
   const touch=feeding?hold(biteTime-1.23,biteTime-.73,biteTime-.43,biteTime+.31):0;
   const release=feeding?hold(biteTime+.078,biteTime+.29,biteTime+.49,biteTime+.89):0;
   const rollIn=(opts.shoulder?.(j)||0)+.79*touch-.21*release;
   const shrug=.008*wave(1.68,.81*j+slot)+.0045*wave(3.2,.62*j);
   const collar=.0063*j*wave(1.37,-.7*slot)+.009*weight*cos(phase-.74)*j;
   const S=add(ribcage.at(shoulder),[.038*rollIn+collar+.018*weight*j*sin(phase-.22)+.034*touch,-j*.009*touch-.014*j*rollIn,
       .007*breath+shrug-j*.013*lag+.014*touch+.017*rollIn]);
   const palmDrift=.011*wave(1.71,slot+j*.66)+.005*wave(2.69,-j);
   let aim=sit?[.28+.012*j+j*balance+palmDrift,j*(.177+.49*palmDrift),.279+.021*j+.29*breathing]:
       [.117-.221*weight*j*cos(phase-.24)+balance+palmDrift,j*(.252+.034*weight)+balance,.796+.084*weight+.031*j*cos(phase-.6)*weight+breathing];
   if(opts.carry)aim=[.351,j*.135,.991];
   let custom=opts.arm?.(j,aim,L,W,head,S,ribcage);
   if(opts.dua){
    const w=opts.dua, sign=slot===2?-.006:.013;
    // The palms rise a fraction apart, then turn up together for dua.
    const rise=w-j*.052*sin(PI*w);
    const at=mix(custom?.at||aim,[.287+.018*breath+j*.012,j*(.082+.009*breath),.737+sign+.014*breath+j*.009],rise);
    at[0]+=.054*sin(PI*rise);at[1]+=.024*j*sin(PI*rise);
    const old=custom?.dir||matrix(-j*.33,.51,-j*.1);
    const dir=matrix(-j*(.254+.036*breath),-.87+.031*breath-j*.034,-j*1.21);
    custom={at,dir:old.map((row,i)=>mix(row,dir[i],w))};
   }
   const palm=custom?.at??aim;
   const r=custom?.dir??matrix(-j*(sit?.33:.04)+.092*lag,sit?.51+balance:opts.carry?-.13:1.13+.31*weight*j*cos(phase-.43),-.1*j+.08*lag);
   const pole=custom?.pole||(sit||opts.carry||opts.row?[-.57,j*.41,-.836]:[-.84,j*.263,-.54]);
   const E=family?joint(S,palm,pole,young?.294:male?.317:.303,young?.264:male?.274:.267):joint(S,palm,pole,.313,.335);
   bind(k,link(shoulder,elbow,S,E));
   bind(k+1,link(elbow,wrist,E,palm));
   bind(k+2,pivot(wrist,palm,r));
   point(palm,j===1?'left':'right');
   if(!sit){
    const root=[0,j*.093,.852],knee=[.029,j*.096,.459],ankle=[0,j*.098,.09];
    const part=j>0?9:12;
    const step=(stride+(j>0?0:.5))%1;
    const swing=clamp((step-.53)/.47), lift=sin(swing*PI);
    // During stance the heel stays in world space. Ease through the passing
    // leg, then bring the toe down before weight moves over it.
    const dx=1.22*(.265-step+ease(swing));
    const drive=opts.foot?.(j,L);
    const sole=drive?.at??[dx*weight,j*(.098+.017*lift*weight),.09+.139*weight*lift*lift];
    const H=add(add(root,hips),[j*.017*weight*cos(phase),0,-.014*j*weight*sin(phase-.17)]);
    const length=drive?.41:.384+.016*weight;
    const K=joint(H,sole,[1,j*.08,0],length,length+.001);
    bind(part,link(root,knee,H,K));bind(part+1,link(knee,ankle,K,sole));
    bind(part+2,pivot(ankle,sole,lean(drive?.toe??(.31*sin(tau*swing)*weight))));
    point(sole,'foot'+j);
   }
  }
  const prop=(src,dst,R=I)=>write(buf,slot,15,pivot(src,dst,R));
  if(opts.carry)prop(rest([.356,0,1.024]),W([.356,0,1.024]),turn(face-a));
  return {W,L,prop,rest,chest:p=>W(ribcage.at(p))};
 }
 if(t<18.96){
  // Grain to fingers to mouth, with the head coming forward to meet the hand.
  // Each person finishes bringing their hand back before the next reach.
  function eat(ts,reach,side,high){
    const scoop=hold(ts-1.24,ts-.76,ts-.57,ts+.46);
    const pinch=hold(ts-.87,ts-.59,ts+.06,ts+.34);
    const brace=hold(ts-1.43,ts-.83,ts-.28,ts+.37);
    const bite=hold(ts-.59,ts-.061,ts+.094,ts+.69);
    const chew=hold(ts+.06,ts+.31,ts+.86,ts+1.31);
    return {scoop,bite,chew,brace,hand(a,head){
       let plate=[reach-.041*hit(ts-.63,7),side+.048*hit(ts-.61,7),high+.023*hit(ts-.59,7)];
       let lips=add(head.at([.115,-.024,1.521-.54]),[.066,-.033,-.079]);
       const at=mix(mix(a,plate,scoop),lips,bite);
       at[0]+=.084*sin(PI*bite);
       at[1]-=.034*sin(PI*bite)*(.6+.4*scoop);
       at[2]+=.024*sin(PI*bite)-.013*pinch*(1-bite);
       // Scoop in a crescent, lead with the elbow and uncurl on the return.
       at[1]-=.025*pinch*(1-bite);
       at[0]+=.016*chew*sin(PI*bite);
       return {at,dir:matrix(.235+1.92*bite+.21*pinch*(1-bite),.45-.99*bite+.18*scoop*(1-bite),-.65*bite-.17*pinch),pole:[-.51,-.48-.16*bite,-.83]};
    }};
  }
  const offeredBite=hold(11.07,11.74,12.09,12.62),takeBreath=hit(15.804,5.892);
  const morsel=eat(12.43,.423,-.078,.24);
  const sip=hold(14.154,14.986,15.58,16.485),tip=hold(14.87,15.249,15.496,15.874);
  const take=hold(13.452,14.095,16.49,16.948);
  const mug0=[-7.077,25.718,2.154];
  let mug=mix(mug0,[-6.963-.044*tip,25.504,2.894+.028*tip],sip);
  mug[0]-=.061*sin(PI*sip);
  const hand=add(mug,[.063+.024*tip,.064-.011*tip,.085-.019*tip]);
  const father=actor(0,[-6.687,25.46,2.046],1.03,PI,{family:"father",sit:true,
   support:-.037*morsel.brace-.034*take+.021*hit(13.333,4.68),compression:.009*tip+.014*takeBreath,shoulder:j=>j<0?.76*take-.33*tip:0,
   roll:.046*tip-.054*morsel.chew,bend:.137+.152*morsel.scoop+.026*hit(12.39,3.1)-.068*sip+.124*take*(1-sip),twist:.095*morsel.scoop-.145*take,
   look:.42*hold(9.6,10.65,10.88,11.66)-.265*take+.195*sip,nod:.22+.126*morsel.scoop+.17*take-.315*sip-.116*tip+.058*takeBreath,
   arm:(j,a,L,W,head)=>{
    if(j>0){
     const brace=morsel.brace+.93*take;
     return {at:mix(a,[.196,.246,.243],brace),dir:matrix(-.43,.47-.34*brace,-.29*brace)};
    }
    const h=morsel.hand(a,head);
    if(!take)return h;
    return {at:mix(a,L(hand),take),dir:matrix(.285-.238*sip,.439-.52*take-.396*tip,-1.14*take-.05*tip)};
   }});
  father.prop(mug0,mug,lean(.49*tip));
  const serve=hold(9.94,11.14,11.74,12.85),forward=hold(11,11.91,12.04,12.87);
  const m=eat(15.54,.429,-.047,.252);
  actor(1,[-8.613,25.419,2.046],.936,0,{family:"mother",sit:true,bend:.187+.034*wave(2.04)+.208*serve+.147*m.scoop,
   support:-.041*serve-.027*m.brace,shoulder:j=>j<0?.81*serve+.36*forward:0,
   compression:.019*offeredBite,tilt:.063*serve-.052*hit(13.25,3.67),roll:-.085*hold(12.41,13.13,13.59,14.32),twist:-.278*serve+.057*m.scoop,look:-.54*serve-.26*hold(12.52,13.26,13.71,14.82),
   nod:.21+.084*serve+.14*m.scoop-.076*m.bite+.066*hit(13.82,5),arm:(j,a,L,W,head)=>{
    if(j>0)return {at:mix(a,[.224,.248,.239],serve+.52*m.brace),dir:matrix(-.37,.43-.21*serve,-.26)};
    if(!serve)return m.hand(a,head);
    return {at:mix(a,[.48+.22*forward,-.121-.077*forward-.036*offeredBite,.244+.112*hit(11.515,4.7)-.043*hit(12.04,5.63)],serve),dir:matrix(.097-.24*forward-.17*offeredBite,.32+.26*forward+.197*hit(12.045,5.4),-.47*forward),pole:[-.47,-.62,-.81]};
   }});
  const b=eat(14.02,.549,-.089,.306);
  actor(2,[-7.629,24.795,2.046],.663,1.42,{family:"son",sit:true,
   support:.033*serve-.046*b.brace,compression:.022*hit(12.318,5.7),shoulder:j=>j<0?.47*b.brace:.31*serve,
   bend:.201+.193*b.scoop+.025*wave(2.49)-.068*b.chew,look:.63*hold(10.15,11.18,11.81,12.98)-.59*hold(14.82,15.71,16.29,17.24),twist:.13*serve,
   nod:.206+.231*b.scoop-.113*b.bite+.081*hit(15.41,5),roll:.06*serve-.072*hit(12.43,3.2),
   arm:(j,a,L,W,head)=>j<0?b.hand(a,head):{
    at:mix(mix(a,[.431+.026*offeredBite,.132+.046*offeredBite,.404+.079*offeredBite],.9*serve),[.172,.255,.243],b.brace),
    dir:matrix(-.56,.51-.62*serve,-.28-.39*serve)}});
  // The lid pivots on its knob, first up, then to the cook's right. Pausing
  // over the rim and tipping it back lets condensation drain into the pot.
  const grip=hold(9.51,10.775,15.466,16.449);
  const lift=hold(10.949,11.75,14.339,15.368),aside=hold(11.23,12.56,13.91,15.105);
  const handle=[-5.67,24.89,3.02],dest=add(handle,[.398*aside-.099*lift,-.301*aside,.376*lift-.082*aside]);
  const cook=actor(3,[-6.012,24.347,2.019],.927,1.008,{family:"mother",bend:.106+.266*grip-.238*lift+.086*aside,
    support:-.051*grip+.032*aside,shoulder:j=>j<0?.78*lift+.27*aside:.37*grip,twist:-.31*aside,look:-.294*aside+.26*hold(15.452,16.497,17,18),nod:.45+.157*grip-.234*lift,tilt:.038*lift+.047*hit(12.71,3.03),
    arm:(j,a,L)=>j<0?{at:mix(a,L(add(dest,[-.041,-.054,.016])),grip),dir:matrix(.02,1.26-.99*grip,-.75*aside)}:
      {at:mix(a,[.41,.348,1.026],grip),dir:matrix(-.15,1.2-.98*grip)}});
  cook.prop(handle,dest,product(matrix(1.008,.17*lift,-.91*aside),turn(-1.008)));
 }
 if(t>=19.16&&t<31.52){
  const trace=.55*c(26.53,27.37)+.45*c(27.48,28.14),listen=hold(27.89,28.26,28.73,29.3);
  const answer=hit(28.56,6.2), echoAnswer=hit(28.91,6.24);
  actor(0,[-7.31,25.11,2.047],.94,1.81,{family:"mother",sit:true,bend:.19+.031*wave(2.96)-.068*listen,look:.117+.178*c(27.5,28.63),nod:.406+.042*wave(2.96,.23)+.091*hit(28.26,6.1),
    arm:(j,a)=>j>0?{at:mix([.399,.11,.397],[.417,-.026,.356+.041*listen],trace),dir:matrix(-.28-.31*trace,.28-.28*listen)}:null});
  actor(1,[-7.99,25.11,2.047],.64,1.28,{family:"son",sit:true,bend:.185+.045*wave(2.68,-.49)-.075*listen+.057*answer,look:-.122-.18*trace,nod:.383+.063*wave(2.96,-.4)+.156*answer,tilt:-.06*listen+.073*echoAnswer,twist:-.081*listen,shoulder:j=>j<0?.34*trace-.26*echoAnswer:.061*answer});
 }
 if(t>=28.4&&t<69.75){
  // The oar uses the same transform as the two grip points. Pull on the
  // submerged arc, lift on recovery and hold the blade out for the knocks.
  const base=add([-6.82,-7.72,.04],vec(turn(-.14),[1.56,-.09,.357]));
  const ph=clock<49?(clock-31.51)*2.953:(clock-58.35)*2.659;
  const quiet=hold(63.1,63.64,64.54,65.01);
  const reply=hold(32.97,33.43,34.26,34.81);
  const see=hold(32.43,33.19,34.38,34.99);
  const thrust=(1-c(67.75,69.32))*(1-quiet)*(1-reply);
  const pull=sin(ph)*thrust, recovery=clamp(.54-.68*cos(ph))*thrust;
  const tap=hit(63.96,18)+hit(64.29,18);
  const swivel=matrix(-.346*pull,.069*pull,-.198*recovery-.246*(1-thrust));
  const oar=pivot([.345,.24,1.28],[.361-.169*pull,.213,1.251+.09*recovery+.052*quiet-.178*tap],swivel);
  const sailor=actor(t>=35.4&&t<48?1:3,base,1,-.14,{family:"father",row:true,
   twist:-.071+.162*pull+.135*quiet+.734*see,look:1.514*see+.28*quiet+.18*c(67.11,68.7),
   bend:.069-.147*pull+.14*c(68.46,69.66)+.082*tap,
   nod:.113+.07*pull-.124*quiet+.22*c(68.73,69.66),
   arm:(j)=>{const h=oar.at([.345+.025*(1-j),j>0?.174:-.239,j>0?1.226:.872]);
    if(j>0&&reply>0)return {at:mix(add(h,[-.04,0,.013]),[-.123,.399+.128*wave(8.22,.36),1.827+.058*wave(4.11,.5)],reply),
     dir:matrix(.426,.045-1.386*reply,(-.22+.38*wave(8.22,.05))*reply),pole:[.04,.843,-.368]};
    return {at:add(h,[-.04,0,.013]),dir:matrix(-j*.13,.045),pole:[-.55,j*.746,-.86]};}});
  sailor.prop(sailor.rest(O),sailor.W(oar.p),product(turn(-.14),product(oar.m,turn(.14))));
 }
 if(t>=29.83&&t<37){
  // Overlap the veranda, landing and porters on the continuous overflight.
  const jettySlot=t<31.52?2:t>=35.4?3:0;
  // Two steps on the landing, then the hips turn while the soles settle.
  const walk=c(31.03,32.27),pivotToBoat=c(32.14,32.78),reach=c(32.32,32.75);
  const waveAt=hold(32.23,32.71,34.36,34.95),bounce=hit(32.81,5.7)+.7*hit(33.39,5.1)+.86*hit(34.01,5.4);
  actor(jettySlot,[-8.84,-1.46,1.733],.65,0,{family:"son",face:-PI*.5+1.1647963268*pivotToBoat,
   gait:hold(31.02,31.24,32.05,32.27),distance:.793*walk,
   root:[-11.26,-5.78+.793*(1-walk),.83+.033*bounce],look:1.046*(1.-pivotToBoat)+.12*reach,nod:-.115*waveAt+.066*bounce,twist:.17*waveAt+.175*(1.-pivotToBoat),
   bend:.122-.106*waveAt+.041*bounce,tilt:.102*waveAt*wave(5.13),
   arm:(j,a)=>j>0?{at:mix(a,[.162,.365+.203*wave(10.34),1.8+.088*wave(5.37)],waveAt),dir:matrix(.45,1.16-2.49*waveAt,.47*waveAt*wave(10.34,-.53))}:
    {at:mix(a,[.073,-.441,.936],waveAt)}});
 }
 if(t>=35.4&&t<44){
  const d=5.18*c(35.94,41.5);
  actor(0,[-23.63,31.8,1.86],.925,PI,{family:"father",carry:true,distance:d,gait:hold(35.94,36.76,40.87,41.5),
   root:[-23.63-d,31.8,1.86],nod:.16+.071*wave(3.73),look:-.46*c(39.49,40.49)});
  actor(2,[-30.54,31.76,1.75],.89,.71,{family:"father",look:-.41,twist:-.21,bend:.08+.1*wave(1.16),nod:.18});
 }
 if(t>=37&&t<48||t>=71.5&&t<75){
   const eve=t>=71.5;
   const x=eve?4.07*on(75.53,77.568):2.62*c(39.91,41.88)+3.93*c(43.97,45.41),phase=-1.41*x;
   const rest=eve?on(77.04,77.568):hold(41.47,42.18,43.67,44.21), brake=eve?span(76.65,77.16,77.28,77.69):hold(41.02,41.77,42.02,42.65);
   const bike=[13.21+x,28.9,1.681];
   const base=[12.983,28.9,1.997];
   actor(3,base,.975,0,{family:"father",root:add(bike,[-.223,0,.341]),bend:.417+.141*brake-.093*rest,tilt:.044*rest+.033*sin(phase-.18)*(1-rest),
     shoulder:j=>.46*brake-.178*j*cos(phase),support:.022*sin(phase+.56),compression:.014*brake,
     look:-.426*rest+.071*wave(2.25),nod:.31+.27*rest+.067*brake,
     arm:(j,a,L)=>({at:L(add(bike,[.321,j*.22,1.407])),dir:matrix(j*-.083,.3)}),
     foot:(j,L)=>({at:L(add(bike,mix([.172*j*cos(phase)-.069,.14*j,.526+.172*j*sin(phase)],[-.12,.287,.091],j>0?rest:0))),toe:.108*j*sin(phase)})});
 }
 if(t>=52.76&&t<56.5){
  // The neighbour takes the weight before the child pulls his hands back.
  const reachLight=hold(53.41,54.81,55.33,56.27);
  actor(2,[17.67,29.49,1.681],.659,0,{family:"son",bend:.082+.137*reachLight,look:.19+.7*c(55.25,56.33),nod:-.53*reachLight,
   arm:(j,a)=>j<0?{at:mix(a,[.509,-.046,1.827],reachLight),dir:matrix(.24,1.25-2.08*reachLight)}:null});
  const advance=c(52.65,55.37),d=5.722*advance,meet=c(54.93,55.68),given=c(55.73,56.46);
  const plate=[10.115+d+.082*meet+.181*given,28.35,2.435+.064*meet+.186*given+.009*wave(8.6)*(1-meet)];
  const gift=actor(0,[9.86,28.35,1.68],.716,0,{family:"son",carry:true,root:[9.86+d,28.35,1.68],
   support:.027*meet-.037*given,compression:.032*hit(55.3,5.58),shoulder:j=>.71*meet-.68*given,gait:1-c(54.92,55.41),distance:d,bend:.033+.134*meet-.166*given,look:-.06, nod:.142-.427*c(54.77,55.56)+.163*hit(56.14,8),
   arm:(j,a,L)=>({at:mix(L(add(plate,[-.076,j*.085,-.022])),[.191,.193*j,.927],given),dir:matrix(-j*.3,-.127)})});
  gift.prop(gift.rest([.356,0,1.024]),plate);
  const taking=c(54.97,55.72),load=hit(55.84,7.74);
  actor(1,[16.32,28.35,1.68],.944,PI,{family:"mother",shoulder:j=>(.67+.12*j)*taking-.41*given+.21*load,compression:.061*taking-.046*given+.027*load,roll:-.068*given,bend:.052+.319*taking-.21*given,look:.04,nod:.12+.281*meet-.19*given+.078*hit(56.01,5.27),
   arm:(j,a,L)=>({at:mix(a,L(add(plate,[.073,-.084*j,-.017])),taking),dir:matrix(-j*.45,-.15)})});
 }
 if(t>=56.5&&t<75){
  const together=span(75.09,76.01,80.74,81.51), childPrayer=span(75.46,76.4,80.94,81.67);
  const before=t<59, pour=c(56.77,57.826), hand=c(71.79,73.033),receive=c(73.31,74.38);
  const letGo=c(57.92,58.47),rest=c(73.09,73.94);
  // Match the earlier serving mark precisely, then let the father
  // draw his cup inward before he notices the offered date.
  const acknowledge=span(57.64,58.02,58.46,58.96),draw=on(81.91,82.29);
  const cupReach=span(81.28,81.91,82.32,82.92),notice=span(81.31,81.86,82.18,82.72);
  const cup0=[-9.798,5.198,1.85],cup=add(cup0,[.49*(1-pour),-.154*(1-pour),.117*sin(PI*pour)]);
  cup[0]-=.145*draw;cup[1]-=.072*draw;cup[2]+=.034*sin(PI*draw);
  write(buf,0,15,pivot(cup0,cup,I));
  const fruit0=[-9.84,5.165,2.166];
  // The date stays attached to a single palm across the hand-off.
  const fruit=mix(mix([-9.556,5.052,2.064],[-9.883,5.039,2.32],hand),[-10.054,4.956,2.784],receive);
  const lower=c(74.47,74.98);
  fruit[2]-=.184*lower;fruit[0]+=.084*lower;fruit[1]+=.051*lower;
  fruit[2]+=.083*sin(PI*hand);
  write(buf,1,15,pivot(fruit0,fruit,matrix(.45*hand,receive*1.08)));
  if(before||t>=71.5){
   const watching=span(74,74.79,75.48,76.33)+span(81.03,81.59,82.52,83.08);
   const follow=on(83.82,84.39),cheer=span(84.34,84.83,85.77,86.44);
   const nodToBoy=Math.exp(-(((sec-58.41)*6.1)**2));
   const sx=before?.207*c(56.6,57.68):.256;
   const bend=before?hold(56.62,57.67,57.96,58.71):hold(71.65,72.92,73.12,73.91);
   actor(0,[-9.17,4.77,1.808],.665,1.61,{family:"son",sit:true,root:[-9.17-sx,4.77,1.808],
    dua:childPrayer,shoulder:j=>j>0?.56*bend:0,support:.041*bend-.023*watching,
    bend:.111+.278*bend+.042*childPrayer-.056*cheer,tilt:.154*bend-.079*watching,twist:.432*bend+.126*watching,
    roll:.082*acknowledge+.097*cheer,
    look:before?.66+.85*c(57.9,58.61):.38+.872*hand+.871*watching-.35*childPrayer,
    nod:before?.33-.39*letGo:.17-.641*hand-.142*watching+.154*childPrayer+.105*notice,
    arm:(j,a,L)=>j>0?{at:mix(L(add(before?cup:fruit,before?[.061,-.057,.117]:[.035,-.036,-.042])),a,before?letGo:Math.max(rest,1-on(82.67,83.19))),dir:before?matrix(.673,.031-.234*hand+.222*rest,.31*bend):matrix(.724,-.363+.838*rest,-2.73+2.42*rest)}:null});
   actor(2,[-10.2,6.44,1.808],.946,-1.52,{family:"mother",sit:true,dua:span(75.12,76.17,80.83,81.59),twist:.22-.16*together-.148*acknowledge-.104*follow,look:before?.71-.617*on(57.53,58.11)+.58*on(58.47,58.99):.4+.095*wave(1.92)-.367*together-.289*follow,
     roll:-.127*acknowledge+.067*cheer,
     bend:.14+.042*wave(1.67)+.074*acknowledge,nod:.191+.057*wave(2.19)+.199*together+.194*nodToBoy-.082*cheer,
     arm:(j,a)=>j<0?{at:mix(a,[.531,-.072,.217],span(83.07,84.01,84.38,85.2)),dir:matrix(.15,.21)}:null});
  }
  if(t>=71.5){
   const reach=c(72.32,73.067),reply=on(82.01,82.37)-on(82.39,82.74);
   const close=c(73.15,74.16);
   const fingers=mix([-.053,-.011,-.045],[.036,-.047,-.079],close);
   actor(1,[-10.2,4.77,1.808],1.02,1.57,{family:"father",sit:true,dua:together,look:-1.058+.24*receive+.946*together+.429*notice,
     shoulder:j=>j<0?.99*cupReach+.64*reach*(1-receive):0,support:-.042*cupReach,
     twist:-.386+.317*together-.228*cupReach,
     bend:.211+.096*reach-.237*receive+.308*cupReach,nod:.452+.108*hit(73.28,5)-.217*receive+.157*reply-.211*on(82.35,82.71)*(1-on(82.98,83.67)),roll:-.071*hand-.067*reply,
     arm:(j,a,L)=>j<0?{at:mix(mix(a,L(add(cup,[-.027,-.078,.135])),cupReach),L(add(fruit,fingers)),reach),dir:matrix(-1.29+1.94*close+1.43*cupReach,-.43-.547*close+.42*lower+.941*cupReach,-2.318+.745*close+2.62*cupReach)}:null});
  }
 }
 if(t>=59&&t<71.5){
  const recognize=c(63.91,64.47),dock=on(68.13,69.73),rise=on(69.75,70.89);
  // Every key is a footfall in dock space. The shoe stays planted
  // until its next swing, including when its owner leans or turns.
  function track(L,start,keys){
    let pos=start;
    for(const [a,b,x,y,h,z=.8885] of keys){
      if(sec<=a)break;
      const u=on(a,b),arc=sin(PI*u);
      pos=mix(pos,[x,y,z],u);
      pos[2]+=h*arc;
      if(sec<b)return {at:L(pos),toe:.28*sin(tau*u)};
    }
    return {at:L(pos),toe:0};
  }
  const impulse=(a,k)=>exp(-(((sec-a)*k)**2));
  const sprint=on(70.14,71.27),liftOff=impulse(70.45,11)+impulse(70.73,11)+.68*impulse(70.99,12);
  const catchWeight=impulse(71.32,5.65),squeeze=impulse(71.9,3.82);
  const cuddle=span(70.99,71.42,72.43,72.93), nest=span(71.04,71.5,72.53,73.04);
  const recoil=impulse(71.565,6.036),breatheOut=span(71.57,71.94,72.46,72.83);
  const reachLeft=span(70.86,71.30,72.59,73.02),reachRight=span(70.992,71.49,72.32,72.81);
  const pivotHead=span(71.1,71.43,72.3,72.85);
  const turnBoy=on(72.72,73.42),turnDad=on(72.72,73.48);
  const run=1.042*on(73.2,74.55),mom=1.68*on(72.65,74.72),walk=1.001*on(73.21,74.75);
  const echo=hit(65.39,12.26),lift=hold(64.69,65.18,65.53,65.96);
  const greet=hold(65.71,66.33,67.98,68.71),side=span(70.29,71.21,72.47,73.3);
  const ready=span(69.59,70.12,70.18,70.39),rush=span(70.12,70.43,70.96,71.3);
  const open=span(70.32,70.88,71.14,71.51);
  const bob=sin(6*PI*dock)*span(68.13,68.32,69.53,69.75);
  const boyX=-12.462+1.231*dock-.144*sprint-.008*nest+.24*turnBoy;
  const boyY=-5.44+1.097*dock-1.14*sprint-.025*nest-.027*catchWeight+.018*recoil-.018*breatheOut+run;
  const child=actor(0,[-11.78,-5.44,.833],.65,-.83,{family:"son",face:-.83-.963*dock-.196*sprint-2.724*turnBoy,
   root:[boyX,boyY,.83+.018*liftOff],gait:.3*rush+.56*on(73.33,73.81),distance:1.16*sprint+run,
   compression:.063*ready+.032*abs(bob)+.046*rush-.026*liftOff+.096*catchWeight+.033*nest-.022*recoil+.019*breatheOut,
   support:.046*bob+.028*nest-.042*turnBoy-.045*lift-.038*greet,shoulder:j=>.82*open+.62*(j>0?reachLeft:reachRight)+j*.127*catchWeight,
   foot:(j,L)=>{
    if(sec<68.13)return;
    const start=[-12.462+sin(.83)*j*.0637,-5.44+cos(.83)*j*.0637,.8885];
    return track(L,start,j>0?[
      [68.13,68.51,-12.08,-5.245,.058],[68.61,69.05,-11.546,-4.765,.065],
      [69.13,69.55,-11.184,-4.403,.062],
      [70.145,70.512,-11.216,-4.693,.096],[70.696,71.02,-11.31,-5.383,.105],
      [71.195,71.4,-11.314,-5.495,.062],
      [72.69,73.16,-11.308,-5.416,.081],[73.46,73.76,-11.21,-5.035,.09]
    ]:[
      [68.35,68.781,-12.075,-5.007,.061],[68.893,69.31,-11.582,-4.519,.068],
      [69.39,69.74,-11.301,-4.303,.048],
      [70.378,70.769,-11.406,-5.073,.11],[70.943,71.246,-11.448,-5.442,.083],
      [72.97,73.41,-11.104,-5.326,.077],[73.74,74.07,-11.056,-4.761,.077]
    ]);
   },
   look:.092*wave(2.05)-.128*recognize+.107*side-.47*hit(65.328,5.14)-.54*turnBoy*(1-on(73.4,73.9)),
   nod:.034-.213*recognize+.433*echo-.238*side+.131*nest+.104*catchWeight+.076*ready,
   bend:.123+.169*echo-.078*recognize+.097*lift+.161*ready+.165*rush+.056*catchWeight,
   roll:-.177*nest-.079*pivotHead+.06*recoil,twist:.14*greet-.121*nest+.087*bob-.093*lift+.105*reachLeft-.078*reachRight,
   arm:(j,a,L)=>{
    if(sec>=69.75){
      const lead=span(70.05,70.31,70.6,70.87);
      const waiting=add(a,[j*.134*lead,0,.102*lead]);
      const clasp=j>0?reachLeft:reachRight;
      const palms=mix(mix(waiting,[.29,j*.54,1.341+.064*j],open),[.593+.036*squeeze,j*(.31-.051*breatheOut),1.272+.083*j+.041*catchWeight-.047*breatheOut],clasp);
      return {at:palms,dir:matrix(-j*(.46+.47*cuddle),1.11-1.42*Math.max(open,cuddle),-.55*j*open)};
    }
    if(j<0)return {at:mix(a,L([-12.582,-5.674,1.597-.147*echo]),lift),dir:matrix(-.17-1.186*lift,1.24-1.11*lift+.153*echo,.05+.46*(1-lift))};
    // Two eager sweeps, a shorter third one and a soft stop before the run.
    const beat=9.61*(sec-66.19)-.65*on(67.22,68.03);
    const energy=1-.45*on(67.28,68.16);
    const wrist=mix(add(a,[.043*lift,.041*lift,.036*lift]),[.195+.034*cos(beat+.45),.424+.17*energy*sin(beat),1.71+.068*energy*cos(beat*.5)+.038*sin(beat-.31)],greet);
    return {at:wrist,dir:matrix(.247-.29*lift,1.22-2.55*greet-.144*lift,-.92+.638*greet+.382*energy*sin(beat-.58)*greet)};
   }});
  const watch=span(68.21,69.17,70.21,71.53);
  // She gathers the edge of her orna at the collarbone, glances down
  // as he taps the post, then lets her arm fall. The second lift follows
  // the child's arrival. The hand moves across the chest before settling.
  const gather=hold(64.49,65.51,66.96,68.09)+span(70.72,71.45,72.32,72.86);
  const restOnHip=hold(61.88,63.39,66.49,68.27)+span(69.43,70.77,72.4,73.19);
  actor(2,[-12.24,-4.33,.836],.941,-1.04,{family:"mother",face:-1.04+2.634*on(72.33,73.12),
   root:[-12.24,-4.33+mom,.832],gait:on(72.59,73.13),distance:mom,
   support:-.043*watch+.045*nest-.035*restOnHip,shoulder:j=>j>0?.24*nest+.53*gather:0,
   look:-.26+.293*recognize+.62*watch-.27*side+.462*on(72.02,72.49)-.462*on(73.03,73.65),
   nod:.178+.129*nest+.219*hit(65.44,1.8)+.115*impulse(72.14,4.7),
   bend:.046+.091*nest+.085*hit(65.53,1.77),roll:.091*nest,twist:.176*watch,
   arm:(j,a,L,W,head,S,rib)=>{
    if(j<0)return {at:add(a,[.063*restOnHip,-.012*restOnHip,.024*restOnHip]),dir:matrix(.094,1.19-.189*restOnHip,.78)};
    const home=rib.at([.17,.126-.035*breatheOut,1.22+.036*breatheOut-.014*hit(66.56,5)]);
    const palm=add(mix(a,home,gather),[.142*sin(PI*gather),.04*sin(PI*gather),.01*sin(PI*gather)]);
    return {at:palm,dir:matrix(-.43-1.125*gather,1.175-1.904*gather,-.69-.774*gather),pole:[-.46,.52,-1.31]};
   }});
  if(t>=69.75){
   // The front leg takes his weight first. He opens his arms on the last
   // child footfall and yields at the knees before the hand pats the back.
   const readyArms=span(70.47,71.06,71.19,71.64),pat=on(71.81,72.09)-on(72.15,72.43);
   const root=[-11.75+.039*side-.077*turnDad,-7.499+1.549*rise+walk-.042*catchWeight,.404+.425*rise+.038*sin(PI*rise)];
   actor(1,[-11.75,-5.95,.832],1.02,1.7,{family:"father",face:1.7-.187*rise-.463*side+.056*turnDad,root,distance:walk,gait:.52*on(73.29,73.78),
    support:.071*sin(tau*rise)-.011*side+.024*catchWeight-.027*recoil+.018*breatheOut,
    compression:.061*sin(PI*rise)+.046*readyArms+.127*nest+.081*catchWeight+.022*squeeze-.034*recoil+.016*breatheOut,
    shoulder:j=>.68*readyArms+.76*nest+(j>0?.29*pat:.186*catchWeight),
    tilt:.115*sin(tau*rise)+.067*nest,bend:.101+.28*sin(PI*rise)+.342*nest+.106*side+.036*squeeze,
    look:-.394*side-.213*turnDad+.36*turnDad*(1-on(73.49,73.9)),
    nod:.27+.299*side+.104*nest+.099*impulse(71.52,4.92),roll:-.11*nest,
    foot:(j,L)=>{
     const start=[-11.75-.105*j,-7.499,.497];
     return track(L,start,j<0?[
       [69.759,70.42,-11.59,-6.14,.217,.922],[72.92,73.42,-11.724,-5.738,.102,.922],
       [73.78,74.13,-11.728,-5.253,.098,.922]
     ]:[[70.066,70.89,-11.841,-5.852,.242,.922],[72.68,72.98,-11.931,-5.899,.062,.922],
       [73.36,73.87,-11.952,-5.404,.107,.922]]);
    },
    arm:(j,a,L)=>{
     let hand=mix(a,[.321,.527*j,1.151],sin(PI*rise));
     hand=mix(hand,[.421,.485*j,1.024],readyArms);
     // Track the moving back. The right hand remains in contact during the pat.
     const back=child.chest([-.104-(j===1?.054*pat:0),-j*(.215-.021*squeeze),1.221+.052*j+(j===1?.210*pat:-.018*breatheOut)]);
     hand=mix(hand,L(back),j>0?span(71.11,71.54,72.48,72.99):span(70.99,71.42,72.58,73.13));
     return {at:hand,dir:matrix(-j*(.48*readyArms+1.36*nest),1.136-.853*nest-.82*readyArms,-.24*j*nest),pole:[-.55,.71*j,-.718]};
    }});
  }
 }
 // Deliberate short stride. The stick swings forward on alternate steps,
 // and the right hand follows its crook even while the weight transfers.
 if(sec>=86.5){
  const d=2.41*on(85.94,91.29), u=d/.746, whole=Math.floor(u);
  const lift=ease(((u-whole)-.547)/.453);
  const tip=[5.24+.746*(whole+lift),6.30,2.401+.072*sin(PI*lift)];
  const leanStick=.295*sin(PI*(lift-(u-whole)));
  const wrist=add(tip,[.846*sin(leanStick)-.048,.031,.846*cos(leanStick)+.024]);
  const elder=actor(1,[5.01,6.63,2.401],.938,0,{family:"father",
    root:[5.01+d,6.63,2.401],distance:d*1.534,gait:.647*(1-on(90.414,91.235)),
    support:-.042*cos(tau*u+.32),compression:.023*(1-cos(tau*u)),shoulder:j=>j<0?.38*cos(tau*u+.41):0,bend:.251+.035*cos(tau*u),tilt:.052*cos(tau*u+.48),face:1.45*on(90.63,91.75),
    look:.15+.46*on(88.77,90.17)-.42*on(90.42,91.78),nod:.281+.051*sin(tau*u),
    arm:(j,a,L)=>j<0?{at:L(wrist),dir:matrix(-.05,.234)}:{at:mix(a,[.18,.251,.861],.39)}});
  elder.prop([5.24,6.30,2.401],tip,lean(leanStick));
 }
 return buf;
}
export function pose(t,clock=t,report=null){
 const base=solve(t,clock,report);
 if(t>=86.5 || !(base[771]||base[787]||base[803]||base[819]))return clothProfile(base,[]);
 const recent=[];
 for(let n=1;n<=6;n++)recent.push(solve(Math.max(5,t-n*.055),clock-n*.055));
 return clothProfile(base,recent);
}
export function packet(t,aspect,camera,motion=t){
 return [...uniforms(t,aspect,camera,motion),...pose(t,motion)];
}
