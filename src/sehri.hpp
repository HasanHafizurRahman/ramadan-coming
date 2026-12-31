#pragma once
// The low chowki is viewed from the pond, looking towards the house.
// Curved rims and food tops have separate normals all the way to the lip.
namespace dawn {
const M bone(.735,.773,.689,DHAKA), navy(.009,.106,.202,DHAKA), bluebell(.016,.253,.285,DHAKA),
 riceWhite(.85,.79,.63,BHAAT), yolk(.95,.397,.019,JHOL), chilli(.52,.024,.005,JHOL),
 curry(.526,.118,.013,JHOL), dal(.81,.31,.022,JHOL), peel(.113,.29,.024,LEAVES),
 inside(.705,.814,.334,LEAVES), silver(.392,.431,.448,KANSA),
 sk(.086,.049,.017,ROHU),fish(.676,.236,.031,ROHU),onion(.639,.155,.233,DHAKA);

void crockery(V p,F r,F h,bool bowl,int k){
 Sculpt b(p);
 b.vessel(O,{{0,r*.45f},{.006,r*.493f},{h*.27f,r*.724f},{h*.64f,r*.901f},
   {h*.88f,r*.989f},{h,r},{h+.003f,r-.004f},{h,r-.009f},{h*.677f,r*.85f},
   {h*.339f,r*.688f},{.013,r*.51f},{.013,.0001}},bowl?M(.46,.145,.055,DHAKA):bone,48);
 table::band(p+Z*h,r-.003,.0046,bowl?bone:navy,48);
 table::band(p+Z*(h*.83),r*.967,.0029,bowl?navy:bluebell,48);
 if(!bowl){
  table::band(p+Z*(h*.71),r*.862,.0022,navy,44);
  for(int i=0;i<28;i++){
   F a=i*TAU/28+.06f*k;
   V d=xy(a),u=cross(Z,d);
   V c=p+d*(.907*r)+Z*(h*.815+.003);
   V f=d*.011+Z*.006;
   quad(c-f,c-u*.007,c+f,c+u*.007,i%2?bluebell:navy);
  }
 }
}
// Long grains follow the surface of the mound, including the broken edge.
void mound(V p,F s,F angle,int k){
 Sculpt b(p,s,angle);
 auto point=[&](F t,F a){
   F g=1+.054f*sinf(7*a+k)+.029f*cosf(11*a-2*t);
   return V{.122f*t*g*cosf(a),.129f*t*g*sinf(a),
      .098f*powf(max(.0f,1-t*t),.76f)+.003f*cosf(9*a)*t};
 };
 b.surface(35,8,true,riceWhite*.68,[&](int i,F t){return point((8-i)/8.f,t*TAU);});
 const int count=410;
 for(int i=0;i<count;i++){
   int seed=k*729+i; F a=i*2.39996f,R=sqrtf((i+.25f)/count);
   V q=point(R,a);q.z+=.003+.005*hash01(seed+4);
   F turn=hash01(321+seed)*TAU;
   V u=xy(turn),v=cross(Z,u);u.z=-.69f*R*cosf(a-turn);
   u=u*(.009+.005*hash01(565+seed));
   v=v*.0046;V z=Z*.005;
   V sides[]={q+v,q+z,q-v,q-z*.52};
   M pigment=riceWhite*(.711+.484*hash01(71+seed));
   for(int j=0;j<4;j++){
    V a=b(sides[j]),c=b(sides[(j+1)%4]);
    tri(b(q+u),a,c,pigment);tri(b(q-u),c,a,pigment);
   }
 }
}
void chili(V p,F s,F theta,bool red){
 Sculpt b(p,s,theta);
 b.strand({{{-.071,0,.003},.005},{{-.051,.002,.009},.012},
   {{-.019,.002,.011},.011},{{.024,.011,.01},.009},
   {{.051,.014,.009},.005},{{.076,.009,.017},.0006}},red?chilli:peel*.71,7);
 b.strand({{{-.06,0,.006},.011},{{-.074,0,.009},.006},{{-.089,-.006,.018},.002}},peel*.46,6);
}
void lime(V p,F s,F turn){
 Sculpt b(p,s,turn);
 b.oval(O,{.044,.032,.016},peel,12,5);
 b.oval(Z*.006,{.041,.03,.012},inside,14,5);
 for(int i=0;i<6;i++){
  V d=xy(i*TAU/6);d.y*=.70;
  b.seam(Z*.019,d*.035+Z*.013,.0022,bone,.0007,4);
 }
}
// Rohu cross section in a reduced turmeric gravy. The outside is a dark
// curved skin, with two lobes of flesh and a pale vertebra near the centre.
void steak(V p,F s,F turn){
 Sculpt b(p,s,turn);
 auto shell=[&](int i,F t){
  F a=TAU*t,w=1+.16f*cosf(a)+.035f*sinf(6*a+.18*i);
  F f[]={.88,1,1.02,.982,.891,.76,.33,.01},z[]={-.012,.006,.026,.036,.042,.045,.047,.043};
  return V{f[i]*w*.087f*cosf(a),f[i]*w*.061f*sinf(a),z[i]+.006f*cosf(a)+.003f*sinf(3*a)};
 };
 b.surface(30,3,true,sk,[&](int i,F t){return shell(i,t);});
 b.surface(30,4,true,fish,[&](int i,F t){return shell(i+3,t);});
 for(int j:{-1,1}){
  for(int i=0;i<5;i++){
   F x=-.052+i*.023;
   b.strand({{{x,.009f*j,.046f+.06f*x},.0017},{{x+.008f,.027f*j,.049f+.06f*x},.0026},
      {{x+.002f,(.051f-.17f*abs(x))*j,.041f+.07f*x},.0005}},fish*(i%2?.63:1.22),4);
  }
 }
 b.oval({-.003,0,.047},{.015,.011,.005},M(.827,.61,.252,ROHU),10,4);
 b.oval({-.003,0,.051},{.005,.004,.003},sk,7,4);
}
void bhorta(V p,F s,int k){
 Sculpt b(p,s);
 b.oval(O,{.062,.058,.037},dal,12,6);
 for(int i=0;i<44;i++){
   V n=xy(i*2.4f);F v=(i+.41)/44.;
   V q=n*(.054*sqrtf(v))+Z*(.034*sqrtf(1-v));
   M m=i%9==1?onion:i%7==0?peel:dal*(.71+.36*hash01(k+i));
   b.oval(q,{.016,.009,.009},m,6,3,i*1.796);
 }
 table::coriander(p+Z*(.041*s),.56*s,k);
}
void halfEgg(V p,F s,F turn){
 Sculpt b(p,s,turn);
 b.oval(O,{.061,.042,.033},M(.87,.803,.575,BHAAT),20,8);
 b.oval({.007,0,.028},{.031,.026,.011},yolk,16,6);
 b.oval({.007,0,.034},{.022,.021,.006},yolk*1.16,12,4);
}
void sauce(V p,F r,bool yellow){
 Sculpt b(p);
 b.vessel(O,{{-.016,.004},{-.01,r},{.001,r},{0,r*.954f},{0,.0001}},yellow?dal:curry,40);
 for(int i=0;i<56;i++){
  V q=xy(i*2.4)*(.97*r*sqrtf((i+.2)/56.));
  F d=.003+.007*hash01(124+i);
  b.oval(q,{d,d*.74f,.002},(yellow?dal:curry)*(i%5==1?.37f:1.28f),6,3,1.71*i);
 }
}
void tumbler(V p,F h){
 Sculpt b(p,h);
 b.vessel(O,{{0,.043},{.005,.051},{.023,.053},{.124,.063},{.146,.066},
   {.151,.066},{.152,.06},{.144,.059},{.096,.056},{.094,0}},silver,32);
 for(F z:{.018f,.027f,.121f,.133f,.151f})table::band(p+Z*(z*h),h*(z*.09+.052),.0025,silver*1.17,28);
 b.vessel(O,{{.117,.058},{.116,.04},{.116,.0001}},M(.061,.126,.137,JHOL),28);
}
void spread(V p){
 for(int j:{-1,1}){
  V q=p+V{.449f*j,.051,.0};
  crockery(q,.223,.049,false,j);
  V a=q+Z*.023;
  mound(a+X*.067*j,1.02,.3,j+2);
  sauce(a-X*.071*j+Y*.029,.087,false);
  steak(a-X*.078*j+Y*.04+Z*.008,.86,j*1.293f);
  bhorta(a-X*.061*j-Y*.101+Z*.015,.87,56+j);
  chili(a-X*.079*j+Y*.043+Z*.056,.81,j*.78,false);
  lime(a-X*.038*j+Y*.139+Z*.009,.87,j*.65);
  table::coriander(a+X*.015*j+Y*.06+Z*.095,.56,15+j);
 }
 V small=p+V{.002,-.106,0};
 crockery(small,.189,.045,false,3);
 mound(small+V{-.047,-.012,.021},.823,.63,4);
 halfEgg(small+V{.082,.034,.047},1.08,1.83);
 bhorta(small+V{.069,-.072,.033},.65,1);
 lime(small+V{-.01,.113,.036},.83,.48);
 V pot=p+V{-.126,.204,0};
 crockery(pot,.145,.108,true,4);
 sauce(pot+Z*.089,.128,false);
 steak(pot+V{-.005,.004,.09},1.02,.81);
 for(int j:{-1,1})Sculpt(pot).oval({-.073f*j,.053f*j,.087},{.043,.032,.031},dal,9,4,.71);
 chili(pot+Z*.139,1.09,1.8,false);
 table::coriander(pot+V{.024,.031,.144},.8,26);
 V lentils=p+V{.167,.209,0};
 crockery(lentils,.116,.095,true,5);
 sauce(lentils+Z*.079,.1,true);
 chili(lentils+Z*.08,.85,.31,true);
 table::coriander(lentils+V{.023,-.031,.08},.83,27);
 for(int j:{-1,1})tumbler(p+V{.278f*j,-.24,0},j==1?.891:1.013);
 // Slivers of red onion, cucumber and lime on a small enamel saucer.
 V q=p+V{-.461,-.26,0};
 crockery(q,.093,.022,false,7);
 for(int i=0;i<4;i++){
   V c=q+xy(.25+1.58*i)*.039+Z*(.024+.004*i);
   if(i%2)lime(c,.73,i);
   else for(int r=0;r<3;r++)table::band(c,.033-.009*r,.0036,onion*(.83+.26*r),18);
 }
}
}
