#pragma once
// Animated figures and moving props are kept in the same vertex stream as the architecture.
#include "animals.hpp"
void daily(){
 // The pond family, a second group crossing the rear lane and the ghat birds.
 for(int i=0;i<6;i++){
  tag(80+i);flock({-10.57f-i*.62f,30.8f+.54f*sinf(i*1.26f),-.044},i==0?1:.57+.038*(i%3));
  tag(86+i);flock({17.9f-i*.185f,27.85f-i*.61f,1.68},i==0?1.08:.686);
  tag(92+i);flock({-6.35f-i*.58f,-3.97f+.494f*sinf(i*1.711),-.044},i==0?.98:.62);
 }
 tag(98);companion({-9.69,26.02,2.011},.589,true);
 tag(99);companion({9.62,28.16,1.676},.913,false);
 // Balloons of light over the shrubs at night.
 for(int i=0;i<166;i++){
  F x=R(-34,34), y=i%2?R(2.25,6.34):R(24.4,36.55);if(i%6==4){x=R(-16,-3.3);y=R(25,29);}
  tag(100+i%23);
  F s=R(.014,.043);ball({x,y,R(1.93,5.716)},{s,s,s},M(.99,.85,.36,GLINT),4);
 }
 tag(0);
 // Uncovered rear arcade and small brass loudspeakers on the minaret.
 for(int i=-3;i<=3;i++){
  V b={8+2.46f*i,17.643f,2.4f};
  box(b+Z*2.147,{1.51,.152,3.15},teal);
  box(b+Z*2.16+Y*.091,{1.31,.054,2.91},M(1.37,.59,.127,GLOW,-1));
  for(int k=-3;k<=3;k++)box(b+Z*2.16+Y*.161+X*k*.185,{.043,.048,2.97},ebony);
  for(int k=-2;k<=2;k++)box(b+Z*(2.16+.459*k)+Y*.159,{1.32,.064,.045},oak);
  arch(b+Y*.320,2.46,4.47,.367,PI);
 }
 for(int i=0;i<4;i++){
  V u=xy(.37+PI*.5*i),a=V{18.98,15.3,18.24}+u*1.348;
  rod(a,a+u*.678,.094,tin,12,.314);rod(a+u*.674,a+u*.711,.334,pitch,12,.33);
  rod(a+u*.714,a+u*.823,.064,cream,6,.041);
 }
 // The back lane and the gift tray.
 for(int i=0;i<9;i++){
  tag(123+i);
  figure({7.8f+i*3.07f,28.14f+.41f*(i%3),1.679},i%4==2?.72:.96,i%2?PI:0,(i*3+4)%9,i%3?3:0);
 }
 tag(132);figure({9.86,28.35,1.68},.716,0,4,3);
 tag(133);figure({16.32,28.35,1.68},.944,PI,1,0);
 // Cyclist waits as the ducks cross, then rides on.
 tag(134);V a{13.21,28.9,1.681};
 auto P=[&](F x,F y,F z){return a+V{x,y,z};};
 for(float k:{-.67f,.67f}){
  tag(k<0?168:169);V c=P(k,0,.438);hoop(c,.412,.038,pitch,25,X,Z);hoop(c,.37,.016,tin,24,X,Z);
  for(int r=0;r<12;r++){F w=TAU*r/12;rod(c,c+(X*cosf(w)+Z*sinf(w))*.407,.007,tin,3);}
  tag(134);rod(c,P(k*.565,0,1.17),.038,teal);rod(c,P(0,0,.452),.033,teal);
  rod(P(k*.565,0,1.17),P(0,0,.452),.041,teal);
 }
 rod(P(-.37,0,1.085),P(.42,0,1.176),.045,teal);
 rod(P(.371,0,1.148),P(.347,0,1.395),.032,tin);rod(P(.347,.281,1.395),P(.347,-.281,1.395),.031,tin);
 box(P(-.286,0,1.154),{.29,.22,.092},ebony);
 spokes(a);
 Sculpt basket(P(.67,0,.996));
 basket.loft({{0,0,.117,.155},{0,.026,.128,.164},{0,.248,.176,.225},
    {0,.265,.181,.231},{0,.27,.162,.212},{0,.053,.116,.148},{0,.05,0,0}},M(.443,.231,.078,CANE),22);
 for(int i=0;i<24;i++){
  F a=TAU*i/24;
  basket.seam({.127f*cosf(a),.162f*sinf(a),.014},{.18f*cosf(a),.228f*sinf(a),.262},.007,cane);
 }
 for(F z:{.232f,.26f})basket.loft({{0,z,.18,.233},{0,z+.011f,.18,.233}},oak,24);
 for(int j:{-1,1})rod(P(.59,.146*j,.996),P(.67,.051*j,.438),.012,tin);
 for(int i:{-1,1}){
   tag(i<0?172:171);
   V pedal=P(i*.172,.14*i,.452);
   rod(P(0,.14*i,.452),pedal,.033,ebony);
   rod(pedal-Y*.064,pedal+Y*.064,.042,pitch);
 }
 tag(170);
 figure(P(-.227,0,.316),.975,0,3,0);
 tag(135);figure({-23.63,31.8,1.86},.925,PI,5,3);
 tag(136);figure({-30.54,31.76,1.75},.89,.71,0);
 tag(137);figure({-8.84,-1.46,1.733},.65,0,4); // redirected to the pier by the rig
 tag(0);
}
// Market counter. The covered bowls are bunched in staggered rows so a
// camera following the cook's ladle can read each separate silhouette.
void spread(V a,int k){
 using namespace table;
 auto B=[&](F x,F y){return a+V{x,y,-.005};};
 for(int j=0;j<7;j++){
   V q=B(0,-.698+j*.214);
   box(q,{2.393,.21,.031},M(.234,.121,.059,WOOD)*(.757+.502*hash01(3*j+k)));
 }
 if(k==1){
    V sweets=B(-.73,-.31);dish(sweets,.421,.087,false,true);
    for(int i=0;i<8;i++){
      F a=TAU*i/7;
      jilapi(sweets+xy(a)*(i==7?0:.232)+Z*(i==7?.021:.039),1.06,a,19+i,false);
    }
    for(int i=0;i<11;i++){
      F angle=i<7?TAU*i/7+.425f:TAU*i/3+.163f,rad=i<7?.248:i==10?0:.126;
      V q=sweets+xy(angle)*rad+Z*(i<7?.074:i==10?.151:.111);
      jilapi(q,1.021+.077*sinf(i*4.08),angle,i+1,true);
    }
    V dates=B(-.022,-.44);dish(dates,.226,.141,true,true);
    Sculpt(dates).oval({0,0,.084},{.176,.176,.061},M(.11,.018,.003,TAMR),18,7);
    for(int i=0;i<24;i++){
      F a=i*2.397,dd=.149*sqrtf((i+.12)/24.);
      dateFruit(dates+xy(a)*dd+Z*(.203-2.853*dd*dd+.014*cos(i*1.82)),
              1.08+.14*sinf(a),a+1.41,i,true);
    }
    V fri=B(.702,-.275);caneBowl(fri,.403);
    for(int i=0;i<9;i++){
      F a=TAU*i/8;
      piyaju(fri+xy(a)*(i==8?0:.237f)+Z*.106,.123f,i+57,false);
    }
    for(int i=0;i<13;i++){
      F a=i*2.4,dd=.296*sqrtf((i+.327)/13.);
      piyaju(fri+xy(a)*dd+Z*(.291-1.515*dd*dd+.024*cos(2.76*i)),
              .126+.016*sinf(a),i+7,true);
    }
    V chick=B(-.687,.409);dish(chick,.331,.139,false,true);
    chola(chick+Z*.133,.259,7,true);
    lemonSlice(chick+V{.205,-.096,.213},4);
    V dum=B(.057,.229);dish(dum,.382,.121,false,true);
    for(int i=0;i<9;i++){
      F a=i<6?TAU*i/6:TAU*i/3+.261f,s=i<6?.221:.109;
      singara(dum+xy(a)*s+Z*(i<6?.053:.164),1.17,a,i);
    }
    for(int i=0;i<3;i++){
     auto P=B(.7+i*.177,.321);
     sherbet(P,i,true);
     if(i==1)lemonSlice(P+V{.043,.03,.223},i);
    }
 }else if(k==2){
    for(int j:{-1,1}){
     V q=B(j*1.001,-.342);
     caneBowl(q,.239);
     for(int i=0;i<13;i++){
       F a=i*2.4,dd=.143*sqrtf((i+.2)/13.);
       citrus(q+xy(a)*dd+Z*(.253-6.25*dd*dd),.069,i+42,
         j<0?M(.214,.372,.019,FRUIT):M(.945,.235,.008,FRUIT));
     }
    }
 }else{
    for(int j:{-1,1}){
     V q=B(j*.569,-.258);
     caneBowl(q,.415);
     for(int i=0;i<33;i++){
      F a=i*2.39996+k,dd=.306*sqrtf((i+.11)/33.);
      V d=q+xy(a)*dd+Z*(.351-2.05*dd*dd);
      if(k==3){
       if(i<19)singara(d-Z*.078,.933,a,i);
      }else if(k==4&&j<0){
        dateFruit(d-Z*.011,1.561,a+1.21,i,false);
      }else citrus(d,.089+.008*sin(a*2.66),i*7+k,M(k==0?(j<0?V{.834,.209,.021}:V{.417,.034,.018}):V{.446,.632,.065},FRUIT)*(.84+.23*hash01(i)));
     }
    }
 }
 // Stamped brass crescents on the timber crosspiece, coir lashings and valance.
 V top=a+V{0,-1.026,1.214};
 rod(top-X*1.232,top+X*1.232,.026,oak);
 for(int side:{-1,1}){
  V q=top+side*X*1.18;
  for(int j=0;j<5;j++)band(q+Y*.146-Z*(.071+j*.013),.064,.007,husk,11,3);
  pendant(top+side*X*.882,X,.199,.114,.4+.02*k,(k+(side<0?0:1))%3);
 }
}

