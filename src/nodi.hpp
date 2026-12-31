#pragma once
#include "para.hpp"
void nouka(V p,F a,F scale,bool lamp){
 int first=world.pt.size();V U=xy(a),W=cross(Z,U);
 auto P=[&](F x,F y,F z){return p+(U*x+W*y+Z*z)*scale;};
 auto H=[&](F t,F s,F h){return P(4.86*t,s*(1-t*t)*(.838+.27*h),.449+h*.54+.768*t*t*t*t);};
 M tar=M(.043,.029,.022,WOOD);
 for(int i=-18;i<18;i++){
  F t=i/18.f,T=(i+1)/18.f;
  for(int j:{1,-1}){
   for(int n=-4;n<0;n++){
    F h=n/3.f;
    quad(H(t,j,h),H(T,j,h),H(T,j,h+.334),H(t,j,h+.334),n==-1?tar*1.58:tar);
   }
   rod(H(t,j,0),H(T,j,0),.059*scale,tar,6);
   rod(H(t,j,-.153),H(T,j,-.153),.022*scale,red,4);
  }
  if(i>-17&&i<16)quad(H(t,-1,-.184),H(t,1,-.184),H(T-.005,1,-.184),H(T-.005,-1,-.184),oak*R(.4,.855));
 }
 auto C=[&](F x,F u){return P(x,.794*cosf(u),.474+1.272*sinf(u));};
 if(p.x>-10&&p.x<29)for(int i=0;i<38;i++){
  F x=-2.02+i*.0795f;
  for(int j=0;j<10;j++){
   F t=j*PI/10.f,t1=(j+1)*PI/10.f;
   quad(C(x,t),C(x,t1),C(x+.081,t1),C(x+.081,t),M(.454,.26,.109,LOOM)*R(.74,1.1));
   if(i%6==0||i==37)rod(C(x,t),C(x,t1),scale*.039,tar,5);
  }
 }
 if(p.x>-10&&p.x<29)for(int j=0;j<4;j++)rod(C(-2.04,j*PI/3),C(1,j*PI/3),.035*scale,oak);
 rod(P(-3.31,.54,.624),P(.83,1.28,.121),.048*scale,oak);
 rod(P(2.63,0,.395),P(2.63,0,1.83),.027*scale,oak);
 rod(P(2.63,0,1.83),P(2.165,0,1.83),.032*scale,oak);
 V q=P(2.19,0,1.565);
 rod(q+Z*.14*scale,q+Z*.26*scale,.014*scale,oak);
 cyl(q-Z*.128*scale,.083*scale,.249*scale,M(12,4.88,.94,LAMP,-1));
 for(int i:{-1,1})cyl(q+Z*.112*scale*i,.107*scale,.046*scale,ink);
 for(int j=0;j<13;j++) {
  V t=q+Z*(j-6)*.015*scale;
  if(j==0||j==12)cyl(t,.112*scale,.032*scale,brass,12);
 }
 for(int j=0;j<4;j++){
  V t=q+xy(TAU*j/4)*.089*scale;
  rod(t-Z*.107*scale,t+Z*.107*scale,.009*scale,ink,4);
 }
 if(p.x>-10&&p.x<29) for(int i=0;i<5;i++){
  F x=1.64+i*.143;
  rod(P(x,-.64,.464),P(x,.64,.464),.072*scale,oak,6);
 }
 for(int j:{-1,1}){
  for(int k=-17;k<18;k++){
    F t=k/18.f;
    rod(H(t,j,-.354),H(t+1/18.f,j,-.354),.017*scale,oak);
    if(k%3==0){
      rod(H(t,j,.0),H(t,j,-.428),.024*scale,ebony);
      rod(H(t,j,-.028),H(t,j,.067),.029*scale,brass);
    }
  }
  for(int k=0;k<3;k++){
    F t=.738+k*.086;
    V r=H(t,j,-.342);
    V d=H(t+.047,j,-.116);
    quad(r,mix(d,r,.47)+Z*.052,d,mix(d,r,.48)-Z*.052,k==1?gold:jade);
  }
 }
 for(int i=0;i<168;i++){
   auto rope=[&](F k){
     F t=k*TAU/24,r=.11+.00041*k;
     return P(-2.85+r*cosf(t),.099+r*sinf(t),.371+.0012*k);
   };
   rod(rope(i),rope(i+1),.017*scale,M(.45,.271,.115,CANE),3);
 }
 if(lamp){bulb(q,.11,2.41*scale,-1);bulb(P(1.05,0,.731),.12,1.27*scale,-1);}
 motion.push_back({first,(int)world.pt.size(),p,1,0});
}
void ghat(){
 for(int j=0;j<45;j++){
  V p={-11.86f,-6.34f+j*.245f,.739f};
  box(p,{R(2.38,2.56),.233,.15},oak*R(.48,1.12));
  if(j%6==0)for(int s:{-1,1}) {
   V b=p+X*s*1.1;F h=R(.57,1.52);
   rod(b-Z*1.77,b+Z*h,.085,oak,9);
   for(int i=0;i<4;i++)cyl(b+Z*(h-.19+.051*i),.097,.039,cream*.63f,8);
   if(j%12==0){ball(b+Z*h+Z*.135,{.092,.092,.15},M(7.52,2.72,.65,LAMP,-1));bulb(b+Z*h+Z*.135,.14,.89,-1);}
  }
 }
}
