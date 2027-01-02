in vec3 vTailor;flat in int vCut;
in vec3 vRest;in vec3 vWorld;in vec3 vCol;in vec3 vNorm;flat in int vType;in float vDep;
out vec4 frag;
// Rest-anchored roughness plus the warm and cool edges of the open stall.
vec3 fresnelSchlick(float x,vec3 f0){
 float m=1.-ss(x);float m2=m*m;
 return f0+(1.-f0)*(m2*m2*m);
}
vec3 tableLight(int kind,vec3 c,vec3 q,vec3 n,vec3 v){
 vec3 r=reflect(-v,n);
 float fres=fresnelSchlick(abs(dot(n,v)),vec3(.037)).r;
 vec2 st=vec2(q.x+q.z*.58,q.y*.76+q.z);
 float detail=curve(.017,.002,span/max(1.,size.x));
 // At miniature distances a sugar glaze has a broad highlight and a much
 // smaller sparkle. The sparkle disappears before the broad lobe does.
 float pixel=max(.0001,max(length(dFdx(q)),length(dFdy(q))));
 float crumb=mix(.5,noise(st*133.),.19+.81*curve(.019,.002,pixel));
 float grain=noise(st*51.)-.5;
 float rim=curve(.153,.013,abs(r.x+.26*r.z-.227))+.721*curve(.071,.006,abs(r.x-.32*r.y+.539));
 float key=pow(ss(dot(n,normalize(v+normalize(vec3(-.42,.41,.86))))),53.);
 float sunlit=ss(.82*day+.46*heat+.33*evening);
 vec3 warm=vec3(1.,.742,.449)*(.28+.78*sunlit);
 if(kind==45){
   // Clear sugar glaze over orange, with small highlights only on the ridges.
   c=c*vec3(1.09,.93,.61)*(.653+.44*crumb+.221*grain);
   c+=vec3(.188,.024,.002)*(.52+.41*sunlit)*(.56+.41*n.z);
   c+=warm*(fres*.39+(rim*.071+key*.81)*(.345+.93*crumb));
 }else if(kind==46){
   float wrinkles=noise(st*vec2(69.,287.)+4.*grain);
   c*=.43+.61*wrinkles+.39*crumb;
   c+=warm*(.34*key+.067*rim+.077*fres)*(.31+wrinkles);
 }else if(kind==47||kind==50){
   c*=.526+.63*crumb+.27*grain;
   c+=warm*(.079*rim+.273*key+.118*fres)*curve(.41,.84,crumb);
   if(kind==47)c+=vec3(.124,.035,.002)*crumb*sunlit;
 }else if(kind==48||kind==49){
   // Faceted, fluted rose sherbet glasses, with lit caustic feet.
   float light=curve(.039,.003,abs(r.y-.91*r.z+.379))+.61*curve(.118,.014,abs(r.x+.41));
   float edge=pow(1.-ss(abs(dot(v,n))),3.);
   float bead=curve(.823,.941,noise(st*215.))*detail;
   if(kind==48){
    c=c*vec3(.875,.721,.91)+vec3(.121,.026,.034)*(.5+.65*grain);
    c+=vec3(.214,.038,.043)*curve(.31,.944,abs(r.z));
    if(abs(q.x-27.534)<.083&&abs(q.y-5.491)<.084){
      float surface=3.077-.046*(1.-curve(51.05,52.18,T));
      c=mix(c,vec3(.168,.11,.071),curve(surface-.003,surface+.002,q.z));
      c+=vec3(.22,.076,.046)*curve(.007,.001,abs(q.z-surface));
    }
   }else c*=vec3(.599,.716,.81)*(.35+.32*sunlit);
   c+=(warm+vec3(.13,.194,.31))*(.129*rim+.286*edge+.39*key+.281*light+.116*bead);
 }else if(kind==51){
   c=c*(.51+.37*crumb+.23*grain)+warm*(.119*rim+.364*key+.192*fres+.158*pow(ss(r.z),4.));
 }else if(kind==52)c*=.978+.291*grain;
 if(kind==45 || kind==46 || kind==50 || kind==47){
   float lobe=pow(ss(dot(n,normalize(v+normalize(vec3(.24,-.65,.82))))),18.);
   float rough=curve(.24,.98,.54+.53*grain+.38*(crumb-.46));
   float wet=kind==45?.224:kind==46?.162:kind==50?.102:.041;
   float wrap=curve(.02,.92,n.z);
   c+=warm*(wet*(.23+.77*rough)*(.93*lobe+.44*rim+.32*wrap*.43));
   c*=.916+.083*wrap+.061*rough;
   if(kind==46)c=mix(c,c*vec3(1.29,.785,.48),.49*curve(.61,.04,abs(n.z)));
 }
 if(kind==48||kind==49){
   vec2 uv=vec2(q.x+q.y*.29,q.z);
   float trace=noise(uv*vec2(141.,18.)-noise(uv*11.));
   float film=curve(.687,.872,trace)*curve(.021,.004,pixel);
   c+=vec3(.202,.204,.142)*film*(.26+key+.69*rim);
 }
 return c;
}

