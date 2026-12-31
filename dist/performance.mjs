// Facial action and secondary motion, sampled at absolute film time. No state
// persists across a cut, a pause or a seek. Anatomical left is positive.
const {sin,cos,exp,min,max}=Math;
const clamp=x=>min(1,max(0,x));
export function perform(t,clock,slot,base,child,sit,weight,phase){
 const seed=slot*3.62+base[0]*.238+base[1]*.489;
 const c=(a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
 const beat=(a,b,d,e)=>c(a,b)*(1-c(d,e));
 const hit=(a,r)=>exp(-(((t-a)*r)**2));
 let blink=0,smile=.055,brow=0,look=.12*sin(seed+clock*1.68),height=-.14,jaw=0,tilt=0,nod=0,yaw=0;
 let rotate=0,pitch=0,settle=0,exhale=0,knock=0;
 function blinkAt(...times){
   for(let u of times)blink=max(blink,beat(u-.078,u-.007,u+.023,u+.134));
 }
 const local=(clock+8+.632*seed)%(3.87+.47*cos(seed));
 blink=.96*clamp(1-Math.abs(local-.12)/(local>.12?.138:.067))**1.3;
 if(t<17){
   // Seated diners follow their own hand. Settle the jaw between small bites.
   const at=child?14.02:slot===1?15.54:slot===0?12.43:11.57;
   const lower=beat(at-1.27,at-.94,at-.81,at-.33);
   const eating=beat(at-.09,at+.15,at+1.04,at+1.81);
   blinkAt(at-.98,at+.43,at+2.67);
   height=-.23-.33*lower+.19*eating;
   look-=.23*lower;
   smile=.13+.12*eating;
   nod=.049*lower+.016*sin(12*(t-at))*eating;
   jaw=.49*hit(at,6.3)+eating*(.113+.093*sin(12*(t-at)));
   // The eyes lead each change of attention and the shoulders settle last.
   if(child){
     const offered=beat(10.53,11.03,11.73,12.81);
     const answer=beat(14.55,15.22,16.35,16.914);
     height+=.455*offered+.573*answer;
     look+=.486*offered-.491*answer;
     smile+=.246*offered+.285*answer;
     brow+=.186*hit(11.34,4.36);
     nod-=.098*offered+.128*answer;
     tilt+=.075*offered-.058*answer;
   }else if(slot===1){
     const offer=beat(10.38,11.21,12.1,12.84);
     const glance=beat(12.56,13.02,13.39,14.22);
     smile+=.286*glance;look-=.34*glance;
     tilt-=.082*glance;settle+=.02*offer;
     nod+=.045*hit(13.31,5.18)-.055*glance;
   }else if(slot===0){
     yaw+=.102*beat(9.74,10.53,10.81,11.47);
     nod+=.05*hit(10.885,4.87);
   }
   if(slot===3){
     jaw=0;look=-.18;smile=.15;height=-.47;
     pitch=.063*beat(10.42,11.08,11.31,11.88);
     rotate=.073*beat(10.33,10.93,11.28,11.76);
   }
 }else if(t>=19.16&&t<31.52&&slot<2){
   const glance=child?beat(27.98,28.37,28.89,29.39):beat(27.71,28.14,28.66,29.21);
   blink=0;blinkAt(...child?[27.28,29.12,30.762]:[26.71,27.71,30.399]);
   const sign=child?-1:1;
   look=sin(t*3.72)*.132+sign*.537*glance;
   height=-.54+(child?.98:.25)*glance;
   yaw=sign*(child?.378:.546)*glance;
   nod=-(child?.633:.152)*glance+.037*hit(30.67,5.42);
   smile=.07+glance*(child?.516:.722);brow=.31*glance;
   tilt=sign*.117*glance;rotate=sign*.113*glance;
 }else if(t>=52.76&&t<56.5&&slot<2){
   const meet=c(child?54.5:54.79,child?54.89:55.15);
   blink=0;blinkAt(...child?[53.5,54.89,56.121]:[53.69,55.284,56.357]);
   height=child?-.13+.87*meet-.78*hit(56.089,7):-.62+.534*c(55.23,55.6);
   look=(child?.25:-.38)*(1-meet);
   smile=.087+(child?.88:.81)*c(child?55.153:55.33,child?55.848:55.976);
   brow=.6*hit(child?55.15:55.62,3.481);jaw=(child?.37:.19)*hit(55.888,4);
   tilt=(child?.108:-.132)*meet;nod=child?-.065*hit(55.647,5):.104*hit(55.867,7.34);
   settle=.028*meet;exhale=c(55.77,56.22);
 }else if(t>=56.5&&t<59&&slot!==3){
   const wait=c(57.71,58.134);
   blinkAt(child?58.02:57.392);
   brow=(child?.44:.134)*wait;smile=.109*(1-wait);
   look=child?.752*wait:-.49; height=child?-.48+.81*wait:-.4;
   nod=.084*hit(57.59,3);tilt=child?.068*wait:0;
 }else if(t>=59&&t<71.5){
   const hear=c(63.81,64.26),joy=c(64.31,65.267);
   if(child){
     blink=0;blinkAt(60.025,62.39,63.957,65.447,67.33,70.16);
     brow=.62*beat(59.21,60.03,62.94,63.9)+.968*hit(64.35,3.11)+.19*joy;
     smile=.949*joy;look=.552*sin((t-60)*2.36)*(1-hear)-.44*hear;
     height=-.37+.737*hear;jaw=.675*hit(64.36,3.13)+.312*joy;
     nod=.141*(1-hear)-.059*hit(64.39,4.93);rotate=-.08*hear;tilt=.102*(1-hear);
     pitch=-.088*hit(64.436,4.7);knock=hit(65.414,11);
   }else{
     smile=.079+.747*joy;brow=.41*hit(64.72,2.3);tilt=-.043*joy;
     blinkAt(slot===3?63.293:64.117,slot===2?69.128:70.61);
     look=slot===2?-.61*beat(64.21,64.66,65.513,65.91):.273*joy;
     if(slot===2)yaw=-.372*beat(64.45,64.87,65.45,66.22);
   }
 }else if(t>=71.5&&t<75){
   blink=0;
   if(child){
     blinkAt(71.89,73.465,74.81);
     look=.47;height=-.23+.93*c(71.931,72.493);
     smile=.31+.65*c(72.27,73.48);jaw=.37*hit(73.138,3.5);
     brow=.7*hit(72.94,2.08);tilt=.136*c(72.22,72.8);nod=.072*hit(73.71,6);
   }else if(slot===1){
     blinkAt(71.657,73.289,74.433);
     const regard=beat(72.636,72.936,73.592,73.947);
     look=-.26-.538*regard;height=-.51+.646*regard;
     smile=.118+.789*beat(72.396,73.12,73.611,74.334)+.23*c(74.428,74.765);
     jaw=.914*beat(73.94,74.323,74.505,74.742);
     brow=.38*regard;tilt=-.097*regard;nod=-.15*regard;
     yaw=-.207*regard;exhale=c(74.4,74.915);
   }else{
     blinkAt(72.469,74.11);smile=.38+.38*c(72.73,73.73);look=-.38;
     nod=.061*hit(73.754,4.14);tilt=.112;
   }
 }else{
   if(child){smile=.57;look=.46;height=.27;}
   if(slot===3&&t>=40&&t<45){
    const surprise=beat(41.23,41.71,43.42,44.03);
    brow=.93*hit(41.643,4.53);smile=.69*c(42.1,42.886);height=-.647*surprise;
    tilt=-.173*surprise;nod=.071*hit(42.074,4.93);look=-.61*surprise;
   }
 }
 // Follow the embrace in real time even when the boat clock has slowed.
 if(clock>=69.75&&clock<74&&slot<3){
   const close=(a,b)=>{let u=clamp((clock-a)/(b-a));return u*u*(3-2*u);};
   const held=close(71.19,71.5)*(1-close(72.27,72.72));
   const release=close(72.49,72.91)*(1-close(73.12,73.44));
   if(slot!==2){
    blink=max(blink,(child?.89:.74)*held);
    height+=(child?.54:-.29)*release;
    smile+=.093*release;
    nod+=(child?-.132:.14)*release;
    settle-=(child?.046:.061)*held;
    exhale+=.81*held;
   }else{tilt-=.073*held; smile+=.126*held;}
 }
 const breath=sin(clock*(child?2.58:1.96)+seed)+.27*cos(clock*3.58+.57*seed)-exhale;
 const balance=.015*sin(clock*.884+seed)+.0044*sin(clock*2.133+seed-.45);
 settle+=.0082*breath+.021*knock;
 const lag=weight*sin(phase-.64)+.38*knock+.08*sin(clock*2.39+seed-.4);
 return {blink,smile,brow,look,height,jaw,tilt,nod,yaw,rotate,pitch,settle,breath,balance,lag};
}
