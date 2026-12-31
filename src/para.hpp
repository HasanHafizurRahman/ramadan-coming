#pragma once
#include "masjid.hpp"
#include "wind.hpp"
F bank(F x){return 1.2f+1.16f*sinf(x*.25f)+.54f*cosf(x*.41f)+.69f*noise(x*1.01,0);}
F pond(F x,F y){
 return sqrtf(sq((x+6.3f)/10.4f)+sq((y-30.65f)/5.91f))+.072*(noise(x*.57,y*.61)-.5f)+.031*sinf(.84*x+y);
}
F soil(F x,F y){
 if(y>21){
  F a=pond(x,y);
  F inlet=abs(x+26.13f+.29f*cosf(y*.91));
  F bed=min(sm(.77,1.037,a),lerp(1.f,sm(.46,1.39,inlet),sm(20,23,y)*sm(38,36,y)));
  return lerp(-.432f,1.63f,bed);
 }
 F r=y-bank(x);
 F h=-1+2.62*sm(-2.65,3.65,r)+.44f*(noise(x*.4f+10,y*.5f)-.48)+.63f*(noise(x*.11,y*.13)-.5f);
 return lerp(h,1.63f,sm(2.1f,4.97f,y));
}
V at(F x,F y){return {x,y,soil(x,y)};}
void geography(){
 for(int i=0;i<144;i++)for(int j=0;j<82;j++){
  F x=-36+i/2.f,y=-3+j/2.f;
  M m(.268,.33,.113,EARTH);
  quad(at(x,y),at(x+.500001,y),at(x+.500001,y+.500001),at(x,y+.500001),m);
 }
 for(int i=0;i<229;i++){
  F x=R(-35.97,35.97);if(abs(x+.8)<2.03)continue;V a=at(x,bank(x)+R(-.58,1.08));
  F s=R(.065,.38);ball(a,{s,s*1.28f,s*R(.5,1.28)},M(.236,.235,.191,STONE)*R(.35,1.07),9);
 }
 for(int i=0;i<4;i++) {
  V U=xy(TAU*i/4),v=cross(Z,U);
  int l=i%2?36:31;V a=V{0,7,0}+U*(i%2?31:36)-v*l;
  for(int j=0;j<l*4;j++){
   V p=a+v*(j*.5f),q=p+v*.5;
   auto side=[&](V w,F t){F h=max(0.f,soil(w.x,w.y));if(w.y<-2)h=0;return w+Z*lerp(h,-5.6,t)+U*(t<.03f||t==1?0:.31f*(noise(w.x+w.y,t*8)-.5f));};
   for(int k=0;k<8;k++)quad(side(p,k/8.f),side(q,k/8.f),side(q,(k+1)/8.f),side(p,(k+1)/8.f),M(.25,.145,.068,SOIL));
   if(p.y>1.5&&i!=3 && r01()<.45){
    V d=side(p,0);for(int k=0;k<6;k++){V e=d-Z*R(.12,.37)+v*R(-.11,.11)+U*R(-.04,.061);rod(d,e,.05f/(1+.3f*k),oak,4);d=e;}
   }
  }
 }
 // lane and bank stair
 for(int j=0;j<72;j++){
  F x=j-36,y=5.66f+.5f*sinf(x*.36f);
  box({x+.5f,y,1.044},{1.035,2.08,1.257},M(.492,.348,.208,STONE),.014*cosf(x));
 }
 for(int i=0;i<15;i++)box({-1.18f,.0f+.393f*i,-.39f+.133f*i},{3.96,.6,.42},M(.376,.294,.216,STONE));
}
void palm(V b,F h,F a,bool supari=false){
 int first=world.pt.size(); F r=(supari?.01f:.018f)*h,L=R(.06,.207)*h;
 auto path=[&](F t){return b+Z*h*t+xy(a)*L*sinf(t*1.67);};
 int n=h*.82;
 for(int i=0;i<n;i++){F t=i/F(n),q=r*(1.09f-.44f*t+.24f*expf(-10*t));rod(path(t),path((i+1.f)/n),q,M(.31,.249,.141,STEM)*R(.72,1.2),8,q*.902);}
 V p=path(1);if(supari)rod(path(.91),p,r*.78,M(.23,.307,.107,STEM));
 for(int j=0;j<9;j++){
  F s=r*R(.48,.791);ball(p+V{R(-r,r),R(-r,r),R(-r*2,0)},{s,s,s*1.48f},M(.33,.243,.047,LEAF),6);
 }
 int nf=supari?10:14;
 for(int i=0;i<nf;i++){
  V u=xy(a+i*2.4f),v=cross(Z,u);
  F z=i/F(nf),l=h*(supari?.213f:.358f)*R(.82,1.14);
  F curve=R(.43,.7),y=R(-.1,.1);
  auto pos=[&](F t){return p+l*(u*t*(1-.49f*powf(z,4))+Z*(t*(.35+z*.92)-t*t*(curve+.5-.41*z))+v*y*t*t);};
  M m=M(.144,.284,.06,LEAF)*R(.56,1.56);
  for(int j=0;j<9;j++)rod(pos(j/9.f),pos((j+1)/9.f),l*.009f*(1-j/10.f),m,3);
  int steps=supari?14:19;
  for(int s:{-1,1})for(int k=1;k<steps;k++){
   if(r01()<.056)continue;
   F t=(k+R(-.24,.24))/steps;
   V q=pos(t);F d=l*(.063+.116f*sinf(PI*sqrtf(t)))*R(.7,1.12);
   V tip=q+(u*R(.28,.94)+s*v*(.95-.31*t)-Z*R(.43,1.23))*d;
   V hm=mix(q,tip,.4)+Z*d*.158;
   V w=u*(l*.648f/steps);M g=m*R(.59,1.21);
   quad(q,q+w*.61,hm+w*.75,hm-w*.44,g);tri(hm+w*.75,tip,hm-w*.44,g);
  }
 }
 motion.push_back({first,(int)world.pt.size(),b,h,1});
}
void canopy(V p,F r,M m,bool close){
 int clusters=close?122:63;
 for(int j=0;j<clusters;j++){
  F a=R(0,TAU),t=sqrtf(r01());V q=p+xy(a)*r*t+Z*r*(.84-.72f*t*t+R(-.39,.26));
  F h=r*R(.106,.192);
  M col=m*R(.39,.94);
  ball(q,{h*.81f,h*.83f,h*.721f},col*.87,6);
  for(int k=0;k<(close?29:16);k++){
   V n=norm(V{R(-1,1),R(-1,1),R(-.75,1)});
   V v=q+n*h*R(.68,1.08);F size=h*R(.14,.343);
   V u=xy(R(0,TAU))*size,w=norm(cross(u,n))*size*.59;
   quad(v-u,v+w,v+u,v-w,col*R(.48,1.59));
  }
 }
}
void banyan(V b,F h,bool close){
 F r=h*.05;
 for(int i=0;i<(close?11:6);i++){
  V v=xy(i*2.394),mid=b+v*r*R(.15,.89)+Z*h*R(.132,.28),end=b+v*h*R(.11,.37)+Z*h*R(.47,.8);
  rod(b+v*r*R(1,2.2)-Z*.31,mid,r*.52,oak,7,r*.35);
  V q=mix(mid,end,.46)+v*.44;
  rod(mid,q,r*.35,oak,7,r*.19);rod(q,end,r*.19,ebony,6,r*.058);
  for(int k=0;k<(close?10:2);k++){V s=mix(q,end,r01());rod(s,s-Z*h*R(.1,.44)+v*.04,.02,ebony,3);}
 }
 canopy(b+Z*h*.645,h*.505,M(.092,.186,.035,LEAF)*R(.59,1.24),close);
}
void banana(V b,F h){int first=world.pt.size();
 rod(b,b+Z*h*.63,h*.056f,M(.29,.35,.113,STEM),6,h*.026f);
 for(int i=0;i<9;i++){
  V p=b+Z*h*.589f,u=xy(i*2.4),v=cross(Z,u);
  M m=M(.177,.435,.066,LEAF)*R(.45,1.18);
  F lift=R(.1,.84);
  auto f=[&](F t,int s){
    return p+h*(u*t*(.62-.32*lift)+v*s*.071*sqrtf(sinf(t*3.14f))+Z*(lift*t- .457f*t*t-.029f*abs(s)*t));};
  for(int j=0;j<13;j++)for(int s:{-1,1})if(r01()>.042)quad(f(j/13.f,0),f((j+.15f)/13.f,s),f((j+.94)/13.f,s),f((j+1)/13.f,0),m*((1.f+.14f*s)*R(.73,1.06)));
 }
 motion.push_back({first,(int)world.pt.size(),b,h,2});
}
void vegetation(){
 for(auto [x,y,h]:vector<V>{{-17,6,13},{-19,3.8,9},{-6,6.2,11},{-3.9,6.4,9},{-1,12,13},{2.1,19,12},{18.9,6.2,9},{24,5.8,14},{28,7,12},{-30,3,11},{-26,6,11},{33,6,16},{-20,16,13}})palm(at(x,y),h,R(0,TAU),R(0,1)>.67);
 for(auto [x,y,h]:vector<V>{{-24,6.25,10},{-4,14.6,8.8},{23,12,10.68},{32,5.2,7.5},{-33,15,9.5}})banyan(at(x,y),h,true);

 for(int j=0;j<29;j++){
  V p=at(R(-35,35),R(2.68,4.72));
  if((p.x>-4&&p.x<12)||abs(p.x+12)<1.82||p.x>20.6||abs(p.x+9.53)<3.14)continue;
  banana(p-Z*.1,R(1.48,3.35));
 }
 for(int i=0;i<1447;i++){
  F x=R(-36,36);V p=at(x,bank(x)+R(.02,3.36));
  if(abs(x+.8)<2.13||p.z<0||p.y>4.61)continue;
  M m=lime*R(.5,1.2);
  for(int j=0;j<6;j++){V a=p+xy(j*2.399f)*R(.018,.14);tri(a-X*.012,a+X*.021,a+xy(j*2.399f)*R(.02,.14)+Z*R(.083,.435),m);}
 }
}
void home(F x,F y,F s,F a,int tier,int k,bool key=false){
 V p{x,y,1.62},u=xy(a),v=cross(Z,u);
 auto P=[&](F l,F d,F h){return p+s*(u*l+v*d+Z*h);};
 auto B=[&](F l,F d,F h,V size,M m){box(P(l,d,h),size*s,m,a);};
 M wall=key?M(.041,.213,.409,WOOD):vector<M>{cream,brown,M(.43,.282,.122,WOOD),blue,steel,oak,M(.46,.573,.465)}[k%7];
 M roof=key?M(.185,.24,.287,METAL):vector<M>{steel,M(.338,.137,.077,METAL),M(.128,.19,.226,METAL),steel,M(.473,.199,.116,METAL)}[k%5]*R(.56,1.08);
 B(0,0,.24,{6.8,5.39,.5},M(.36,.267,.198,BRICK));
 for(int i=0;i<tier;i++){
  F h=.47+i*2.724;
  B(0,.44,h+1.31,{6.16,3.83,2.72},wall);
  if(key||y<14||y>19)for(int j=0;j<42;j++)B(-3.024+j*.148,-1.489,h+1.36,{.025,.036,2.66},wall*.82);
  B(0,0,h,{6.59,5.3,.123},cream);
  for(int j=-2;j<=2;j++)B(j*1.532,-2.39,h+1.338,{.09,.09,2.72},key?blue:oak);
  for(int j:{-1,1}){
    for(int n=0;n<=12;n++)B(j*(1+n*.16),-2.39,h+.39,{.042,.045,.76},key?milk:oak);
    B(j*2.014,-2.39,h+.78,{2.25,.095,.093},key?milk:oak);
    B(j*3.077,0,h+.74,{.06,4.96,.084},oak);
  }
  for(int j=-1;j<=1;j++){
   F delay=R(.23,1.28);if(key)delay=(i==0?.362f:.55f)+.07f*j;
   if(y>19)delay=(k==30?.052f:k==31?.203f:k==32?.52f:k==33?.32f:k==34?.533f:k==35?.676f:k==36?.784f:.44f)+i*.19f+(j==0?0:j==-1?.105f:.056f);
   F ww=j?1.04f:1.25f,hh=j?1.31f:2.22f,yy=j?1.465f:1.16f;
   M light=M(2.65,1.097,.248,GLOW,delay)*R(.26,1.18);
   B(j*1.99,-1.56,h+yy,{ww+.14f,.118,hh+.15f},ebony);
   B(j*1.99,-1.64,h+yy,{ww,.05,hh},light);
   for(int l=-2;l<3;l++)B(j*1.99+l*ww*.187,-1.684,h+yy,{.026,.042,hh},oak);
   B(j*1.99,-1.68,h+yy+.19,{ww,.055,.055},ebony);
   if(j&&(key||y<14||y>19))for(int l:{-1,1}){
    M panel=k%4==1?jade:k%4==2?M(.181,.341,.238,WOOD):k%4==3?M(.464,.232,.104,WOOD):blue;B(j*1.99+l*.802,-1.594,h+yy,{.409,.137,hh+.12f},panel*.58);
    for(int t=0;t<8;t++)B(j*1.99+l*.802,-1.676,h+yy-.49+t*.138,{.326,.05,.084},panel);
   }
   bulb(P(j*1.99,-1.944,h+yy),.21,(y>19?2.37f:.98f)*s,delay);
   if(j&&y>19){
    B(j*1.83,2.391,h+1.36,{1.35,.124,1.54},ebony);
    B(j*1.83,2.46,h+1.36,{1.18,.044,1.36},light*.6);
    for(int r=-2;r<=2;r++)B(j*1.83+r*.19,2.496,h+1.36,{.046,.04,1.38},oak);
    B(j*1.83,2.5,h+1.42,{1.18,.04,.053},oak);
   }
  }
  for(int j:{-1,1})for(int k:{-1,1}){
   B(j*3.102,.44+k*.93,h+1.37,{.08,.987,1.26},M(1.49,.485,.088,GLOW,R(.37,1.22)));
   for(int l=-2;l<3;l++)B(j*3.16,.44+k*.93+l*.192,h+1.37,{.045,.036,1.36},ebony);
   B(j*3.16,.44+k*.93,h+1.64,{.05,1.17,.076},ebony);
  }
 }
 F rh=.53f+2.72f*tier;
 // hip roof, folded seams, timber fascia
 for(int j:{-1,1}){
  V A=P(-3.61,2.98*j,rh),D=P(3.61,2.98*j,rh),U=P(-1.416,0,rh+1.56),T=P(1.416,0,rh+1.56);
  quad(A,D,T,U,roof);tri(P(j*1.416,0,rh+1.56),P(j*3.61,2.98,rh),P(j*3.61,-2.98,rh),roof*.89);
  rod(A,D,.064*s,cream,5);rod(A,U,.064*s,roof,5);rod(D,T,.064*s,roof,5);
  for(int k=-25;k<=25;k+=(key?1:2)){
   F xx=k*.141f;rod(P(xx,j*2.98,rh),P(xx,j*2.98*sat((abs(xx)-1.416)/2.194),rh+1.56*sat((3.61-abs(xx))/2.194)),s*.019,roof*R(.54,1.42),4);
  }
 }
 rod(P(-1.42,0,rh+1.56),P(1.42,0,rh+1.56),.108*s,roof);
 // Painted louvres, scalloped eaves and brackets. No random sequence is
 // consumed by the trim, so the placement of every field stays fixed.
 M trim=k%3==1?M(.049,.266,.244,WOOD):k%3?M(.48,.214,.071,WOOD):M(.121,.234,.32,WOOD);
 if(k==30||key)trim=M(.063,.327,.263,WOOD);
 if(y>18||key||x>20){
   for(int floor=0;floor<tier;floor++){
    F e=.48+2.724*floor;
    B(0,-2.69,e,{6.66,.111,.154},trim);
    B(0,-2.755,e+.061,{6.64,.031,.03},cream);
    B(0,-2.435,e+2.572,{6.31,.089,.17},trim*.64);
    for(int z:{-1,1}){
     B(z*.698,-1.69,e+1.169,{.087,.107,2.41},trim);
     B(z*.698,-1.69,e+2.297,{.133,.13,.117},gold);
     for(int t=0;t<12;t++)
      B(z*1.99,-1.708,e+.874f+t*.109f,{1.06,.015,.018},trim*.81);
    }
    for(int j=-2;j<=2;j++){
      F dx=j*1.532;
      B(dx,-2.404,e+.14,{.153,.144,.282},trim);
      for(int sg:{-1,1}){
        if(abs(j+sg*.406)>2.31)continue;
        V m=P(dx,-2.402,e+2.044),n=P(dx+sg*.423,-2.402,e+2.56);
        rod(m,n,.043*s,trim,5);rod(m+Z*.179*s,n,.018*s,cream,4);
      }
      B(dx,-2.412,e+2.479,{.183,.117,.161},trim);
      B(dx,-2.418,e+2.414,{.21,.154,.042},milk);
    }
   }
   B(0,-2.942,rh-.111,{7.26,.123,.237},trim);
   B(0,-3.017,rh-.192,{7.28,.03,.029},cream);
   for(int i=-19;i<=19;i++) {
    F dx=i*.184;
    tri(P(dx-.086,-3.017,rh-.181),P(dx,-3.017,rh-(i%3?.306:.369)),P(dx+.086,-3.017,rh-.181),i%3?trim:cream);
   }
   for(int i:{-1,1}){
    B(3.12*i,0,rh-.15,{.097,5.49,.201},trim);
    rod(P(3.264*i,-2.76,rh-.16),P(3.264*i,-2.76,.21),.046*s,roof);
   }
 }
 if(key||(k%3==0&&y<19))strand(P(-3.44,-3,rh),P(3.44,-3,rh),.55,.012,24,.049,.13);
 if(key){
  for(int k=0;k<5;k++) B(.0,-2.72-k*.218,.414-k*.091,{2.3,.265,.17},cream*.81);
  for(int j=0;j<4;j++) {
   F height=R(.76,1.26); M col=vector<M>{red,milk,jade,cream}[j];
   for(int n=0;n<21;n++){
    F x=-2.71+j*1.31+n*.04;
    auto r=[&](F a,F t){return P(a,-2.51f+.036*sinf(a*32)-.12*t*t,3.84-height*t+.033f*cosf(21*a)*t);};
    for(int t=0;t<10;t++)quad(r(x,t*.1),r(x+.04,t*.1),r(x+.04,(t+1)*.1),r(x,(t+1)*.1),t==8||(j==0&&n%8==1)?col*.414:col);
   }
  }
 }
}
void village(){
 home(-11.51,9.62,1.135,.047,2,3,true);
 home(-27,11,1.16,.075,1,1);home(-33,9,.81,-.28,1,3);home(-19.66,11.5,.952,-.12,1,4);
 home(28.61,10.26,1.09,-.23,2,0);home(34,14,.78,-.83,1,1);
 // The family veranda opens towards the pond. Houses rise around the back lane.
 home(-7.65,21.46,1.02,PI,1,30);
 home(-15.01,21.9,.926,PI+.074,2,31);
 home(-21.42,22.18,.781,PI-.15,1,32);
 home( .02,22.45,.93,PI-.112,2,33);
 home(7.45,22.51,.96,PI+.035,1,34);
 home(15.19,22.77,.978,PI-.215,2,36);
 home(23.84,22.69,1.14,PI+.16,1,35);
 home(31.94,22.74,1.02,PI-.097,2,32);
 home(30.9,32.78,1.04,.29,1,31);
 home(24.7,34.01,.92,-.11,1,33);
 home(8.64,34.65,.818,-.19,1,34);
 home(-31.2,21.68,1.02,PI+.14,1,34);
 for(int i=-3;i<=3;i++){
  V p=at(i*10,4.6); if(i==-1)continue;rod(p-Z*.04,p+Z*4.14,.068,oak);
  if(i<3&&i!=-2)strand(p+Z*4.11,at((i+1)*10,4.6)+Z*4.11,R(.45,1.024),.012,20,.046,.113);
  if(i%2==0){V q=p+Z*3.162;ball(q,{.112,.112,.178},M(6.25,2.44,.43,LAMP,.14),8);bulb(q,.14,1.42,.14);}
 }
}
