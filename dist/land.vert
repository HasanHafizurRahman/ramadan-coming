layout(location=0) in vec3 wp;
layout(location=1) in vec2 mt;
layout(location=2) in vec4 rgb;
layout(location=3) in vec4 norm;
layout(location=4) in vec4 bake;
out vec3 vWorld;out vec3 vCol;out vec3 vNorm;flat out int vType;
out vec3 vTailor;flat out int vCut;
out float vDep;out vec3 vRest;
// A point in a sleeve is bound to the segment between two moving landmarks.
// Rodrigues' shortest rotation keeps the original cuff radius at a deep bend.
void spanBone(inout vec3 q,inout vec3 normal,vec3 A,vec3 B,vec3 C,vec3 D){
 vec3 u=normalize(B-A),v=normalize(D-C),w=cross(u,v);
 vec3 along=q-A;
 float a1=dot(along,u);
 along-=u*a1;
 float inv=1./max(.005,1.+dot(u,v));
 q=C+(D-C)*(a1/length(B-A))+along+cross(w,along)+cross(w,cross(w,along))*inv;
 normal=normal+cross(w,normal)+cross(w,cross(w,normal))*inv;
}
vec3 armElbow(vec3 sh,vec3 aim,vec3 pole){
 vec3 v=aim-sh;
 float d=max(.03,length(v));
 v/=d;
 vec3 bend=normalize(pole-v*dot(pole,v));
 return (sh+aim)*.5+bend*sqrt(max(.0004,.0961-.25*d*d));
}
// Each cook aims his arm at the moving handle in world space. Position,
// rotation and lift are sampled from the same curves used on the utensils.
void serve(int id,int part,inout vec3 p,inout vec3 n){
 bool fry=id==152;
 vec3 origin=fry?vec3(26.43,4.36,1.684):vec3(27.789,6.214,1.677);
 float s=fry?.977:1.096;
 float az=fry?3.14159265:-1.58;
 float scoop=curve(47.86,49.,T)*(1.-curve(49.78,50.73,T))+.83*curve(76.73,77.83,nowSec)*curve(78.84,77.96,nowSec);
 float tilt=curve(50.53,51.03,T)*(1.-curve(51.97,52.56,T));
 float act=fry?scoop:tilt;
 float wind=sin(mtime*2.72+az);
 float look=fry?.12+.081*wind:.135*wind;
 float bend=fry?.063-.129*act:.021+.096*act;
 float nod=fry?.38-.16*act:.393+.075*act;
 float bl=mod(mtime+(fry?.69:.137),3.392);
 float blink=curve(.0,.078,bl)*curve(.214,.094,bl);
 vec3 q=(p-origin)/s;
 q.xy=rot(q.xy,-az);n.xy=rot(n.xy,-az);
 vec3 hip=vec3(0.,0.,.872),neck=vec3(.027,0.,1.482);
 vec3 sway=vec3(.012*wind,-.014*act,.004*wind);
 if(part==2||part>=16){
   if(part==16||part==17||part==22||part==23){
     q.z=mix(q.z,1.604,blink*curve(.018,.008,abs(q.z-1.605)));
     if(part==16||part==17)q.x-=.014*blink;
   }
   q-=neck;q.xy=rot(q.xy,look);n.xy=rot(n.xy,look);
   q.xz=rot(q.xz,-nod);n.xz=rot(n.xz,-nod);q+=neck;
 }
 if(part==1||part==2||part>=16){
   float wt=curve(.69,1.043,q.z);
   q.xz=hip.xz+rot(q.xz-hip.xz,-bend*wt);n.xz=rot(n.xz,-bend*wt);
   q+=sway*wt;
 }else if(part>=3&&part<=8){
   bool right=part>=6;float signArm=right?-1.:1.;
   vec3 sh=vec3(0.,signArm*.195,1.373),e=vec3(.032,signArm*.218,1.081),w=vec3(.091,signArm*.212,.84);
   vec3 S=sh+sway;S.xz=hip.xz+rot(sh.xz-hip.xz,-bend);
   vec3 wrist;
   float turn=0.,angle=0.;
   if(right){
    vec3 handle;
    if(fry){
     handle=vec3(26.044,4.31,2.991)+scoop*vec3(.012,.035,.381-.209*1.074);
     turn=1.314;angle=.078-.157*act;
    }else{
     vec2 grip=vec2(5.51,3.371)+rot(vec2(.36,-.017),.363+.759*tilt)+vec2(.139,-.076)*(1.-tilt);
     handle=vec3(27.603,grip);
     turn=1.278;angle=.14+.27*act;
    }
    wrist=(handle-origin)/s;wrist.xy=rot(wrist.xy,-az);
    wrist-=vec3(.021,.076,-.018);
   }else{
    wrist=fry?vec3(.116+.027*wind,.246,.816+.042*act):vec3(.383,.126,1.233+.046*wind);
    turn=fry?-.068:-.416;angle=fry?-1.156:-.321;
   }
   vec3 E=armElbow(S,wrist,vec3(-.29,.648*signArm,-.714));
   if(part!=5&&part!=8){
     float lower=curve(e.z+.09,e.z-.09,q.z);
     vec3 bq=q,bn=n;
     spanBone(q,n,sh,e,S,E);spanBone(bq,bn,e,w,E,wrist);
     q=mix(q,bq,lower);n=normalize(mix(n,bn,lower));
   }
   else{
     q-=w;q.xz=rot(q.xz,angle);q.xy=rot(q.xy,turn);q+=wrist;
     n.xz=rot(n.xz,angle);n.xy=rot(n.xy,turn);
   }
 }
 q.xy=rot(q.xy,az);p=origin+q*s;n.xy=rot(n.xy,az);
}
void company(int j,int part,float unitSize,inout vec3 p,inout vec3 n,inout vec3 tint){
 bool prayer=j>=180&&j<210,meal=j>=210&&j<238,bazaar=j>=238;
 bool lane=j>=123&&j<132;
 float i=float(j);
 float az=0.,face=0.,h=0.,nod=0.,look=0.,lean=0.,twist=0.,rock=0.,roll=0.;
 vec3 centre=vec3(0.),move=vec3(0.),sway=vec3(0.);
 float shift=0.,phase=0.,stride=0.,gait=0.,leanBow=0.,reach=0.,eat=0.,side=1.;
 float seed=i*2.3987;
 float sec=mtime*(1.736+.337*sin(seed))+.735*seed;
 float still=curve(75.19+.14*sin(seed),76.32+.22*sin(seed),nowSec)*curve(81.69+.16*cos(seed),80.84+.17*cos(seed),nowSec);
 float breath=sin(sec)*.0121+.00624*cos(sec*1.36);
 bool carry=false,vendor=false;
 // Look, hand and weight need distinct clocks. The family at this end
 // of the table gives the cue. Other people notice in turn.
 float rest=fract(sin(i*17.132)*418.19);
 float pause=0.,offer=0.,passed=0.,chew=0.,mark=0.;
 float laterality=2.*step(.5,fract(seed*.131)) - 1.;
 float batch=fract(i*.618034+.073);
 if(prayer){
   float alongRow=floor((i-180.)*.5)-7.,row=mod(i,2.);
   centre=vec3(7.9+.907*alongRow,8.16+1.23*row,2.398);
   az=1.5707963;face=az;
   float follow=.029*sin(seed)+.064*(1.-row)+.057*step(unitSize,.76);
   leanBow=curve(87.83+follow,89.31+follow,nowSec)*(1.-curve(90.24+follow,91.69+follow,nowSec));
   lean=leanBow*(1.456+.024*sin(seed*.4))+.031+breath*.39;
   nod=(.254+.041*cos(seed))*(1.-leanBow);
   sway=vec3(-.087*leanBow,0.,-.038*leanBow);
   reach=curve(87.76+follow,89.18+follow,nowSec)*(1.-curve(90.35+follow,91.8+follow,nowSec));
 }else if(meal){
   float jx=floor((i-210.)*.5),k=mod(jx,7.);
   h=.54;side=2.*mod(i,2.)-1.;
   float x=(jx<7.?-23.:-10.2)+k*1.031;
   centre=vec3(x,5.33+.5*sin(x*.36)+side*.824,1.811);
   az=-side*1.57;face=az;
   float delay=.06+.34*batch+.19*rest;
   float glance=curve(56.29+delay,56.9+delay,T)*curve(59.27,57.99+delay,T);
   float nearMat=curve(6.45,.87,abs(x+9.94));
   float settle=curve(74.015+delay,74.53+delay,nowSec)*curve(75.6+delay,74.884+delay,nowSec);
   float listen=nearMat*curve(81.02+delay,81.63+delay,nowSec)*curve(84.39,82.78+delay,nowSec);
   // Hold the meal until after dua. Some offer food to the next seat,
   // some lift a bite, some keep watching instead of all moving as one.
   float first=81.65+1.92*batch+.51*rest+(unitSize<.8?.11:.0);
   float speed=.84+.37*rest;
   float u=(nowSec-first)/speed;
   float role=mod(5.*k+3.*floor(jx/7.)+2.*step(0.,side),7.);
   float serves=step(4.5,role);
   float receives=1.-step(.5,role);
   float watch=nearMat*(.804*glance+.627*settle+.58*listen);
   float attention=curve(-.432,.167,u)*curve(1.65,.41,u);
   float take=curve(.016,.683,u)*curve(1.515,.89,u);
   float lift=curve(.864,1.654,u)*curve(2.71,1.933,u);
   float linger=curve(1.718,2.107,u)*curve(3.81,2.47,u);
   reach=take*(1.-receives*.44);
   eat=lift*(1.-max(serves,receives));
   offer=serves*curve(.602,1.476,u)*curve(2.69,1.811,u);
   passed=receives*curve(.77,1.396,u)*curve(2.65,1.873,u);
   chew=linger*(1.-serves);
   float posture=sin(.75*seed+.75);
   float shiftEye=sin((.681+.148*rest)*sec+1.9*batch);
   float drift=.5+.5*cos(.718*sec+seed);
   float glanceTo=side*(jx<7.?.643:-.721);
   float greet=.32*curve(.18,.7,shiftEye)*laterality;
   float glanceAcross=.206*laterality*(glance+settle);
   float prepare=attention*curve(81.09,81.51,nowSec);
   lean=.073+breath+.072*posture+.252*reach+.147*eat+.112*offer+.073*passed+.058*prepare+.056*listen;
   look=.081*shiftEye+greet*(1.-prepare)+watch*glanceTo+glanceAcross+laterality*(.392*offer+.272*passed);
   nod=.143+.078*cos(seed)+.04*sin(sec)+.246*reach+.168*prepare+.069*eat-.118*watch;
   nod+=.079*settle*cos(7.14*nowSec+seed)+.041*chew*sin(12.09*mtime+seed);
   nod+=.024*passed+.057*listen*cos(8.92*nowSec+seed);
   look*=1.-.94*still;nod=mix(nod,.363+.039*cos(seed),still);
   twist=.345*look-.117*reach+.052*posture+.11*laterality*offer;
   roll=.083*cos(.7*sec)*watch+.024*reach+.044*posture-.033*listen-.057*offer;
   sway.y=.021*cos(sec*.59)+.031*reach+.023*posture+.017*laterality*drift;
   sway.z=.014*prepare-.009*eat+.013*settle;
 }else if(bazaar){
   vendor=j>=243;
   float k=i-(vendor?243.:238.);
   centre=vec3(22.3+k*2.71,vendor?6.922:4.285,vendor?1.689:1.673);
   az=vendor?-1.49:1.6415926;face=az;
   float delay=.227*k+.31*rest+(vendor?.05:.35);
   reach=curve(44.679+delay,45.561+delay,T)*curve(47.812+delay,46.124+delay,T);
   float glance=curve(45.89+delay,46.521+delay,T);
   float hush=curve(77.96+delay*.29,78.78+delay*.223,nowSec);
   reach+=curve(77.21+delay*.28,77.82+delay*.24,nowSec)*(1.-hush);
   // A shopkeeper acknowledges the order. The customer turns towards
   // the pan. At dusk the trays settle before the village falls quiet.
   mark=curve(45.13+delay,45.66+delay,T)*curve(46.91+delay,46.32+delay,T);
   float lift=curve(47.27+delay,47.89+delay,T)*curve(49.82+delay,48.93+delay,T);
   float checkTray=curve(50.048+delay,50.791+delay,T)*curve(52.483+delay,51.41+delay,T);
   float bid=(vendor?lift:checkTray)*(1.-hush);
   offer=bid*(.75+.25*rest);
   reach=ss(reach+offer*.78);glance*=1.-hush;
   glance+=.64*lift*(vendor?.34:-1.12);
   breath-=.037*hush;
   lean=(vendor?.115:.042)+.108*reach+breath;
   look=(vendor?-.15:.19)+sin(.81*sec)*.21+(vendor?1.:-1.)*.441*glance;
   nod=.194+.209*reach+.063*cos(sec);
   twist=.249*look-.211*reach;
   sway.y=.038*sin(sec*.693);roll=-.042*sin(sec*.693);
   look+=.186*laterality*mark+.181*offer;
   twist+=.122*laterality*mark+.081*checkTray;
   nod+=.143*mark*sin(7.8*(T-delay))-.08*offer+.111*hush;
   lean+=.049*bid+.054*mark+.02*laterality*sin(sec*.92);
   sway.z+=.014*bid-.015*mark;
 }else{
   float k=i-(lane?123.:11.),alternate=mod(k,2.);
   centre=lane?vec3(7.8+3.07*k,28.14+.41*mod(k,3.),1.679):vec3(-29.+4.44*k,4.11+.161*mod(k,3.),1.73);
   az=3.14159265*(lane?alternate:1.-alternate);
   float baseSpeed=lane?.412:.27;
   float centreTime=lane?42.1:48.1;
   // Time is reparameterised monotonically. Each walker slows before
   // a moment of interest and resumes at their own cadence.
   float cueTime=lane?(39.21+1.04*mod(k,4.)):(45.82+.67*mod(k,6.));
   float pauseTime=cueTime+.471+.71*batch;
   float slow=curve(cueTime,pauseTime,mtime);
   float offset=(mtime-centreTime)*(.39*(rest-.5))-.186*(slow-.5);
   float clock=mtime*baseSpeed+(lane?k*1.72:i*1.7)+offset*baseSpeed;
   pause=curve(cueTime-.48,cueTime+.14,mtime)*curve(pauseTime+.59,pauseTime-.16,mtime);
   pause*=.41+.59*rest;
   float signV=lane?1.:(mod(i,2.)<.5?-1.:1.);
   float vel=cos(clock)*signV;
   shift=(lane?2.286:3.19)*sin(clock)*signV;
   face=3.141593*curve(.162,-.162,vel);
   move.x=shift;carry=mod(k,3.)!=0.;
   if(!lane&&centre.x>19.){
     // Keep passers-by on the waterside of the hot stove and the customers.
     move.y=3.265-centre.y-.062*alternate;
   }
   if(!lane){
     move.y+=.087*sin(seed);
     move.z=-.057;
   }
   stride=shift*(vel<0.?-1.:1.)/(1.172*unitSize)+.176*k;
   phase=stride*TAU;gait=curve(.15,.291,abs(vel));
   lean=.048+.038*gait+breath;
   twist=-.098*gait*cos(phase-.34);
   look=.164*sin(sec*.319)+.197*sin(sec*.594);
   float lookAtStall=(!lane&&centre.x>19.)?sign(vel):laterality;
   look+=.64*pause*lookAtStall;
   twist+=.149*pause*lookAtStall;
   nod=.098+.086*cos(sec*.491)+.023*gait*cos(2.*phase);
   roll=.027*gait*sin(phase-.23);
   sway=vec3(0.,.029*gait*sin(phase+.23),.018*gait*sin(phase*2.-.62));
 }
 // Individual changes of balance around planted feet. Look before turning.
 if(!prayer){
    float attention=sin(.75*sec+.54*sin(sec));
    float busy=(meal?1.-still:1.)*(1.-.59*reach);
    float cue=curve(.315,.882,attention);
    look+=busy*(.146*cue*side+.038*sin(2.19*sec));
    roll+=busy*.029*sin(.944*sec-.7);
    lean+=busy*.022*cos(1.23*sec);
    nod+=busy*(.043*cos(.837*sec)+.055*cue);
    sway.y+=.015*busy*sin(.817*sec-.482);
 }
 vec3 q=(p-centre)/unitSize;
 q.xy=rot(q.xy,-az);n.xy=rot(n.xy,-az);
 float height=q.z+h;
 bool cloth=(int(mt.x+.5)==19||int(mt.x+.5)==20);
 if(!prayer&&cloth&&part==1){
   // Map the dyes from the same outfit index as figure() in the baker.
   float k=lane?i-123.:i-11.;
   float coat=meal?mod(2.*mod(floor((i-210.)*.5),7.)+step(224.,i)+2.*(side+1.),9.):
        bazaar?0.:lane?mod(k*3.+4.,9.):mod(4.+k,9.);
   bool draped=coat==1.||coat==2.;
   vCut=draped?5:1;vTailor=vec3(q.xy,height);
   float under=curve(.92,.713,height)*(meal?curve(.577,.69,height):1.);
   float tension=curve(.93,1.198,height)*curve(1.45,1.33,height);
   float slip=.96*sec-5.28*height+4.11*q.y;
   float sidePhase=sin(slip)+.38*sin(slip*1.43+seed);
   float weight=meal?reach+.63*offer+.37*eat:gait*cos(phase-.78);
   float rim=curve(.12,.214,length(q.xy))*curve(1.45,1.16,height);
   float lift=draped?.81*rim*(1.-under):under;
   q.x+=.012*under*sidePhase+.015*lift*weight+.007*tension*breath;
   q.y+=.017*lift*sin(slip+.9)+.018*under*weight;
   q.z+=.011*under*abs(weight)+.009*lift*cos(slip+q.x*3.);
   n.xy=rot(n.xy,.102*lift*sin(1.8*slip));
   tint*=1.+.072*lift*sin(1.8*slip);
 }
 if(part==2&&int(mt.x+.5)==19&&height>1.644&&rgb.r>.632){
   vTailor=vec3(q.xy,height);vCut=3;
 }
 if(part==1)tint*=1.-.21*curve(1.27,1.429,height)*curve(.256,.066,length(q.xy));
 if(part==3||part==6)tint*=1.-.173*curve(.239,.135,abs(q.y));
 vec3 pivot=vec3(0.,0.,.84-h);
 vec3 delta=sway+pivot;
 float signArm=part<6?1.:-1.;
 bool arms=part>=3&&part<=8;
 if(part>=9&&part<15){
   float sideLeg=part<12?1.:-1.;
   vec3 hip=vec3(0.,.093*sideLeg,.852),knee=vec3(.029,.096*sideLeg,.459),ankle=vec3(0.,.098*sideLeg,.09);
   float stepN=fract(stride+(sideLeg>0.?0.:.5));
   float f=ss((stepN-.566)/.434);
   float high=sin(3.14159265*f);
   vec3 sole=ankle+gait*vec3(1.172*(.283-stepN+curve(0.,1.,f)),.011*high*sideLeg,.119*high*high);
   vec3 h0=hip+sway,kn;
   float dist=length(sole-h0);
   vec3 dir=normalize(sole-h0);
   kn=(h0+sole)*.5+normalize(vec3(1.,0.,0.)-dir*dir.x)*sqrt(max(.00064,.154-.25*dist*dist));
   if(part==9||part==12)spanBone(q,n,hip,knee,h0,kn);
   else if(part==10||part==13)spanBone(q,n,knee,ankle,kn,sole);
   else{
    float angle=-.252*sin(f*TAU)*gait;
    // Lower the heel first. Enforce clearance of the toe at push-off.
    sole.z+=.04*max(0.,-sin(angle))+.016*max(0.,sin(angle));
    q.xz=ankle.xz+rot(q.xz-ankle.xz,angle);n.xz=rot(n.xz,angle);
    q+=sole-ankle;
   }
 }else if(part!=0){
   vec3 neck=vec3(.027,0.,1.482-h);
   if(part==2||(part>=16&&part<=23)){
     if(part==16||part==17||part==22||part==23){
       float blink=curve(.027,.004,abs(fract(mtime*(.211+.174*batch)+rest)-.5));
       q.z=mix(q.z,1.602-h,blink*curve(.028,.007,abs(q.z-1.604+h)));
       if(part<=17)q.x-=.014*blink;
     }
     q-=neck;
     q.xy=rot(q.xy,look);n.xy=rot(n.xy,look);
     q.xz=rot(q.xz,-nod);n.xz=rot(n.xz,-nod);
     q.yz=rot(q.yz,.064*sin(sec*.93)*(prayer?.1:1.));q+=neck;
   }
   if(arms){
     vec3 sh=vec3(0.,.195*signArm,1.373-h),e=vec3(.032,.218*signArm,1.081-h);
     vec3 w=prayer?vec3(.144,-.028*signArm,1.157+.027*signArm):
        (meal||carry)?vec3(.346,.102*signArm,1.01-h):vec3(.091,.212*signArm,.84);
     vec3 S=sh-pivot;
     S.xy=rot(S.xy,twist);S.xz=rot(S.xz,-lean);S.yz=rot(S.yz,roll);S+=delta;
     vec3 aim=w;
     float curl=0.;
     if(prayer){
       aim=mix(w,vec3(.061,.114*signArm,.511),reach);
       aim.y+=.133*signArm*sin(3.14159*reach);curl=-1.61*reach;
     }else if(meal){
       bool activeArm=signArm<0.;
       aim=vec3(.275+.038*sin(seed+signArm),(.185+.038*cos(seed))*signArm,.258+.013*sin(sec)+.034*cos(seed+signArm*1.4));
       if(activeArm){
        float lift=sin(eat*3.14159);
        float nearPlate=clamp(.55/unitSize,.491,.627);
        aim=mix(aim,vec3(nearPlate,-.047-.081*rest,.119+.022*rest),reach);
        aim=mix(aim,vec3(.289,-.051,.864+.035*rest),eat);
        aim+=vec3(.067,-.048,.059)*lift;
        aim=mix(aim,vec3(.474,laterality*.247,.428),offer);
        aim=mix(aim,vec3(.443,-.139,.313),passed);
        curl=-.349+1.057*eat-.141*reach+.66*offer+.203*passed;
       }else{aim.x+=.087*reach;aim.z+=.079*reach+.033*sin(.72*sec);curl=-.634+.19*cos(seed);}
       aim=mix(aim,vec3(.274+.026*cos(seed),(.093+.014*sin(seed))*signArm,.751+.053*cos(seed)+.009*sin(sec)),still);
       curl=mix(curl,.91,still);
     }else if(carry){
       aim+=vec3(.026,0.,.009)+sway;curl=.055;
     }else if(bazaar){
       vec3 dest=vec3(vendor?.543:.437,signArm*.126,vendor?1.41:1.302);
       dest+=vec3(.041*offer,.088*laterality*offer,.068*offer);
       aim=mix(w,dest,signArm<0.?reach:(vendor?.38+.37*mark:.138+.266*offer));
       curl=(signArm<0.?reach:.28)*1.129;
     }else{
       aim=vec3(.061-.257*gait*signArm*cos(phase-.349),signArm*.241,.815+.089*gait+.041*signArm*gait*cos(phase-.58));
       curl=-.316*gait*signArm*cos(phase-.616);
     }
     if(!prayer&&cloth&&part!=5&&part!=8){
     float fold=curve(.185,.046,abs(height-1.091));
     float compression=ss((.593-length(aim-S))*3.8);
     float rollSleeve=sin(68.*height+12.*q.y+compression*2.7);
     q.y+=signArm*.009*rollSleeve*fold;
     q.x+=.011*fold*compression;
     tint*=1.-.128*fold*(.71+.54*rollSleeve);
     }
     vec3 E=armElbow(S,aim,vec3(-.691,.48*signArm,-.878));
     // All fitted figures share the same relaxed arm. The targets above
     // still belong to the original prop choreography.
     w=vec3(.091,.212*signArm,.84-h);
     if(!meal&&!carry&&!prayer)curl-=1.19*(1.-reach);
     if(part!=5&&part!=8){
       vec3 bq=q,bn=n;
       float lower=curve(e.z+.081,e.z-.081,q.z);
       spanBone(q,n,sh,e,S,E);spanBone(bq,bn,e,w,E,aim);
       q=mix(q,bq,lower);n=normalize(mix(n,bn,lower));
     }else{q-=w;q.xz=rot(q.xz,curl);n.xz=rot(n.xz,curl);q+=aim;}
   }else{
     float influence=part==1?curve(meal?.558:.707,meal?.889:.991,height):1.;
     if(part==15){q+=sway+vec3(.026,0.,.009);}
     else{
       q-=pivot;
       q.xy=rot(q.xy,twist*influence);n.xy=rot(n.xy,twist*influence);
       q.xz=rot(q.xz,-lean*influence);n.xz=rot(n.xz,-lean*influence);
       q.yz=rot(q.yz,roll*influence);n.yz=rot(n.yz,roll*influence);
       q+=pivot+sway*influence;
       if(part==1){
         float hem=curve(.951,.556,height);
         q.x+=hem*(.103*gait*sign(q.y)*cos(phase-.681)+.014*sin(sec+q.z*8.));
         q.z+=hem*gait*.041*abs(cos(phase));
         tint*=1.-.172*curve(1.33,1.466,height);
       }
     }
   }
 }
 q.xy=rot(q.xy,face);n.xy=rot(n.xy,face);
 p=centre+move+q*unitSize;
}
// 64 joint transforms, then four vec4s per principal artist: rest frame,
// costume and stride, expression, gaze and secondary motion.
// The last eight vec4s contain the lag of shoulder cloth, lower hems
// and sleeve caps sampled from the solved world-space motion.
uniform vec4 rig[216];
vec3 mounted(int i,vec4 q){
 return vec3(dot(rig[i],q),dot(rig[i+1],q),dot(rig[i+2],q));
}
// Continuous facial surface in metrically fitted coordinates. The leading
// eyelid and brow, lip corners and responding cheek move with the underlying
// vertices. No separate cheek or jaw pieces are rotated over the face.
void familyExpression(inout vec3 q,int part,int mat,bool boy,bool mother,vec4 f,vec4 g,inout vec3 tint){
 vec3 origin=vec3(boy||mother?.019:.015,0.,boy?1.578:mother?1.591:1.60);
 vec3 scale=boy?vec3(.01196,.01311,.01293):mother?vec3(.0101,.01046,.01069):vec3(.01038,.01094,.0106);
 vec3 a=(q-origin)/scale;
 float u=abs(a.y),side=sign(a.y);
 float front=curve(5.,8.,a.x);
 float smile=f.y*(.882+.131*side);
 float closing=ss(f.x+.087*smile+.036*side*f.x*(1.-f.x));
 float lip=boy?-5.57:mother?-6.28:-6.59;
 float lateral=curve(.18,2.42,u);
 float corner=curve(4.48,2.65,u)*curve(2.51,.21,abs(a.z-lip));
 float jaw=curve(lip+1.23,lip-.44,a.z)*curve(5.18,2.79,u);
 float brows=curve(.86,1.8,a.z)*curve(3.54,2.05,a.z)*curve(6.13,4.654,u);
 float orbit=curve(.72,1.69,u)*curve(5.27,4.35,u)*curve(1.45,.48,abs(a.z+.09));
 float cheek=curve(.77,2.5,u)*curve(6.4,4.58,u)*curve(-5.8,-2.94,a.z)*curve(-.51,-1.91,a.z);
 float lid=-.151+.065*(u-2.97)+.088*smile;
 if(part==17){
   a.y+=.291*f.w;
   a.z+=.178*g.x;
 }
 if(part==16||part==17){
   if(part==16)tint*=.423;
   a.z=mix(a.z,lid,closing);
   a.x-=1.81*curve(.38,.93,closing);
 }else if(part==22||part==23||part==2){
   a.z=mix(a.z,lid,closing*orbit*front);
   a.x+=.054*closing*orbit;
 }
 float raise=(.31*f.z+.152*smile)*front;
 a.z+=(raise+.076*side*f.w)*(part==18?1.:brows);
 // The lower lid travels up a little as the cheek rises.
 a.z+=.109*smile*orbit*front*curve(-.04,-.58,a.z);
 a.y+=.047*side*g.y*jaw*front;
 a.z+=smile*(corner*(.557*lateral-.035)+.25*cheek)*front;
 a.x+=smile*(.203*cheek-.183*corner*lateral)*front;
 a.y+=smile*(.341*corner*lateral+.175*cheek)*side*front;
 a.z-=g.y*front*(part==21?.63:part==20?-.046:part==19?.29:.66*jaw);
 if(part==19)a.z+=(a.z-lip)*g.y*.39;
 if(part==2&&mat==18){
   tint*=1.-.217*orbit*front;
   tint*=1.-.29*curve(-6.21,-9.64,a.z)*curve(4.61,1.83,a.x);
   tint*=1.-.164*curve(.47,3.73,a.z)*curve(5.65,3.43,u)*front;
   tint*=vec3(1.+.054*cheek,1.-.11*cheek,1.-.134*cheek);
 }
 q=origin+a*scale;
}

