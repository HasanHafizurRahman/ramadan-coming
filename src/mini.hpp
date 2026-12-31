#pragma once
#include "nodi.hpp"
// tag ids are the articulation channels shared by the GPU, the film and the visitor camera.
vector<pair<int,int>> tags;
vector<pair<int,int>> bones;
void joint(int index){bones.push_back({world.faces.size(),index});}
bool performer(int j){
 return j==140||(j>=76&&j<=78)||j==5||j==132||j==133||j==135||j==136||j==137||j==138||j==139||
   (j>=142&&j<=144)||(j>=147&&j<=149)||j==170||j==178||j==179;
}
void tag(int id){tags.push_back({world.faces.size(),id});}
M honey(.99,.52,.062,CLOTH), plum(.55,.236,.444,CLOTH),rice(.84,.704,.414,CLOTH);
M kurta[] = {milk,plum,red,blue,honey,rice,teal,cream,M(.28,.55,.58,CLOTH)};
V mainboat{-6.82,-7.72,.04};
#include "sculpt.hpp"
#include "food.hpp"
#include "people.hpp"
#include "lights.hpp"
void lantern(V q,F h,F onset,bool tall=true){
 if(tall)rod(q,q+Z*h,.056,ebony,6);
 fanus(q+Z*h,h<.3?.647f:.911f,onset);
}
void garden(){
 // Submerged rock and water stratum on the four sawn edges. Tiny vertical roots meet the aquifer.
 for(int i=0;i<4;i++){
  V u=xy(i*PI*.5),v=cross(Z,u),base=V{0,7,0}+u*(i%2?31:36);
  F w=i%2?72:62;
  for(int k=0;k<4;k++){
   F z=k==0?-5.54:k==1?-5.17:k==2?-4.39:-4.29,h=k==0?.23:k==1?.52:k==2?.075:.106;
   box3(base+Z*z,v*w,u*.41,Z*h,k==0?brass:k==1?ink:k==2?gold:teal);
  }
  for(int j=0;j<int(w);j++){
    V x=base+v*(j-w*.5f+.5f);
    if(x.y<-1.8)continue;
    for(int n=0;n<2;n++){
     V a=x+v*R(-.46,.46)+u*.18+Z*(x.y>4?1.6f:0.f);V b=a;for(int m=0;m<6;m++){V c=b-Z*R(.25,.67)+v*R(-.32,.32);rod(b,c,.061f/(1+.38f*m),oak*1.4,3);b=c;}}
   }
 }
 for(int k=0;k<120;k++){
  V p={R(-34,34),R(-1.84,.261),.034};if((p.x>-14&&p.x<-10)||abs(p.x+1)<2.73)continue;
  if(soil(p.x,p.y)>.03)continue;
  F r=R(.11,.29);for(int i=0;i<8;i++)tri(p,p+xy(i*.726)*r,p+xy((i+1)*.726)*r,lime*.77);
  if(k%4==1)for(int j=0;j<7;j++){V v=xy(j*.89);tri(p+v*.046,p+v*.16+Z*.22,p+xy(j*.89+.75)*.109,j%2?plum*1.6:milk);}
 }
}
#include "utensils.hpp"
#include "handmade.hpp"
void fair(){
 // Red and ochre woven mats beside the original blue house. Spaces face one another.
 for(int j=0;j<2;j++){
  for(int k=0;k<7;k++){
   F x=(j?-10.2f:-23.f)+k*1.031f,y=5.33f+.5f*sinf(x*.36f);
   V p{x,y,1.748};tag(41);
   box(p,{1.051,1.981,.063},j?M(.342,.038,.022,MAT):M(.036,.194,.172,MAT));
   box(p+Z*.05,{1.053,1.02,.041},M(.477,.282,.116,MAT));
   for(int side:{-1,1}){
    box(p+Y*(side*.864)+Z*.036,{1.076,.042,.006},M(.73,.446,.133,COTTON));
    // Narrow selvedges and a row of block-printed lozenges on the runner.
    box(p+Y*(side*.483)+Z*.0716,{1.032,.044,.004},j?jade:ebony);
    box(p+Y*(side*.436)+Z*.0716,{1.032,.015,.004},rice);
    for(int i=-4;i<=4;i++)box(p+Y*(side*.484)+Z*.074+X*(i*.114),{.031,.031,.004},rice,.785);
    V q=p+Y*(side*.232)+Z*.097;
    tag(41);
    iftarSetting(q,k*7+j*3+side,!(j&&k==0&&side==-1));
    tag(0);
    if(k%2==0&&side==1&&(!j||k>0)){tag(41);lantern(p+Z*.083+X*.47,.05,.62f-.028f*k,false);tag(0);}
   }
  }
 }
 for(int k=0;k<5;k++){
  F x=22.3+k*2.71;V p{x,5.989,1.673};tag(40);
  for(int j:{-1,1})for(int s:{-1,1})rod(p+V{j*1.18f,s*.88f,0},p+V{j*1.18f,s*.88f,2.56},.06,oak,4);
  box(p+Z*.64,{2.42,1.31,1.08},oak);
  for(int i=0;i<12;i++){
   F dx=-1.325f+.22f*i;
   V w=p+X*dx;
   canopyPanel(p,k,i);
   // Preserve downstream character seeds.
   V q=w+Y*R(-.44,.405)+Z*1.147;
   (void)q;

  }
  lantern(p-Y*.814+X*(k==2?1.116:-1.14),1.874,.48f);if(k!=1&&k!=2){tag(238+k);figure(p-Y*1.704,1,-1.5f+PI,k+3);}
  tag(0);
 }
 for(int j=0;j<5;j++){
  F x=-30.59+5.93*j;V a{x,2.99,1.623};
  rod(a-Z*1.35,a+Z*4.07,.07,oak,5);
  if(j<4)strand(a+Z*4.07,a+X*5.93+Z*4.07,.87,.016,14,.083,.64-j*.12);
  lantern(a+Y*.01,2.66,.73f-.13*j,false);
 }
 // The riverbank drops rapidly under the last stalls. A removable platform
 // bridges the soft ground so shoppers, stove and vendor stand on one plane.
 tag(40);
 for(int i=0;i<65;i++){
  F x=19.06f+i*.254f,t=hash01(i*91+5),depth=2.968f+.09f*(t-.5f);
  box({x,4.034,1.632},{.251f,depth,.08f},M(.254,.129,.063,WOOD)*(.729f+.487f*t));
  for(F y:{2.743f,4.53f})cyl({x,y,1.672},.009,.003,M(.079,.057,.038,IRON),6);
  if(i%5==0)rod({x,2.741,.1},{x,2.741,1.592},.093,oak,7);
 }
 for(F y:{2.76f,3.51f,4.51f})box({27.19,y,1.502},{16.403,.172,.18},oak*.67);
 tag(0);
 // Lamps wake from the veranda down to the river.
 for(int i=0;i<6;i++)for(int j:{-1,1})lantern({-11.86f+j*1.04f,3.3f-i*1.864f,.822},1.138,.17f+.113f*i);
 for(int i:{-1,1})lantern({-11.86f+i*1.02f,-6.392f,.82},2.52,.89);
}
void cast(){
 tag(9);
 for(int i=-7;i<=7;i++)for(int k=0;k<2;k++){
  V p{7.9f+.907f*i,8.16f+1.23f*k,2.398};
  tag(180+2*(i+7)+k);
  figure(p,(k==1&&i==1)?.695:R(.907,1.039),PI*.5,i==1&&k==1?4:i==0&&k==1?0:((i+9)*3+k*2)%9==1?0:i%3==0?0:8,1);
 }
 tag(41);
 for(int j=0;j<2;j++)for(int k=0;k<7;k++)for(int side:{-1,1}){
   if(j&&k<2&&side==-1)continue;
   if(j&&k==0&&side==1)continue;
   F x=(j?-10.2f:-23.f)+k*1.031f,y=5.33f+.5f*sinf(x*.36f);
   tag(210+2*(j*7+k)+(side>0));
   figure({x,y+side*.824f,1.811},k%4==3?.76:.95,-side*1.57,(k*2+j+(side+1)*2)%9,2);
 }
 // Reserved places for the family. A patterned pitcher marks this end of the mat.
 tag(0);
 for(int j=0;j<14;j++){
  tag(11+j);figure({-29.f+j*4.44f,4.11f+(j%3)*.161f,1.73f},j%4==0?.69f:R(.86,1.02),j%2?0:PI,(4+j)%9,j%3?3:0);
 }
 tag(0);
 // Carved gulls turn together, with independent wing hinges.
 for(int i=0;i<13;i++){
  tag(50+i);
  V b{15.86f-i*1.91f,-9.2f+R(-4,4),11.88f+R(-2,3)};F sz=R(.47,.79);
  M c(.086,.064,.052);
  for(int j:{-1,1}){
   V u=b+X*(j*.49*sz)+Z*.146;
   tri(b+Y*.15,b-Y*.137,u,c);tri(u,b+X*(j*sz)-Y*.134+Z*.132,u-Y*.166,c);
   tri(b-Y*.137,u,u-Y*.166,c);
  }
 }
 tag(0);
}
void fleet(){
 tag(2);nouka({-22.93,-2.76,0},.205,.82,true);
 tag(3);nouka({23.5,-3.33,0},-.44,.896,true);
 tag(4);nouka(mainboat,-.14,.98,true);
 tag(5);figure(mainboat+rot({1.56,-.09,.357},-.14),1.,-.14,0,4);
 tag(6);figure(mainboat+rot({-2.44,.025,.36},-.14),.92,-.12,3,2);
 tag(0);
}
