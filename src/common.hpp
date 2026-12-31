// Coordinates in metres. East is +X, into the village is +Y, Z is up.
#pragma once
#include "rtcore.h"
#include <bits/stdc++.h>
#include <omp.h>
using namespace std;
constexpr float PI=3.14159265359f,TAU=PI*2;
using u32=unsigned; using F=float;
inline F sq(F a){return a*a;}
inline F sat(F x){return max(0.f,min(x,1.f));}
inline F sm(F a,F b,F t){t=sat((t-a)/(b-a));return t*t*(3-2*t);}
inline F lerp(F a,F b,F f){return a+(b-a)*f;}
struct V{
 F x=0,y=0,z=0;
 V operator-()const{return {-x,-y,-z};}
 V operator+(V a)const{return{x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return{x-a.x,y-a.y,z-a.z};}
 V operator*(V a)const{return{x*a.x,y*a.y,z*a.z};}
 V operator*(F s)const{return{x*s,y*s,z*s};}
 V operator/(F s)const{return (*this)*(1/s);}
 V &operator+=(V a){return *this=*this+a;}
 F len2()const{return x*x+y*y+z*z;}
};
constexpr V X{1,0,0},Y{0,1,0},Z{0,0,1},white{1,1,1},O{};
V operator*(F f,V v){return v*f;}
V mix(V a,V b,F f){return a+(b-a)*f;}
F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
V norm(V a){return a/sqrtf(a.len2()+1e-21f);}
V xy(F a){return {cosf(a),sinf(a),0};}
V rot(V a,F r){return {a.x*cosf(r)-a.y*sinf(r),a.y*cosf(r)+a.x*sinf(r),a.z};}
V refl(V d,V n){return d-2*dot(d,n)*n;}
u32 hash32(u32 n){n^=n>>16;n*=0x7feb352d;n^=n>>15;n*=0x846ca68b;n^=n>>16;return n;}
F hash01(u32 n){return (hash32(n)>>8)*5.96046448e-8f;}
u32 seq=197741;
F r01(){return hash01(seq++);}
F R(F a,F b){return lerp(a,b,r01());}
F noise(F x,F y){
 int a=floorf(x),b=floorf(y);
 F u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v);
 u32 n=u32(a)+u32(b)*1664525u;
 return lerp(lerp(hash01(n),hash01(n+1),u),lerp(hash01(n+1664525u),hash01(n+1664526u),u),v);
}
F fb(F x,F y,int n=5){
 F s=0,k=.53;for(int i=0;i<n;i++){s+=noise(x,y)*k;F q=x*1.73+y*1.12;y=y*1.73-x*1.12;x=q;k*=.492;}return s;
}
enum Type{PLASTER,WOOD,METAL,BRASS,LEAF,EARTH,SOIL,BRICK,GLOW,LAMP,CLOTH,STEM,GLASS,ORNAMENT,GLINT,STONE,TILE,ENAMEL,SKIN,COTTON,SATIN,HAIR,EYE,FUR,FEATHER,BILL,PORCELAIN,MAT,FRUIT,JUICE,IRON,CANE,EARTHWARE,HILAL,STARLIGHT,WICK,REED,PETAL,CANVAS,SHINGLE,GLAZE,LEMON,LOOM,OIL,EMBERS,JALEBI,TAMR,CRISP,SHARBAT,CUTGLASS,CHANA,PEWTER,HERB,DHAKA,BHAAT,JHOL,LEAVES,KANSA,ROHU};
struct M{V color;int id;F value;
 M(V c,int i=PLASTER,F v=1):color(c),id(i),value(v){}
 M(F a,F b,F c,int i=PLASTER,F v=1):M({a,b,c},i,v){}
 M operator*(F f)const{return M(color*f,id,value);}
};
M milk{.85,.76,.595},cream{.68,.58,.44},teal{.037,.235,.225,METAL},gold{.85,.47,.137,BRASS},oak{.265,.125,.064,WOOD},ebony{.075,.04,.026,WOOD},lime{.22,.34,.076,LEAF},brass{.47,.22,.038,BRASS},ink{.02,.043,.063,METAL},moss{.092,.176,.051,LEAF},red{.56,.117,.045,CLOTH},brown{.255,.104,.066,BRICK},steel{.28,.34,.365,METAL},blue{.032,.24,.335,WOOD},jade{.032,.195,.172,ENAMEL};
struct Pt{V pos,n;};
struct Face{u32 a,b,c; M m;};
struct Geo{
 vector<Pt> pt;vector<Face> faces;RTCScene scene=nullptr;
 void add(V a,V b,V c,M m,V n1=O,V n2=O,V n3=O){u32 j=pt.size();pt.push_back({a,n1});pt.push_back({b,n2});pt.push_back({c,n3});faces.push_back({j,j+1,j+2,m});}
 void commit(RTCDevice d){
 scene=rtcNewScene(d);RTCGeometry g=rtcNewGeometry(d,0);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,pt.data(),0,sizeof(Pt),pt.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Face),faces.size());
 if(faces.size()>100000){rtcSetSceneFlags(scene,1);rtcSetSceneBuildQuality(scene,RTC_BUILD_QUALITY_LOW);rtcSetGeometryBuildQuality(g,RTC_BUILD_QUALITY_REFIT);}
 rtcCommitGeometry(g);rtcAttachGeometry(scene,g);rtcReleaseGeometry(g);rtcCommitScene(scene);
 }
} world,model,moving;
Geo *geo=&world;
struct Light{V p,col;F range,delay;};
vector<Light> lights;
void bulb(V p,F radius,F power,F delay=0,V color={1,.36,.068}){lights.push_back({p,color*power,radius,delay});}
void tri(V a,V b,V c,M m){geo->add(a,b,c,m);}
void quad(V a,V b,V c,V d,M m){tri(a,b,c,m);tri(a,c,d,m);}
void box3(V p,V u,V v,V w,M m){
 V a=p-(u+v+w)*.5,b=a+u,c=b+v,d=a+v;
 quad(a,d,c,b,m);quad(a+w,b+w,c+w,d+w,m);
 quad(a,b,b+w,a+w,m);quad(b,c,c+w,b+w,m);quad(c,d,d+w,c+w,m);quad(d,a,a+w,d+w,m);
}
void box(V p,V s,M m,F angle=0){box3(p,xy(angle)*s.x,xy(angle+PI/2)*s.y,Z*s.z,m);}
void rod(V a,V b,F rr,M m,int n=6,F r1=-1){
 if(rr<.046f)n=3;else if(rr<.09f)n=min(4,n);V ax=norm(b-a),u=norm(cross(ax,fabsf(ax.z)>.95f?X:Z)),v=cross(ax,u);
 if(r1<0)r1=rr;
 V k=u;
 for(int j=1;j<=n;j++){
  V t=u*cosf(j*TAU/n)+v*sinf(j*TAU/n);
  V x=a+k*rr,y=a+t*rr,z=b+t*r1,w=b+k*r1;quad(x,y,z,w,m);
  if(n>6&&rr>.17){tri(a,y,x,m);tri(b,w,z,m);}k=t;
 }
}
void lathe(V p,vector<pair<F,F>> pf,M m,int n=24,F rot0=0,int flute=0,F depth=0){
 if(n<=16)n=min(n,8); auto f=[&](int i,int j){F a=i*TAU/n+rot0;return p+Z*pf[j].first+xy(a)*(pf[j].second*(flute?1+depth*cosf(a*flute):1));};
 for(int i=0;i<n;i++)for(int j=1;j<(int)pf.size();j++)quad(f(i,j-1),f(i+1,j-1),f(i+1,j),f(i,j),m);
}
void cyl(V p,F r,F h,M m,int n=16,F angle=0){lathe(p,{{0,0},{0,r},{h,r},{h,0}},m,n,angle);}
void ball(V p,V s,M m,int n=8){
 if(s.x<.15)n=4;int k=max(2,n/2);vector<pair<F,F>> pf;for(int i=0;i<=k;i++){F a=i*PI/k;pf.push_back({-s.z*cosf(a),s.x*sinf(a)});}
 if(s.y==s.x){lathe(p,pf,m,n);return;}int b=geo->pt.size();lathe(p,pf,m,n);for(int i=b;i<(int)geo->pt.size();i++)geo->pt[i].pos.y=p.y+(geo->pt[i].pos.y-p.y)*(s.y/s.x);
}
void strand(V a,V b,F sag,F wire,int count,F size=.038,F delay=0){
 V prev=a;for(int i=1;i<=count;i++){
  F t=F(i)/count;V q=mix(a,b,t)-Z*(sag*4*t*(1-t));rod(prev,q,wire,ebony,3);
  if(size>0 && i<count){
   rod(q,q-Z*.093,.011,ink,4);
   ball(q-Z*.12, {size*1.38f,size*1.38f,size*1.58f},M(7.4,3.15,.7,LAMP,delay),6);
  }prev=q;
 }
}
