#pragma once
// Root-locked blades and folded leaves. The fourth colour channel is the
// displacement weight, shared with the browser. Each plant is deterministic.
void tuft(V p,F h,int count,F hue,F seed){
 for(int j=0;j<count;j++){
   F k=seed+j*2.39996f;
   V u=xy(k),v=cross(Z,u);
   F a=.5+.5*sinf(59.26*k),reach=(.221+.443*a)*h;
   V base=p+u*.094*h-Z*.022,tip=base+u*reach+Z*h*(.927-.513*a+.111*sinf(5.45*k));
   V mid=mix(base,tip,.526)+Z*.157*h;
   V w=v*(.022+.027*a)*h;
   M c=M(.125f+.087f*a,.287f+.114f*a,.044,REED,.32f)*hue;
   c=c*(.675+.526*abs(cosf(2.89*k)));
   // Assign the same displacement to both sides of the centre seam.
   V normal=norm(Z-u*.84+v*.143);
   V l=base-w,r=base+w,ml=mid-w*.742,mr=mid+w*.742;
   world.add(l,r,mr,c*.739,normal,normal,normal);
   world.add(l,mr,ml,c*.739,normal,normal,normal);
   world.add(ml,mr,tip,c,normal,normal,normal);
 }
}
void iris(V p,F h,int seed){
 V c=p+Z*h;
 for(int j=0;j<7;j++){
   V u=xy(seed+j*2.4),v=cross(Z,u); F r=h*(.27+.14*sin(1.42*j+seed));
   V root=c+u*r*.37-Z*r*.28,bow=root+Z*r*.36+u*.47*r;
   V tip=root+u*r*1.07+Z*r*(.09+.23*cosf(seed+j*.87));
   rod(p,root,.012,lime,3,.005);
   for(int s:{-1,1}){
     V a=root+v*r*.37*s-u*r*.18+Z*r*.059;
     V b=root+u*r*.36+v*r*.379*s+Z*r*.237;
     V d=tip-u*r*.26+v*r*.197*s+Z*r*.176;
     M C=M(.078f,.289f,.049f,LEAF)*(.738+.247*s+.133*sinf(3.719*j));
     tri(root,a,b,C);tri(root,b,bow,C*.87);quad(bow,b,d,tip,C*1.079);
     tri(root,bow,root+u*r*.331+v*s*r*.034+Z*r*.197,lime*1.34);
   }
 }
}
void flower(V p,F h,int code,V pigment){
 V b=p+Z*h+xy(code)*.046;
 rod(p,b,.006,moss,3,.0022);
 M petal(pigment,PETAL,.512);
 F r=h*.118;
 for(int k=0;k<6;k++){
   V u=xy(code+k*TAU/6),w=cross(Z,u)*r*.403;
   V q=b+u*r+Z*r*(.456+.23*sinf(k*2.1+code));
   quad(b,mix(b,q,.68)-w,q,mix(b,q,.68)+w,petal*(.86+.19*cosf(2.17*k)));
 }
 tri(b+V{-.28f*r,0,.209f*r},b+V{.13f*r,-.37f*r,.22f*r},b+V{.18f*r,.31f*r,.24f*r},honey);
}
void flowerBed(V p,F length,int seed,int side){
 int n=int(27*length);
 for(int i=0;i<n;i++){
   F x=p.x+length*hash01(i*3+seed),z=hash01(i+seed*14);
   F d=hash01(seed*53+7*i);
   F y=p.y+side*(d*.748f+.214f*sinf(x*.417));
   V a=at(x,y); F h=(.115f+.36f*z)*(.618f+d*.41f);
   tuft(a,h,5,.62+.62*noise(x*.81,y*1.267),i+.58*seed);
   if(i%13==2)flower(a,h+.128,i,i%2?V{1,.61,.112}:V{.969,.794,.488});
   if(i%77==9)iris(a,.217+z*.34,i);
 }
}
void shapla(V p,F r,int num){
 M pad(.062,.241,.095,LEAF),base(.024,.137,.072,LEAF);
 F phi=num*2.41;
 auto L=[&](F a,F f){return p+xy(a+phi)*f*r*(1+.056*cosf(a*6))+Z*r*f*(.093+.048*sin(3.6*a+num)+.018*sinf(13*a));};
 for(int k=0;k<21;k++){
   F a=.28f*k,b=.28f*(k+1);
   V ll=L(a,1),rr=L(b,1);
   tri(p,ll,rr,pad*(.74+.26*hash01(num*471+k)));
   quad(ll-Z*.017,ll,rr,rr-Z*.017,base);
   if(k%2==0)tri(p+Z*.002,L(a,.915)+Z*.002,L(a+.019,.915)+Z*.002,lime*1.27);
 }
 if(num%3!=1)return;
 V stem=p+Z*.128;
 rod(p-Z*.088,stem,.0174,lime,5,.012);
 for(int i=0;i<23;i++){
   F a=i*2.39994f+phi;
   V u=xy(a),v=cross(Z,u);
   F t=i/22.f,s=r*.786;V q=stem-Z*.031;
   V tip=stem+s*((1.03-.732*t)*u+Z*(.24+.638*t+.093*sin(i*5.9)));
   V b=mix(q,tip,.48)-Z*.014+u*.034;
   V m=v*s*(.225-.095*t);
   V mid=mix(q,tip,.461)+Z*.015;
   M tint(mix(V{1.04,.72,.701},num%2?V{1,.39,.42}:V{.962,.888,.699},.25+.67*t),PETAL,.46);
   tri(q,b-m,mid,tint*.76);tri(q,mid,b+m,tint*.907);
   tri(mid,b-m,tip,tint*1.22);tri(mid,tip,b+m,tint);
 }
 for(int j=0;j<10;j++)rod(stem,stem+Z*(.07+.018*cos(j))+xy(j*2.41)*r*.139,.007,honey,3,.012);
}
void bankLife(){
 for(int i=0;i<3200;i++){
  F x=lerp(-35.7,35.7,hash01(157*i+8)),d=hash01(977*i+3);
  F y=bank(x)+d*3.28-.117;
  V b=at(x,y);
  if(abs(x+1.15)<2.49||abs(x+11.86)<1.575||b.z<-.024||y>4.39||(x>18.95&&y>2.41))continue;
  F h=.086+.56*sq(hash01(181*i+17));
  F k=noise(x*.983,y*.71);
  tuft(b,h*(.55+.93*k),4,.519+.538*k,i*1.715);
  if(i%39==3)iris(b,.28+.59*k,i);
  if(i%27==2)flower(b,.263+.332*k,i,i%2?V{.981,.49,.043}:V{.966,.775,.569});
 }
 for(int i=0;i<178;i++){
  F x=lerp(-34.9,34.7,hash01(185*i+6)),d=hash01(159*i+315);
  if(abs(x+1.18)<2.8||abs(x+11.86)<1.45)continue;
  V o=at(x,bank(x)+.723+d*1.51);
  if(x>18.9&&o.y>2.35)continue;
  V p=o+Z*(.443+.743*d)+X*d*.224;
  rod(o,p,.0097,moss);rod(p,p+Z*.243+X*.116,.037,cream*.739,5,.003);
 }
 flowerBed({6,30.06,0},18.9,821,1);
 flowerBed({8,27.19,0},13,276,-1);
 flowerBed({-16.55,24.45,0},5.48,94,1);
 flowerBed({-4.94,24.66,0},7.95,826,1);
 for(int j=0;j<34;j++){
  V p=at(8.11+j*.55,25.355+.32*sin(j*1.47));
  iris(p,.325+.379*hash01(j+134),j*7);
 }
 for(int j=0;j<41;j++){
  V b{-6.3f+9.31f*cosf(2.397*j),30.65f+5.08f*sinf(2.397*j),.024};
  if(abs(b.x+7.64)<3.01&&b.y<30.65)continue;
  shapla(b,.178+.091*hash01(j+822),j+58);
 }
 for(V p:vector<V>{{-10.13,31.89,.037},{-9.6,31.95,.036},{-9.38,31.72,.034},{-5.1,32.2,.037},{-4.863,31.86,.038},{-4.39,32.28,.029},{-3.78,30.37,.033},{-4.29,30.15,.028},{-4.04,30.56,.031},{-8.38,29.38,.032},{-7.91,29.23,.036},{-8.13,29.44,.031}}){
   shapla(p,.189+.057*sinf(p.x*3.169),int(abs(p.y*33)+abs(p.x*114)));
 }
}
