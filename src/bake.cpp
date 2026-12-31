#include "delta.hpp"
#include "botany.hpp"
#include "details.hpp"
#include "kitchen.hpp"
void assemble(){
 tag(0);geography();garden();mosque();village();ghat();vegetation();fair();cast();fleet();delta();festoon();bankLife();eveningDetails();kitchen();
 tag(0);fprintf(stderr,"%ld tris, %ld lights\n",world.faces.size(),lights.size());
}
#pragma pack(push,1)
struct Packed{
 int16_t x,y,z;uint8_t mat,tag;
 uint8_t r,g,b,extra;
 int8_t nx,ny,nz,pad;
 uint8_t sky,sun,lamp,time;
 bool operator==(Packed const& a)const{return !memcmp(this,&a,sizeof(a));}
};
#pragma pack(pop)
struct Hash{
 size_t operator()(Packed const& a)const{u32 q[5];memcpy(q,&a,20);return hash32((q[0]*17^q[1]^q[2]*923)^hash32(q[3]^q[4]));}
};
uint8_t byte01(F x){return roundf(sat(x)*255.f);}
uint8_t energy(F x){return byte01(sqrtf(x*.81));}
bool visible(V a,V d,F L){
 RTCRay ray{a.x,a.y,a.z,.009f,d.x,d.y,d.z,0,L,~0u,0,0};
 rtcOccluded1(world.scene,&ray,nullptr);
 return ray.tfar>=0;
}
struct LitPoint{V p,n;M m;int group,bone;};
Packed pack(LitPoint v,const vector<int>& groups){
 auto [p,n,m,id,bone]=v;
 V a=p+n*.017;bool plant=m.id==LEAF||m.id==REED||m.id==PETAL;
 bool free=(id>0&&id!=41&&id!=40&&id!=75)||plant||m.id==CLOTH|| (m.id>=SKIN&&m.id<=BILL);
 V light=norm({-.788,-.522,.638});
 F diff=dot(n,light);if(plant)diff=.37+.64*abs(diff);
 F sun=max(.0f,diff),occ=.98;
 if(!free){
  V U=norm(cross(n,abs(n.z)<.93?Z:X)),W=cross(n,U);F avg=0;
  for(int i=0;i<16;i++){
   F q=(i+.5f)*.0625f,t=i*2.39996;
   V d=(U*cosf(t)+W*sinf(t))*sqrtf(q)+n*sqrtf(1-q);
   avg+=visible(a,d,i%3?2.68f:9.4f)?1.f:0;
  }
  occ=.211+.789*avg/16;
  if(sun>0) {F u=0;for(int i=0;i<4;i++)u+=visible(a,light+xy(1.5708*i)*.048,30);sun*=.026+.974*u*.25;}
 }else if(plant) {
   occ=.54+.41*sm(0,9,p.z);sun*=visible(a,light,15)?1:.236;
 }else if(m.id>=SKIN&&m.id<=BILL&&id>0){
  // Only retain shadows cast by the actor wearing these clothes. A second
  // performer can occupy the same seat in a different chapter of the day.
  V u=norm(cross(n,abs(n.z)<.94?Z:X)),v=cross(n,u);
  F radius=(id>=80&&id<=99)?.064f:m.id==SKIN?.057f:.102f;
  F shadow=0;
  V origin=p+n*.0017f;
  int rays=performer(id)||(id>=80&&id<=99)?16:8;
  for(int i=0;i<rays;i++){
   F angle=i*2.399963f,q=(i+.5f)/rays;
   V dir=(u*cosf(angle)+v*sinf(angle))*sqrtf(q)+n*sqrtf(1-q);
   RTCRayHit h{};
   h.ray={origin.x,origin.y,origin.z,.0027f,dir.x,dir.y,dir.z,0,radius,~0u,0,0};
   h.hit.geomID=RTC_INVALID_GEOMETRY_ID;
   rtcIntersect1(world.scene,&h,nullptr);
   if(h.hit.geomID!=RTC_INVALID_GEOMETRY_ID&&groups[h.hit.primID]==id)
     shadow+=sm(radius,.002f,h.ray.tfar);
  }
  occ=1-(m.id==EYE?.32f:m.id==FUR||m.id==FEATHER?.65f:.79f)*shadow/rays;
 }
 F torch=0,delay=.22,best=0;
 for(auto l:lights){
  V d=l.p-p;F q=d.len2();if(q>53)continue;
  F len=sqrtf(q+.000002f);
  F s=l.col.x*max(.026f, .307f+.83f*dot(n,d)/len)/(1.4+q);
  if(id==0&&s>.018&&len>.26&&!visible(a,d/len,len-.14))s*=.176;
  if(s>best){delay=l.delay;best=s;}
  torch+=s;
 }
 if(m.id==GLOW||m.id==LAMP||(m.id>=HILAL&&m.id<=WICK))delay=m.value;
 if(m.id==LAMP)torch=1.4;
 V c=m.color;
 F ex=0;
 // For ensemble members the auxiliary channel stores the individual scale.
 if(id>=180||(id>=11&&id<=24)||(id>=123&&id<=131))ex=castSize[id]*.8f;
 if(m.id==GLOW||m.id==LAMP){ex=sat(c.x/8);c=c/(c.x+.001f);}
 if(m.id==REED)ex=sat((p.z-soil(p.x,p.y))*2.f);
 if(m.id==PETAL||m.id==CANVAS)ex=sat(m.value);
 if(m.id==SOIL)occ=.774;
 // Broad lighting tolerates coarser steps on the diffuse architecture.
 // Keep fine scale facial occlusion, the animation channels and all geometry.
 auto baked=[&](F t)->uint8_t{
   return (id||m.id==METAL||m.id==WICK)?byte01(t):uint8_t(roundf(sat(t)*63)*4);
 };
 return {(int16_t)roundf(p.x*780),(int16_t)roundf(p.y*780),(int16_t)roundf(p.z*780),uint8_t(m.id),uint8_t(id),
   energy(c.x),energy(c.y),energy(c.z),byte01(ex),
   (int8_t)(n.x*127),(int8_t)(n.y*127),(int8_t)(n.z*127),int8_t(bone),
   baked(occ),baked(sun),baked(sqrtf(torch*.412)),byte01((delay+.22f)/1.7)};
}
int main(){
 assemble();
 RTCDevice d=rtcNewDevice("threads=7");world.commit(d);
 vector<LitPoint> fresh;
 vector<uint32_t> inds;unordered_map<Packed,uint32_t,Hash> index;
 int j=0;vector<int> groups(world.faces.size()),joints(world.faces.size());
 bones.push_back({world.faces.size(),0});
 for(size_t i=0;i+1<bones.size();i++)fill(joints.begin()+bones[i].first,joints.begin()+bones[i+1].first,bones[i].second);
 for(int k=0;k<world.faces.size();k++){while(j+1<tags.size()&&tags[j+1].first<=k)j++;groups[k]=tags[j].second;}
 // Optional micro-detail goes last. This permits one bounded draw on slower phones.
 int coarse=0;
 for(int pass=0;pass<2;pass++){
 for(int i=0;i<world.faces.size();i++){
  Face f=world.faces[i];V a=world.pt[f.a].pos,b=world.pt[f.b].pos,c=world.pt[f.c].pos;
  V nn=cross(b-a,c-a);if(nn.len2()<1.e-13f)continue;
  V n=norm(nn);M m=f.m;
  if((m.id==LEAF||m.id==REED||m.id==PETAL)&&n.z<0)n=-n;
  if(m.id==METAL&&abs(n.z)>.54&&n.z<0&&max(a.z,b.z)>4)n=-n;
  bool micro=groups[i]==0 && m.id!=LAMP && m.id!=GLOW && !(m.id>=HILAL&&m.id<=WICK) && (nn.len2() <.00028 || (m.id==LEAF&&nn.len2()<.0011));
  if(micro!=pass)continue;
  auto vertex=[&](V p,V shade){
    const V normal=shade.len2()>.01?shade:n;
    Packed q{(int16_t)roundf(p.x*780),(int16_t)roundf(p.y*780),(int16_t)roundf(p.z*780),uint8_t(m.id),uint8_t(groups[i]),
       energy(m.color.x),energy(m.color.y),energy(m.color.z),byte01((m.value+.22f)/1.7f),
       int8_t(normal.x*100),int8_t(normal.y*100),int8_t(normal.z*100),int8_t(joints[i]),0,0,0,0};
    auto [it,add]=index.emplace(q,fresh.size());if(add)fresh.push_back({p,normal,m,groups[i],joints[i]});inds.push_back(it->second);
  };
  vertex(a,world.pt[f.a].n);vertex(b,world.pt[f.b].n);vertex(c,world.pt[f.c].n);
 }
 if(!pass)coarse=inds.size();
 }
 vector<Packed> vertices(fresh.size());cerr<<vertices.size()<<" vertices, "<<coarse/3<<" primary triangles\n";
 #pragma omp parallel for schedule(dynamic,512)
 for(int k=0;k<vertices.size();k++)vertices[k]=pack(fresh[k],groups);
 FILE*fp=fopen("world.next","wb");u32 h[4]={0x4e4f4449u,(u32)vertices.size(),(u32)inds.size(),(u32)coarse};
 fwrite(h,4,4,fp);fwrite(vertices.data(),sizeof(Packed),vertices.size(),fp);fwrite(inds.data(),4,inds.size(),fp);fclose(fp);rename("world.next","world.bin");
}
