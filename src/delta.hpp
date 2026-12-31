#pragma once
#include "mini.hpp"
M cane{.54,.353,.125,STEM},tin{.39,.48,.51,METAL},clay{.536,.17,.065,BRICK},pitch{.031,.044,.043,METAL},aqua{.032,.47,.435,ENAMEL};
void hoop(V p,F rad,F rr,M m,int n=18,V a=X,V b=Y){
 auto loop=[&](int k){F t=TAU*k/n;return p+(a*cosf(t)+b*sinf(t))*rad;};
 for(int k=0;k<n;k++)rod(loop(k),loop(k+1),rr,m,4);
}
void grass(V p,F sz,int leaves=8){
 M m=lime*R(.56,1.22);
 for(int i=0;i<leaves;i++){V u=xy(i*2.39),v=cross(Z,u);V b=p+u*sz*.08,q=b+sz*(Z*R(.36,1)+u*R(.16,.65));
 tri(b-v*.031*sz,b+v*.042*sz,q,m*R(.66,1.36));}
}
void fence(V a,V b,F h,bool slats=false){
 int n=ceil((a-b).len2()>.99?sqrtf((a-b).len2())/1.37:1);
 for(int i=0;i<=n;i++){
  V q=mix(a,b,i/F(n));rod(q,q+Z*h*R(.97,1.08),.054,cane,5);
  for(float s:{.29f,.83f})cyl(q+Z*s*h,.073,.067,ebony,6);
 }
 for(float s:{.29f,.83f})rod(a+Z*h*s,b+Z*h*s,.042,cane,5);
 if(slats)for(int i=0;i<n*8;i++){
  V p=mix(a,b,(i+.37f)/(n*8));rod(p,p+Z*h*R(.76,1.08)+X*R(-.06,.06),.041,cane*R(.55,1.27),4);
 }
}
void villagePond(){
 // Shapla, heart-shaped taro, and a bright catch of water under each little leaf.
 for(int k=0;k<212;k++){
  F a=R(0,TAU),r=R(.61,.878);V p=V{-6.3,30.65,.034}+V{10.4f*cosf(a),5.91f*sinf(a),0}*r;
  if(p.y<27.5&&abs(p.x+7.65)<3)continue;
  F d=R(.083,.29);M m=moss*R(.66,1.48);
  for(int i=0;i<11;i++)tri(p,p+xy(a+i*.535)*d+Z*.017,p+xy(a+(i+1)*.535)*d+Z*.017,m);
  if(k%6==0){
   cyl(p,.054,.155,honey,6);
   for(int j=0;j<14;j++){
    V u=xy(j*2.4),v=cross(Z,u),q=p+u*.081+Z*.119,r=p+u*R(.074,.17)+Z*R(.18,.26);
    M c=(j%3==1?M(.98,.29,.422):milk);quad(p+Z*.064,q-v*.045,r,q+v*.045,c);
   }
  }
 }
 for(int i=0;i<612;i++){
  F a=R(0,TAU);V p=at(-6.3+10.4*cosf(a)*R(.87,1.017),30.65+5.91*sinf(a)*R(.87,1.016));
  if(p.y<27.8&&abs(p.x+7.65)<3.65)continue;
  if(p.z<-.07)continue;
  if(i%7)grass(p,R(.31,1.1));
  else for(int j=0;j<4;j++){
   V u=xy(2.4*j),v=cross(Z,u);V q=p+Z*R(.4,.84)+u*.28;
   rod(p,q,.018,lime,3);M c=lime*R(.49,1.22);for(int s:{-1,1}){quad(q-u*.15,q+v*s*.19,q+u*.173+v*s*.117,q+u*.36-Z*.13,c);}
  }
 }
 for(int j=0;j<8;j++){
   V p{3.95f-j*.325f,30.6f,1.516f-j*.216f};
   box(p,{.53,2.04,.25},M(.383,.298,.187,STONE)*(.78+.24*hash01(j+3)));
   box(p-X*.207+Z*.111,{.122,2.054,.039},M(.364,.24,.132,STONE));
   if(j<7)box(p-Z*p.z*.5,{.384,1.975,p.z},brown*.58);
 }
 for(float x:{1.09f,3.51f})for(float y:{29.48f,31.73f})rod({x,y,-.5f},{x,y,.95f+(x-1)*.62f},.074,cane);
 fence({-16.7,26.88,1.6},{-21.9,26.88,1.6},1.03,true);
 fence({-15.8,35.22,1.6},{-11.37,37.16,1.6},.91);
 fence({5.05,29.75,1.6},{5.25,37,1.6},.95,true);
 for(auto [x,y,h]:vector<V>{{-17.75,25.48,11.4},{-18.5,33,14},{-14.9,35,9},{-3.9,25.4,10.7},{3.73,26.11,9.4},{4.4,33.48,11.7},{5.9,34.54,14},{20.91,25.74,11.24},{24.3,27,9},{34.27,28.1,13.7},{29.12,16.27,11},{-34.1,26.5,14},{-24.8,23.5,10},{-24.18,17.2,12},{-7,15,13},{-11.6,17.08,10.7}})palm(at(x,y),h,R(0,TAU),x>-5||x<-23);
 for(auto [x,y,h]:vector<V>{{-2,18,8.2},{32,17,9.4},{-29,16,10},{-22,15,7.4},{-18.61,30.65,8.95},{33.26,28.76,6.04},{34,35,6.3},{6.53,27.1,7}})banyan(at(x,y),h,false);
 for(auto [x,y,h]:vector<V>{{-10.9,24.43,4.24},{-12.6,25.1,3.7},{-2.86,25.3,3.6},{-16.66,34.69,3.7},{-3.4,36.94,3.3},{-2.1,36.3,4.15},{2.9,34.32,4.7},{6.41,28.6,3.2},{-17.8,26.3,3.8},{-33,25.2,4.27},{-32,35.42,3.19},{29,25.4,4},{11.8,25.56,3.78},{-21.82,36.74,3.68}})banana(at(x,y),h);
}
void harvest(){
 // Slightly undulating flooded bunds. Tips of the 3D stalks follow a propagating gust.
 for(int j=0;j<2;j++)for(int k=0;k<2;k++){
  V p{j?-21.96f:-31.145f,k?34.63f:28.64f,1.645};F w=j?5.49:7.8;
  box(p,{w,5.43,.093},M(.092,.18,.061,EARTH));
  for(int s:{-1,1})box(p+Y*s*2.76,{w,.22,.24},M(.32,.24,.085,EARTH));
  for(int r=0;r<int(4.9*w);r++)for(int t=0;t<24;t++){
   V v=p+X*(-w/2+.206*r+R(.001,.14))+Y*(-2.48+.209*t+R(-.05,.05))+Z*.03;
   F h=R(.55,.834)+.2*noise(v.x,v.y);M c=j==k?M(.57,.422,.055,LEAF):M(.165,.38,.036,LEAF);
   c=c*R(.51,1.29);
   for(int l=0;l<6;l++){
    V u=xy(l*2.4),b=cross(Z,u)*.028;
    V tip=v+u*R(.04,.29)+Z*h*R(.68,1.03);
    V mid=mix(v,tip,.54)+Z*.147;
    quad(v-b,v+b,mid+b,mid-b,c*.71);tri(mid-b,mid+b,tip,c);
    if(j==k&&l==1)tri(tip,tip+u*.189-Z*.09,tip+Z*.066,honey);
   }
  }
 }
 for(int i=0;i<94;i++){
  V p=at(-26.12+R(-1.43,1.43),R(23.26,37.5));if(p.z>0)grass(p,.76);
 }
 // A bamboo crossing.
 for(int k=0;k<28;k++){
  F x=-28.+.15*k;
  rod({x,30.98,1.77},{x,32.39,1.77},.089,cane*R(.65,1.08),6);
 }
 for(F y:{31.04f,32.36f}){
  for(F x:{-27.93f,-26.15f,-24.1f})rod({x,y,-.06},{x,y,2.79},.068,cane);
  rod({-27.98,y,2.67},{-24.08,y,2.67},.061,cane);
 }
 for(F x:{-28.f,-24.f}){
  V p{x,24.8,1.64};
  lathe(p,{{0,1.26},{.32,1.34},{1.5,1.15},{2.7,.24},{2.81,.03}},M(.594,.386,.092,WOOD),24);
  for(int i=0;i<133;i++){
   V u=xy(2.4*i);F z=R(.11,1.53);rod(p+u*(1.412-z*.14)+Z*z,p+u*R(.02,.333)+Z*2.68,.024,cane*R(.57,1.28));
  }
  rod(p,p+Z*3.08,.054,oak);
 }
 for(int j=0;j<3;j++)for(int k=0;k<7;k++){
  V v=at(6.14+j*1.15,26.49+k*.398);grass(v,.62,14);ball(v+Z*.19,{.147,.147,.14},j%2?lime:clay,7);
 }
 fence({3.75,29.21,1.64},{8.9,29.21,1.64},.73);
}
void cup(V p,M m=tin){
 Sculpt b(p);
 b.vessel(O,{{0,.058},{.012,.065},{.156,.08},{.181,.083},{.191,.083},{.192,.075},{.187,.073},{.14,.071}},m,26);
 b.vessel(O,{{.144,.072},{.142,.069},{.139,0}},M(.032,.076,.087,JUICE),22);
 b.vessel(O,{{.183,.084},{.19,.084},{.193,.08},{.192,.074}},M(.574,.487,.319,BRASS),26);
 b.vessel(O,{{.012,.065},{.018,.066}},m*.67,24);
}
// A grain is an individual pointed kernel with an independently rotated long axis.
void kernel(V p,int seed,F scale,M c){
 F a=hash01(217+seed*17)*TAU;
 V x=xy(a)*(.027*scale),y=cross(Z,xy(a))*(.009*scale),z=Z*.009*scale;
 V poles[]={p+x,p-x},r[]={p+y,p+z,p-y,p-z};
 for(int i=0;i<4;i++){
  tri(poles[0],r[i],r[(i+1)%4],c);tri(poles[1],r[(i+1)%4],r[i],c);
 }
}
#include "sehri.hpp"
void tiffin(V p){
 Sculpt(p).vessel(O,{{0,.193},{.096,.239},{.38,.209},{.42,.127},{.594,.115},{.625,.168},{.63,.138},{.596,.093}},M(.256,.3,.269,ENAMEL),32);
 for(F z:{.068f,.123f,.142f,.329f,.342f})table::band(p+Z*z,z<.15?.238f:.217f,.006,table::copper,34);
 table::band(p+Z*.625,.158,.009,table::silver,32);
 Sculpt b(p);
 b.strand({{{.183,0,.396},.022},{{.283,0,.43},.027},{{.359,0,.414},.023},
            {{.382,0,.347},.019},{{.357,0,.226},.019},{{.218,0,.136},.024}},table::silver,10);
 b.strand({{{-.093,0,.57},.057},{{-.166,0,.588},.044},{{-.223,0,.643},.021}},table::silver,10);
 for(int i=0;i<24;i++){
   V a=xy(i*TAU/24),d=xy((i+.5)*TAU/24),c=xy((i+1)*TAU/24);
   b.seam(a*.235+Z*.15,d*.221+Z*.31,.004,table::copper);
   b.seam(d*.221+Z*.31,c*.235+Z*.15,.004,table::copper);
 }
}
void runner(V p,F w,F d){
 box(p,{w,d,.045},M(.167,.012,.018,MAT));
 for(int s:{-1,1}){
  for(int i=0;i<4;i++){
   box(p+X*s*(w*.5-.07-.071*i)+Z*.024,{i==2?.06f:.018f,d,.005},i==2?jade:rice);
   box(p+Y*s*(d*.5-.07-.071*i)+Z*.026,{w,i==2?.06f:.018f,.005},i==2?jade:rice);
  }
  for(F x=-w*.5+.29;x<w*.5-.22;x+=.167){
   box(p+X*x+Y*s*(d*.5-.235)+Z*.035,{.069,.069,.005},rice,.785);
  }
 }
 for(F x=-w*.5+.33;x<w*.5-.3;x+=.253)for(F y=-d*.5+.34;y<d*.5-.3;y+=.266)
  box(p+X*x+Y*y+Z*.024,{.031,.031,.004},rice*.74,.785);
}
void courtyard(){
 V base{-7.65,25.43,1.95};V q=base+Z*.066;
 for(int j=0;j<24;j++)box(base+X*(j-11.5)*.231,{.227,3.66,.102},oak*R(.58,1.46));
 for(int j:{-1,1}){
  for(int i=0;i<3;i++){
   V p=base+X*j*2.524+Y*(i*1.51-1.37);rod(p-Z*2.53,p+Z*.638,.076,oak);
  }
  fence(base+X*j*2.53-Y*1.28,base+X*j*2.53+Y*1.61,.64);
 }
 // Mortised cheek boards run underneath every step, down to the pond.
 for(int sign:{-1,1}){
   V p=base+X*(1.39+.516*sign)+Y*1.736-Z*.052;
   V side=Y*1.654-Z*1.929;
   box3(p+side*.5,X*.117,side,norm(cross(X,side))*.174,oak*.616);
   V end=p+side*.83;
   rod(end-Z*.916,end+Z*.148,.059,ebony,6);
   for(int j=0;j<3;j++)cyl(end-Z*(.046*j),.068,.023,cane*.61,7);
 }
 for(int j=0;j<6;j++){
   V p=base+X*1.39+Y*(1.98+.25*j)-Z*(.173+.291*j);
   M board=oak*R(.66,1.11);
   box(p,{1.31,.291,.134},board);
   rod(p+Y*.132+Z*.046-X*.658,p+Y*.132+Z*.046+X*.658,.024,board*.847,6);
   for(int i:{-1,1})cyl(p+X*(i*.521)+Z*.067,.021,.003,pitch,6);
 }
 // A fascia and pegs at the sawn ends of the deck.
 box(base+Y*1.78-Z*.101,{5.58,.099,.148},ebony);
 for(int i=0;i<24;i++)cyl(base+X*(i-11.5)*.231+Y*1.72+Z*.051,.012,.004,pitch,5);
 for(int i:{-1,1})lantern(q+X*i*2.24+Y*1.386,.66,i>0?.46:.34);
 V u=base+X*3.14-Y*1.13,v=base-X*3.14-Y*1.13;
 for(V b:{u,v})rod(b-Z*.7,b+Z*2.98,.049,oak);
 strand(u+Z*2.93,v+Z*2.93,.612,.012,16,.063,.39);
 // A kitchen on the sheltered edge. Dentil shelf, firewood, glowing coals and steaming pot.
 V a=q+X*1.98-Y*.54;V stove=a;
 for(int i=0;i<7;i++)rod(a-X*.19+Y*(.19+i*.046)+Z*.062,a+X*.38+Y*(.38+i*.041)+Z*.062,.047,oak*R(.58,1.52));
 Sculpt(a).vessel(O,{{0,.364},{.11,.357},{.3,.297},{.317,.21},{.146,.19}},M(.36,.098,.029,EARTHWARE),32);
 oven(a,.284,.302);
 bulb(a+Y*.19+Z*.406,.22,1.61,.268);
 Sculpt(a).vessel(O,{{.375,.122},{.426,.326},{.537,.369},{.712,.299},{.744,.276},{.81,.336},{.851,.336},{.843,.298},{.766,.26}},M(.059,.058,.057,IRON),40);
 for(F h:{.535f,.81f,.85f})table::band(a+Z*h,h<.6?.367:.334,.01,table::silver,40);
 for(int i:{-1,1})hoop(a+X*.343*i+Z*.714,.086,.013,tin,17,X,Z);
 for(int k=0;k<19;k++){
  V u=xy(k*TAU/19);
  rod(a+u*.347+Z*.008,a+u*.299+Z*.265,.018,clay*R(.59,1.09));
 }
 lathe(a,{{.778,.001},{.804,.275},{.825,.268},{.849,.184},{.868,.023},{.868,0}},milk*.87,38);
 for(int i=0;i<6;i++)hoop(a+Z*(.67f+i*.006f),.319f-.0021f*i,.0029f,i%3==0?tin:steel,36);
 for(int k=0;k<11;k++){
  V u=xy(k*TAU/11);
  rod(a+u*.19+Z*.305,a+u*.264+Z*(.435+.053*sinf(4.43*k)),.054,M(.904,.149,.038,EMBERS),6,.007);
 }
 for(int i=0;i<322;i++){
  F d=R(.02,.26);M c=milk*R(.61,1.23);
  for(int m:{0,1}){int i0=i+652*m;
    F r=.261*sqrtf(hash01(6052+i0*19));
    V g=a+xy(2.4*i0)*r+Z*(.878-.75*r*r+.018*hash01(i0+713));
    kernel(g,i0,.42+.27*hash01(45+i0),M(c.color*.79,BHAAT));
  }
 }
 tiffin(q+X*1.8+Y*.63);cup(q+X*1.39+Y*.61);
 V jar=base-X*1.94-Y*.72+Z*.052;
 Sculpt jug(jar);
 jug.vessel(O,{{0,.181},{.053,.211},{.217,.301},{.33,.306},{.474,.266},
  {.567,.18},{.65,.119},{.729,.113},{.763,.148},{.79,.151},{.797,.132},{.71,.093},{.604,.07},{.59,0}},
  M(.409,.109,.036,EARTHWARE),30);
 jug.vessel(O,{{.34,.306},{.352,.305},{.369,.303}},M(.678,.337,.091,EARTHWARE),30);
 jug.vessel(O,{{.383,.3},{.394,.298}},M(.707,.419,.182,EARTHWARE),30);
 // White slip vines and an indigo scallop band, wrapped onto the swelling clay.
 M slip(.728,.548,.292,EARTHWARE),indigo(.029,.091,.093,EARTHWARE);
 for(int j=0;j<20;j++){
   auto dot=[&](F a,F z){return jar+xy(TAU*(j+a)/20)*(.3095f+.046f*(z-.33f))+Z*z;};
   for(int k=0;k<2;k++){
     F x=.5f*k;
     V b=dot(x,.269),l=dot(x+.25,.298),r=dot(x+.5,.269);
     quad(b,l,r,dot(x+.25,.243),k?indigo:slip);
     tri(l,dot(x+.12,.317),dot(x+.37,.317),slip);
   }
 }
 for(F z:{.225f,.329f,.699f,.731f})table::band(jar+Z*z,z>.41?.116f:z<.3?.301f:.306f,.006,z>.72?slip:indigo,32,4);
 table::band(jar+Z*.069,.224,.015,table::husk,32,5);
 // The yellow child sits between the adults. The low wooden board carries the family meal.
 tag(75);runner(q,3.16,2.16);
 for(int m=-2;m<=2;m++)box(q+Z*.097+Y*.144*m,{1.32,.141,.079},oak*(.755+.06*m));
 for(int sign:{-1,1})for(int e:{-1,1}){
  cyl(q+V{sign*.622f,e*.329f,.1359f},.012,.002,tin,6);
 }
 for(float y:{-.49f,.48f})for(float x:{-.64f,.64f})box(q+V{x,y*.6f,.056},{.067,.067,.112},ebony);
 dawn::spread(q+Z*.138);
 // Advance by the draw count of the earlier set so the rest of the island stays put.
 seq+=2*57*3+57*2;
 tag(76);figure(q+V{.963,.03,.03},1.03,PI,0,5);
 joint(15);cup({-7.077,25.718,2.154},aqua);joint(0);
 tag(77);figure(q+V{-.963,-.011,.03},.936,0,1,2);
 tag(78);figure(q+V{.021,-.635,.03},.663,1.42,4,2);
 tag(79); // Quiet tilawat on this same landing after sunrise.
 V pos=q+V{.34,-.32,.031};tag(178);figure(pos,.94,1.81,1,2);tag(179);figure(pos-X*.68,.64,1.28,4,2);tag(79);
 V b=pos-X*.276+Y*.592;
 for(int s:{-1,1}){
  box3(b+Z*.214,X*s*.51+Z*.415,Y*.39,Z*.048,oak);
  for(int k=0;k<5;k++){
   V a=b+Z*(.228+.018*k);box3(a+X*s*.174+Z*.103,X*s*.348+Z*.206,Y*.53,Z*.019,k?milk:jade);
  }
 }
 // Nested frames on the pages. No invented writing.
 for(float s:{-1.f,1.f}){
   auto page=[&](F x,F y){return b+X*(s*x)+Y*y+Z*(.341f+.592f*x);};
   for(int j=0;j<4;j++)for(float e:{-1.f,1.f}){
     F x=j%2?.293:.06,y=e*(j>1?.179:.218);
     V c=page(x,y)+Z*.003;
     for(int n=0;n<8;n++){
       auto leaf=[&](F t,F r){return c+(X*s*cosf(t)+Y*sinf(t)+Z*.592*cosf(t))*r;};
       F w=n*TAU/8;
       quad(c,leaf(w-.28,.009),leaf(w,.024),leaf(w+.28,.009),n%2?jade:gold);
     }
   }
   for(int y=-8;y<=8;y++)for(F x:{.037f,.317f}){
     auto a=page(x,.024*y)+Z*.003;
     tri(a-X*.003,a+X*.003,a+Y*.011,y%2?brass:jade);
   }
   for(float inset:{.017f,.029f}){
     F y=.257f-inset,r=.344f-inset;
     rod(page(inset,-y),page(inset,y),.0026,jade);
     rod(page(r,-y),page(r,y),.0026,jade);
     for(float c:{-y,y})rod(page(inset,c),page(r,c),.0026,jade);
   }
 }
 tag(0);bulb(base+Z*1.89,.21,3.42,.28);
 // Bent earthen lane and the two flooded rice plots.
 for(int i=0;i<80;i++){
  F x=4.602+.391*i,y=28.63+.261*sinf(.41*x);
  box({x,y,1.639},{.43,2.36,.068},M(.46,.314,.173,STONE),.058*cosf(.41*x));
 }
 // Small flecks of gravel and shed leaves. Keep the planting seed untouched.
 for(int i=0;i<520;i++){
  F x=8.f+12.f*hash01(71*i),y=28.63f+.261f*sinf(.41f*x)+(i%2?1:-1)*1.31f*sqrtf(hash01(7*i+11));
  V p{x,y,abs(y-28.63f-.261f*sinf(.41f*x))>1.19f?1.633f:1.675f};
  F a=hash01(41*i)*TAU;
  if(i%9==0){
   V u=xy(a)*.071,v=xy(a+PI/2)*.026;
   tri(p+u,p+v+Z*.007,p-u,M(.166,.156,.029,EARTH));
   tri(p-u,p-v+Z*.011,p+u,M(.291,.21,.061,EARTH));
  }else ball(p,{.021,.014,.008},oak*(.47f+hash01(i+46)),4);
 }
 for(int j=0;j<29;j++){
  F x=12.28+.797*j;grass(at(x,30.08+sin(x)*.091),R(.26,.54),6);
 }
 for(int j=0;j<380;j++){
  F x=R(6,34),y=j%2?R(30.18,31.49):R(25.9,26.82);
  grass(at(x,y),R(.155,.62),6);
 }
 for(int j=0;j<5;j++) {
  V p={11.33f+5.65f*j,26.53f,1.63f};rod(p,p+Z*3.31,.07,cane);
  if(j<4){
   V A=p+Z*3.23;
   auto wire=[&](F t){return A+X*(5.65*t)-Z*(2.28*t*(1-t));};
   strand(A,A+X*5.65,.57,.016,13,.052,.695);
   pendant(wire(.5),-X,.303,.126,.66+.022*j,(j+1)%3);
   // Hemmed bunting shares the catenary of the lamp cord along the lane.
   for(int i=1;i<12;i++){
    if(i==5||i==6||i==7)continue;
    F t=(i+.5f)/13;
    V a=wire(t-.027f),b=wire(t+.027f),c=wire(t)-Z*(.206f+.036f*cosf(i*2.3f))+Y*.067;
    M cloth=(i+j)%2?M(.015,.199,.175,CANVAS):M(.481,.068,.031,CANVAS);
    tri(a,b,c,cloth);tri(c,b,a,cloth);
    rod(a,c,.006,table::copper,4);rod(b,c,.006,table::copper,4);
    V u=mix(mix(a,b,.5),c,.371);
    box(u,{.041,.026,.044},table::copper);
   }
  }
  lantern(p,2.49,.59-.072*j,false);
 }
}
#include "life.hpp"
void delta(){tag(0);villagePond();harvest();courtyard();daily();welcome();tag(0);}