void animateFace(inout vec3 q,int part,bool child,bool woman,vec4 f,vec4 g,inout vec3 tint){
 float k=child?1.251:woman?1.006:1.019;
 vec3 org=vec3(.026,0.,1.485);
 vec3 sc=k*vec3(1.,child?1.079:woman?1.025:1.031,1.);
 vec3 head=org+(q-org)/sc;
 float side=sign(head.y),v=abs(head.y),z=head.z;
 float lid=child?1.598:1.604;
 float smile=f.y*(1.+.104*side),raised=f.z*(1.-.128*side);
 float shut=ss(f.x+.198*smile);
 float x=head.x,front=curve(.049,.101,x);
 float corner=curve(.001,.029,v);
 float mid=curve(.037,.012,v);
 float bottom=(1.-curve(1.52,1.544,z))*front;
 float lift=.0107*corner*smile;
 float open=g.y*.0094;
 if(part==16||part==17||part==22||part==23){
   if(part==17){
     float dy=.0048*f.w;
     head.y+=dy;
     head.x-=side*.51*dy;
     head.z+=g.x*.00235;
   }
   float target=lid-.0022+.069*(v-.04)+.0024*smile;
   float weight=part<=17?1.:curve(.019,.008,abs(z-lid));
   head.z=mix(head.z,target,shut*weight);
   head.z+=.0016*smile*weight;
   if(part==17||part==16){
    head.x-=.021*curve(.46,1.,shut);
    tint*=mix(vec3(1.08,1.05,1.),vec3(.31),shut*.65);
   }else head.x+=.002*shut*weight;
 }else if(part==18){
   float rise=raised*(.009-.005*corner)+smile*.0036*(1.-corner)+.003*raised;
   head.z+=rise;
   head.x-=.135*rise;
   head.y-=side*.0015*raised;
 }else if(part>=19&&part<=21){
   head.y*=1.+smile*.196;
   head.x+=.0029*smile*mid-.0018*corner*smile;
   head.z+=lift-.0013*smile;
   if(part==20)head.z+=open*mid*.18;
   else if(part==21)head.z-=open*mid*.84;
   else head.z+=open*mid*(curve(1.5264,1.5289,z)-.82);
 }else if(part==2){
   float cheek=front*curve(.014,.046,v)*curve(.091,.06,v)*curve(1.537,1.566,z)*curve(1.596,1.576,z);
   head.x+=.0046*smile*cheek;
   head.z+=.005*smile*cheek+lift*.48*bottom-.54*open*bottom*mid;
   head.y+=.0028*side*smile*cheek;
   tint*=vec3(1.+.118*cheek,1.-.174*cheek,1.-.104*cheek);
   // Falloff at the edge of the face and the shadow cast by the cap.
   float under=curve(1.627,1.673,z)*curve(1.702,1.685,z);
   tint*=1.-.277*under-.099*curve(.056,.098,v)*front;
   float socket=front*curve(1.638,1.62,z)*curve(1.578,1.598,z)*curve(.069,.04,v)*curve(.013,.028,v);
   tint*=1.-.248*socket-.157*bottom;
 }
 q=org+sc*(head-org);
}
void main(){
 vCut=0;vTailor=vec3(0.);
 vec3 p=wp/780.; int j=int(mt.y+.5);int mat=int(mt.x+.5);
 float sun=bake.g,sky=bake.r,lit=bake.b*bake.b*2.43;
 vec3 n=norm.xyz,tint=vec3(1.);
 float keepsake=0.,enamelRim=0.;
 float delay=bake.a*1.7-.22;
 if(j==0){
   // Trim the short riverbank reeds under the timber deck.
   if(mat==4&&p.x>18.89&&p.x<35.49&&p.y>2.43&&p.y<4.96&&p.z<2.28)
     p.z=min(p.z,1.536);
   if(mat==4&&p.y>25.8&&p.x< -19.&&p.z<3.){
      float g=sin(.958*p.x+.72*p.y-3.73*mtime);
      float t=curve(1.67,2.56,p.z);
      p.x+=t*(.084+.274*g+.056*sin(p.y*5.+mtime*4.));p.z-=.126*t*abs(g);
   }else if(mat==4||mat==10||mat==36||mat==37){
     float g=sin(.731*p.x+.83*p.y-2.36*mtime);
     float gust=g*.49+.32*sin(1.97*p.y-.85*p.x-3.04*mtime)+.28*sin(.52*p.x+.211*p.y-1.35*mtime);
     if(mat==4&&p.z<.299&&p.y>24.){
       // Pads and petals follow the same short surface waves.
       p.z+=.009*sin(3.89*p.y+2.1*p.x-mtime*2.98);
     }else if(mat==36||mat==37){
       if(mat==37&&p.y>24.&&p.z<.54){
          p.z+=.009*sin(3.89*p.y+2.1*p.x-mtime*2.98);
       }else{
          float h=rgb.a;
          p.xy+=vec2(.146,-.061)*(h*h*gust);
          p.z-=.044*h*h*abs(gust);
          tint*=.915+.086*g+.109*h;
       }
     }else if(mat==4){
       float high=curve(1.64,9.1,p.z);
       float bend=ss((p.z-1.62)*1.48);
       float drift=(.055*bend+.238*high)*gust;
       p.xy+=drift*vec2(1.,-.43);
       p.z+=drift*.217*sin(.62*p.x+.44*p.y+mtime*2.44);
       tint*=.94+.102*gust+.046*sin(2.11*p.x+mtime*2.51);
     }
   }
 }else if(j==63){
   float h=curve(3.916,2.906,p.z);
   float f=mtime*2.64+2.83*p.x+4.87*h;
   p.y+=h*(.157*sin(f)+.243*sin(f*.54));p.x+=.041*h*h*cos(f);
   p.z+=h*.065*(1.+sin(f+.8));n=normalize(n+vec3(.168*h*cos(f),0.,.2*h*cos(f-.34)));
 }else if(j==140||j==138||j==139||j==5||j==170||j==178||j==179||(j>=76&&j<=78)||j==132||j==133||
           (j>=135&&j<=137)||(j>=142&&j<=145)||(j>=147&&j<=149)||j==153){
   bool alive=j==140?T<18.96:j==5?(T>=28.4&&T<69.75):j==170?((T>=37.&&T<48.)||(T>=71.5&&T<75.)):j>=178?(T>=19.16&&T<31.52):
     j<79?(T>=0.&&T<18.96):j<=133?(T>=52.76&&T<56.5):j<=136?(T>=35.4&&T<43.99):
     j==138?T>=75.:j==139?(T>=52.76&&T<56.5):j==137?(T>=29.83&&T<37.):j==145?(T>=56.5&&T<75.):
     j==142||j==153?(T>=71.5&&T<75.):j<=144?((T>=56.5&&T<59.)||(T>=71.5&&T<75.)):
     (T>=(j==149?69.75:59.)&&T<71.5);
   if(!alive){gl_Position=vec4(4.,4.,4.,1.);return;}
   int slot=j==137?(T<31.52?2:T>=35.4?3:0):(j==5&&T>=35.4&&T<48.)?1:j==76||j==178||j==135||j==132||j==143||j==147||j==145?0:
            j==138||j==77||j==179||j==133||j==142||j==149||j==153?1:
            j==139||j==78||j==136||j==144||j==148?2:3;
   int part=int(round(norm.w*127.));
   int meta=192+slot*4;
   vec4 org=rig[meta],pace=rig[meta+1],f=rig[meta+2],g=rig[meta+3];
   int link=part<16?part:part<24?2:1;
   int base=slot*48+link*3;
   vec3 q=(p-org.xyz)/org.w;
   q.xy=rot(q.xy,-pace.x);
   bool child=org.w<.8;
   bool veil=j==140||j==77||j==178||j==133||j==144||j==148;
   float h=pace.y;
   float z0=q.z+h;
   if(mat==19||mat==20){
     vTailor=vec3(q.xy,z0);
     if(link==2&&!veil){
       vec3 O=vec3(.026,0.,1.485);
       vTailor=O+(vTailor-O)/((child?1.251:1.019)*vec3(1.,child?1.079:1.031,1.));
       vCut=3;
     }else if(part==25)vCut=4;
     else if(part==24||(veil&&link==2))vCut=2;
     else if(link==1)vCut=veil?5:1;
     // Ambient occlusion from the chin and the edge of a shawl and from
     // bunching in a seated lap. Stay in the local ribcage frame.
     if(link==1){
       float chin=curve(1.241,1.44,z0)*curve(.221,.052,length(q.xy-vec2(.056,0.)));
       float lap=curve(.935,.673,z0)*curve(.308,.018,abs(q.y))*curve(.0,.135,q.x);
       float side=curve(.109,.197,abs(q.y))*curve(.736,1.281,z0);
       float mantle=veil&&part==1?curve(1.018,1.216,z0):0.;
       tint*=1.-.249*chin-.193*lap-.131*side-.246*mantle;
     }else if(link>=3 && link<=8){
       tint*=1.-.255*curve(.247,.123,abs(q.y))*curve(1.382,1.211,z0);
     }
   }
   // Keep trim and embroidery in the flat pattern while the cloth moves.
   // The shoulder seams and seat of a garment are fixed boundaries.
   vec4 drape=rig[208+slot*2],bendCloth=rig[209+slot*2];
   float dtail=curve(8.55,9.55,nowSec)*curve(86.5,86.29,nowSec);
   float z=z0;
   float fabric=0.;
   int nextJoint=0;
   // The rebuilt principals carry precomputed secondary weights. These use two
   // channels formerly reserved for the ensemble's scale and static sunlight.
   bool familyCast=j==133||j==135||j==136||j==138||j==139||j==140||j==170||j==5||j==132||j==137||j==178||j==179||(j>=76&&j<=78)||
                   (j>=142&&j<=144)||(j>=147&&j<=149);
   if(familyCast && part!=15){
     fabric=rgb.a;
     nextJoint=int(round(bake.g*255.));
     if(link==2&&(mat==18||mat==22||part==18)){
       q.z+=h;
       familyExpression(q,part,mat,child,veil,f,g,tint);
       q.z-=h;
     }
     if(mat==19||mat==20){
       // The measured (u,v) panel grid is fixed to the weave, independent
       // of the two bones driving the silhouette. B carries only 5 light bits.
       int vb=int(round(bake.b*255.));
       vec2 uv=vec2(float((nextJoint>>4)+16*(vb&7))/127.,bake.a);
       nextJoint&=15;
       lit=pow(float(vb&248)/255.,2.)*2.43;
       float lampClock=j==133||j==170?151.:j==135?66.:j==136?122.:j==138?0.:j==139?42.:j==140?73.:j==5?0.:j==132?121.:j==137?65.:j==143?98.:j==142||j==144?87.:
                        j==149?143.:j==147||j==148?126.:75.;
       delay=lampClock*(1.7/255.)-.22;
       vTailor=vec3(uv,z);
       float angle=atan(q.y,q.x+.00001);
       float billow=sin(1.88*mtime+q.z*5.4+q.y*7.+pace.x)+.31*sin(3.173*mtime-q.z*3.2+q.x*6.);
       float seat=h>.31?1.:0.;
       vec3 looseV=vec3(drape.w,bendCloth.xy);
       float toLeft=curve(-.15,.15,q.y);
       // Lengthening the outside seam pulls cloth over the flexed elbow.
       if(part==25||part==24||part==31||part==32){
         bool scarf=part==25||part==32;
         vCut=part==24?15:part==25?16:part==31?17:18;
         float hem=part==24?1.-uv.y:part==31?uv.y:curve(1.365,.78,z);
         float below=hem*hem*(1.-seat*.78);
         float side=q.x<0.?-1.:1.;
         float weight=dtail*(hem*.28+.72*below);
         vec3 lag=drape.xyz;
         lag=mix(lag,looseV,.31*hem);
         float stream=.0045*billow+.0055*sin(4.*uv.x+10.*uv.y+2.34*mtime);
         // Contact limits. The scarf can slide along a chest but cannot
         // blow through it when the father comes to a sudden stop.
         vec3 pull=vec3(.038,.051,.027)*lag+vec3(side*stream,.0075*billow,.006*billow);
         pull.x=side*max(-.003,side*pull.x+abs(lag.y)*.009);
         if(part==24){
           pull*=vec3(.23,.31,.38);
           float gather=curve(64.49,65.51,nowSec)*curve(68.09,66.96,nowSec)
                       +curve(70.72,71.45,nowSec)*curve(72.86,72.32,nowSec);
           float r=length((q.yz-vec2(.095,1.244))*vec2(1.,.87));
           float pinch=gather*curve(.17,.015,r)*curve(.021,.11,q.x)*float(j==148);
           q.x+=.013*pinch*sin(77.*r);
           q.z+=.015*pinch;
           tint*=1.-.27*pinch;
         }
         q+=weight*pull;
         if(part==32){
           q.y+=.015*dtail*(.56*billow+lag.y)*curve(.807,.686,z);
           q.z+=.004*dtail*billow;
         }
         tint*=1.-.076*abs(lag.z)*hem;
       }else if(part==26||part==27){
         vCut=veil?19:20;
         float low=curve(.771,.08,uv.y);
         float ease=ss(abs(drape.w)+.62*abs(bendCloth.x));
         if(part==26){
            float flutter=.0046*billow+.014*bendCloth.x+.0061*ease*sin(angle*7.+uv.y*2.);
            q.y+=low*dtail*flutter;
            q.x+=.013*low*dtail*drape.w;
            q.z+=low*dtail*(.013*bendCloth.y+.0054*billow);
         }else{
            float lap=curve(.047,.211,q.z)*curve(.46,.31,q.z);
            q.z+=lap*.0062*g.z*sin(7.*angle+2.5*uv.y);
            q.x+=.004*lap*looseV.x;
         }
       }else if(link==1){
         vCut=part==28?(child?21:22):part==29?23:part==30?(child?24:25):veil?26:child?11:10;
         float chest=curve(.986,1.218,z)*curve(1.444,1.36,z);
         float elastic=curve(1.404,1.141,z)*curve(.821,.98,z);
         float pull=mix(bendCloth.w,bendCloth.z,toLeft);
         float diagonal=sin(56.*z+14.*abs(q.y)+drape.x*.73+pull*.75);
         q.x+=chest*g.z*.0055;
         float panel=curve(.073,.136,abs(q.y));
         vec2 outDir=normalize(q.xy+vec2(.001,.001));
         q.xy+=outDir*dtail*elastic*panel*(.0041*diagonal*(.35+.95*abs(pull))+.003*g.z);
         float vent=curve(.92,.54,z)*(1.-.89*seat);
         q.xy+=vent*dtail*(.041*looseV.xy+vec2(.006*billow,.005*g.w));
         q.z+=vent*.024*dtail*looseV.z;
         tint*=1.-.062*elastic*panel*(.92-diagonal);
         if(!veil&&part==1){
           float restShadow=curve(.107,.047,abs(q.y+.110))*curve(1.48,1.307,z)*curve(.704,.817,z);
           if(!child)tint*=1.-.239*restShadow;
           float ventShadow=curve(.018,.001,abs(q.x))*curve(.12,.173,abs(q.y));
           tint*=1.-.162*ventShadow;
         }
       }else if(link==4||link==7||link==3||link==6){
         vCut=veil?14:child?13:12;
         int upper=slot*48+((link<6)?9:18);
         vec4 down=vec4(0.,0.,-1.,0.);
         vec3 b0=normalize(mounted(upper,down)),b1=normalize(mounted(upper+3,down));
         float flex=curve(.986,-.632,dot(b0,b1));
         float rad=uv.x*TAU;
         float crease=curve(.168,.037,abs(z-(child?1.045:1.063)));
         float move=(link<6?bendCloth.z:bendCloth.w)*dtail;
         float furrow=sin(112.*z+1.94*sin(3.*rad+1.16)+flex*2.03+move);
         float inside=ss(.62+.48*cos(rad));
         float lift=crease*(.012*flex+.006*move);
         q.xy+=vec2(cos(rad),sin(rad))*(lift+.007*crease*inside*furrow*(.31+.91*flex));
         q.z+=.0051*flex*crease*cos(2.*rad+z*57.);
         tint*=1.-.24*crease*inside*(.45-.55*furrow)*flex;
       }else if(link==2){
         if(veil)vCut=mat==20?28:27;
         else {vCut=3;vTailor=vec3(q.xy,1.650+(z-(child?1.608:1.625))*(child?.924:1.148));}
       }else if(child) vCut=29;
     }else if(mat==18||mat==21||mat==22){
       vTailor=vec3(q.xy,z);
       vCut=mat==18?(link==2?(child?31:veil?32:33):34):mat==22?(part==17?35:36):link==2?37:38;
     }
     if(link==5||link==8){
       // Finger flexion about the proximal knuckles only.
       float angle=curve(.17,.25,q.x);
       float curl=.004;
       if(j==147||j==149){
         float hold=curve(71.21,71.59,nowSec)*curve(72.87,72.46,nowSec);
         curl+=hold*(j==147?.025:.017);
       }
       if(j==170||j==138&&link==8||j==140&&link==8)curl+=.033;
       if(j==133||j==132)curl+=.011*curve(54.95,55.7,T)*curve(56.49,56.05,T);
       if(j>=76&&j<=78&&link==8){
         float bite=j==76?12.43:j==77?15.54:14.02;
         curl+=.023*curve(bite-.88,bite-.59,T)*curve(bite+.37,bite+.028,T);
         if(j==76)curl+=.032*curve(13.56,14.11,T)*curve(16.87,16.43,T);
       }else if(j==147&&link==8){
         curl+=.012*curve(64.85,65.24,T)*curve(65.79,65.43,T);
       }else if(j==142&&link==8||j==143&&link==5){
         curl+=.024*curve(72.76,73.09,T)*curve(74.91,74.49,T);
       }
       // Use the palm, then the proximal and distal joints. On a narrow
       // grip the last two phalanges wrap back towards the thumb.
       float pinch=0.;
       if(j==142&&link==8)pinch=curve(72.53,73.14,T)*curve(74.91,74.55,T);
       if(j==143&&link==5)pinch=curve(82.82,83.2,nowSec)*curve(73.88,73.05,T);
       if(j==148&&link==5)pinch=.069*(curve(64.72,65.54,T)*curve(68.11,66.93,T)+curve(70.91,71.53,nowSec)*curve(72.83,72.52,nowSec));
       if(pinch>0.){
         float digit=curve(.136,.197,q.x)*curve(.079,.045,abs(q.y-(link==5?1.:-1.)*(child?.197:veil?.202:.219)));
         q.z-=.024*pinch*digit;
         q.x-=.062*pinch*angle;
       }
       q.z-=curl*angle;
       q.x-=curl*.45*angle;
     }
   }else
   if(link==2){
     q.z+=h;
     animateFace(q,part,child,veil,f,g,tint);
     q.z-=h;
     if(mat==19||mat==20){
       // Hood can turn with the jaw without pulling the lower ends off the chest.
       fabric=curve(1.522,1.388,z);nextJoint=1;
     }
   }else if(link==1){
     float ph=mtime*2.18+org.x*.267+q.y*5.1;
     float r=curve(1.1,.605,z);
     vec3 hemLag=vec3(drape.w,bendCloth.xy);
     float panel=curve(-.11,.11,q.x);
     float cuffAngle=atan(q.y,q.x+.00002);
     float foldAngle=6.*cuffAngle+.61*ph-.53*mtime*2.18+2.73*z+.7*drape.x;
     if((mat==19||mat==20)&&part==1){
       float freeEdge=(h>.3?curve(.578,.742,z)*curve(1.094,.768,z):curve(1.,.552,z));
       float underArm=curve(.083,.209,abs(q.y))*curve(.928,1.11,z)*curve(1.43,1.27,z);
       float tension=underArm*mix(bendCloth.w,bendCloth.z,curve(-.04,.04,q.y));
       vec2 radial=q.xy/max(.09,length(q.xy));
       float bell=sin(foldAngle)*(.004+.008*pace.z+.006*abs(hemLag.x));
       float dr=dtail*(bell*freeEdge+tension*.011);
       q.xy+=radial*dr+dtail*freeEdge*hemLag.xy*(h>.3?.014:.041);
       q.z+=dtail*(.014*freeEdge*hemLag.z+.014*tension);
       tint*=1.+dtail*(.084*freeEdge*sin(foldAngle)+.104*tension);
       float corr=.162*freeEdge*cos(foldAngle)*dtail;
       n.xy=rot(n.xy,corr);
     }
     float flutter=sin(ph-5.37*z)+.39*sin(ph*1.83+12.58*z);
     float pull=sin(pace.w-.56-1.7*(.939-z))*pace.z;
     float chest=curve(1.01,1.22,z)*curve(1.463,1.323,z);
     if(mat!=18){
       q.x+=chest*g.z*.0057;
       q.y*=1.+chest*g.z*.011;
       tint*=1.-.106*curve(.151,.21,abs(q.y))*chest-.12*curve(1.36,1.44,z);
     }else tint*=.8;
     if(part==24){
       float tip=curve(1.435,1.106,z);
       q.z+=.015*curve(1.296,1.399,z)*curve(1.47,1.409,z);
       q.x+=.007*sign(q.x);
       // The lower arc of the anchal sweeps round the shoulders. A small
       // outward lift keeps the border above the cloth of the kameez.
       float edge=curve(1.405,1.077,z)*dtail;
       float rip=sin(4.*cuffAngle+q.z*9.3+1.44*mtime);
       q.xy+=edge*(vec2(.027,.043)*drape.xy+.007*vec2(cos(cuffAngle),sin(cuffAngle))*rip);
       q.z+=edge*(.021*drape.z+.012*abs(drape.y)+.008*rip);
       tint*=1.+.124*edge*rip;
       n.yz=rot(n.yz,.136*edge*(rip+drape.y));
       q.x+=tip*(.013*flutter+.017*g.w);
       q.y+=.012*tip*sin(ph*1.47+z*3.);
       q.z+=tip*.014*sin(1.16*ph+q.y*11.);
       fabric=curve(1.393,1.551,z)*.84;nextJoint=2;
     }else if(part==25){
       float tip=curve(1.321,.846,z);
       q.z+=.022*curve(1.32,1.434,z);
       q.x+=.014*sign(q.x)*curve(1.49,1.34,z);
       // The two ends of the gamcha have different lengths, mass and phase.
       float loose=dtail*tip*tip;
       float torsion=cos(3.12*mtime-5.1*z+panel*1.689)+drape.y;
       q.x+=sign(q.x)*tip*(.022+.018*flutter+.032*abs(g.w));
       q.x+=loose*(.041*drape.x+.021*torsion*clamp((q.y+.116)*9.,-1.,1.));
       q.y+=loose*(.054*drape.y+.017*sin(3.*mtime+3.21*z+panel));
       q.z+=loose*(.022*drape.z+.018*abs(drape.y)+.012*abs(torsion));
       n.xy=rot(n.xy,loose*(.236*torsion));
       tint*=1.+.135*loose*cos((q.y+.107)*34.+.847*torsion);
       q.y+=tip*(.021*sin(ph+z*2.7)-.042*g.w);
       q.z+=tip*(.011*flutter+.021*abs(g.w));
     }else if(h>.3){
       fabric=curve(.905,.605,z);
       q.x+=.0085*r*sin(ph*.7)*curve(.621,.84,z);
       q.z+=.0046*r*sin(ph*.62+q.x*16.)*curve(.582,.74,z);
     }else{
       q.x+=r*(.013*flutter-.021*pace.z+.041*pull*sign(q.y));
       q.z+=r*(.009*flutter+.028*abs(pull));
       q.y+=r*(.012*sin(ph*.86-4.*z)+.018*pull);
       fabric=curve(.924,.542,z)*(.11+.672*curve(.005,.132,abs(q.y)));
       nextJoint=q.y>0.?9:12;
     }
   }else if(link>=3&&link<=8){
     float side=link<6?1.:-1.;
     if((link==3||link==4||link==6||link==7)&&(mat==19||mat==20)){
       float wx=curve(.216,.01,abs(z-1.081));
       float cuffLag=(side>0.?bendCloth.z:bendCloth.w)*dtail;
       float gather=wx*sin(64.*z-2.4*cuffLag+side*q.x*17.);
       q.x+=.011*cuffLag*wx+.0028*gather;
       q.y+=.0034*side*gather;
       tint*=1.+.093*gather*abs(cuffLag);
       // The slope over the acromion rounds into the sleeve cap.
       q.z-=.027*curve(1.347,1.446,z)*curve(.104,.228,abs(q.y));
       q.y-=.011*side*curve(1.251,1.386,z);
       float squeeze=.006*sin(52.*(z-1.08)+2.2*g.w+q.y*18.)*curve(.241,.05,abs(z-1.08));
       q.x+=squeeze; q.y+=side*squeeze*.36;
       float fold=sin(91.*z+side*q.x*21.+1.7*g.w+.46*g.z);
       q.y+=side*.0044*fold*wx;
       q.x+=.0034*wx*sin(q.y*23.+81.*z+.51*g.z+g.w);
       tint*=1.-wx*(.091+.073*fold);
     }
     if(link==3||link==6){
       fabric=curve(1.251,1.398,z)*.82;nextJoint=1;
       // Skin the bend with a shared elbow zone on both sides of the joint.
       if(z<1.19){fabric=.46*curve(1.17,1.06,z);nextJoint=link+1;}
     }
     if(link==4||link==7){
       float fore=length(vec3(.032,.218*side,1.081)-vec3(q.xy,z));
       fabric=.41*curve(.149,.042,fore);nextJoint=link-1;
     }
     if(link==5||link==8){
       // Subtle finger closure on the knock and release.
       q.z-=.008*g.w*curve(.341,.453,q.x);
       // Close distal fingers while leaving the wrist anchored.
       float closing=0.;
       if(j>=76&&j<=78&&link==8){
         float bite=j==76?12.43:j==77?15.54:14.02;
         closing=curve(bite-.86,bite-.55,T)*curve(bite+.36,bite+.032,T);
         if(j==76)closing+=curve(13.56,14.11,T)*curve(16.87,16.43,T);
       }else if(j==143&&link==5){
         closing=curve(55.92,56.5,T)*curve(58.44,57.92,T)+curve(82.67,83.14,nowSec)*curve(73.73,73.08,T);
       }else if(j==142&&link==8){
         closing=curve(72.86,73.21,T)*curve(74.91,74.49,T);
       }
       float pad=curve(.388,.489,q.x)*closing;
       q.z-=.019*pad;
       q.y=mix(q.y,side*.102,.33*pad);
       q.x-=.011*pad;
     }
   }else if(link>=9&&link<=14&&mat==19){
     float bend=sin(pace.w-.83)*(link>11?-1.:1.)*pace.z;
     float cuff=curve(.173,.051,abs(q.z-.46));
     q.y+=.004*cuff*sin(78.*q.z+q.x*21.+bend);
     tint*=1.-.092*cuff*(1.+bend);
   }
   if(link==15&&(j==76||j==145)){
     vec3 origin=j==76?vec3(-7.077,25.718,2.154):vec3(-9.798,5.198,1.85);
     vec3 local=p-origin;
     float detail=j==145?1.:curve(9.5,10.3,T)*curve(17.,16.56,T);
     p+=local*vec3(.24,.24,.102)*detail;
     keepsake=mat==17?detail:0.;
     enamelRim=mat==3?detail:0.;
   }else if(j==153){
     vec3 berry=vec3(-9.84,5.165,2.166);
     p=berry+(p-berry)*vec3(.53,.52,.602)*(1.-curve(74.36,74.51,T));
     if(T>=74.51){gl_Position=vec4(4.,4.,4.,1.);return;}
   }
   if(link!=15)p=org.xyz+org.w*vec3(rot(q.xy,pace.x),q.z);
   vec4 v=vec4(p,1.);
   p=mounted(base,v);
   vec3 no=mounted(base,vec4(n,0.));
   if(fabric>0.){
     int to=slot*48+nextJoint*3;
     p=mix(p,mounted(to,v),fabric);
     no=mix(no,mounted(to,vec4(n,0.)),fabric);
   }
   if(familyCast&&part==26){
     // One continuous skirt is suspended between the knees. Follow the
     // corresponding shin below each knee and bridge both legs over the
     // pleat. Pull the cloth up in the middle of a long stride.
     int left=slot*48+27,right=slot*48+36;
     float k=curve(.359,.553,z0);
     float lat=curve(-.154,.154,q.y);
     float waist=curve(.679,veil?.918:.837,z0);
     vec3 l=mix(mounted(left+3,v),mounted(left,v),k);
     vec3 r=mix(mounted(right+3,v),mounted(right,v),k);
     vec4 vn=vec4(n,0.);
     vec3 nl=mix(mounted(left+3,vn),mounted(left,vn),k);
     vec3 nr=mix(mounted(right+3,vn),mounted(right,vn),k);
     float span0=clamp(length(l-r)-.074,0.,.446);
     float bridge=4.*lat*(1.-lat);
     vec3 lower=mix(r,l,lat);
     lower.z+=.23*span0*bridge*curve(.813,.131,z0);
     lower.z=max(lower.z,rig[slot*48+2].w+org.z+.051*org.w);
     float flare=curve(.76,.172,z0)*bridge;
     lower.xy+=rot(vec2(sign(q.x)*(.014+.07*span0)*flare,0.),pace.x)*org.w;
     p=mix(lower,p,waist);
     no=mix(mix(nr,nl,lat),no,waist);
     tint*=1.-.081*span0*bridge;
   }
   n=normalize(no);
   if(j==5){
    if(T>=54.){p.x=-13.64-p.x;n.x=-n.x;}
    p.xy+=boat;p.z+=.049*sin(1.89*mtime)+.015*sin(p.x+mtime*2.8);
   }
   sun=ss(dot(n,normalize(vec3(-.788,-.522,.638))));
 }else if(j<=6){
  if(j==2)p.z+=.046*sin(1.8*mtime+2.);
  else if(j==3)p.z+=.066*sin(1.5*mtime+1.);
  else {
   if(j==6&&(T>=47.5||T<28.4))p=vec3(800.);
   if(T>=54.){p.x=-13.64-p.x;n.x=-n.x;}
   p.xy+=boat;p.z+=.049*sin(1.89*mtime)+.015*sin(p.x+mtime*2.8);
  }
 }else if(j==152||j==245){
   if(T<37.||T>=75.){gl_Position=vec4(4.,4.,4.,1.);return;}
   serve(j,int(round(norm.w*127.)),p,n);
   sun=ss(dot(n,normalize(vec3(-.788,-.522,.638))));
 }else if(j>=180||(j>=11&&j<=24)||(j>=123&&j<132)){
   bool alive=j>=238?(T>=37.&&T<=74.9):j>=210?(T>=55.5&&T<75.):j>=180?T>=75.:
     j>=123?(T>=27.&&T<=52.7&&!(j>=125&&j<=128&&T>=37.&&T<45.)):T>=34.&&T<=55.42;
   if(!alive){gl_Position=vec4(4.,4.,4.,1.);return;}
   company(j,int(round(norm.w*127.)),max(.3,rgb.a*1.25),p,n,tint);
   sun=ss(dot(n,normalize(vec3(-.788,-.522,.638))));
 }else if(j==40){
  if(T<37.||T>74.9)p=vec3(800.);
 }else if(j==41){
  if(T<55.5||T>75.)p=vec3(800.);
 }else if(j>=50&&j<63){
  float i=float(j-50);
  float b=15.86-i*1.91;
  p.z+=abs(p.x-b)*.69*sin(mtime*5.81+i*2.12)+sin(mtime*1.31+i*.34)*.41;
  float ph=mod(mtime*3.7+i*.33+21.,86.)-42.;
  p.x+=ph;
  p.y+=5.1*sin(mtime*.363+i*.195);
  if(T<25.){
   p.x+=36.;p.y+=23.6;p.z+=2.6+1.26*sin(mtime*.6+i);
   // Rise in staggered pairs behind the palm canopy.
   p.z-=14.2*curve(18.66+i*.114,16.99,T);
  }
  if(nowSec>=77.75&&nowSec<79.083333){
    // Egrets circle the river bend above the quiet stalls.
    float dt=nowSec-78.79;
    p.x+=14.-ph-6.7*dt;p.y+=19.+.41*i;
    p.z+=3.27-.79*dt+.217*i;
    // Simpler silhouettes read against a bright sky.
    p.y-=8.54;
  }else if(nowSec>=79.083333&&nowSec<80.25&&i<3.){
    float u=nowSec-79.083333;
    p.x=-17.21-6.78*u-1.79*i+1.13*(p.x-ph-b);
    p.y+=41.-4.*sin(mtime*.363+i*.195)+.42*i;
    p.z+=-7.8-.48*u;
  }else if(T<17.||T>65.)p=vec3(800.);
 }else if(j==75){
   if(T<0.||T>=18.96)p=vec3(800.);
 }else if(j==79){
   if(T<19.16||T>=31.52)p=vec3(800.);
 }else if(j>=80&&j<98){
  float i=mod(float(j-80),6.);
  bool lane=j>=86&&j<92;
  float s=lane?(i==0.?1.08:.686):j<86?(i==0.?1.:.57+.038*mod(i,3.)):(i==0.?.98:.62);
  int part=int(round(norm.w*127.));
  vec3 o=j<86?vec3(-10.57-i*.62,30.8+.54*sin(i*1.26),-.181*s):
          lane?vec3(17.9-i*.185,27.85-i*.61,1.68):vec3(-6.35-i*.58,-3.97+.494*sin(i*1.711),-.181*s);
  vec3 q=(p-o)/s;
  float yaw=0.,rise=0.;
  float beat=mtime*3.73+i*2.21;
  if(lane){
   if(T<37.||T>46.){gl_Position=vec4(4.,4.,4.,1.);return;}
   float travel=clamp((T-40.6)*1.075,-.66,3.63);
   float stepIndex=travel/(s*.499)+i*.312;
   beat=stepIndex*TAU;
   yaw=1.46+.06*sin(beat);
   o.xy+=vec2(.12*(T-41.),.53+i*.112+travel);
   // The webbed foot rolls up on recovery. At mid-stance, its speed cancels
   // the bird's forward translation. The breast counterbalances the step.
   if(part>=2){
    float ph=fract(stepIndex+(part==2?0.:.5)),swing=ss((ph-.58)/.42);
    float foot=curve(.153,.044,q.z);
    q.x+=.499*(.29-ph+curve(0.,1.,swing))*foot;
    q.z+=.072*sin(3.14159*swing)*foot;
   }else{
    float roll=.103*sin(beat);
    q.yz=vec2(0.,.244)+rot(q.yz-vec2(0.,.244),roll);
    n.yz=rot(n.yz,roll);
    q.y+=.023*sin(beat);q.z+=.021*(1.-cos(2.*beat));
   }
  }else{
   if(j<86){
    float ph=mtime*.171-4.36+i*.013;
    if(T<23.)ph=mix(-.52+.13*(mtime-8.)+.025*i,ph,curve(11.9,23.,T));
    o.xy+=vec2(4.152+3.94*sin(ph),.62*cos(ph*2.)+.079*cos(i+mtime*3.));
    yaw=-.331*sin(ph*2.)+.063*sin(beat);
   }else{
    float t=curve(31.,35.35,T);
    o.xy+=vec2(1.94*sin(mtime*.33)+t*4.,.37*cos(mtime*.51+i)+1.33*t);
    yaw=.274+.16*cos(beat*.35);
   }
   float rocker=.062*sin(beat);
   q.xz=vec2(0.,.255)+rot(q.xz-vec2(0.,.255),rocker);
   n.xz=rot(n.xz,rocker);
   rise=.012*sin(beat-1.)+.008*sin(7.*mtime+i);
  }
  if(part==1){
   float turn=.286*sin(beat*.438)+.045*sin(beat*2.);
   if(mat==22){
    float blink=curve(.081,.008,abs(T-26.276-.216*i));
    q.z=mix(q.z,.571,blink);q.y*=1.-.142*blink;
   }
   if(lane)turn+=.347*curve(41.36+.1*i,42.08+.1*i,T)*curve(43.49,42.49,T);
   if(i>0.)q.z+=.02*sin(3.*mtime+i*1.73);
   float nod=.101*sin(beat*2.1)-.64*curve(26.15,26.57,T)*curve(27.41,26.84,T)*step(i,.5);
   q.xz=vec2(.218,.503)+rot(q.xz-vec2(.218,.503),nod);
   q.xy=vec2(.221,0.)+rot(q.xy-vec2(.221,0.),turn);
   n.xz=rot(n.xz,nod);n.xy=rot(n.xy,turn);
  }
  if(j==80){
   // The breast hinges over the waterline as the bill reaches the pond.
   float feed=curve(26.15,26.57,T)*curve(27.41,26.84,T);
   float leanIn=-.396*feed;
   q.xz=vec2(0.,.251)+rot(q.xz-vec2(0.,.251),leanIn);
   n.xz=rot(n.xz,leanIn);rise-=.034*feed;
  }
  q.xy=rot(q.xy,yaw);n.xy=rot(n.xy,yaw);
  p=o+q*s;p.z+=rise;
  sun=ss(dot(n,normalize(vec3(-.788,-.522,.638))));
 }else if(j==98||j==99){
   bool dog=j==99;
   if(dog&&(T<52.||T>59.)){gl_Position=vec4(4.,4.,4.,1.);return;}
   vec3 o=dog?vec3(9.62,28.16,1.676):vec3(-9.69,26.02,2.011);
   float s=dog?.913:.589;
   vec3 q=(p-o)/s;
   int part=int(round(norm.w*127.));
   float travel=dog?5.24*curve(52.95,55.98,T)-.431*curve(54.075,52.924,T):.47*curve(12.1,16.46,T)+.217*curve(26.4,30.7,T);
   float run=dog?curve(52.95,53.46,T)*curve(56.03,55.21,T):
      curve(12.1,12.92,T)*curve(16.46,15.73,T)+curve(26.4,27.03,T)*curve(30.7,30.09,T);
   float h=travel/(s*(dog?1.12:.73));
   float beat=h*TAU;
   float watch=dog?curve(55.11,55.916,T):.49+.22*sin(mtime*2.45)+.32*curve(13.35,13.73,T)*curve(16.34,15.55,T);
   // Alternating diagonal pairs, with a rear paw landing slightly sooner.
   if(part>=3){
    bool front=part<5;
    float offset=front?(part==3?0.:.5):(part==5?(dog?.57:.76):(dog?.07:.26));
    float ph=fract(h+offset);
    float stance=dog?.458:.663;
    float swing=ss((ph-stance)/(1.-stance));
    float plant=curve(.397,.071,q.z);
    float bend=sin(swing*3.141593);
    float dx=(stance*.5-ph+curve(0.,1.,swing))*(dog?1.12:.73);
    q.x+=run*(dx*plant+(front?-.099:.089)*bend*curve(.35,.214,q.z)*curve(.073,.161,q.z));
    q.z+=run*bend*plant*(front?.112:.084);
   }
   float back=curve(.098,.438,q.z);
   q.z+=back*(run*(.026*sin(2.*beat-.391)+.014)+.005*sin(4.69*mtime));
   q.y+=back*.015*cos(beat)*run;
   if(part==0){
     float breath=sin(6.11*mtime)*curve(.24,.424,q.z)*curve(.35,.04,abs(q.x));
     q.y*=1.+.037*breath;q.z+=.006*breath;
   }
   if(part==2){
    float tip=curve(.463,.85,q.z);
    float wag=(dog?.311+.395*watch:.367)*sin(mtime*(dog?10.25:4.04)-1.27*tip)*curve(-.291,-.455,q.x);
    q.z+=.012*tip*cos(mtime*6.3);
    q.xy=vec2(-.316,0.)+rot(q.xy+vec2(.316,0.),wag);n.xy=rot(n.xy,wag);
    q.z+=.032*cos(beat+.56)*run;
   }
   if(part==1){
    float lift=(dog?-.23+.618*watch:.15*watch)+.061*sin(mtime*4.08)-.081*run*sin(2.*beat);
    float turn=dog?.087+.186*watch+.114*sin(T*5.2):.416*sin(2.*mtime)+.236*curve(13.14,14.23,T);
    // The cat slowly closes its eyes, the dog gives one short blink and
    // flicks the outside ear independently before looking up at the bowl.
    float blink=dog?curve(.126,.018,abs(T-55.461)):curve(.288,.04,abs(T-14.103))+curve(.226,.028,abs(T-29.348));
    if(mat==22&&q.z>.678&&q.x<.506){
      q.z=mix(q.z,.707,blink*.938);q.x-=.029*blink;
      q.y*=1.-.202*blink;tint*=1.-.89*blink;
    }
    float ear=curve(.771,.919,q.z);
    float twitch=sin(mtime*27.)*curve(.19,.012,abs(T-(dog?55.72:13.61)));
    q.x+=ear*twitch*(q.y>0.?.018:.045);
    q.z-=ear*abs(twitch)*.018;
    q.x+=ear*(dog?.059*watch-.048*run:.016*sin(T*11.));
    q.y+=sign(q.y)*ear*.023*sin(11.*mtime+sign(q.y)*1.63);
    float tilt=dog?-.173*curve(55.62,56.107,T):.063*sin(T*3.);
    q.yz=vec2(0.,.64)+rot(q.yz-vec2(0.,.64),tilt);
    n.yz=rot(n.yz,tilt);
    q.xz=vec2(.316,.636)+rot(q.xz-vec2(.316,.636),lift);
    q.xy=vec2(.316,0.)+rot(q.xy-vec2(.316,0.),turn);
    n.xz=rot(n.xz,lift);n.xy=rot(n.xy,turn);
   }
   p=o+q*s;p.x+=travel;
   if(dog)p.y-=.248*sin(.5995*travel);
   sun=ss(dot(n,normalize(vec3(-.788,-.522,.638))));

 }else if(j>=100&&j<=122){
   float i=float(j);
   p+=vec3(.54*sin(i+mtime*1.34),.37*cos(mtime*.78+i),.34*sin(i*3.97+mtime*.84));
   if(T>=54.&&nowSec<86.5){
     float phase=mtime*(1.79+.45*cos(i*17.41))+i*2.173;
     float glow=curve(.21,.963,sin(phase+.43*sin(i+.94*mtime)));
     float strength=glow*curve(.261,.066,day)*curve(6.3,10.,span);
     if(strength<.018){gl_Position=vec4(4.,4.,4.,1.);return;}
     p+=vec3(.103*cos(phase+.82),-.127*sin(1.37*phase),.073*cos(phase));
     // Contract the sphere about its centre as the insect goes dark.
     p-=n*.014*(1.-strength);
   }else if(day>.245||sin(mtime*2.7+float(j)*2.173)<.24||span<5.8)p=vec3(800.);
 }else if(j==134||(j>=168&&j<=172)){
   if(T<37.||(T>48.&&T<71.5)||T>=75.)p=vec3(800.);
   float travel=T>=71.5?4.07*curve(75.53,77.568,nowSec):2.62*curve(39.91,41.88,T)+3.93*curve(43.97,45.41,T);
   float pedal=-travel*1.41;
   if(j==168||j==169){
    vec2 o=vec2(13.21+(j==168?-.67:.67),2.119);
    p.xz=o+rot(p.xz-o,-travel/.412);
   }else if(j>170){
    vec2 o=vec2(13.21,2.133);
    p.xz=o+rot(p.xz-o,pedal);
   }
   p.x+=travel;
 }else if(j==146){
   if(T>75.||T<55.44)p=vec3(800.);
 }else if(j==177){
   if(T<59.||T>=71.5){gl_Position=vec4(4.,4.,4.,1.);return;}
 }else if(j==176){
   if(T<37.||T>=75.)p=vec3(800.);
   else p.z-=.046*(1.-curve(51.05,52.18,T));
 }else if(j==173||j==174||j==175){
   if(T<44.||T>53.)p=vec3(800.);
   else{
    vec2 pivot=vec2(5.51,3.371);
    float tilt=curve(50.53,51.03,T)*(1.-curve(51.97,52.56,T));
    if(j==175){
      float w=curve(6.093,5.9,p.y);
      p.yz+=w*(rot(vec2(.356,-.018),.363+.759*tilt)+vec2(.139,-.076)*(1.-tilt)-vec2(.356,-.018));
    }else if(j==173){
     p.yz=pivot+rot(p.yz-pivot,.363+.759*tilt);
     p.y+=.139*(1.-tilt);p.z-=.076*(1.-tilt);
    }else{
     if(T<50.98||T>52.19)p=vec3(800.);
     else{
      float y=ss((3.371-p.z)/.289);
      p.y+=y*.0028*sin(67.*p.z+39.*mtime);
      p.x+=y*(.003*cos(p.z*78.-43.*mtime)+.005);
      p.z=3.371-(.291+.046*(1.-curve(51.05,52.18,T)))*(curve(51.993,52.172,T)+y*(curve(50.98,51.14,T)-curve(51.993,52.172,T)));
     }
    }
   }
 }else if(j>=154&&j<168){
    float f=fract(mtime*1.76+float(j)*.371);
    if(T<48.75||T>50.23)p=vec3(800.);
    else p.z+=.36*(1.-f*f)*curve(50.65,49.96,T);
 }else if(j==150||j==151){
   if(T<37.||T>=75.)p=vec3(800.);
   if(j==150){float a=curve(47.86,49.,T)*(1.-curve(49.78,50.73,T))+.83*curve(76.73,77.83,nowSec)*curve(78.84,77.96,nowSec);
      p+=vec3(.012,.035,.381-.209*(p.x-24.97))*a;
   }else p.z+=.014*abs(sin((p.x+p.y)*95.7+mtime*12.68));
 }
 vec3 al=rgb.rgb*rgb.rgb*1.23456;
 float k=delay<-.05?.99:curve(delay-.037,delay+.027,wake);
 float early=curve(19.84,15.93,T);
 if(early>.0){
   float originalLamp=k;
   if(delay<-.05)k=.068+.882*curve(8.04,10.27,T);
   if(j==0&&p.y<6.4&&mat==9)k=0.;
   if(j==0&&p.y>26.25&&p.x>8.&&mat==9)k=0.;
   k=mix(originalLamp,k,early);
 }
 if(delay>1.02)k=.01+curve(.81,1.,wake)*.53;
 if(abs(p.x+11.86)<1.4 && p.y<3.7 && p.z<4.5 && j==0){
  k=curve(delay-.124,delay+.037,trail)*evening;
 }
 if(j>=2&&j<=6)k=1.-.92*early;
 // Begin on the river side. The far homes turn on first, out at the
 // margins by the time the camera reaches the pond. Keep each room on.
 float porch=0.,torch=0.;
 if(T<8.&&p.y>6.){
   float start=99.;
   if(p.y>29.){
     if(p.x>27.)start=5.34;
     else if(p.x>20.)start=5.74;
     else if(p.x>5.1&&p.x<12.)start=6.68;
   }else if(p.y>18.94){
     if(p.x>28.)start=5.51;
     else if(p.x>19.1)start=5.95;
     else if(p.x>16.055)start=6.414;
     else if(p.x< -27.25)start=6.214;
   }else if(p.x>24.1)start=5.84;
   else if(p.x< -23.1)start=6.548;
   // The tall minaret catches the next beat. Its lantern exits over the
   // top of the frame before the lens settles on the kitchen.
   if(p.z>14.63&&distance(p.xy,vec2(18.98,15.3))<2.77)start=5.892;
   // Delay the upstairs window and offset each shutter slightly.
   float u=start+.104*step(4.54,p.z)+.133*clamp(delay,0.,1.);
   float edge=curve(8.,7.67,T);
   porch=curve(u-.075,u+.104,T)*edge;
   torch=curve(u-.031,u+.218,T)*edge;
   if(mat==8||mat==9)k=max(k,porch);
   else k=max(k,torch);
 }
 // A light spilling out of one room does not wake the next room.
 if(T<28. && T>19. && (mat==8 || mat==9)){
    float mark=20.47+2.45*hash(floor(p.xy*.151)+step(4.6,p.z));
    k*=mix(1.,.031,curve(mark,mark+.42,T)*curve(28.,25.,T));
 }
 float luminous=ss(1.1-day*1.69)*k;
 vec3 shade=mix(vec3(.066,.115,.222),vec3(.293,.376,.508),day);
 vec3 direct=mix(vec3(.103,.16,.284),mix(vec3(1.22,1.02,.696),vec3(2.75,1.364,.44),heat),sqrt(day));
 vec3 env=sky*shade*(.69+.36*n.z)+direct*sun;
 if(mat==4)env+=vec3(.189,.152,.013)*day*sky;
 if(mat==36||mat==37){
    env+=vec3(.237,.203,.061)*day*sky;
    if(mat==37)env+=vec3(.36,.27,.216)*(.24+.76*day);
 }
 if(mat==6)env+=vec3(.097,.076,.073)*(.3+day);
 vec3 col=al*(env+min(lit,j==0?1.24:.46)*vec3(1.48,.54,.118)*luminous);
 if(mat==2||mat==3){
   vec3 v=normalize(eye-p);
   col+=vec3(.51,.453,.33)*pow(max(0.,dot(n,normalize(v+normalize(vec3(-.72,-.5,.65))))),31.)*sky*(.12+day);
   col+=mix(vec3(.04,.071,.123),vec3(.19,.217,.19),day)*sky*pow(1.-abs(dot(n,v))*.94,3.);
 }
 if(mat==8||mat==9){
   vec3 lightColor=mat==8?vec3(1.39,.412,.051):vec3(4.7,1.81,.282);
   col=mix(vec3(.032,.06,.078)*(.51+.75*day),lightColor*(.57+rgb.a*.74),luminous);
   if(mat==8&&early>0.){
    float variation=.74+.25*cos(floor((p.x+4.)*.224)*3.);
    col*=mix(vec3(1.),mix(.31,variation,curve(.0,.72,k))*vec3(1.28,1.2,1.25),early);
   }
   if(mat==9)col*=.712;
   if(mat==9&&p.y<4.&&p.x< -11.)col*=1.-early*.67;
 }
 if(early>0.&&mat==2&&p.z>4.){
   float edge=pow(1.-ss(abs(dot(n,normalize(eye-p)))),3.);
   col+=vec3(.016,.037,.075)*edge*sky*(1.-wake*.46)*early;
 }
 if(mat==14){
   float i=float(j);
   float phase=mtime*(1.79+.45*cos(i*17.41))+i*2.173;
   float wink=curve(.21,.963,sin(phase+.43*sin(i+.94*mtime)));
   float fire=curve(.261,.066,day)*curve(6.3,10.,span)*wink;
   float old=pow(ss(sin(mtime*2.7+i*2.173)),2.)*curve(.263,.03,day);
   col=mix(vec3(4.19,2.53,.173)*old,vec3(2.44,1.962,.449)*fire,
           curve(54.,58.,T)*curve(86.5,86.2,nowSec));
 }
 if(early>0.&&mat!=9&&mat!=8&&mat!=14){
   col*=mix(vec3(1.),vec3(.457,.643,.957)+vec3(.37,.248,.046)*ss(k*.9),early);
   float fire=exp(-.79*length(p-vec3(-6.56,25.,3.46)));
   if(p.y>22.)col+=al*vec3(.836,.33,.087)*fire*curve(.11,.39,wake)*early;
 }
 if(j==140||(j>=75&&j<=79)||j==178||j==179){
   vec3 tanCol=al*(.14+.46*sky)*(.78+.3*n.z);
   float rim=pow(1.-abs(dot(n,normalize(eye-p))),3.);
   vec3 key=normalize(vec3(-7.64,23.48,4.34)-p);
   float keyLight=ss(dot(n,key));
   col=col*.38+tanCol*vec3(.431,.524,.776)+al*(.09+keyLight*1.07+.42*rim)*vec3(1.,.566,.236);
   if(j==79||j==178||j==179)col+=vec3(.097,.114,.099)*al;
   if(j>=76&&j<=78 && mat==0)col*=.79;
   if(j==75&&mat==10&&p.z<2.12){
     vec2 r=p.xy-vec2(-7.65,25.43);
     col*=.448+.552*ss(length(r*vec2(.68,1.11)));
   }
 }
 if(j==0&&p.y>22.&&mat==9&&distance(p,vec3(-5.67,24.89,2.35))<.5)
   col*=.72+.19*sin(23.63*mtime)+.13*cos(15.7*mtime);
 if(j==0&&mat==2&&p.z>4.5&&early>.0)col+=vec3(.003,.008,.016)*sky*early;
 if((j==142||j==143||j==144||j==41||j==145)&&T>56.)col*=vec3(.882,.909,.97);
 if(nowSec>=79.083333&&nowSec<80.25&&p.y>23.&&p.x< -12.&&mat==4){
    float ripple=sin(p.x*.842+p.y*.49-mtime*3.7);
    col+=al*vec3(.477,.285,.082)*(.38+.61*ss(n.z+.44)+.13*ripple);
 }
 // Late evening window bounce is most visible against the cool river.
 float late=curve(87.2,95.89,nowSec);
 if(j==0&&late>0.){
   if(mat==8||mat==9)col*=1.+.85*late;
   if(p.z>1.67&&p.z<6.32)col+=al*vec3(.277,.132,.034)*ss(lit*3.11)*late;
 }
 if(j>=50&&j<63&&nowSec>=77.75)col*=.139;
 // Turquoise enamel under two different lantern exposures.
 if(keepsake>0.||enamelRim>0.){
   float edge=pow(1.-ss(abs(dot(n,normalize(eye-p)))),2.);
   float stripe=.65+.42*ss(dot(n,normalize(vec3(-.37,.22,.9))));
   col=mix(col,vec3(.009,.244,.227)*stripe+vec3(.08,.191,.185)*edge+.164*col,keepsake);
   col=mix(col,vec3(.729,.44,.14)*(.69+edge*.66),enamelRim);
 }
 if(mat==38){
   float breeze=curve(4.33,3.962,p.z);
   p.y+=.052*breeze*sin(p.x*3.31+mtime*2.939);
   p.z+=.024*breeze*cos(2.*p.x+3.72*mtime);
   col=col*.646+al*(.275+.24*ss(n.z))*vec3(1.,.808,.613);
 }
 if(j==40&&p.x>26.35&&p.x<28.95&&p.z>2.915&&p.z<3.199&&p.y<5.93){
  col+=al*vec3(.342,.259,.15)*(.55+.41*n.z);
 }
 if(j==174)col+=al*vec3(.82,.186,.121);
 if(j==153)col=al*vec3(.69,.477,.24)*(.638+.743*ss(n.z))+vec3(.016,.002,.001);
 if((j>=142&&j<=144)||(j>=147&&j<=149)||j==5){
   vec3 key=normalize(vec3(-.37,-.48,.82));
   float wrap=ss(dot(n,key)+.15);
   float edge=pow(1.-ss(abs(dot(n,normalize(eye-p)))),2.8);
   col+=al*(.06+.21*wrap+.56*edge)*mix(vec3(1.,.534,.189),vec3(.86,.949,1.),day);
 }
 if(mat>=18&&mat<=25){
   // Two large light sources. A lantern facing the family, with cooler
   // fill from the open courtyard. Short-range visibility travels with the rig.
   float room=float(j==140||j>=76&&j<=78||j==178||j==179||j==98);
   vec3 v=normalize(eye-p);
   vec3 key=normalize(mix(vec3(-.67,-.518,.81),normalize(vec3(-6.53,26.57,4.27)-p),room));
   vec3 nn=n*inversesqrt(max(.001,dot(n,n)));
   float wrap=mat==18?.29:.141;
   float gain=max(0.,dot(nn,key)+wrap)/((1.+wrap)*(1.+wrap));
   float rim=pow(1.-ss(abs(dot(nn,v))),3.);
   vec3 lamp=mix(vec3(1.,.661,.366),vec3(1.,.859,.683),day);
   vec3 cool=mix(vec3(.478,.563,.811),vec3(.582,.743,.914),day);
   float skyGain=.13+.104*room+.083*day+.089*nn.z;
   float ao=sky*(.642+.358*sky);
   float edge=ss(dot(nn,normalize(vec3(-.721,-.151,.9))));
   vec3 fill=cool*skyGain+lamp*(.096+.074*day+.048*room);
   if(mat==18){
    col=.277*col+al*(fill+lamp*(.124+.956*gain)+cool*(.119*edge+.368*rim));
    // A broad, soft backlight on cheeks and warm reflected light under the jaw.
    col+=vec3(.046,.017,.009)*ss(-nn.z)*sqrt(al.r);
    col+=al*vec3(.116,.024,.018)*ss(-dot(nn,key)+.17)*rim;
   }else if(mat==21||mat==22){
    col=.468*col+al*(fill+lamp*(.34+.52*gain)+cool*rim*.27);
    if(mat==22&&al.r>.85)col+=vec3(1.22,1.167,1.098);
   }else if(mat==23||mat==24||mat==25){
    col=col*.512+al*(fill+lamp*(.068+.576*gain)+cool*(.359*rim+.102*edge));
   }else{
    col=.289*col+al*(.691*fill+lamp*(.083+.841*gain)+cool*(.25*rim+.127*edge));
    if((j==78||j==132||j==143||j==147||j==179)&&al.r>.39&&al.g<.32)col*=vec3(1.18,1.218,.946);
    float hi=max(max(col.r,col.g),col.b);
    col/=1.+max(hi-.43,0.)*.335;
    col*=vec3(.941,.977,1.015);
   }
   col*=ao;
 }
 // Tinted glass reflects the sky by day. Light rises behind the brass at night.
 if(mat>=33&&mat<=35){
    float power=luminous;
    if(mat<=34){
      float timing=delay<-.055?.037:delay;
      if(T<19.48&&p.x> -8.38&&p.x< -6.92&&p.y>24.3&&p.y<25.2)timing=.063;
      float dusk=curve(54.5+timing*9.8,58.+timing*9.8,T);
      float dawn=curve(timing-.07,timing+.056,wake)*curve(23.54,19.67,T);
      if(p.y<3.83&&abs(p.x+11.86)<2.24)
        dusk=curve(timing-.113,timing+.054,trail)*evening;
      power=max(dusk,dawn);
    }
    if(mat==35){
      power*=.952+.033*sin(mtime*4.68+p.x)+.013*sin(mtime*9.344+p.y);
      if(j==40)power=max(power,.17+.717*evening);
    }
    vec3 filament=mat==34?vec3(4.6,3.12,1.297):mat==33?vec3(3.22,1.342,.294):vec3(3.94,1.628,.334);
    if(mat==34){
      if(al.b>.57 && al.g>al.r)filament=vec3(.073,1.376,1.142);
      else if(al.g<.485)filament=vec3(2.665,.792,.11);
      else filament=vec3(3.74,2.496,1.039);
      filament*=.925+.075*abs(n.z);
    }
    if(T<8.)power=max(power,torch);
    // Hold detail in the pierced crescent directly above the family.
    if(T<19. && distance(p,vec3(-7.65,24.91,4.7))<1.32)
      power*=1.-.49*curve(8.02,10.73,T)*curve(18.67,15.48,T);
    if(T<7.)power*=curve(5.25,5.49,T);
    col=mix(al*(.019+env*.48),filament,ss(power));
 }
 // Variations inside the shade are much smaller than a full flicker.
 if((mat==9||mat==33||mat==35)&&nowSec>=9.&&nowSec<86.5){
    float w=curve(9.,10.4,nowSec)*curve(86.5,86.,nowSec);
    float seed=floor(p.x+.27)*.71+floor(p.y-.29)*2.4;
    float wick=.021*sin(mtime*4.74+seed)+.013*cos(2.1*mtime-seed);
    col*=mix(vec3(1.),vec3(.886,.941,1.028)+wick,w*curve(.46,1.78,col.r));
 }
 if(mat==44){
   float burn= j==40?1.:curve(5.,9.,T)*curve(20.,15.,T);
   float z=j==40?p.z-2.335:p.z-2.309;
   float factor=sin(dot(p.xy,vec2(28.,41.1))+mtime*13.611)+.457*sin(22.31*mtime+p.x*161.);
   float hot=ss(.732+.203*factor);
   p.z+=max(0.,z)*(.276*factor-.102)*burn;
   vec3 temp=mix(vec3(4.44,.887,.028),vec3(2.14,.133,.008),curve(.022,.16,z));
   col=mix(al*.073,hot*temp*al.x,burn);
 }
 if(mat>=45&&mat<=52){
   float k=ss(.28+.624*day+.218*heat);
   vec3 sunKey=normalize(vec3(-.37,-.71,.79));
   float bounce=ss(.319+.43*n.z+.447*dot(n,sunKey));
   col=col*.73+al*k*vec3(.984,.761,.608)*(.084+.357*bounce);
   if(mat==46)col*=vec3(1.12,.87,.83);
   if(mat==48)col+=al*vec3(.173,.218,.29);
 }
 if(mat==43)col=col*.518+vec3(.056,.021,.008);
 if(mat==42)col=al*(.86+.33*n.z)+col*.25;
 if(T<8.){
   if(mat==8)col*=1.+.72*porch;
   if(mat==9)col*=1.+.22*porch;
   if(p.z>15.3&&distance(p.xy,vec2(18.98,15.3))<1.87)
     col+=torch*vec3(1.31,.469,.095)*al*curve(3.,.24,abs(p.z-18.32))*.34;
   if(p.y>7.&&p.z>6.34&&p.z<18.84&&mat!=8&&mat!=9&&mat!=33&&mat!=34){
     vec3 rim=normalize(vec3(-.684,-.286,.67));
     float glint=pow(1.-ss(abs(dot(n,normalize(eye-p)))),2.)*ss(dot(n,rim)+.11);
     col+=vec3(.062,.144,.23)*glint*sky*curve(8.,6.29,T);
   }
   // Keep the cook and dishes in moonlight until the kitchen lamp comes on.
   if((j>=75&&j<=78)||j==140||j==98||distance(p,vec3(-7.61,25.42,2.6))<2.89){
     vec3 nightKey=al*vec3(.028,.049,.114)*(.41+.39*sky+.2*n.z);
     col=mix(nightKey,col,curve(7.247,7.531,T));
   }
   if(mat==8||mat==9||mat==33||mat==34||mat==35||mat==44)
     col*=.1+.9*curve(5.26,5.39,T);
 }
 vRest=wp/780.;
 vType=mat;vCol=col*tint;vNorm=n;vWorld=p;vDep=dot(p-eye,fw);
 if(size.z>0.)p.z=-p.z;
 gl_Position=project3(p);
 if(size.z>0.&&p.z>0.)gl_Position.z=-gl_Position.w-p.z*2.;
}
