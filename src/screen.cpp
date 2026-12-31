// Native OpenGL ES renderer for offline frame export. Same shaders and packed vertex declarations as WebGL 2.
#include <bits/stdc++.h>
using namespace std;
using H=void*;using I=int;using U=unsigned;using C=const char*;
extern "C"{
 H eglGetPlatformDisplay(U,H,const intptr_t*);I eglInitialize(H,I*,I*);I eglBindAPI(U);I eglChooseConfig(H,const I*,H*,I,I*);
 H eglCreatePbufferSurface(H,H,const I*);H eglCreateContext(H,H,H,const I*);I eglMakeCurrent(H,H,H,H);
 void glGenerateMipmap(U);void glRenderbufferStorageMultisample(U,I,U,I,I); void glBlitFramebuffer(I,I,I,I,I,I,I,I,U,U); U glCreateShader(U);void glShaderSource(U,I,const char* const*,const I*);void glCompileShader(U);void glGetShaderiv(U,U,I*);
 void glGetShaderInfoLog(U,I,I*,char*);U glCreateProgram();void glAttachShader(U,U);void glLinkProgram(U);void glGetProgramiv(U,U,I*);
 void glGetProgramInfoLog(U,I,I*,char*);void glUseProgram(U);I glGetUniformLocation(U,C);void glUniform4fv(I,I,const float*);void glUniform4f(I,float,float,float,float);
 void glGenBuffers(I,U*);void glBindBuffer(U,U);void glBufferData(U,long,const void*,U);
 void glEnableVertexAttribArray(U);void glVertexAttribPointer(U,I,U,unsigned char,I,const void*);
 void glBindTexture(U,U);void glGenTextures(I,U*);void glTexParameteri(U,U,I);void glTexImage2D(U,I,I,I,I,I,U,U,const void*);
 void glGenFramebuffers(I,U*);void glBindFramebuffer(U,U);void glFramebufferTexture2D(U,U,U,U,I);
 void glGenRenderbuffers(I,U*);void glBindRenderbuffer(U,U);void glRenderbufferStorage(U,U,I,I);void glFramebufferRenderbuffer(U,U,U,U);
 void glClear(U);void glEnable(U);void glDisable(U);void glViewport(I,I,I,I);void glDrawArrays(U,I,I);void glDrawElements(U,I,U,const void*);
 void glReadPixels(I,I,I,I,U,U,void*);U glGetError();const unsigned char* glGetString(U);
}
string read(C file){ifstream s(file,ios::binary);return {istreambuf_iterator<char>(s),istreambuf_iterator<char>()};}
U program(C vert,C frag){
 U p=glCreateProgram();char info[4096];I ok=0;
 for(U t:{35633u,35632u}){
  U shader=glCreateShader(t);C name=t==35633?vert:frag;
  string source=string("#version 300 es\n")+(getenv("FILM")?"#define FILM 1\n":"")+read("dist/base.glsl")+"\n"+read(name);
  C s=source.c_str();glShaderSource(shader,1,&s,nullptr);glCompileShader(shader);glGetShaderiv(shader,35713,&ok);
  if(!ok){glGetShaderInfoLog(shader,4095,nullptr,info);cerr<<name<<" "<<info<<endl;exit(1);}
  glAttachShader(p,shader);
 }
 glLinkProgram(p);glGetProgramiv(p,35714,&ok);if(!ok){glGetProgramInfoLog(p,4095,nullptr,info);cerr<<info<<endl;exit(1);}return p;
}
struct Target{U tex=0,fb=0;int w,h;
 void init(int x,int y){w=x;h=y;glGenTextures(1,&tex);glBindTexture(3553,tex);
 for(int a:{10240,10241})glTexParameteri(3553,a,9729);for(int a:{10242,10243})glTexParameteri(3553,a,33071);
 glTexImage2D(3553,0,32856,w,h,0,6408,5121,nullptr);
 glGenFramebuffers(1,&fb);glBindFramebuffer(36160,fb);glFramebufferTexture2D(36160,36064,3553,tex,0);
 U rb;glGenRenderbuffers(1,&rb);glBindRenderbuffer(36161,rb);glRenderbufferStorage(36161,33190,w,h);
 glFramebufferRenderbuffer(36160,36096,36161,rb);}
 void enable(){glBindFramebuffer(36160,fb);glViewport(0,0,w,h);glClear(16640);}
};
// Reject only whole chunks of static geometry outside the camera. Preserve index
// order, reflection and the baked coarse boundary. The small motion bounds cover
// all vegetation. The lifetime of animated groups mirrors land.vert.
// Always split at tag boundaries, so each batch has a known lifetime.
struct Batch{
 int first,last;
 float lo[3]={1000,1000,1000},hi[3]={-1000,-1000,-1000};
 int group=0;
 bool live(float t)const{
   int j=group;
   if(j==176)return t>=37&&t<75;
   if(j>=50&&j<63)return t>=17&&t<=75;
   if(j==5)return t>=28.39f&&t<69.75f;
   if(j==6)return t>=28.39f&&t<47.5f;
   if(j>=180&&j<210)return t>=75;
   if(j>=210&&j<238)return t>=55.5f&&t<75;
   if(j>=238)return t>=37&&t<=74.9f;
   if(j>=11&&j<=24)return t>=34&&t<=55.421f;
   if(j==40)return t>=37&&t<=74.9f;
   if(j==41)return t>=55.5f&&t<=75;
   if(j>=75&&j<=78)return t>=0.f&&t<18.961f;
   if(j==79||j==178||j==179)return t>=19.159f&&t<31.521f;
   if(j>=86&&j<=91)return t>=37&&t<=46;
   if(j==99)return t>=52&&t<=59;
   if(j>=123&&j<=131)return t>=27&&t<=52.7f;
   if(j==132||j==133)return t>=52.76f&&t<56.5f;
   if(j==134||(j>=168&&j<=172))return (t>=37&&t<=48)||(t>=71.5f&&t<75);
   if(j==135||j==136)return t>=35.4f&&t<44;
   if(j==137)return t>=29.829f&&t<37.001f;
   if(j==177)return t>=59&&t<71.5f;
   if(j==142||j==153)return t>=71.5f&&t<75;
   if(j==143||j==144)return (t>=56.5f&&t<59)||(t>=71.5f&&t<75);
   if(j==145||j==146)return t>=55.44f&&t<=75;
   if(j>=147&&j<=149)return t>=59&&t<71.5f;
   if(j>=150&&j<=152)return t>=37&&t<75;
   if(j>=154&&j<=167)return t>=48.75f&&t<=50.23f;
   if(j>=173&&j<=175)return t>=44&&t<=53;
   return true;
 }
 bool visible(float *a,bool reflect)const{
   if(group<0)return true;
   if(group&&!live(a[3]))return false;
   // Moving batches have their own conservative displacement bounds. Boats,
   // migrating gulls and the cyclist can travel the full length of the island.
   int g=group;
   float pad=.51f;
   if(g){
    if(g==2||g==3)pad=.13f;
    else if(g>=80&&g<=85)pad=8.56f;
    else if(g>=86&&g<=91)pad=5.11f;
    else if(g>=92&&g<=97)pad=6.8f;
    else if(g>=100&&g<=122)pad=.72f;
    else if(g==134||g==170||(g>=168&&g<=172))pad=7.0f;
    else if(g>=173&&g<=176)pad=1.36f;
    else if(g>=180)pad=g<210?1.95f:1.02f;
    else if(g>=11&&g<=24)pad=4.78f;
    else if(g>=123&&g<=131)pad=3.3f;
    else if(g==132||g==135||g==99)pad=7.f;
    else if(g==40||g==41||g==75||g==79||g==146||g>=150&&g<=167)pad=1.12f;
    else if((g>=76&&g<=78)||g==178||g==179||g==133||g==136||(g>=142&&g<=145))pad=1.3f;
    else if(g>=147&&g<=149)pad=3.4f;
    else return true;
   }
   float p[3],r[3];
   for(int j=0;j<3;j++){
    p[j]=(hi[j]+lo[j])*.5f*((j==2&&reflect)?-1.f:1.f)-a[j];
    r[j]=(hi[j]-lo[j])*.5f+pad;
   }
   for(int i=0;i<2;i++)for(int k:{1,-1}){
    float d=0;
    for(int j=0;j<3;j++){
     float plane=a[4+j]+k*2.f*a[16+i]*a[8+4*i+j];
     d+=plane*p[j]+abs(plane)*r[j];
    }
    if(d<0)return false;
   }
   return true;
 }
};
int main(int argc,char**argv){
 int w=atoi(argv[1]),h=getenv("HEIGHT")?atoi(getenv("HEIGHT")):w*9/16,div=argc>2?atoi(argv[2]):2;
 H d=eglGetPlatformDisplay(0x31DD,nullptr,nullptr);assert(eglInitialize(d,nullptr,nullptr));eglBindAPI(0x30A0);
 I cfg[]={0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3038};
 I siz[]={0x3057,w,0x3056,h,0x3038},a3[]={0x3098,3,0x3038};
 H config;I count;assert(eglChooseConfig(d,cfg,&config,1,&count)&&count);
 H s=eglCreatePbufferSurface(d,config,siz);H context=eglCreateContext(d,config,nullptr,a3);
 assert(eglMakeCurrent(d,s,s,context));cerr<<glGetString(7937)<<endl;
 string geo=read("world.bin");U n[4];memcpy(n,geo.data(),16);assert(n[0]==0x4e4f4449);
 U main=program("dist/land.vert","dist/land.frag"),sky=program("dist/quad.vert","dist/sky.frag"),river=program("dist/river.vert","dist/river.frag"),post=program("dist/quad.vert","dist/post.frag");
 U b[2];glGenBuffers(2,b);glBindBuffer(34962,b[0]);glBufferData(34962,n[1]*20,geo.data()+16,35044);
 glBindBuffer(34963,b[1]);glBufferData(34963,n[2]*4,geo.data()+16+n[1]*20,35044);
 auto attr=[](I ix,I len,U type,int norm,intptr_t off){glEnableVertexAttribArray(ix);glVertexAttribPointer(ix,len,type,norm,20,(const void*)off);};
 attr(0,3,5122,0,0);attr(1,2,5121,0,6);attr(2,4,5121,1,8);attr(3,4,5120,1,12);attr(4,4,5121,1,16);
 Target fb,mir;fb.init(w,h);mir.init(w/div,h/div);
 U multi,rbs[2];
  int ms=getenv("MS")?atoi(getenv("MS")):0;
  if(ms){glGenFramebuffers(1,&multi);glBindFramebuffer(36160,multi);
    glGenRenderbuffers(2,rbs);for(int j=0;j<2;j++){
      glBindRenderbuffer(36161,rbs[j]);glRenderbufferStorageMultisample(36161,ms,j?33190:32856,w,h);
      glFramebufferRenderbuffer(36160,j?36096:36064,36161,rbs[j]);}}
 vector<Batch> batches;
 auto data=geo.data()+16; auto index=(const uint32_t*)(data+20*n[1]);
 for(int i=0;i<n[2];){
    int g=(unsigned char)data[20*index[i]+7];
    int end=min<int>(i+(g?960:48)*3,i<n[3]?n[3]:n[2]);Batch range{i,end};
    range.group=g;
    for(int j=i;j<end;j++){
     auto v=data+20*index[j];
     if((unsigned char)v[7]!=g){end=j;range.last=end;break;}
     for(int k=0;k<3;k++){
      float q=((const int16_t*)v)[k]/780.f;
      range.lo[k]=min(range.lo[k],q);range.hi[k]=max(range.hi[k],q);
     }
    }
    batches.push_back(range);i=end;
 }
 vector<uint32_t> active(n[2]);
 float a[28+864];vector<char> pix(w*h*4);int frame=0;auto start=chrono::steady_clock::now();
 float shutter[28];
 bool film=getenv("FILM");
 while(fread(a,4,892,stdin)==892){
  if(film && fread(shutter,4,28,stdin)!=28){cerr<<"Incomplete shutter"<<endl;return 4;}
  auto use=[&](U p,int reflect=0){glUseProgram(p);glUniform4fv(glGetUniformLocation(p,"a[0]"),7,a);
   if(film&&p==post)glUniform4fv(glGetUniformLocation(p,"shutter[0]"),7,shutter);
   if(p==main)glUniform4fv(glGetUniformLocation(p,"rig[0]"),216,a+28);
   glUniform4f(glGetUniformLocation(p,"size"),w,h,reflect,0);};
  auto draw=[&](bool mirror){
   int limit=mirror?n[3]:n[2],begin=0,end=0;
   if(getenv("UNCULLED")){glDrawElements(4,limit,5125,0);return;}
   // Compact the visible ranges for one indexed draw, in original order.
   int used=0;
   for(const auto& batch:batches){
    if(batch.first>=limit)break;
    if(!batch.visible(a,mirror))continue;
    int count=batch.last-batch.first;
    memcpy(active.data()+used,index+batch.first,count*4);
    used+=count;
   }
   if(getenv("STATS"))cerr<<"submitted "<<used/3<<" triangles, ";
   if(used){
    glBufferData(34963,used*4,active.data(),35040);
    glDrawElements(4,used,5125,0);
   }
  };
  glBindTexture(3553,0);mir.enable();
  // Inward-facing film gates have no reflective water surface. Other camera
  // views, including orbit previews, keep reflection geometry throughout.
  float sec=a[3];
  bool dry=film&&(
        (sec>=40.5&&sec<44)||(sec>=46.8&&sec<59));
  if(!dry){glEnable(2929);use(main,1);draw(true);}
  if(ms){glBindFramebuffer(36160,multi);glViewport(0,0,w,h);glClear(16640);}else fb.enable();glDisable(2929);use(sky);glDrawArrays(4,0,3);
  glEnable(2929);use(main);draw(false);
  glBindTexture(3553,mir.tex);use(river);glDrawArrays(4,0,6);
  if(ms){glBindFramebuffer(36009,fb.fb);glBlitFramebuffer(0,0,w,h,0,0,w,h,16384,9728);}
  glBindFramebuffer(36160,0);glViewport(0,0,w,h);glDisable(2929);glBindTexture(3553,fb.tex);glTexParameteri(3553,10241,9987);glGenerateMipmap(3553);use(post);glDrawArrays(4,0,3);
  glReadPixels(0,0,w,h,6408,5121,pix.data());U err=glGetError();if(err){cerr<<"GL error "<<err<<endl;return 2;}
  fwrite(pix.data(),4,w*h,stdout);if(frame++%20==0)cerr<<frame<<" @ "<<a[3]<<"s in "<<chrono::duration<float>(chrono::steady_clock::now()-start).count()<<endl;
 }
}
