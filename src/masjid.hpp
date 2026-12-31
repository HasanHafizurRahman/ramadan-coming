#pragma once
#include "common.hpp"
// Three-bay roof and cusped arch gallery. Local arches look down -Y.
void arch(V o,F w,F h,F depth,F ang,bool trim=true){
 V U=xy(ang),V0=xy(ang+PI/2);
 F r=w*.408,shaft=h-w*.515;
 for(int i:{-1,1}){
  V p=o+U*(i*(r+w*.5)*.5f);
  box3(p+Z*shaft*.5,U*(w*.5-r),V0*depth,Z*shaft,milk);
  if(trim)for(auto v:{0.f,.145f,shaft-.17f,shaft-.05f})box3(p+Z*(v+.047f),U*(w*.5-r+.08f),V0*(depth+.087f),Z*.094,(v==0||v==shaft-.05f)?cream:milk);
 }
 V last,outer,cap;F top=shaft+r*1.17f;
 for(int j=0;j<=24;j++){
  F t=j/24.f,a=PI*t;F pulse=1-.045f*abs(sinf(8*a));
  V dir=U*cosf(a)+Z*(sinf(a)*(1+.22*powf(sinf(a),9)));
  V p=o+Z*shaft+dir*(r*pulse),q=o+Z*shaft+dir*(r*pulse+.058f);
  V z=o+Z*(h+.005f)+U*((1-2*t)*w*.5f);
  if(j){
   V D=V0*(depth*.5f);
   quad(p-D,last-D,cap-D,z-D,milk);quad(p+D,last+D,cap+D,z+D,milk);
   quad(p-D,p+D,last+D,last-D,cream);
   if(trim)quad(p-D-V0*.012,last-D-V0*.012,outer-D-V0*.012,q-D-V0*.012,teal);
  } last=p;outer=q;cap=z;
 }
}
void finial(V p,F s){
 rod(p,p+Z*1.45*s,.053*s,brass,10,.015*s);
 for(int i=0;i<3;i++) ball(p+Z*(.20f+.32f*i)*s, V{.184,.184,.22}*(s*(1-i*.19f)),gold,12);
 for(int j=0;j<22;j++){
  auto f=[&](int k){F a=PI*(.23+1.54*k/22);return p+Z*1.62*s+V{sinf(a),0,cosf(a)}*.216*s;};
  rod(f(j),f(j+1),(.01+.035f*sinf(PI*j/22))*s,gold,5);
 }
}
void dome(V p,F r,M c,int n=64){
 auto prof=[&](F t){return V{(1-t)*(.972f+1.54f*t-.73f*t*t)+.09f*t,0,1.25f*t+.052f*sinf(TAU*t)};};
 lathe(p,{{-.25f*r,r*.93f},{-.098f*r,r*.95f},{-.067f*r,r*1.04f},{0,r*1.035f}},milk,max(n/2,16));
 cyl(p-Z*.05*r,1.044f*r,.04*r,gold,max(n/2,16));
 int k=n>50?17:7;
 vector<pair<F,F>> f;
 for(int j=0;j<=k;j++){V q=prof(j/F(k))*r;f.push_back({q.z,q.x});}
 lathe(p,f,c,n,0,n/4,.014);
 for(int i=0;i<n/4;i++){
  V u=xy(i*4*TAU/n);auto pt=[&](int j){V q=prof(j/F(k));return p+u*(q.x*r*1.017f)+Z*q.z*r;};
  for(int j=1;j<=k;j++)rod(pt(j-1),pt(j),r*.0068f,gold,4);
  if(n>=50){
   V a=p+u*r*1.04f;
   tri(a-cross(Z,u)*r*.068f,a+cross(Z,u)*r*.068f,pt(4)+u*.01,gold);
  }
 }
 lathe(p,{{1.12f*r,.224f*r},{1.18f*r,.208f*r},{1.27f*r,.122f*r},{1.305f*r,.136f*r}},gold,24);
 finial(p+Z*1.28*r,r*.395);
}
void turret(V p,F r,F h,bool tall){
 int n=8;F an=PI/n;
 auto layer=[&](F z,F rr,F height,M m){cyl(p+Z*z,rr*r,height,m,n,an);};
 layer(0,1.02,h,milk);
 for(F a: {0.f,.065f,.24f,.61f,.64f,.92f,.963f}){layer(a*h,1.07,.082*r,teal);layer(a*h+.078*r,1.102,.13*r,cream);}
 for(int i=0;i<n;i++){
  V u=xy(TAU*i/n),v=cross(Z,u);
  for(auto pr:{pair<F,F>{.08,.224},{.27,.60},{.665,.9}}){
   F H=(pr.second-pr.first)*h;
   V ctr=p+u*(.947f*r)+Z*((pr.first+pr.second)*h*.5);
   box3(ctr,v*r*.52f,u*.018f,Z*H,teal*.69);
   box3(ctr+u*.014f,v*r*.447f,u*.023f,Z*(H-.13*r),cream);
   if(tall)for(int j=-1;j<=1;j++)box3(ctr+u*.04+v*j*.119*r,v*r*.047,u*.023,Z*(H-.49f*r),M(.064,.15,.147));
  }
 }
 if(tall){
  for(F zz:{h*.62f,h}){
   layer(zz-.31,1.29,.2,milk);layer(zz-.11,1.42,.14,teal);layer(zz+.03,1.54,.13,milk);
   for(int i=0;i<48;i++){
    V a=p+xy(i*TAU/48)*r*1.33+Z*(zz+.12);
    rod(a,a+Z*.73,.041,milk,5);rod(a+Z*.73,p+xy((i+1)*TAU/48)*r*1.33+Z*(zz+.85),.065,brass,5);
   }
  }
 }
 F court=tall?2.75f:r*1.68;
 layer(h,.70,court,M(3.1,1.08,.205,GLOW,-1));
 for(int i=0;i<8;i++)layer(h+court-.033f*i,1.19f-.024f*i,.048,milk);
 for(int i=0;i<8;i++){
  V a=p+xy((i+.5f)*TAU/8)*r*.94+Z*h;
  rod(a,a+Z*court,.109*r,milk,7);
 }
 layer(h+court,1.19,.14,teal);dome(p+Z*(h+court+.27),r*.944,teal,32);
}
void mosque(){
 V p={8,12.4,2.38};
 box(p-Z*.72,{20.2,12.4,1.44},M(.42,.33,.233,STONE));
 box(p-Z*.13,{20.48,12.55,.27},milk);
 for(int i=0;i<7;i++)box(p+V{0,-6.45f-i*.3f,-.64f-.086f*i},{6.8f+.11f*i,.35f,1.32f-.18f*i},cream*(1.f-.048*i));
 box(p+V{0,1.72,2.41},{17.35,6.9,4.84},milk);
 // warm prayer hall behind the arcade
 for(int i=-3;i<=3;i++){
  F xx=2.48*i; V b=p+X*xx-Y*1.748;
  box(b+Z*2,{2.17,.064,3.96},M(1.545,.529,.109,GLOW,-1));
  for(int k=-4;k<=4;k++) box(b+Z*2+X*.202*k-Y*.036,{.032,.05,4.02},ebony);
  for(int k=0;k<7;k++)box(b+Z*(.57*k)-Y*.04,{2.11,.06,.05},oak);
  // Carved horizontal frieze, octagonal lattice, and dark sill.
  for(int k=0;k<4;k++)for(int r=0;r<6;r++){
    V ctr=b+X*(k*.446f-.669f)+Z*(.402f+r*.589f)-Y*.075;
    for(int m=0;m<4;m++){
      auto dia=[&](int l){return ctr+X*.211*cosf(l*PI/2)+Z*.27*sinf(l*PI/2);};
      rod(dia(m),dia(m+1),.015,ebony,3);
    }
  }
  box(b+Z*.19-Y*.082,{2.22,.177,.38},M(.192,.105,.061,WOOD));
  V a=p+X*xx-Y*5.38;
  arch(a,2.49,4.63,.53,0);
  V l=a+Z*3.27+Y*.67;
  rod(l,l+Z*1.4,.019,ebony);ball(l,{.137,.137,.227},M(7,3,.52,LAMP,-1));
  for(int k:{-1,1})cyl(l+k*Z*.187-.022*Z,.124,.055,brass);
  for(int k=0;k<6;k++){V t=l+xy(k*TAU/6)*.141;rod(t-Z*.17,t+Z*.17,.011,brass,4);}
  rod(l-Z*.234,l-Z*.31,.038,brass,6,.009);
  bulb(l,.26,1.26,-1);
  V t=a+Z*4.37-Y*.28;box(t,{2.49,.16,.168},teal);
  for(int j=-5;j<=5;j++)box(t+X*j*.205-Y*.084,{.062,.03,.075},gold);
 }
 for(int j:{-1,1}){
  for(int i=0;i<5;i++){
   V b=p+X*8.70*j+Y*(i*2.08-4.15f);
   if(i>1){
    box(b+Z*2.16,{.085,1.65,3.42},M(1.86,.54,.113,GLOW,-1));
    for(int k=-3;k<=3;k++)box(b+Z*2.16+X*j*.07+Y*k*.216,{.045,.05,3.44},ebony);
   }
   arch(b+X*j*.295,2.09,4.46,.44,j*PI/2);
  }
 }
 for(auto v:vector<pair<F,M>>{{4.67,cream},{4.82,teal},{4.94,milk},{5.08,cream},{5.26,teal}})box(p+Z*v.first,{18.94,11.81,.203},v.second);
 for(int i=0;i<60;i++){
  V b=p+X*(i-29.5)*.3+Z*5.33-Y*5.71;
  box(b,{.264,.25,.5},milk);ball(b+Z*.24,{.131,.12,.163},milk,6);
 }
 for(int j:{-1,1})for(int i:{-1,1})turret(p+X*j*9.05+Y*i*5.46,.618,6.32,false);
 for(int j=-1;j<=1;j++){
  V b=p+X*j*5.77f+Y*.61f+Z*5.21;
  F r=j?2.22f:3.23f,dr=j?.69f:1.37f;
  cyl(b,r*.959f,dr,milk,64);
  for(int i=0;i<36;i++){
   V a=b+xy(TAU*i/36)*r*.958;
   box(a+Z*(dr*.48),{.074f,.242f,dr*.622f},M(.053,.173,.176),i*TAU/36);
  }
  dome(b+Z*(dr+.24),r,j?M(.095,.285,.238,METAL):M(.028,.215,.203,METAL));
 }
 turret(p+V{10.98,2.9,-.78},1.095,15.62,true);
 for(int i=-4;i<=4;i++){
  V b=p+V{i*2.36f,-6.13f,.02};
  if(abs(i)<2)continue;
  cyl(b,.16,.85,cream);ball(b+Z*.93,{.117,.117,.179},M(7.8,3.22,.74,LAMP,-1));
  bulb(b+Z*.94,.1,.42,-1);
 }
 strand(p+V{-8.96,-5.86,4.94},p+V{8.96,-5.86,4.94},1.17,.014,51,.054,-1);
}
