#pragma once
// Family-scale details, added last so geometry in the seeded village keeps its layout.
void eveningDetails(){
 tag(0);joint(0);
 // Scuffed pairs on the edges of the stair. A child's pair inside a grown-up's.
 for(int i=0;i<10;i++){
   F x=(i<5?4.97f:9.32f)+(i%5)*.431f,y=i%3==2?5.65:5.95;
   F z=y<5.8?2.226:2.401;
   F s=(i==4||i==5)?.612f:.963f;
   M sole=i==5?M(.06,.33,.34,COTTON):i%3?M(.076,.047,.021,HAIR):M(.072,.101,.116,COTTON);
   for(int j:{-1,1}){
    Sculpt b({x+j*.075f*s,y+.016f*j,z},s,PI*.5f+.128f*j+.113f*cosf(i+j));
    b.oval({-.05,0,.016},{.088,.049,.015},sole,10,5);
    b.oval({.039,0,.017},{.106,.056,.017},sole,12,5);
    for(float a:{-.047f,.047f}){
      rod(b(.086,0,.03),b(.051,a*.51,.066),.012,sole*2.3,6);
      rod(b(.051,a*.51,.066),b(-.021,a,.022),.012,sole*2.3,6);
    }
   }
 }
 // A clothesline behind the lane. Stitched borders, wooden pegs, a heavy wet lower edge.
 V o{10.31,26.89,4.06};
 for(float end:{0.f,4.18f})rod(o+X*end-Z*2.4,o+X*end+Z*.157,.042,cane,9);
 auto rope=[&](F x){return o+X*x-Z*(.15f*sinf(x*PI/4.18f));};
 for(int k=0;k<24;k++)rod(rope(4.18*k/24),rope(4.18*(k+1)/24),.008,oak);
 for(int i=0;i<4;i++){
   F x=.18+i*1.004,w=i==1?.596:.84,h=i==1?.52:i==2?1.17:.91;
   M dye=i==0?M(.103,.371,.354,COTTON):i==1?M(.633,.269,.103,COTTON):i==2?M(.686,.616,.442,COTTON):M(.193,.196,.302,COTTON);
   tag(0);
   for(F u:{.036f,.93f})box(rope(x+u*w)+Z*.019,{.029,.041,.096},cane);
   tag(63);
   auto Q=[&](int k,int n){
     F u=k/18.f,v=n/16.f;
     return rope(x+u*w)+V{.025f*v*sinf(9*u+i),.046f*sinf(26*u+3*v+i),v*(-h+.046f*cosf(7*u))};
   };
   for(int k=0;k<18;k++)for(int n=0;n<16;n++)
    quad(Q(k,n),Q(k+1,n),Q(k+1,n+1),Q(k,n+1),n==14||n==12?dye*1.64:dye);
 }
 // Little observer by a fanus. Warm light touches the outstretched fingers.
 tag(0);V post{18.18,29.54,1.681};lantern(post,1.303,.06);
 tag(139);figure({17.67,29.49,1.681},.659,0,8);
 // A late walker with a small crook-handled stick. Its tip is planted in world space.
 tag(138);figure({5.01,6.63,2.401},.938,0,0);
 joint(15);
 V tip{5.24,6.30,2.401};
 rod(tip,tip+Z*.846,.02,oak,8,.025);
 rod(tip+Z*.846-X*.093,tip+Z*.846+X*.063,.03,cane,9);
 ball(tip+Z*.846+X*.065,{.031,.031,.031},cane);
 joint(0);
 for(int k=0;k<128;k++){
   tag(100+k%23);F r=R(.014,.038);
   ball({R(-19,-3),R(27.3,36.2),R(.54,1.98)},{r,r,r},M(.81,.93,.28,GLINT),4);
 }
 tag(0);
}