// Ground the six sandals in the same world-space transforms used
// for toe roll. Only the top boards of the landing receive this pass.
uniform vec4 rig[216];
float sandalContact(int slot, float j, vec2 st){
  int k=slot*48+(j>0.?33:42);
  vec4 org=rig[192+slot*4];
  vec4 point=vec4(org.xyz+org.w*vec3(rot(vec2(.048,.098*j),rig[193+slot*4].x),.005),1.);
  vec3 sole=vec3(dot(rig[k],point),dot(rig[k+1],point),dot(rig[k+2],point));
  vec2 axis=normalize(vec2(rig[k].x,rig[k+1].x)+vec2(.0001,0.));
  axis=rot(axis,rig[193+slot*4].x);
  float lift=max(.0,sole.z-.842);
  vec2 r=st-sole.xy;
  vec2 delta=vec2(dot(axis,r),dot(vec2(-axis.y,axis.x),r));
  vec2 d=delta/(org.w*vec2(.154,.075)+lift);
  return exp(-dot(d,d)-15.*lift);
}
// Object-space weaving. Integrate a yarn using the estimated pixel footprint,
// including the average line weight after the yarn becomes sub-pixel.
float stitchAA(float d,float halfYarn,float px){
 float den=max(.00002,px*.57);
 return curve(halfYarn+den,halfYarn-den,abs(d))*min(1.,halfYarn*2.04/den);
}
float reed(float u,float centre,float w,float px){
 return stitchAA(abs(fract(u-centre+.5)-.5),w,min(.44,px))*curve(1.62,.56,px);
}
float sprig(vec2 uv,vec2 fw0){
 uv.x+=.5*mod(floor(uv.y),2.);
 vec2 d=abs(fract(uv)-.5);
 float r=d.x+d.y;
 float px=max(fw0.x,fw0.y);
 float outer=stitchAA(r-.223,.025,px);
 float bud=curve(.156,.025,r);
 float leaves=curve(.118,.03,d.x)*curve(.41,.213,d.y)+curve(.087,.023,d.y)*curve(.306,.171,d.x);
 return min(1.,.9*bud+.76*outer+.66*leaves)*curve(.725,.171,px);
}
vec3 yarnColour(int cut,vec3 col,vec3 data,vec3 n,vec3 viewDir){
 vec2 uv=data.xy;
 vec2 pixel=max(fwidth(uv),vec2(.00001));
 float u=uv.x,t=uv.y;
 float lum=dot(col,vec3(.29,.572,.138));
 float side=1.-ss(abs(dot(viewDir,n)));
 vec3 high=normalize(viewDir+vec3(-.418,.237,.83));
 float satin=pow(ss(dot(n,high)),11.);
 float across=curve(.038,.007,max(pixel.x,pixel.y));
 vec3 yellow=vec3(1.,.571,.192);
 vec3 ink=vec3(.559,.151,.059);
 vec3 yarn=yellow*min(.915,.019+lum*6.23)*(.965+.31*satin+.084*side);
 vec3 ivory=vec3(1.,.863,.626);
 float gold=0.;
 if(cut==19||cut==15||cut==17||cut==27){
    // Tangail-inspired border. Two staggered rows of kashful-like sprigs,
    // a deep wine field, a contrast selvedge and small repeating triangles.
    bool ankle=cut==19,veil=cut==27,pallu=cut==17;
    float crossSeam=veil?min(u,1.-u):pallu?1.-t:t;
    float d=crossSeam;
    float px=veil?pixel.x:pixel.y;
    float weave=veil?t:u;
    float repeats=veil?22.:pallu?6.:ankle?44.:34.;
    float width=veil?.052:pallu?.188:ankle?.121:.143;
    float b=d/width;
    float lens0=px/width;
    float phase=weave*repeats;
    float e=(veil?pixel.y:pixel.x)*repeats;
    float fabricEdge=curve(1.13,.94,b);
    float field=curve(.44,.27,abs(b-.583));
    float triangle=abs(fract(phase)-.5)*2.;
    float comb=curve(.048,-.012,abs(b-.498-.223*triangle)-.041)*curve(.65,.14,e);
    float bead=reed(phase*2.,0.,.137,e*2.)*stitchAA(b-.518,.087,lens0);
    float band=stitchAA(b-.12,.059,lens0)+stitchAA(b-.915,.046,lens0)
              +.53*stitchAA(b-.785,.019,lens0)+.84*stitchAA(b-.28,.033,lens0);
    if(veil){
      float bound=curve(1.418,1.505,data.z)*curve(1.678,1.647,data.z);
      fabricEdge*=bound;field*=bound;band*=bound;bead*=bound;comb*=bound;
    }
    col*=mix(vec3(1.),vec3(.592,.398,.714),.88*fabricEdge);
    float light0=(.29*field+.59*comb+.32*bead+.91*band);
    vec2 rep=veil?vec2(12.,7.):ankle?vec2(15.,8.):pallu?vec2(3.,12.):vec2(13.,6.);
    float flower=sprig(uv*rep,pixel*rep);
    float faded=veil?.088:ankle?.411:.473;
    gold=ss(light0+faded*flower*(1.-fabricEdge));
    if(veil){
      col*=mix(vec3(.687,.668,.871),vec3(.851,.76,.88),curve(1.374,1.71,data.z));
    }else if(pallu){
      float fall=1.-curve(.23,.432,1.-t);
      gold=ss(gold+.37*fall*reed(u*12.,.5,.193,pixel.x*12.));
    }
    col=mix(col,yarn,gold);
 }else if(cut==28){
    col=ivory*(lum*1.13+.027);
 }else if(cut==16||cut==18){
    // Yarn-dyed gamcha with thick white bars and finer double stripes.
    vec2 scale=vec2(3.,31.);
    vec2 cell=uv*scale;
    vec2 px=pixel*scale;
    float edge=min(u,1.-u);
    float dark=reed(cell.x,.5,.192,px.x)+reed(cell.y,.5,.128,px.y);
    float bar=reed(cell.x,0.,.057,px.x)+reed(cell.y,0.,.055,px.y);
    float pin=reed(cell.y,.148,.022,px.y)+reed(cell.x,.162,.021,px.x);
    float binding=stitchAA(edge-.048,.025,pixel.x);
    float end=min(t,1.-t);
    float selvage=stitchAA(end-.052,.006,pixel.y)+stitchAA(end-.011,.0026,pixel.y);
    if(cut==16){
      col*=1.-.204*dark;
      vec3 thread=ivory*(.053+3.14*lum);
      col=mix(col,thread,ss(.698*bar+.296*pin+.768*binding+.792*selvage));
      col*=1.-.29*curve(.021,.003,edge);
    }
 }else if(cut==20){
    // Indigo and steel-blue lungi with a thin rust tracer.
    vec2 count=vec2(19.,11.);
    vec2 st=uv*count;
    vec2 px=pixel*count;
    float a0=reed(st.x,.14,.092,px.x),b0=reed(st.y,.14,.106,px.y);
    float dark=reed(st.x,.51,.227,px.x)+reed(st.y,.512,.255,px.y);
    float tracer=reed(st.x,.847,.024,px.x)+reed(st.y,.848,.024,px.y);
    col*=1.17-.29*dark;
    vec3 light=vec3(.771,.819,.773)*(.018+3.98*lum);
    col=mix(col,light,ss(.489*(a0+b0)+.31*a0*b0));
    col=mix(col,vec3(.85,.336,.134)*(.031+2.531*lum),ss(.641*tracer));
    col*=1.-.428*curve(.073,.016,t);
 }else if(cut==10||cut==11){
    // Unbleached cotton and saffron panjabis. Narrow hand-worked panels
    // descend from the shoulder seam, with a double row at the lower hem.
    float d=abs(u-.5);
    float band=stitchAA(t-.046,.011,pixel.y)+stitchAA(t-.021,.005,pixel.y);
    float pleat=stitchAA(d-.071,.0031,pixel.x)+.62*stitchAA(d-.089,.0022,pixel.x);
    float stay=curve(1.035,1.188,data.z)*curve(1.454,1.351,data.z);
    float sprig0=sprig(uv*vec2(23.,18.),pixel*vec2(23.,18.));
    if(cut==11){
      float seed=.292*sprig0*curve(.048,.099,d)*curve(.142,.187,t);
      col=mix(col,ivory*lum*1.87,ss(.346*band+.377*pleat*stay+seed));
      col*=1.-.083*curve(.045,.018,d)*stay;
    }else{
      col*=1.-.151*band-.167*pleat*stay+.084*sprig0;
    }
 }else if(cut==21||cut==22||cut==24||cut==25||cut==12||cut==13||cut==14){
    bool bib=cut==21||cut==22;
    bool collar=cut==24||cut==25;
    bool boy=cut==21||cut==24||cut==13;
    float seed;
    float shade;
    if(bib){
       float d=min(u,1.-u);
       float step0=abs(fract(t*13.)-.5);
       float motif=stitchAA(abs(d-.208)+step0*.371-.135,.035,pixel.x+.47*pixel.y*13.);
       seed=ss(stitchAA(d-.068,.039,pixel.x)+motif+.47*stitchAA(d-.351,.036,pixel.x));
       shade=curve(.39,.236,d);
    }else{
       float b=collar?(t-.28)*3.35:(1.-t)*10.8;
       float px=pixel.y*(collar?3.35:10.8);
       float chevron=abs(fract(u*(collar?28.:18.))-.5);
       float edge=stitchAA(b-.15,.06,px)+stitchAA(b-.916,.075,px);
       seed=ss(edge+.788*stitchAA(b-.349-chevron*.72,.066,px)*curve(.057,.012,pixel.x));
       shade=curve(.542,.334,abs(b-.525));
    }
    if(boy||cut==14){
       col*=mix(vec3(1.),vec3(.704,.496,.361),shade);
       col=mix(col,vec3(1.,.766,.412)*(lum*(cut==14?2.94:1.685)+.01),seed*.849);
    }else{
       col*=1.-.171*shade;
       col=mix(col,vec3(.831,.557,.289)*lum,.71*seed);
    }
 }else if(cut==23){
    col+=vec3(.164,.101,.046)*pow(ss(dot(n,high)),27.);
 }
 // Long cotton slubs catch a soft, grazing light. Fade the weave when the
 // individual threads no longer resolve, without blurring the main checks.
 vec2 st=vec2(u,t);
 float nap=noise(st*vec2(94.,16.))-.5;
 float slub=noise(st*vec2(29.,5.3)+nap*.47)-.5;
 float wash=sin(t*311.+.444*slub)*sin(u*247.+nap);
 col*=1.+across*(.11*nap+.038*wash)+.136*slub*curve(.119,.011,pixel.x);
 col+=ivory*min(lum,.132)*(.218*side*side+.095*satin)*(.941+.619*slub);
 return col;
}
// Skin is softly lit on the terminator. Brow, neck and ear masks are in
// each fitted model's own coordinates, so they move with the landmarks.
vec3 complexion(int k,vec3 col,vec3 q,vec3 n,vec3 viewDir){
  vec3 L=normalize(vec3(-.43,-.84,.59));
  vec3 H=normalize(L+viewDir);
  float f=1.-ss(abs(dot(viewDir,n)));
  float side=f*f;
  float width=max(length(dFdx(q)),length(dFdy(q)));
  float far0=curve(.013,.0016,width);
  float light=dot(col,vec3(.26,.59,.15));
  vec3 amber=vec3(1.,.739,.473);
  if(k<=34){
    bool boy=k==31,ma=k==32;
    float front=curve(.046,.103,q.x);
    float y=abs(q.y);
    float z=q.z-(boy?1.578:ma?1.591:1.60);
    float cheek=curve(.042,.011,abs(z+.033))*curve(.044,.017,abs(y-.047))*front;
    float bridge=curve(.024,.004,y)*curve(.068,.024,abs(z+.018))*front;
    float temple=curve(.056,.087,y)*curve(.083,.031,abs(z+.014));
    float eye0=curve(.023,.007,abs(z+.002))*curve(.039,.012,abs(y-(boy?.039:.031)))*front;
    float face=float(k!=34);
    float wet=ss((cheek*.413+bridge*.846)*face);
    float spot=pow(ss(dot(H,n)),22.);
    float bounce=curve(.62,-.47,dot(n,L))*side;
    vec2 xy=vec2(q.y+.29*q.x,q.z-.21*q.x);
    float skin0=noise(xy*94.+4.169)-.5;
    float mote=noise(xy*213.)-.5;
    col*=vec3(.934,.972,1.018)*(1.-.099*eye0*face+.068*skin0*far0+.048*mote*far0*far0);
    col+=light*face*(cheek*vec3(.081,-.026,-.069)+temple*vec3(.181,-.042,-.013));
    col+=vec3(.047,.014,.006)*bounce*curve(.011,.103,light);
    col+=amber*spot*(.012+.026*wet)*curve(.02,.137,light);
    // Different occlusion at the chin under a scarf or the father's jaw.
    float nape=curve(-.056,-.104,z)*curve(-.221,-.163,z);
    col*=1.-face*nape*(ma?.281:.176);
  }else if(k==35||k==36){
    float wet=pow(ss(dot(n,H)),43.);
    col*=k==36?vec3(.851,.933,1.062):vec3(.876,.957,1.);
    col+=amber*(.059*wet+.003*side);
  }else if(k==37){
    // Off-axis anisotropic highlight along a dark hair lock.
    vec2 uv=vec2(q.y+.42*q.x-.51*q.z,.78*q.z-q.x);
    float group=noise(uv*vec2(127.,22.))-.5;
    float strand=noise(uv*vec2(357.,44.)+group*.98)-.5;
    vec3 tangent=normalize(vec3(.35,-.22,1.)-n*dot(n,vec3(.35,-.22,1.)));
    float hairBand=pow(ss(1.-abs(dot(tangent,H)-.146)),5.);
    float shade=.924+group*.46+strand*far0*.334;
    col*=shade;
    col+=amber*max(0.,.005+.008*group)*(.267+2.76*hairBand+side*1.35);
  }else col+=.004*side;
  return col;
}
void main(){
 vec3 p=vWorld, col=vCol;
 if(size.z>0.){
   // Reflections are sampled through wave distortion and never carry fine
   // surface grain. Use baked lighting and deformation at half resolution.
   frag=storeHdr(col,blurAmount(vDep));return;
 }
 int j=vType;
 // Local, garment-bound coordinates keep the embroidery attached when a body
// turns or kneels. Suppress individual stitches as they fall below a pixel.
if(vCut>=31){
   col=complexion(vCut,col,vTailor,normalize(vNorm),normalize(eye-p));
}else if(vCut>=10){
   col=yarnColour(vCut,col,vTailor,normalize(vNorm),normalize(eye-p));
}else if(vCut!=0 && (j==19 || j==20)){
 vec3 q=vTailor;
 float scale=max(max(length(dFdx(q)),length(dFdy(q))),.00001);
 float detail=curve(.039,.008,scale);
 float goldLight=dot(col,vec3(.26,.58,.16));
 vec3 trim=(.062+1.19*goldLight)*vec3(1.19,.787,.342);
 if(vCut==3){
   // Crochet band, angular vents and an eight-ribbed crown on the tupi.
   float az=atan(q.y*1.13,q.x-.009);
   float z=q.z-.012*cos(az);
   float w=curve(.017,.004,abs(z-1.685));
   float h=abs(fract(az*18./TAU)-.5);
   float crossStitch=curve(.39,.13,h+abs(z-1.689)*20.);
   float seam=curve(.096,.016,abs(fract(az*8./TAU)-.5))*curve(1.724,1.753,z);
   float ring=curve(.006,.002,abs(z-1.721));
   col*=1.-.14*w-.14*curve(1.69,1.633,z)-detail*(.54*crossStitch+.28*seam+.21*ring);
 }else if(vCut==4){
   // A woven check with a cream selvedge and two red warp weights.
   vec2 uv=vec2(q.y,q.z+.22*q.x);
   vec2 h=abs(fract(uv*17.)-.5);
   float check=curve(.131,.054,min(h.x,h.y));
   col*=.847+.223*step(.5,fract(uv.x*8.5))+.091*sin(uv.y*47.);
   col=mix(col,trim*vec3(1.174,1.31,1.68),.616*check*detail);
 }else if(vCut==2||vCut==5){
   // Staggered jamdani-inspired floral buti, giving the shawl its own scale.
   bool veil=vCut==2;
   // Arc length avoids stretching across the side of the head or shoulder.
   float angle=atan(q.y,q.x+.007);
   float turn=(angle+3.14159265)/TAU;
   vec2 uv=vec2(turn,(q.z+.019*sin(2.*angle+3.*q.z)));
   vec2 g=uv*(veil?vec2(10.,12.6):vec2(11.,9.4));
   g.x+=.5*mod(floor(g.y),2.);
   vec2 d=abs(fract(g)-.5);
   float k=d.x+d.y;
   float leaf=curve(.095,.018,min(d.x,d.y))*curve(.293,.119,k);
   float hem=curve(.094,.027,abs(k-.232));
   col=mix(col,trim*(veil?1.285:1.17),detail*(veil?.585:.467)*max(leaf,hem));
   if(!veil){
    float band=curve(.027,.009,abs(q.z-.449));
    col=mix(col,trim*1.51,.73*band);
   }
 }else if(vCut==1){
   float w=abs(q.y);
   float front=curve(.072,.116,q.x)*curve(1.079,1.14,q.z);
   float bib=curve(.046,.033,w)*front;
   float border=curve(.008,.003,abs(w-.035))*front;
   float diamond=abs(fract((q.z-1.14)*19.)-.5)+abs(w-.018)*25.;
   col*=1.-.187*bib;
   col=mix(col,trim*1.23,detail*max(.86*border,bib*curve(.371,.128,diamond)));
   col*=1.-.093*curve(.35,.05,abs(q.z-1.032))*abs(sin(39.*q.z+12.*q.y));
 }
}
 if(j>=45&&j<=52)col=tableLight(j,col,vRest,normalize(vNorm),normalize(eye-p));
 if(j==6){
  float y=p.z+.29*noise(p.xy*.23)+.2*noise(p.xy*1.63)+.18*sin(p.x*.416+p.y*.29);
  vec3 c=mix(vec3(.13,.062,.032),vec3(.44,.19,.069),curve(-1.13,-.91,y));
  c=mix(vec3(.49,.272,.094),c,curve(-2.61,-2.52,y));
  c=mix(vec3(.075,.174,.147),c,curve(-3.88,-3.61,y));
  if(p.z>-.12)c=mix(c,vec3(.13,.27,.026),curve(-.12,.54,p.z));
  if(p.y<-2.6&&p.z>-2.82)c=mix(vec3(.018,.051,.069),vec3(.018,.238,.266),pow(ss((p.z+3.4)*.30),2.));
  float grain=noise(vec2(p.x+p.y,p.z)*vec2(6.,12.));
  col=c*(.38+day*.52)*(.56+grain*.72)*(.85+.32*vNorm.z);
  if(p.z<-3.58&&p.z>-4.3)col+=vec3(.014,.098,.099)*(.62+.23*sin(.67*(p.x+p.y)+mtime));
 }else if(j==5||j==15||j==1||j==0||j==2||j==13){
  vec2 uv=vec2(p.x+p.z,p.y+p.z*.34);
  float n=noise(uv*3.)+.47*noise(uv*15.);
  col*=.849+.162*n;
  if(j==5)col*=.47+.84*noise(uv*vec2(.22,.72));
 }
 if(j==2&&p.z>4.&&abs(vNorm.z)>.67){
   float rust=noise(p.xy*.82)+.35*noise(p.xy*5.);
   col*=1.-.21*curve(.71,.884,rust);
   col+=vec3(.041,.011,.004)*curve(.832,1.129,rust)*(.054+.684*day);
   float rib=vNorm.x*vNorm.x>vNorm.y*vNorm.y?p.y:p.x;
   col*=.896+.104*cos(43.3*rib);
 }
 if(j==42||j==43||j==40||j==38){
    vec3 sight=normalize(eye-p);
    vec3 N=normalize(vNorm);
    vec3 r=reflect(-sight,N);
    if(j==43){
      vec2 q=vRest.xy-vec2(24.97,4.31);
      float dist=length(q);
      float lift=curve(47.86,49.,T)*curve(50.73,49.78,T);
      float foam=noise(vRest.xy*93.+mtime*vec2(3.,-2.17));
      float h=dist+.012*foam;
      float ripple=sin(117.*h-17.*mtime)*.5+.5;
      float f=pow(ss(foam*.739+.346*ripple),5.);
      vec3 dark=vec3(.07,.019,.003);
      float shine=curve(.094,.007,abs(h-.243-.052*sin(6.*mtime)))*(.271+foam);
      col=dark*(.71+.62*foam)+vec3(1.,.581,.094)*(.174*shine*lift+f*.882+.074*ripple);
    }else if(j==38){
      vec2 q=vRest.xy*vec2(46.,41.);
      col*=.85+.21*noise(q)+.053*sin(vRest.x*111.)*cos(vRest.y*124.);
    }else if(j==40){
      float refl=pow(ss(.43+.56*r.z),6.);
      float band=curve(.157,.021,abs(r.x+.46*r.z+.53));
      col+=vec3(1.,.944,.737)*(.11*refl+.317*band+.038*pow(1.-abs(dot(N,sight)),3.));
    }else {
      vec3 q=vRest-vec3(-6.82,-7.72,0.);
      vec2 uv=vec2(.99*q.x-.14*q.y,q.z+.52*(.14*q.x+.99*q.y));
      vec2 l=uv*vec2(47.,62.);
      float f=sin(l.x*3.14159)*sin(l.y*3.14159);
      col*=.748+.251*noise(l*.533)+.123*f*curve(.042,.019,fwidth(uv.x))+.078*sin(52.*uv.x);
    }
 }
 if(j==30&&p.z<3.07){
    vec3 R=reflect(-normalize(eye-p),normalize(vNorm));
    float mask=pow(ss(.44+.61*R.z),8.);
    float hot=curve(3.02,2.32,p.z)*curve(19.,14.,T);
    col*=.791+.15*noise(vRest.xy*vec2(61.,44.));
    col+=vec3(.22,.194,.164)*(.51*mask+.41*curve(.16,.022,abs(R.x+.18)));
    col+=vec3(.417,.069,.008)*hot*ss(-vNorm.z+.15)*(.919+.071*sin(14.02*mtime));
 }
 if(j==29){
    vec3 R=reflect(-normalize(eye-p),normalize(vNorm));
    float edge=pow(1.-ss(abs(dot(normalize(vNorm),normalize(eye-p)))),4.);
    col=col*vec3(.79,.72,.68)+vec3(.312,.141,.094)*edge;
    col+=vec3(.537,.294,.142)*curve(.146,.021,abs(R.x+.34*R.y+.195));
 }
 if(j==5){
   float broken=curve(.196,.84,noise(p.xy*vec2(.62,1.017))+.29*noise(p.xy*2.87));
   float soil=curve(.10,1.47,p.z);
   col*=mix(vec3(.778,.682,.626),vec3(.687,.819,.682),soil)*(.781+.37*broken);
   col*=.94+.112*noise(p.xy*vec2(17.,12.));
 }
 if(j==4||j==36){
   float stem=curve(.097,.016,max(fwidth(vRest.x),fwidth(vRest.y)));
   float hue=noise(vRest.xy*vec2(.76,1.56)+vRest.z*.5);
   float flutter=.919+.115*hue+.126*stem*noise(vRest.xz*32.+vRest.y);
   if(p.x>-19.||p.y<25.8||p.z>3.)col*=vec3(.842,1.021,1.095)*flutter;
 }
 if(j==1&&abs(p.x+7.65)<2.78&&abs(p.y-25.43)<1.97&&p.z<2.056){
   if(p.z>1.979){
     // The veranda cat walks across this patch during both morning visits.
     vec2 paws=p.xy-vec2(-9.69+.47*curve(12.1,16.46,T)+.217*curve(26.4,30.7,T),26.02);
     vec2 feet=vec2(abs(paws.x)-.15,abs(paws.y)-.047);
     float catShadow=.57*exp(-dot(paws*paws,vec2(10.,38.)))+.327*exp(-dot(feet,feet)*183.);
     col*=1.-ss(catShadow);
     if(T>=19.16&&T<31.52){
       vec2 delta=p.xy-vec2(-7.65,25.11);
       vec2 robes=vec2(abs(delta.x)-.349,delta.y-.08);
       vec2 book=delta-vec2(.063,.597);
       float contact=exp(-dot(robes*robes,vec2(9.,7.5)))+.81*exp(-dot(book*book,vec2(13.,25.)));
       float width=curve(.77,.722,abs(delta.x))*curve(.527,.494,abs(delta.y-.21));
       vec2 d=abs(delta-vec2(0.,.21));
       float seam=abs(max(d.x-.665,d.y-.425));
       vec3 mat=vec3(.039,.114,.116)*(.89+.19*noise(p.xy*152.)+.122*sin(p.x*340.));
       mat+=vec3(.24,.107,.016)*(curve(.008,.003,seam)+.63*curve(.007,.001,abs(seam-.025)));
       col=mix(col,mat,width*.876);
       col*=1.-.756*ss(contact);
     }
   }
   float light=curve(2.9,3.15,T)*(1.-curve(17.,22.,T));
   float lines=.151+.849*curve(.018,.07,abs(fract(.913*p.x+.035*p.y)-.5));
   col+=light*vec3(.335,.091,.007)*exp(-.737*abs(p.y-23.89))*lines;
 }
 if(T>=29.83&&T<37.&&j==1&&p.z<.864&&abs(p.x+11.86)<1.13){
   vec2 v=(p.xy-vec2(-11.26,-5.78+.793*curve(32.27,31.03,T)))*vec2(2.76,4.53);
   col*=1.-.664*exp(-dot(v,v));
 }
 if(T>=59.&&T<71.5&&j==1&&p.z<.864&&abs(p.x+11.86)<1.13&&p.y<3.9){
   vec2 q=(p.xy-vec2(-12.24,-4.33+1.68*curve(72.65,74.72,nowSec)))*vec2(2.74,1.51);
   float dock=curve(68.13,69.73,nowSec),sprint=curve(70.14,71.27,nowSec);
   float nest=curve(71.04,71.5,nowSec)*curve(73.04,72.53,nowSec);
   vec2 child=vec2(-12.462,-5.44)+vec2(1.231,1.097)*dock-vec2(.144,1.14)*sprint-vec2(.008,.025)*nest;
   child+=vec2(.24*curve(72.72,73.42,nowSec),1.042*curve(73.2,74.55,nowSec));
   vec2 r=(p.xy-child)*vec2(3.88,2.051);
   vec2 dadShade=(p.xy-vec2(-11.75,-7.499+1.549*curve(69.75,70.89,nowSec)+1.001*curve(73.21,74.75,nowSec)))*vec2(2.64,1.69);
   col*=1.-.529*exp(-min(dot(q,q),min(dot(r,r),dot(dadShade,dadShade))));
   if(p.z>.811&&p.z<.83&&p.y<.01&&span<26.){
     float occ=sandalContact(0,1.,p.xy)+sandalContact(0,-1.,p.xy)
               +sandalContact(2,1.,p.xy)+sandalContact(2,-1.,p.xy);
     if(nowSec>=69.75)occ+=sandalContact(1,1.,p.xy)+sandalContact(1,-1.,p.xy);
     col*=1.-.764*ss(occ)*curve(26.,17.,span);
   }
 }
 if(j==8){
   float shade=ss(.76+.221*noise(p.xz*vec2(1.9,.63))+.087*sin(31.*p.x+.86*sin(p.z*4.8)));
   col*=shade;
   // Soft silhouettes move across the illuminated panes behind the shutters.
   if(T<17.&&p.y>22.85&&p.z>2.1&&p.z<6.77){
     float row=round((p.x+7.65)/7.6);
     float z=p.z-2.099-2.62*floor((p.z-2.099)/2.62);
     float x=p.x+7.65-7.6*row;
     float floorId=step(4.57,p.z);
     if(abs(row)<.5)row=99.;
     float u=mtime-6.84-.5*abs(row)+.94*floorId-.26*row;
     float sx=x-sign(row)*(1.-2.*floorId)*(-3.36+1.37*u+.077*sin(u*2.4));
     float bob=.033*sin(10.61*u);
     vec2 face=vec2(sx-.075,z-1.555-bob);
     float head=curve(.244,.115,length(face));
     float body=curve(.388,.18,abs(sx))*curve(1.54,1.185,z-bob);
     col*=1.-.84*max(head,body)*curve(-.3,.71,u)*curve(5.75,4.891,u);
   }
 }
 if(j==10){
   col*=.91+.09*sin(77.2*p.x+3.8*p.z)*cos(103.*p.z);
 }
 if(j==6&&T<20.)col*=mix(.26,1.,curve(15.,20.,T));
 if(j==15&&p.y>27.35&&p.y<29.96&&p.x>5.){
    float shade=0.;
    if((T>=40.5&&T<44.)||(T>=71.5&&T<75.)){
     float cx=13.21+(T>=71.5?4.07*curve(75.53,77.568,nowSec):2.62*curve(39.91,41.88,T));
     vec2 v=p.xy-vec2(cx,28.9);
     shade=exp(-dot(v*v,vec2(1.61,18.)));
    }else if(T>=53.&&T<56.5){
     vec2 a=p.xy-vec2(9.86+5.722*curve(52.65,55.37,T),28.35);
     vec2 b=p.xy-vec2(16.32,28.35);
     vec2 child=p.xy-vec2(17.67,29.49);
     shade=exp(-dot(a,a)*13.)+exp(-dot(b,b)*11.)+exp(-dot(child,child)*15.);
    }
    col*=1.-.57*ss(shade);
 }
 // Surface frequencies are anchored to the mesh before articulation.
 // Attenuate fibres and tooling marks at grazing angles and in distant shots.
 if(vCut<10&&(j==18||j==19||j==20||j==21||j==22||j==23||j==24||j==25||j==27)){
   vec3 nr=normalize(vNorm);
   vec2 st=vec2(vRest.x+.718*vRest.y,vRest.z+.27*vRest.y);
   float freq=max(max(fwidth(st.x),fwidth(st.y)),.00001);
   float fibre=curve(.018,.003,freq);
   vec3 v=normalize(eye-p);
   float facing=ss(abs(dot(nr,v)));
   float edge=(1.-facing)*(1.-facing);
   vec3 illuminant=mix(vec3(1.15,.573,.275),vec3(1.,.87,.7),day);
   if(j==18){
    // Warm bounced light under brows and cheekbones, a broad, low-intensity highlight.
    vec3 light=normalize(vec3(.39,.61,.72));
    float gloss=pow(ss(dot(nr,normalize(v+light))),23.);
    col=col*vec3(.89,.931,.987)+vec3(.037,.022,.015)*gloss;
    col+=vec3(.014,.005,.002)*edge;
    col*=1.+.042*fibre*(noise(st*244.)-.5);
   }else if(j==21||j==22){
    float sheen=pow(ss(dot(nr,normalize(v+vec3(.28,.47,.77)))),j==22?91.:13.);
    col+=illuminant*(sheen*(j==22?.168:.009)+edge*.003);
   }else if(j==23||j==24){
    // Tapered guard hairs have actual silhouettes. Finer underfur
    // follows the direction of the coat between them.
    vec2 comb=vec2(st.x,st.y-(j==23?.448:-.072)*st.x);
    vec2 uv=comb*vec2(31.,152.);
    float barbs=noise(uv+vec2(0.,4.*noise(st*16.)));
    float detail=noise(st*29.);
    float lint=noise(comb*vec2(39.,279.)+barbs*1.83);
    col*=.912+.173*detail+fibre*(.414*(barbs-.5)+.231*(lint-.5));
    if(j==23){
      float coat=noise(st*vec2(7.2,10.9)+barbs*.5);
      col*=.897+.214*coat;
      // Warm tabby pencil marks on the veranda cat.
      if(vRest.y>25.6&&vRest.y<26.4&&vRest.x< -9.43&&vRest.z>2.226){
        float hairline=.5+.5*cos(157.*st.x+5.7*sin(st.y*24.)+.63*barbs);
        col*=1.-.386*curve(.56,.95,hairline);
      }
    }
    col+=illuminant*edge*(.018+.042*day)*(.46+.89*barbs);
   }else if(j==25){
    col+=illuminant*edge*.029;
   }else{
    // Cotton catches a soft edge. Satin and woven mats respond along the thread.
    vec2 uv=j==27?vRest.xy:st;
    vec2 thread=(uv+vec2(.0016*sin(uv.y*53.),.002*sin(uv.x*63.)))*vec2(628.,803.);
    float weave=sin(thread.x)*cos(thread.y)*fibre;
    float fibres=noise(uv*vec2(27.,126.))-.5;
    // Fine warp fades before the twill. Keep broad ridges of cloth catching
    // the side light in wide views. The thread pattern stays in rest space.
    vec2 yarn=vCut!=0?vec2(vTailor.y+.721*vTailor.x,vTailor.z+.327*vTailor.x):uv;
    float footprint=max(length(dFdx(yarn)),length(dFdy(yarn)));
    float wool=curve(.041,.004,footprint);
    float rib=noise(yarn*vec2(22.3,5.73)+.45*noise(yarn*6.13));
    float nap=noise(yarn*vec2(154.,27.5))-.5;
    float warp=cos(324.*yarn.x+2.1*rib)*sin(202.*yarn.y+.53*nap);
    float satin=ss(dot(normalize(v+vec3(-.41,.35,.8)),nr));
    float ridge=curve(.24,.73,rib);
    if(j!=27){
      float threadWeight=j==20?.078:.028;
      col*=.917+.153*ridge+wool*(.083*nap+.067*warp);
      col+=illuminant*(.33+.67*ridge)*(threadWeight*edge+.025*pow(satin,9.))*curve(.004,.067,col.r+col.g);
    }
    float pleat=noise(uv*vec2(51.,9.))-.5;
    col*=.963+.037*weave+.074*fibres*wool+.14*pleat*(.44+.56*wool);
    col+=illuminant*edge*(j==20?.023:.008);
    if(vCut==0&&j==19&&fibre>0.&&col.r>1.22*col.g){
     vec2 b=st*vec2(13.4,13.9);
     b.x+=.5*mod(floor(b.y),2.);
     vec2 d=fract(b)-.5;
     float motif=abs(d.x)+abs(d.y);
     float stitch=curve(.081,.012,abs(motif-.145))+.6*curve(.09,.031,motif);
     col+=vec3(.081,.051,.012)*fibre*stitch;
    }
    if(vCut==0&&j==20){
     vec2 checkers=abs(fract(uv*15.3)-.5);
     col*=1.-.259*curve(.089,.014,min(checkers.x,checkers.y));
    }
    if(j==27){
     vec2 cell=abs(fract(uv*vec2(6.,6.))-.5);
     float lozenge=abs(cell.x+cell.y-.321);
     float border=curve(.04,.012,lozenge)+curve(.15,.028,cell.x+cell.y);
     col*=.817+.21*border+.085*cos(uv.x*268.)*fibre;
    }
   }
 }else if(j==1||j==0||j==15||j==7||j==2||j==3||j==17||(j>=26&&j<=32)){
   vec3 nr=normalize(vNorm);
   vec3 v=normalize(eye-p);
   float facing=ss(abs(dot(nr,v))),edge=pow(1.-facing,3.);
   vec2 uv=abs(nr.z)>.59?vRest.xy:vec2(vRest.x+.83*vRest.y,vRest.z);
   float grain=curve(.066,.011,max(fwidth(uv.x),fwidth(uv.y)));
   if(j==1){
    // Saw lines follow the long axis. Knots deflect the grain.
    vec2 wood=uv;
    if((p.y<4.8&&abs(nr.z)>.6)||(abs(nr.z)<.6&&p.y<22.))wood=wood.yx;
    vec2 cell=fract(wood*vec2(2.1,.711))-.5;
    float knot=exp(-dot(cell,cell)*69.);
    float bend=.077*noise(wood*vec2(1.27,.48))+.079*knot;
    float lines=noise(vec2(wood.x+bend,wood.y)*vec2(89.,5.3));
    float ring=sin((wood.x+bend+.02*lines)*196.);
    float broad=noise(wood*vec2(12.,1.33));
    // Distinguish individual planks, old grey cambium, hairline splits
    // and planed edges. Band-limit the high-frequency saw marks.
    float visible=curve(.026,.003,max(fwidth(wood.x),fwidth(wood.y)));
    vec2 grainUv=vec2(wood.x+.023*noise(wood*vec2(4.,2.))+.31*bend,wood.y);
    float years=noise(grainUv*vec2(20.8,1.85));
    float dry=noise(grainUv*vec2(6.17,.846));
    float split=curve(.632,.811,noise(grainUv*vec2(104.,3.11)))*curve(.34,.78,years)*visible;
    float fine=.5+(.5*ring)*visible;
    col*=.679+.269*broad+.117*lines+.184*years+grain*(.173*(fine-.5)-.437*knot-.391*split);
    col=mix(col,col*vec3(.792,.984,1.189)+.009*vec3(.94,.979,1.),curve(.5,.893,dry)*.635*grain);
    if(abs(nr.z)>.81){
      float glint=pow(ss(dot(nr,normalize(v+vec3(-.27,.59,.86)))),17.);
      col+=vec3(.059,.038,.021)*glint*(.25+.75*years)*(.36+.62*day);
    }
    float weather=curve(.376,.774,noise(wood*vec2(14.,1.8)+.162*lines))*grain;
    col=mix(col,col*vec3(.783,.853,.939),weather);
    // Damp wood darkens just above the waterline.
    col*=1.-.297*curve(.541,.062,p.z)*curve(-.07,.076,p.z);
    col+=vec3(.051,.027,.012)*grain*edge*(.48+.76*broad);
   }else if(j==0||j==7||j==32){
    float chalk=noise(uv*4.31)+.521*noise(uv*19.73);
    float patina=curve(.54,1.24,chalk);
    col*=.882+.19*patina+.235*grain*(noise(uv*63.)-.51);
    if(j==32){
     col*=.855+.068*sin(uv.y*117.+2.21*chalk)+.132*patina;
     float soot=curve(2.41,1.976,p.z);
     col*=1.-.211*soot;
     col+=vec3(.032,.019,.012)*pow(ss(dot(nr,normalize(v+vec3(.47,.76,.841)))),21.);
     col+=edge*vec3(.031,.013,.007);
    }
    if(j==0&&abs(nr.z)<.47&&p.z<4.2)
      col*=1.-.264*curve(2.56,1.576,p.z+.24*chalk);
   }else if(j==15){
    float s=grain*(noise(uv*67.)-.5);
    col*=.729+.393*noise(uv*4.7)+.446*s;
    if(p.y>27.4&&p.x>4.8){
      float footpath=abs(p.y-28.63-.261*sin(.41*p.x));
      col*=1.-.14*curve(.827,1.244,footpath+.144*noise(uv*6.));
    }
    if(p.y>27.11&&p.y<30.27&&p.x>4.3&&p.z<1.71){
      float across=p.y-28.63-.261*sin(.41*p.x);
      float track=abs(across-.347+.037*sin(p.x*3.87));
      float wear=curve(.152,.017,track)+.6*curve(.063,.017,abs(track-.41));
      float pebbles=curve(.684,.928,noise(uv*41.));
      col=col*vec3(.926,.96,1.037)*(.931-.163*wear+.235*pebbles);
      col+=vec3(.017,.011,.006)*pebbles*(.24+.76*day);
    }
   }else if(j==31){
    vec2 slat=vec2(uv.x*147.,uv.y*345.);
    col*=.847+.122*cos(slat.y+sin(slat.x)*2.)+.197*noise(uv*63.);
   }else{
    vec3 reflection=reflect(-v,nr);
    bool metal=j==2||j==3||j==30;
    float bands=curve(.043,.008,abs(reflection.y+.213*reflection.z-.191));
    float gloss=pow(ss(dot(nr,normalize(v+normalize(vec3(-.41,.78,.69))))),metal?56.:83.);
    float rough=noise(uv*36.);
    vec3 hue=j==3?vec3(.89,.468,.127):mix(vec3(.732,.448,.225),vec3(.797,.918,1.),day);
    if(j==28){
      col*=.80+.23*noise(uv*94.)+.19*rough;
      col+=hue*(.074*gloss+.014*edge);
    }else{
      if(j==30){
       float soot=curve(.569,.941,noise(uv*11.)+.33*rough);
       col*=.87+.16*soot;
      }
      float amp=j==29?.526:j==26?.226:j==30?.118:metal?.177:.249;
      if(j==2&&p.z>4.)amp*=.23;
      col+=hue*(.05+day+.49*evening+.28*curve(17.,12.,T))*amp*
         (.233*edge+.123*bands+gloss*(.75+.42*rough)+.109*ss(reflection.z));
    }
   }
 }
 // The nearest stalls are viewed across the deck. The boards immediately
 // below the customers' sandals and stove receive the tightest shadow.
 if(j==1&&p.y>2.38&&p.y<5.48&&p.x>18.95&&p.z>1.645&&p.z<1.695&&T>=37.&&T<75.){
    vec2 a=p.xy-vec2(24.97,4.31);
    float stove=curve(.684,.381,length(a));
    vec2 u=p.xy-vec2(22.3,4.285);
    float who=round(u.x/2.71);
    u.x-=2.71*who;
    float soles=length(vec2(abs(u.x)-.105,u.y-.039)*vec2(6.,3.38));
    float foot=exp(-soles*soles*2.1)*float(who==0.||who==3.||who==4.);
    vec2 cook=p.xy-vec2(26.43,4.36);
    vec2 heel=vec2(cook.x+.051,abs(cook.y)-.096)*vec2(4.1,6.45);
    float edge=curve(4.879,5.449,p.y);
    col*=1.-.707*ss(stove+.85*foot+.85*exp(-dot(heel,heel)*1.88)+edge*.767);
 }
 // Bottom of each container on the market planks. Avoid a row of floating bowls.
 if(j==1&&p.z>2.826&&p.z<2.891&&p.x>20.91&&p.y>5.16&&p.y<6.95){
   vec2 a=p.xy-vec2(25.01,5.99);
   vec2 d=vec2(abs(a.x)-.708,a.y+.32);
   float dark=exp(-dot(d,d)*9.33);
   d=a-vec2(-.021,-.44);dark+=exp(-dot(d,d)*26.);
   d=vec2(abs(a.x+.32)-.386,a.y-.287);dark+=exp(-dot(d,d)*12.);
   col*=1.-.717*ss(dark);
 }
 if(j==10&&p.x>26.3&&p.x<28.92&&abs(p.z-2.898)<.008){
   vec2 d=p.xy-vec2(27.027,5.47);
   d.x-=.169*round(d.x/.169);
   col*=1.-.76*exp(-dot(d,d)*117.);
 }
 // Shadows of the three passers-by cross the plank seams. The position
 // uses the same travel, side steps and turn pauses as the vertex stage.
 if(T>=37.&&T<=74.9&&j==1&&p.x>18.873&&p.y<5.28&&p.y>2.426&&abs(p.z-1.672)<.022){
   float occlusion=0.;
   for(int i=22;i<=24;i++){
     float id=float(i),k=id-11.;
     float x=-29.+4.44*k+3.19*sin(.27*mtime+id*1.7)*(i==23?1.:-1.);
     float y=4.11+.161*mod(k,3.)-.584-.53*curve(2.42,.694,abs(x-25.23))+.167*sin(id*2.3987);
     vec2 d=p.xy-vec2(x,y);
     occlusion+=.714*exp(-dot(d*d,vec2(8.6,31.)));
     d+=vec2(.27,.126);
     occlusion+=.24*exp(-dot(d*d,vec2(4.9,12.)));
   }
   vec2 stove=p.xy-vec2(24.97,4.31),cook=p.xy-vec2(26.43,4.36);
   occlusion+=exp(-dot(stove,stove)*2.45)+exp(-dot(cook,cook)*9.);
   float k=clamp(round((p.x-22.3)/2.71),0.,4.);
   vec2 person=p.xy-vec2(22.3+2.71*k,4.285);
   if(k!=1.&&k!=2.)occlusion+=exp(-dot(person,person)*11.);
   col*=1.-.79*ss(occlusion);
 }
 // Enamel, steel, hand-cut fish, steaming grains and the oil on the dal.
 if(j>=53&&j<=58){
   vec3 n=normalize(vNorm),v=normalize(eye-p),r=reflect(-v,n);
   vec3 warm=vec3(1.,.678,.315);
   vec3 k=normalize(vec3(.71,.47,1.14));
   float curveLight=pow(ss(dot(n,normalize(k+v))),39.);
   float window=curve(.139,.012,abs(r.x+.29*r.z-.473))+.54*curve(.08,.021,abs(r.x+.43));
   float edge=pow(1.-ss(abs(dot(v,n))),3.);
   vec2 uv=vRest.xy+.29*vRest.zz;
   float sampleWidth=max(length(dFdx(uv)),length(dFdy(uv)));
   float small=curve(.033,.005,sampleWidth);
   float a=mix(.5,noise(uv*116.),.41+.59*small),b=noise(uv*65.+a*1.13);
   float pool=pow(ss(dot(n,normalize(v+normalize(vec3(-.27,.54,1.))))),13.);
   float steam=curve(.03,.88,n.z);
   if(j==53){
    col*=vec3(.675,.75,.83);
    col+=warm*(.16*curveLight+.093*window+.16*edge);
   }else if(j==54){
    col*=vec3(.59,.613,.671)*(.705+.458*b+.151*a);
    col+=warm*(curveLight*.119+.046*pool*steam);
    col*=.896+.116*steam+.047*noise(uv*59.);
   }else if(j==55||j==58){
    float beads=curve(.66,.86,a)*curve(.49,.67,b);
    col*=vec3(.88,.911,.87)*(.48+.676*b+.32*a);
    float oil=curve(.288,.798,noise(uv*vec2(23.,45.)+.55*a));
    col+=warm*(.091*window+.147*edge+(.162+.417*beads)*curveLight+.216*beads);
    col+=vec3(.168,.136,.066)*(.28+.72*oil)*(steam*pool+.32*edge);
    if(j==58)col*=vec3(1.098,1.019,.892)*(.88+.226*oil);
   }else if(j==57){
    float rings=.91+.09*sin(1117.*p.z);
    float e=curve(.52,.86,r.z);
    col=(col*.24+vec3(.031,.041,.062)+vec3(.23,.278,.313)*e+
      warm*(.18*edge+.58*window+.177*curveLight+.052*sin(22.*r.x)))*rings;
   }else col*=vec3(.78,1.09,.93)*(.74+.47*a);
 }
 if(j==1&&T<18.96&&p.z>2.142&&p.z<2.162&&abs(p.x+7.65)<.68&&abs(p.y-25.43)<.43){
   vec2 b=p.xy-vec2(-7.65,25.43);
   float contact=curve(.242,.116,length(vec2(abs(b.x)-.449,b.y-.051)))+
     curve(.20,.09,length(b-vec2(.002,-.106)))+
     curve(.155,.063,length(b-vec2(-.126,.204)))+
     curve(.125,.06,length(b-vec2(.167,.209)))+
     curve(.097,.04,length(b-vec2(-.461,-.26)))+
     curve(.078,.037,length(vec2(abs(b.x)-.278,b.y+.24)));
   col*=1.-.8*ss(contact);
 }
 // Contact under knees, feet, the serving board and the travelling dog.
 if(j==27&&p.z<2.121&&p.y>24.){
   vec2 u=p.xy-vec2(-7.65,25.43);
   vec2 k=vec2(abs(u.x)-.81,u.y)*vec2(2.61,2.32);
   vec2 l=(u+vec2(-.02,.551))*vec2(3.16,4.);
   float knees=max(exp(-dot(k,k)),exp(-dot(l,l)));
   float board=curve(.827,.61,abs(u.x))*curve(.523,.333,abs(u.y));
   col*=1.-.787*max(knees,board*.95);
 }
 if((j==27||j==19)&&p.z<1.832&&p.y<7.1&&p.y>3.9){
   float x=p.x+(p.x< -15.?23.:10.2);
   float off=x-1.031*round(x/1.031);
   float y=abs(p.y-5.33-.5*sin(.36*(p.x-off)));
   float place=length(vec2(off,y-.23)),sit=length(vec2(off,y-.802));
   float spare=(x<.5&&p.x> -15.&&p.y<5.45&&T<71.5)?0.:1.;
   col*=1.-.62*max(curve(.28,.124,place),curve(.442,.131,sit)*spare);
   if((T>=71.5&&T<75.)||(T>=56.5&&T<59.)){
     vec2 offset=(p.xy-vec2(T<59.?-9.17-.207*curve(56.6,57.68,T):-9.426,4.879))*vec2(4.78,5.677);
     col*=1.-.78*exp(-dot(offset,offset));
   }
   if((T>=56.5&&T<59.)||(T>=71.5&&T<75.)){
     float setDown=curve(56.77,57.826,T);
     vec2 base=vec2(-9.798,5.198)+vec2(.49,-.154)*(1.-setDown)-vec2(.145,.072)*curve(81.91,82.29,nowSec);
     vec2 sep=(p.xy-base)*vec2(7.31,8.53);
     col*=1.-.58*exp(-dot(sep,sep))*(1.-.71*sin(3.14159*setDown));
   }
 }
 if((j==5||j==15)&&T>=40.5&&T<44.&&p.x>14.5&&p.x<19.5&&p.y>24.9&&p.y<32.4){
   float travel=clamp((T-40.6)*1.075,-.66,3.63);
   float shadow=0.;
   for(int i=0;i<6;i++){
    float u=float(i);
    vec2 d=p.xy-vec2(17.9-.185*u+.12*(T-41.),28.38-.498*u+travel);
    shadow+=exp(-dot(d*d,vec2(45.,23.))*(i==0?1.:1.66));
   }
   col*=1.-.687*ss(shadow);
 }
 if(j==15&&T>=53.&&T<56.5&&p.y>27.&&p.y<30.4){
   float d=5.24*curve(52.95,55.98,T)-.431*curve(54.075,52.924,T);
   vec2 diff=p.xy-vec2(9.62+d,28.16-.248*sin(.5995*d));
   vec2 q=diff-vec2(.058,.067);
   float body=exp(-dot(q*q,vec2(5.46,17.1)));
   vec2 feet=vec2(abs(diff.x)-.229,abs(diff.y)-.069);
   col*=1.-.69*ss(body*.76+exp(-dot(feet,feet)*66.)*.68);
 }
 if(j==8 && p.y>19.14 && p.y<27.8){
  float line=sin(p.x*25.6+sin(p.z*2.1)*.21);
  col*=.811+.112*line*line+.087*noise(p.xz*6.);
 }
 if(j==35){
   float edge=ss(abs(dot(normalize(vNorm),normalize(eye-p))));
   col*=mix(vec3(.725,.385,.116),vec3(.932,.981,1.26),edge);
 }
 // Thin ambient occlusion beneath the water carrier and the brass pot.
 if(j==1&&p.z>1.983&&p.z<2.025&&p.y>23.3&&p.y<26.44){
   float jar=length(p.xy-vec2(-9.59,24.71));
   float fire=length(p.xy-vec2(-5.67,24.89));
   col*=1.-.724*max(curve(.453,.172,jar),curve(.556,.296,fire));
 }
 if(j==15&&p.y>27.1&&p.y<30.66&&p.x>4.6&&T>27.&&T<=52.7){
    float occlusion=0.;
    for(int k=0;k<9;k++){
      float i=float(k),x=7.8+3.07*i+2.286*sin(mtime*.412+i*1.72);
      vec2 d=p.xy-vec2(x,28.14+.41*mod(i,3.));
      occlusion+=exp(-dot(d*d,vec2(12.5,27.)));
      d-=vec2(.214,.155);
      occlusion+=.38*exp(-dot(d*d,vec2(5.7,14.)));
    }
    col*=1.-.59*ss(occlusion);
 }
 float air=curve(.035,.94,(vDep-focus)/span);
 // Moving light filtered through the palms along the bank.
 if(p.z>1.59&&p.z<4.3&&p.y>3.&&day>.1&&j!=8&&j!=9){
   vec2 wind=vec2(.187,-.07)*mtime;
   vec2 st=p.xy+.68*p.z;
   float shade=noise(.44*st+wind*.36)+.49*noise(st*vec2(1.13,2.26)+wind);
   float fleck=curve(.517,.906,shade);
   col*=1.-day*.333*(1.-fleck);
 }
 // A moving break in the canopy slips across the lane as the camera
 // clears the roof. The shadow slows as the camera approaches the river.
 if(T>27.8&&T<34.35&&p.z>.025&&j!=8&&j!=9){
   float t=curve(27.8,34.35,T),u=p.y*.91+.38*p.x+.41*p.z;
   float haze=exp(-.012*pow(abs(u-37.+57.*t),2.));
   float penumbra=noise(.246*p.xy+vec2(.197*mtime,.14*p.z));
   col*=1.-(.162+.206*penumbra)*haze*curve(27.8,29.6,T)*curve(34.35,32.81,T);
 }
 // Suppress brass and dish highlights until the lamp over the mat lights.
 if(T<7.531&&p.y>24.&&p.y<27.&&abs(p.x+7.65)<2.94&&p.z>1.97&&p.z<4.58)
   col=mix(col*vec3(.054,.091,.124),col,curve(7.26,7.531,T));
 col=mix(col,hazeColor(),.214*air);
 if(size.z==0.)col=riverAir(p,col);
 frag=storeHdr(col,blurAmount(vDep));
}
