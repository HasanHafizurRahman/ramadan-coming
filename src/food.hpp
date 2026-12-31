#pragma once
// All lengths below are metres on the village model. Each food has a distinct
// silhouette and rest-space surface. Hashes leave the landscape seed untouched.
namespace table {
const M china(.788,.709,.523,PORCELAIN),inkBlue(.018,.124,.145,ENAMEL),
        copper(.589,.26,.038,BRASS),silver(.344,.347,.316,PEWTER),
        herb(.066,.295,.021,HERB),syrup(.874,.208,.004,JALEBI),
        husk(.559,.243,.054,CANE),crust(.634,.186,.012,CRISP);
void band(V p,F radius,F tube,M mat,int n=26,int steps=5){
 Sculpt(p).surface(n,steps,true,mat,[&](int i,F x){
    F a=TAU*i/steps;return xy(TAU*x)*(radius+tube*cosf(a))+Z*tube*sinf(a);
 });
}
void leaf(V p,F l,F a,int j){
 V u=xy(a)*l,v=cross(Z,u)*.283;
 V c=p+u*.46+Z*l*.2,t=p+u+Z*l*(.12+.19*cosf(j*2.39));
 M pigment=herb*(.82+.58*hash01(j+300));
 for(int s:{-1,1}){
  V m=c+v*s-Z*l*.074,tip=t-u*.217+v*s*.573;
  tri(p,c,m,pigment*.87);quad(c,m,tip,t,pigment*(s>0?1.23:.92));
 }
}
void coriander(V p,F s,int seed){
 for(int i=0;i<6;i++){
  V q=p+xy(seed+i*2.4)*(.021*s);
  leaf(q,(.021+.038*hash01(seed*7+i))*s,seed+i*2.4,seed+i);
 }
}
void dateFruit(V p,F s,F angle,int seed,bool fine){
 Sculpt b(p,s,angle);
 M skin= M(.176,.027,.006,TAMR)*(.713+.8*hash01(seed+43));
 int k=fine?10:6;
 b.surface(fine?13:7,k,true,skin,[&](int i,F u){
   F a=TAU*u,t=i*PI/k,ring=sinf(t)*(.032+.0047f*cosf(t)+.0017f*sinf(t*5));
   F d=ring*(1+.065*cosf(5*a+2.7*t+seed)+.049*sinf(8*a-t*3));
   return V{-.065f*cosf(t),d*cosf(a)+.004f*sinf(t*2),d*sinf(a)*.879f+.004f*cosf(t*2)};
 });
 if(fine){
  b.oval({-.061,0,.004},{.006,.011,.01},M(.307,.127,.032,CRISP),7,3);
  b.strand({{{-.053,.002,.018},.0013},{{-.022,-.001,.026},.0025},
    {{.016,.004,.024},.0019},{{.05,.005,.015},.0008}},skin*.38,4);
 }
}
void jilapi(V p,F s,F angle,int seed,bool fine){
 // A single continuous extruded sugar strand. Lift the return over the coil.
 Sculpt b(p,s,angle);int k=fine?62:32;
 vector<Knot> line;
 for(int i=0;i<=k;i++){
  F t=F(i)/k,a=t*TAU*2.87f+seed*.213f;
  F r=(.0114+.0834*t)*(.99+.062*sin(3*a+seed)+.039*cos(5*a+2));
  F h=.017+.0036*sinf(2*a+seed)+.0034*cosf(5*a-3*t);
  line.push_back({xy(a)*r+Z*h,.0161f+.00183f*sinf(7*a+seed)});
 }
 V end=line.back().p;
 for(int i=1;i<=(fine?7:4);i++){
  F t=i/(fine?7.f:4.f);
  line.push_back({end*(1-.89f*t)+rot(end,1.57)*(.211f*sinf(PI*t))+Z*(.038f*sinf(t*PI*.55f)),.014f-.006f*t});
 }
 b.strand(line,syrup*(.827+.345*hash01(seed+18)),fine?8:5,Z);
}
void singara(V base,F s,F a,int j){
 Sculpt b(base,s,a);
 auto fold=[&](int r,F u){
  F angle=TAU*u,f=r/9.f;
  F tri=.884+.157*cosf(3*angle+.163*f)+.047*cosf(6*angle);
  F radius=.112f*tri*powf(max(.001f,1-f),.566f)*(1-.16*cosf(6*f))
              *(1+.032*cosf(7*angle+f*16+j));
  return xy(angle)*radius+V{.039f*f*f,.013f*sinf(2*f),f*.172f};
 };
 b.surface(18,9,true,crust*1.15,fold);
 for(int k=0;k<3;k++){
   vector<Knot> seam;
   for(int i=0;i<=9;i++)seam.push_back({fold(i,k/3.f),.007f+.002f*sinf(4.51*i)});
   b.strand(seam,crust*.73,5);
 }
}
void piyaju(V p,F rad,int seed,bool fine){
 // Narrow curled onion strands break the fried edge, no radial spikes.
 Sculpt b(p,rad,seed*.57);
 int n=fine?23:10;
 auto edge=[&](int i,F u){
   F a=TAU*u,z=(i/6.f-.5f)*PI;
   F r=cosf(z)*(.96f+.104f*cosf(3*a-seed)+.082f*cosf(7*a+seed)+.088f*sinf(6*a+2*z+seed));
   F h=.382*sinf(z)+.059*r*sinf(5*a+seed+z*3);
   return V{r*cosf(a),.871f*r*sinf(a),h};
 };
 b.surface(n,6,true,crust*(.77+.366*hash01(seed)),edge);
 for(int j=0;j<(fine?15:5);j++){
  F a=j*2.397f+seed*.92,rr=.24+.699*hash01(j*17+seed*121);
  V u=xy(a),v=cross(Z,u);
  vector<Knot> curls;
  for(int i=-2;i<=2;i++){
   F x=i*.5;
   F r=rr+.163*x*x;
   F z=.396*sqrtf(max(.08f,1-rr*rr))-.134*x*x+.038*sinf(j+3*x);
   V q=(r*u+x*.358*v)*V{1,.851,1}+Z*z;
   curls.push_back({q,.053f+.041f*cosf(x*1.43f),.069f});
  }
  b.strand(curls,j%9==7?herb*.562:j%4==0?crust*.397:crust*(.84+.52*hash01(j+seed)),fine?5:3,Z);
 }
}
// Petal and vine slip decoration on the sloped wall of a cream enamel dish.
void dish(V base,F r,F h,bool painted,bool fine){
 Sculpt b(base);int n=fine?40:22;
 M surface=painted?china:silver;
 b.vessel(O,{{0,.49f*r},{.043f*h,.54f*r},{.18f*h,.684f*r},{.49f*h,.831f*r},
     {.837f*h,.947f*r},{.938f*h,.971f*r},{h,r},{h,.947f*r},{.66f*h,.848f*r},
     {.294f*h,.634f*r},{.143f*h,.44f*r},{.138f*h,0}},surface,n);
 M pigment=base.x< -13 ? M(.023,.095,.198,ENAMEL):inkBlue;
 band(base+Z*h,r*.976,r*.034,painted?pigment:silver*1.31,n,5);
 if(painted){
   b.vessel(O,{{h*.728f,r*.865f},{h*.811f,r*.903f}},pigment,n);
   if(fine)b.vessel(O,{{h*.646f,r*.831f},{h*.678f,r*.843f}},copper,n);
 }
 if(!painted)return;
 b.vessel(O,{{h*.844f,r*.953f},{h*.883f,r*.965f}},inkBlue,n);
 if(!fine)return;
 for(int j=0;j<14;j++){
  F a=j*TAU/14;
  auto spot=[&](F t,F z){
    F d=z<.49f?.845f+(z-.49f)*.491f:.845f+(z-.49f)*.338f;
    return base+xy(a+t)*(r*d)+Z*(z*h);
  };
  for(int i=0;i<6;i++){
   F u=i*TAU/6;
   quad(spot(0,.549),spot(.086*cosf(u-.48),.549+.126*sinf(u-.48)),
        spot(.16*cosf(u),.549+.229*sinf(u)),spot(.086*cosf(u+.48),.549+.126*sinf(u+.48)),inkBlue);
  }
  quad(spot(.086,.542),spot(.226,.468),spot(.375,.54),spot(.226,.526),inkBlue);
 }
}
void caneBowl(V p,F r){
 Sculpt b(p);
 b.vessel(O,{{0,.64f*r},{.107f*r,.754f*r},{.329f*r,.938f*r},{.413f*r,r},
      {.426f*r,.965f*r},{.18f*r,.776f*r},{.13f*r,0}},husk,32);
 band(p+Z*r*.414,r*.994,r*.032,husk*1.51,36);
 for(int i=0;i<26;i++){
  V u=xy(TAU*i/26);
  vector<Knot> path;
  for(int l=0;l<=5;l++){
   F a=PI*l/5;
   path.push_back({p+r*(u*(.985f-.053f*cosf(a))+Z*(.394f+.059f*sinf(a))),.006f});
  }
  Sculpt(O).strand(path,i%3?husk*.67:china*.81,4);
 }
}
void chola(V p,F r,int j,bool detail){
 Sculpt b(p);
 M bean(.254,.066,.012,CHANA);
 b.oval(O,{r,r,r*.373f},bean*.71,detail?17:9,5);
 int n=detail?106:23;
 for(int k=0;k<n;k++){
   F a=k*2.4+j*.647,t=sqrtf((k+.31f)/n),s=r*(detail?.12f:.247f);
   F h=.415*sqrtf(1-.91f*t*t)+.062*hash01(j+k*2);
   V u=xy(a)*r*t+Z*r*h;
   M m=(k%14==9?M(.684,.257,.019,CRISP):bean)*(.538+.99*hash01(711*k+j));
   b.oval(u,{s,s*.905f,s*.84f},m,detail?7:5,detail?4:3,a);
   if(detail&&k%3==0)b.oval(u+xy(a)*s*.72+Z*s*.57,{s*.41f,s*.28f,s*.29f},m*.79,5,3);
 }
 coriander(p+Z*r*.56,r*6,j);
}
// The body and lip have different sections. The model uses a tinted inner wall
// and a thin bright outer edge so that it can draw in a single opaque pass.
void sherbet(V base,int j,bool fine,bool fill=false){
 Sculpt b(base);
 F r=fine?.079:.07;
 M clear(.681,.073,.085,SHARBAT),lip(.577,.566,.489,CUTGLASS);
 int N=fine?40:16;
 b.surface(N,5,true,clear,[&](int i,F u){
   F z[]={.012,.023,.039,.131,.156,.178};
   F d[]={.798,.851,.87,.957,.978,1};
   F flutes=(i<4?.035f:.004f)*cosf(TAU*u*N*.5f);
   return xy(u*TAU)*r*(d[i]+flutes)+Z*z[i];
 });
 b.vessel(O,{{0,.72f*r},{.004,.866f*r},{.015,.872f*r},{.025,.871f*r}},lip,N);
 b.vessel(O,{{.175,r},{.199,1.021f*r},{.206,1.024f*r},{.206,.952f*r},{.147,.898f*r}},lip,N);
 band(base+Z*.205,r,.0022,china,N,4);
 if(fill)tag(176);
 b.vessel(O,{{.181,.947f*r},{.177,.873f*r},{.176,0}},M(.67,.032,.063,JUICE),N);
 for(int k=0;k<(fine?4:2);k++){
    V u=xy(k*2.39+.86*j)*.041+Z*(.175+.003*sinf(k*2.41+j));
    box(base+u,{.026,.031,.018},M(.813,.469,.326,CUTGLASS),k*.781+j);
 }
 if(fill)tag(40);
}
}
