#pragma once
extern M cane,tin,pitch,clay;
// Bamboo mat counter, sewn valance, threaded scallops and a line of falling
// folds across each stripe. The open front clears the server's raised jug.
void canopyPanel(V p,int k,int panel){
 F x=-1.328+2.656*panel/12.f,w=2.656/12;
 M mat=panel%2==0?M(.77,.698,.491,CANVAS):
   k==1?M(.55,.126,.032,CANVAS):k==3?M(.086,.228,.231,CANVAS):
   k==0?M(.53,.287,.062,CANVAS):M(.045,.249,.219,CANVAS);
 auto S=[&](F t,F y,F b){
  F dx=x+t*w;
  F z=2.474+.211*y+.046*sq(dx)-.101*sin(PI*y)-.017*sin(2*PI*t);
  F hem=(.129+.069*sin(PI*t))*b;
  return p+V{dx,-1.14f+2.265f*y-b*(.026f+.019f*cosf(2*PI*t)),z-hem};
 };
 for(int i=0;i<4;i++){
  F t=i*.25,q=t+.25;
  for(int j=0;j<5;j++){
   F u=.2*j;
   quad(S(t,u,0),S(q,u,0),S(q,u+.2,0),S(t,u+.2,0),mat*(.97+.084*cosf(2*PI*t)));
  }
  quad(S(t,0,0),S(q,0,0),S(q,0,1),S(t,0,1),mat*.817);
  rod(S(t,0,1),S(q,0,1),.009,cream,4);
 }
 if(panel%2==1)rod(S(.5,0,1),S(.5,0,1)-Z*.057,.013,brass,4,.002);
 V b=p+X*(x+.5*w);
 M panelColor=(k%2?M(.264,.124,.051,CANE):M(.325,.182,.073,CANE))*(.83+.29*hash01(k*444+panel*263));
 box(b-Y*.675+Z*.638,{w-.004f,.075,1.037},panelColor);
 // Split cane fretwork in a pegged frame. Vary the paint by vendor.
 if(panel%3==1){
   V c=b-Y*.722+Z*.623; M edge=k%2?jade*.536:ink*.8;
   for(int s:{-1,1}){
     rod(c-X*.31,c+Z*(.321*s),.02,edge,4);
     rod(c+X*.31,c+Z*(.321*s),.02,edge,4);
     rod(c-X*.22,c+Z*(.221*s),.011,cane,4);
     rod(c+X*.22,c+Z*(.221*s),.011,cane,4);
   }
   box(c-Y*.009,{.098,.038,.098},edge,0);
   rod(c,c-Y*.055,.029,brass,6);
 }
 if(panel==0){
   for(F z:{.25f,.978f,1.09f}){
     box(p+Z*z-Y*.716,{2.705,.064,.064},oak);
     box(p+Z*(z+.041)-Y*.753,{2.656,.013,.016},cane);
   }
   box(p+Z*1.157,{2.676,1.54,.061},oak*1.16);
   for(int j:{-1,1}){
    V b=p+X*1.24*j;
    rod(b-Y*.924,b-Y*.924+Z*2.577,.048,cane);
    rod(b-Y*.926+Z*2.528,b+Y*.957+Z*2.733,.054,oak);
    rod(b-Y*.92+Z*2.08,b+Y*.127+Z*2.552,.037,oak);
   }
 }
}
void citrus(V p,F r,int code,M c){
 auto U=[&](int i,int k){F a=i*TAU/10,lat=k*.3926991;
   F f=.93+.091*cos(3*a+code)*sin(lat);
   return p+r*(xy(a)*sinf(lat)*f+Z*(.84*cosf(lat)-.146*powf(abs(cosf(lat)),7)));};
 for(int i=0;i<10;i++)for(int j=0;j<8;j++){
    V a=U(i,j),b=U(i,j+1),d=U(i+1,j),e=U(i+1,j+1);
    auto normAt=[&](V u){return norm((u-p)*V{1,1,1.217});};
    world.add(a,b,e,c,normAt(a),normAt(b),normAt(e));
    world.add(a,e,d,c,normAt(a),normAt(e),normAt(d));
 }
 V w=p+Z*r*.677;
 rod(w,w+Z*.281*r,.0065,ebony);
 V u=xy(code)*r,v=cross(Z,u);
 if(code%3!=0){
   V t=w+u*.911+Z*r*.341;
   quad(w,w+u*.5-v*.25+Z*r*.329,t,w+u*.5+v*.24+Z*r*.295,lime*.823);
 }
}
void lemonSlice(V l,int j){
 V x=norm(V{.82,.39f+.15f*sinf(j),0}),z=norm(Z+cross(x,Z)*.31);
 auto s=[&](F a,F r){return l+(x*cosf(a)+z*sinf(a))*r;};
 for(int i=0;i<40;i++){
    F a=TAU*i/40,b=TAU*(i+1)/40;
    V w=cross(x,z)*.009;
    tri(l,s(a,.046),s(b,.046),i%5?M(.931,.657,.135,LEMON):cream);
    quad(s(a,.046),s(b,.046),s(b,.051),s(a,.051),milk);
    quad(s(a,.051),s(b,.051),s(b,.055),s(a,.055),lime);
    quad(s(a,.055),s(b,.055),s(b,.055)+w,s(a,.055)+w,lime*.836);
 }
 for(int k=0;k<3;k++){
  V o=l-Z*.015; V u=xy(2.126*k+.54);
  V t=o+u*.059+Z*(.037+.022*k),w=cross(u,Z)*.019;
  quad(o,mix(o,t,.611)-w,t,mix(o,t,.61)+w,M(.054,.361,.053,LEAF)*(.92+.24*k));
  rod(o,t,.0014,lime*1.37);
 }
}
void crockery(V q,int j){
 // Slip-painted leaf medallion and the cobalt line around each tumbler.
 M border(.027,.122,.136,ENAMEL),vein(.713,.422,.144,BRASS);
 for(int k=0;k<12;k++){
  V u=xy(TAU*k/12+j*.41),v=cross(Z,u);
  V f=q+Z*.103+u*.0757;
  M blue=k%2?border:jade;
  for(int s:{-1,1}){
   V a=f+v*(s*.0096);
   tri(f-Z*.023-u*.002,f+Z*.017+u*.0023,a,blue);
   tri(a,a+v*s*.005+Z*.009+u*.0007,f+Z*.017+u*.0023,vein);
  }
 }
 Sculpt(q).vessel(O,{{.138,.0798},{.142,.0803},{.146,.07981}},border,24);
 Sculpt(q).vessel(O,{{.024,.068},{.029,.0686}},border,24);
}
void oven(V p,F radius,F h){
 // Three clay pot rests break up the circular fire. The slits between the
 // firewood are backed by coals and slender, independently flickering flames.
 for(int i=0;i<3;i++){
   V c=p+xy(i*TAU/3+.22)*radius*.943+Z*h;
   Sculpt(c).loft({{0,-.056f,radius*.27f,radius*.291f},{0,.026,radius*.259f,radius*.254f},{0,.127,radius*.194f,radius*.196f},{0,.136,0,0}},M(.164,.057,.021,EARTHWARE),13);
 }
 for(int k=0;k<33;k++){
   V u=xy(TAU*k/33);F r=radius*(.637+.258*hash01(71*k));V c=p+u*r+Z*h*.982;
   F y=.076+.153*hash01(k+127);
   Sculpt(c).loft({{0,-.051,.043,.033},{0,.034,.031,.034},{.007f,y*.56f,.024,.021},{.012f,y,.0007,.0007}},M(.983,.284,.016,EMBERS),6);
   V a=p+u*r+Z*(h-.033);
   Sculpt(a).oval(O,{.049,.057,.046},k%4==1?M(.404,.036,.011,EMBERS):M(.032,.013,.009,IRON),6,3,k);
 }
}
void spokes(V p){
 auto P=[&](F x,F y,F z){return p+V{x,y,z};};
 for(int s:{-1,1}){
   V c=P(s*.67,0,.438);
   for(int k=0;k<24;k++){
     F a=(k+.25)*TAU/24;
     rod(c+Y*.038f*(k%2?1:-1),c+.374f*(cosf(a)*X+sinf(a)*Z),.0032,tin);
     F t=(k/24.f-.351)*PI;
     V d=c+.466*(X*sinf(t)+Z*cosf(t)),e=c+.466*(X*sinf(t+.131)+Z*cosf(t+.131));
     quad(d-Y*.052,e-Y*.052,e+Y*.052,d+Y*.052,M(.043,.148,.127,ENAMEL));
     rod(d+Y*.052,e+Y*.052,.007,cream);
   }
   rod(c-Y*.061,c+Y*.061,.049,ink,7);
   for(int j:{-1,1})rod(c+Y*j*.037,c+Z*.411+Y*j*.05+X*.209,.01,steel,4);
 }
 for(F z:{.344f,.563f})rod(P(-.67,.081,.438+.331*(z-.45)),P(0,.081,z),.008,ink);
 for(int k=0;k<22;k++){
   F a=k*TAU/22;
   rod(P(.114*cosf(a),.084,.452+.114*sinf(a)),P(.114*cosf(a+.286),.084,.452+.114*sinf(a+.286)),.012,tin);
 }
 for(int k=0;k<8;k++)rod(P(-.941+k*.075,0,.963)-Y*.12,P(-.941+k*.075,0,.963)+Y*.12,.012,oak);
 for(float y:{-.126f,.126f}){
   rod(P(-.949,y,.963),P(-.418,y,.963),.019,ink);
   rod(P(-.829,y,.963),P(-.676,y*.467,.436),.016,ink);
 }
 rod(P(.345,-.147,1.396),P(.345,-.147,1.466),.014,brass);
 Sculpt(P(.346,-.147,1.442)).oval(O,{.057,.057,.041},brass,16,7);
 V post=P(.705,.019,1.248);
 for(int j=0;j<11;j++){
  V u=xy(j*2.4),v=cross(Z,u),d=post+u*.111+Z*(.074+.19*hash01(21*j));
  rod(post,d,.008,lime);
  quad(post,mix(post,d,.6)-v*.048,d,mix(post,d,.6)+v*.048,moss*1.4);
 }
}
