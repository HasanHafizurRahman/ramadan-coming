#pragma once
// Brass frames with two translucent faces, a narrow return, rolled edges and
// a cut star hung inside the horns. Local +x points to screen right.
void hilal(V top,V u,F r,F hang,F delay,int style=0){
 V v=cross(u,Z);
 F sweep=.36f+.031f*style, tmax=2.372f;
 V A=u*cosf(sweep)+Z*sinf(sweep),B=-u*sinf(sweep)+Z*cosf(sweep);
 // The second circle passes through both horns exactly.
 F off=.365f, radius=sqrtf(1+off*off+2*off*cosf(tmax));
 F cut=atan2f(sinf(tmax),cosf(tmax)+off);
 V C=top-Z*(hang+r);
 M frame(.427,.214,.047,BRASS), rope(.127,.067,.02,WOOD);
 M shade(style==1?.82f:1.f,.61,.18,HILAL,delay);
 M star(.91,.78,.39,STARLIGHT,delay);
 auto edge=[&](F s,F w){
   F a=tmax*s,b=cut*s;
   return C+r*(mix(-A*cosf(a)+B*sinf(a),A*(off-radius*cosf(b))+B*(radius*sinf(b)),w));
 };
 V mount=edge((PI*.5f+sweep)/tmax,0);
 rod(mount,top,.012+.009*r,frame,5);
 rod(top-Z*.036,top+Z*.028,.028,frame,5);
 V D=v*(.061*r);
 int N=r>.47?32:20;
 for(int j=0;j<N;j++){
  F a=2.f*j/N-1,b=2.f*(j+1)/N-1;
  V m=edge(a,0),n=edge(a,1),p=edge(b,1),q=edge(b,0);
  quad(m+D,n+D,p+D,q+D,shade);quad(m-D,q-D,p-D,n-D,shade);
  quad(m-D,m+D,q+D,q-D,frame);quad(n+D,n-D,p-D,p+D,frame);
  if(r>.355f){
   rod(m+D*1.12,q+D*1.12,.026*r,frame,4);rod(n+D*1.12,p+D*1.12,.022*r,frame,4);
  }
 }
 V ctr=C+r*(u*.306+Z*.197);
 rod(ctr+Z*r*.14,ctr+Z*r*1.02,.007,brass,3);
 rod(ctr+Z*r*1.02,top,.008,brass,3);
 int n=style==1?10:16;
 for(int i=0;i<n;i++){
   auto tip=[&](int k){return ctr+(u*sinf(k*TAU/n)+Z*cosf(k*TAU/n))*r*(k%2?.114:.269);};
   V a=tip(i),b=tip(i+1);tri(ctr+D,a,b,star);tri(ctr-D,b,a,star);
 }
 V foot=C-Z*r;
 if(r>.39){
   rod(foot+Z*.036,foot-Z*.142*r,.029,frame,5);
   V c=foot-Z*(r*.24);
   for(int i=0;i<5;i++){
    V a=c+xy(i*TAU/5)*.082*r,b=c+xy((i+1)*TAU/5)*.082*r;
    tri(a,b,c+Z*.12*r,frame);tri(b,a,c-Z*.151*r,star);
   }
   bulb(C-A*.58*r,.22,.728*r,delay);
 }
}
// Lanterns have a stepped foot, a gilt collar and an ogee hood. The filigree
// is geometry, so it also breaks the silhouette in the water reflection.
void fanus(V base,F s,F onset){
 auto L=[&](F z,F r,F h,M m){cyl(base+Z*(z*s),s*r,s*h,m,8,.393);};
 M patina(.105,.055,.018,BRASS), aged(.385,.174,.044,BRASS), fire(.92,.413,.115,WICK,onset);
 L(-.051,.169,.044,patina);L(-.012,.202,.041,aged);
 L(.018,.174,.038,patina);L(.048,.182,.016,gold);
 lathe(base,{{.056f*s,.139f*s},{.094f*s,.164f*s},{.324f*s,.164f*s},{.369f*s,.136f*s}},fire,8,.393);
 for(int i=0;i<8;i++){
   V u=xy(i*TAU/8+.393),v=cross(Z,u);
   V q=base+s*.165*u;
   rod(q+s*.044*Z,q+s*.375*Z,.0124*s,patina);
   if(s>.8)for(int k:{-1,1}){
      rod(q+s*.301*Z,q+s*(.364*Z+v*.057*k),.008*s,aged);
      rod(q+s*.125*Z,q+s*(.067*Z+v*.057*k),.007*s,aged);
   }
 }
 L(.343,.18,.019,gold);L(.359,.209,.023,patina);
 lathe(base,{{.375f*s,.216f*s},{.399f*s,.207f*s},{.439f*s,.147f*s},{.51f*s,.096f*s},{.534f*s,.071f*s}},aged,8,.393);
 L(.39,.213,.015,gold);L(.516,.092,.022,patina);L(.539,.05,.063,aged);
 rod(base+s*.56*Z,base+s*.656*Z,.048*s,gold,6,.003*s);
 bulb(base+s*.194*Z,.16,.88*s,onset);
}
// Every pendant has two finished sides, so it also works from the visitor orbit.
// A tin star is folded along the spines. The inner facets contain amber glass.
void tara(V top,V u,F r,F hang,F delay){
 V v=cross(u,Z),C=top-Z*(hang+r),depth=v*(.085*r);
 M rim(.364,.145,.028,BRASS),warm(.84,.39,.11,STARLIGHT,delay),lit(.98,.807,.25,STARLIGHT,delay);
 auto point=[&](int j){return C+(u*sinf(j*PI/5)+Z*cosf(j*PI/5))*r*(j%2?.455:1.);};
 rod(top,point(0),.017,rim,5);
 for(int j=0;j<10;j++){
  V a=point(j),b=point(j+1);
  quad(a-depth,b-depth,b+depth,a+depth,rim);
  for(int s:{-1,1}){
   V A=a+depth*s,B=b+depth*s,P=C+depth*(3.7*s);
   V D=mix(A,P,.096),E=mix(B,P,.096);
   quad(A,B,E,D,gold*.805);
   V K=mix(P,D,.215),L=mix(P,E,.215);
   quad(D,E,L,K,j%2==0?lit:warm);
   tri(P,K,L,brass);tri(P,mix(P,K,.705),mix(P,L,.705),lit);
   if(j%2==0)rod(K,D,r*.016,rim,4);
  }
 }
 rod(C-Z*.452*r,C-Z*.873*r,r*.033,brass,5);
 lathe(C,{{-1.132f*r,0},{-.943f*r,.081f*r},{-.857f*r,0}},warm,5);
 bulb(C,.193,.467*r,delay);
}
// Pierced brass, fluted enamel and six stained glass lancets. The lower and
// upper caps mirror the arches of the mosque, with a weighted drop below.
void misbah(V top,V u,F r,F hang,F delay){
 V C=top-Z*(hang+1.198*r);
 M aged(.186,.073,.023,BRASS),sea(.019,.182,.18,ENAMEL);
 M aqua(.075,.638,.731,STARLIGHT,delay),flame(.922,.372,.071,STARLIGHT,delay),lit(1,.725,.394,STARLIGHT,delay);
 F az=atan2f(u.y,u.x);
 rod(top,C+Z*r*1.08,.016,aged,5);
 auto seg=[&](F h,F w,F hh,F ww,M c){lathe(C,{{h*r,w*r},{hh*r,ww*r}},c,6,az);};
 seg(1.21,.028,1.023,.143,gold);seg(1.026,.149,.945,.148,aged);
 seg(.947,.139,.824,.342,sea);seg(.824,.342,.656,.69,sea*.87);
 seg(.656,.696,.59,.692,brass);seg(.59,.692,.554,.578,gold);
 seg(-.54,.594,-.608,.664,gold);seg(-.61,.664,-.676,.58,aged);
 seg(-.676,.58,-.812,.297,sea);seg(-.811,.297,-.916,.13,brass);
 seg(-.914,.13,-1.029,.101,aged);seg(-1.023,.105,-1.329,0,gold);
 for(int j=0;j<6;j++){
  V U=xy(az+j*PI/3),W=xy(az+(j+1)*PI/3);
  auto P=[&](F f,F h){return C+r*(mix(U,W,f)*.586+Z*h);};
  V a=P(0,-.557),b=P(1,-.557),c=P(1,.575),d=P(0,.575);
  rod(a,d,.047*r,aged,4);rod(C+r*(U*.684+Z*.662),C+r*(U*.145+Z*.953),.021*r,gold,4);
  V A=P(.086,-.349),B=P(.914,-.349),D=P(.086,.195),E=P(.914,.195),K=P(.5,.491),L=P(.5,-.486);
  quad(A,B,E,D,flame);tri(D,E,K,lit);tri(A,B,L,lit);
  quad(a,A,D,d,aged);quad(b,c,E,B,aged);
  quad(d,D,K,P(.5,.575),aqua);quad(c,P(.5,.575),K,E,aqua);
  quad(a,P(.5,-.557),L,A,sea);quad(b,B,L,P(.5,-.557),sea);
  for(V q:{E,D})rod(q,K,.034*r,brass,4);
  for(V q:{A,B})rod(q,L,.031*r,brass,4);
  if(r>.28){
   V bias=(U+W)*(.012*r);
   quad(P(.50,.192)+bias,P(.185,-.04)+bias,P(.5,-.277)+bias,P(.815,-.04)+bias,lit);
  }
 }
 bulb(C,.255,.785*r,delay);
}
void pendant(V top,V u,F r,F hang,F delay,int style){
 if(style==0)hilal(top,u,r,hang,delay,1);
 if(style==1)tara(top,u,1.03*r,hang,delay);
 if(style==2)misbah(top,u,.895*r,hang,delay);
}
void festoon(){
 // A brass lantern and a folded star flank the family crescent.
 // The eight houses along the pond each have one pendant at the eaves.
 for(int i:{-1,1}){
  V top=V{-7.65,24.3,4.88}+X*3.14*i;
  rod(top-Z*.79,top+Z*.34,.04,oak);rod(top+Z*.317,top-X*i*.81-Z*.057,.027,brass);
  pendant(top-X*i*.52-Z*.293,-X,.398,.126,.526+.082*i,i==1?1:2);
 }
 V a={-7.65,24.68,4.878};
 for(int i:{-1,1})rod(a+X*3.14*i+Z*.299,a+X*3.14*i+Z*.299-Y*.38,.026,brass);
 rod(a-X*3.14+Z*.299,a+X*3.14+Z*.299,.027,ebony);
 hilal(a+Z*.298,-X,.617,.096,.39);
 for(auto [x,y,s]:vector<V>{{-15.01,21.90,.926},{.02,22.45,.93},{-21.42,22.18,.781},{7.45,22.51,.96},{15.19,22.77,.978},{23.84,22.69,1.14},{31.94,22.74,1.02},{-31.2,21.68,1.02}}){
  F az=PI+(x< -30?.14f:x< -20?-.15f:x< -10?.074f:x<1?-.112f:x<10?.035f:x<20?-.215f:x<30?.16f:-.097f);
  V u=xy(az),v=cross(Z,u);
  F h=((x>-20&&x<1)||x>29||(x>10&&x<20))?5.97:3.25;
  V p=V{x,y,1.62}+s*(Z*h-v*3.06);
  F delay=.24+.015*abs(x+7.65);
  strand(p-u*3.38*s,p+u*3.38*s,.546*s,.012,20,.041,delay);
  int motif=x< -27?0:x< -19?2:x< -10?1:x<2?2:x<11?1:x<20?2:x<26?0:1;
  pendant(p-Z*.547*s,u,.559*s,.088,delay,motif);
 }
 for(int i=-2;i<=2;i++){
   F x=-10.2+i*5.1;
   V q={x,6.34,6.015};
   if(i==2)strand(q-X*20.4,q,.52,.022,49,.042,.52);
   if(abs(i)==2){
     rod(q-Z*4.37,q+Z*.19,.066,oak);
     rod(q-X*.044+Z*.031,q-Y*.57+Z*.031,.047,gold);
     rod(q-Z*.484,q-Y*.531,.025,brass);
     pendant(q-Y*.56,X,.586,.231,.381+.08*i,i<0?1:2);
   }
 }
 // Lights trace the seven arches. The centre has a larger pendant.
 for(int i=-3;i<=3;i++){
   V q={8+2.48f*i,6.61f,6.643f};
   rod(q+Y*.47,q,.027,brass);
   if(i==0)hilal(q,X,.593,.127,-1);
   else pendant(q,X,i%2?.346:.465,.145,-1,i%2?2:1);
 }
 for(int s:{-1,1}){
   V p={8+s*9.05f,6.94,8.46};
   rod(p-Y*.7,p-Y*1.025,.055,oak);hilal(p-Y*1.025,X,.59,.096,-1);
   V b={18.98,15.30,17.22},u=xy(s<0?1.98:-.96);
   rod(b+u*1.11,b+u*1.968,.042,brass);hilal(b+u*1.95,cross(Z,u),.86,.193,-1);
 }
 // A high light arch at the land end of the pier. Keep the boatman's
 // stepping area, camera, and the child's sight line clear.
 for(int s:{-1,1}){
  V q={-11.86f+s*1.36f,1.31,4.89};
  rod(q-Z*5.284,q+Z*.273,.059,oak);
  rod(q,q-X*(s*.58)-Z*.34,.031,brass);
  for(int j=0;j<4;j++)cyl(q-Z*(j*.049),.072,.027,gold,6);
  fanus(q+Z*.21,.826,.251);
 }
 V h={-11.86,1.31,4.924};
 rod(h-X*1.43,h+X*1.43,.061,oak);hilal(h,X,.662,.116,.275);
 for(int j=0;j<4;j++){
  V a=V{-30.59f+5.93f*j,2.99f,5.693f}+X*2.965-Z*.87;
  pendant(a,X,.492,.138,.64-j*.12,j==0?2:j==1?0:j==2?1:2);
 }
}