void pakora(V p,F rad,int seed){table::piyaju(p,rad,seed,true);}
void oilDrop(V p,F r,M c){
 lathe(p,{{-.41f*r,.57f*r},{0,r},{.634f*r,.76f*r},{.93f*r,0}},c,6);
}
void welcome(){
 // A visible empty place, the same cup at sunset, and the family's return.
 V p{-10.2,4.77,1.808};
 tag(142);figure(p,1.02,1.57,0,5);
 tag(143);figure(p+X*1.03,.665,1.61,4,2);
 tag(144);figure(p+Y*1.67,.946,-1.52,1,2);
 tag(145);joint(15);cup(p+V{.402,.428,.042},aqua);joint(0);
 tag(153);joint(15);V fruit=p+V{.36,.395,.358};
 Sculpt(fruit).vessel(O,{{-.056,0},{-.046,.031},{-.024,.045},{.018,.044},{.048,.032},{.058,0}},M(.152,.035,.008,FRUIT),18);
 rod(fruit+V{.039,-.013,-.022},fruit+V{.036,-.017,.026},.005,honey);
 joint(0);tag(146);tiffin(p+V{-.61,.599,.028});
 // The short mooring post receives the boy's answering tap. Its top
 // sits just below his bent wrist on frame 1569.
 tag(177);
 V post={-12.655,-5.744,1.397};
 rod(post-Z*1.634,post-Z*.034,.084,oak*.764,18,.079);
 cyl(post-Z*.043,.099,.08,oak*.88,18);
 cyl(post-Z*.003,.091,.006,oak*1.34,18);
 for(int r=0;r<4;r++)hoop(post-Z*(.139+.0218*r),.086,.0116,cream*.746,18);
 for(int r=0;r<3;r++)hoop(post+V{.006f,-.009f,.0003f},.027+.013*r,.0015,oak*.72,18);
 tag(147);figure({-11.78,-5.44,.833},.65,-.83,4);
 tag(148);figure({-12.24,-4.33,.836},.941,-1.04,1,0);
 tag(149);figure({-11.75,-5.95,.832},1.02,1.7,0,0);
 // Iftar workers under the awnings and earthen stoves.
 tag(40);
 for(int i=0;i<5;i++){
  V a{22.3f+2.71f*i,5.99f,2.869};
  // Keep the old garden and background seeds stable across a food swap.
  seq+=2*24*3;
  spread(a,i);
  if(i==2){
    // Shoulder above the near corner of the counter. Keep the sleeve just behind the handle.
    V seller={27.789,6.214,1.677};
    tag(245);figure(seller,1.096,-1.58,6);
    tag(40);
  }else {tag(243+i);figure(a+Y*.932-Z*1.18,.96,-1.49,i%2?5:0);tag(40);}
 }
 tag(152);V cp{26.43,4.36,1.684};
 figure(cp,.977,PI,5,0);
 tag(40);V p0{24.97,4.31,1.679};
 Sculpt(p0).vessel(O,{{.001,.422},{.028,.469},{.186,.511},{.383,.481},{.57,.417},{.661,.418},{.691,.385},{.677,.281}},M(.385,.111,.027,EARTHWARE),32);
 oven(p0,.389,.667);
 for(F z:{.07f,.094f,.575f,.62f})hoop(p0+Z*z,z>.3?.421:.488,.009,oak,30);

 Sculpt(p0).vessel(O,{{.75,.236},{.838,.46},{.942,.558},{1.087,.606},{1.087,.547},{.99,.514},{.821,.314}},M(.04,.041,.037,IRON),42);
 for(int r:{-1,1})hoop(p0+X*r*.603+Z*1.091,.13,.024,tin,14,Y,Z);
 cyl(p0+Z*.949,.536,.06,M(.166,.063,.009,OIL),36);
 table::band(p0+Z*1.089,.593,.014,table::silver*.68,52);
 for(int i=0;i<36;i++){
  F a=TAU*i/36;
  F offset=R(.65,1.05),r=R(.351,.451);
  if(i%2==1)pakora(p0+xy(a)*r+Z*1.017,.105*offset,i);
 }
 tag(150);V h=p0+Z*1.02;
 table::band(h,.246,.011,table::silver,38);
 for(int i=-4;i<=4;i++){
  F d=i*.051,v=sqrtf(.0625f-d*d);
  rod(h+X*d+Y*v,h+X*d-Y*v,.0058,table::silver*.722);
  rod(h+Y*d+X*v,h+Y*d-X*v,.0058,table::silver*.722);
 }
 rod(h+X*.223,h+X*1.05+Z*.309,.021,table::silver);
 rod(h+X*.804+Z*.19,h+X*1.26+Z*.365,.048,oak);
 for(int i=0;i<5;i++)pakora(h+xy(i*1.25)*.136+Z*.059,.112*R(.83,1.083),i+5);
 pakora(h+Z*.119,.131,8);
 tag(151);for(int k=0;k<422;k++){
  float r=R(.0047,.0138);V q=h+xy(k*2.41)*R(.109,.527)-Z*R(.012,.022);
  Sculpt(q).oval(O,{r,r,r*.75f},M(.835,.329,.05,PEWTER)*(k%4==0?1.27:.683),7,4);
 }
 for(int k=0;k<14;k++){tag(154+k);oilDrop(h+xy(k*2.412)*.17+Z*.037,R(.006,.014),honey);}
 // Fresh sharbat in a row of enamel tumblers, paper cones, clay jugs.
 tag(40);
 box({27.72,5.655,2.877},{2.24,.61,.042},M(.031,.19,.193,CLOTH));
 for(F t:{5.397f,5.437f,5.471f})box({27.72,t,2.899},{2.24,.009,.003},cream);
 for(int j=0;j<9;j++){
  V q{27.027f+j*.169f,5.461f+.03f*(j%2),2.899};
  table::sherbet(q,j,true,j==3);
  if(j==1||j==5||j==7)lemonSlice(q+V{.048,.029,.217},j);
  if(j%2==0&&j!=8){
   V r=q+V{.078,.218,0};
   cup(r,M(.62,.58,.456,GLAZE));
   crockery(r,j);
   cyl(r+Z*.16,.072,.016,M(.606,.018,.031,JUICE),22);
  }
 }
 // The pour arc, handle and glass share a common clock.
 tag(40);V spout={27.531,5.51,3.371};
 tag(173);rod(spout,spout+V{.018,.096,.01},.023,tin,10,.054);
 V jug=spout+V{.072,.218,-.156};
 Sculpt(jug).vessel(O,{{0,.063},{.011,.129},{.16,.146},{.206,.097},{.25,.083},{.27,.109},{.267,.089},{.16,.066},{.16,0}},M(.276,.295,.26,PEWTER),32);
 Sculpt(jug).vessel(O,{{.186,.069},{.181,.057},{.178,0}},M(.407,.006,.015,JUICE),28);
 hoop(jug+Y*.157+Z*.139,.086,.013,brass,18,Y,Z);
 for(int i=0;i<3;i++)hoop(jug+Z*(.049+.012*i),.134+i*.0015,.004,brass,26);
 tag(174);
 for(int i=0;i<24;i++){
   F z=i/24.f;V a=spout-Z*.289*z-Y*.018*z;
   rod(a,a-Z*.013-Y*.0008,.014-.0045*z,M(.75,.038,.026,JUICE),6);
   rod(a+X*.008,a+X*.008-Z*.013-Y*.0008,.0028,M(.91,.289,.077),4);
 }
 tag(40);
 for(int j=0;j<4;j++){
  V q{29.378f+j*.353f,6.35,2.917};lathe(q,{{0,.063},{.39,.161},{.42,.171},{.409,.151}},rice,8);
 }
 tag(0);
}
