precision highp float;
precision highp int;
uniform vec4 a[7];
uniform vec4 size;
#define eye a[0].xyz
#define T a[0].w
#define fw a[1].xyz
#define mtime a[1].w
#define rightv a[2].xyz
#define day a[2].w
#define up a[3].xyz
#define heat a[3].w
#define lens a[4].xy
#define focus a[4].z
#define span a[4].w
#define wake a[5].x
#define bow a[5].y
#define boat a[5].zw
#define trail a[6].x
#define evening a[6].y
#define nowSec a[6].z
#define aspect a[6].w
#define TAU 6.28318530718
float ss(float x){return clamp(x,0.,1.);}
float curve(float l,float h,float x){float u=ss((x-l)/(h-l));return u*u*(3.-2.*u);}
vec3 safe(vec3 x){return max(vec3(0.),x);}
float hash(vec2 p){vec3 t=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));t+=dot(t,t.yzx+19.19);return fract((t.x+t.y)*t.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec4 storeHdr(vec3 l,float depth){return vec4(sqrt(max(vec3(0.),l)*.185),depth);}
vec3 readHdr(vec3 l){return l*l*5.4054;}
vec4 project3(vec3 p){
 vec3 d=p-eye;float w=dot(fw,d);
 return vec4(dot(d,rightv)*lens.x*2.,dot(d,up)*lens.y*2.,1.0017*w-1.6,w);
}
float blurAmount(float depth){
#ifdef FILM
 // Store a signed, compressed focus-plane distance for linear light lens
 // integration. The sky is zero, even when its stars are brilliant.
 float x=(depth-focus)/span;
 return .506+.49*x/(abs(x)+.45);
#else
 return ss((abs(depth-focus)/span-.151)*1.76);
#endif
}
vec2 rot(vec2 p,float r){float s=sin(r),c=cos(r);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 hazeColor(){return mix(vec3(.041,.079,.151),mix(vec3(.41,.58,.61),vec3(.864,.46,.27),heat),pow(day,.67))+.088*heat*vec3(1,.48,.22);}

float journey(float startTime){
 float travel=clamp((T-startTime)/(82.08-startTime),0.,1.);
 return 10.39*travel*(.58+.42*travel*(3.-2.*travel));
}
float stroke(float sec){
 return sec<49.?(sec-31.51)*2.953:(sec-58.35)*2.659;
}

// Ground mist is integrated along the visible ray in Z-up metres. Height is
// measured from the waterline. Ignore the deep geological cutaway.
float heightFog(vec3 camera,vec3 target,float density,float steep){
 float h0=max(0.,target.z),h1=max(0.,camera.z);
 float k=abs(h1-h0)*steep;
 float avg=k<.01?1.-k*.5:(1.-exp(-k))/k;
 return 1.-exp(-density*min(length(target-camera),135.)*avg*exp(-min(h0,h1)*steep));
}
vec3 riverAir(vec3 p,vec3 c){
 float dawn=curve(14.,21.,T)*curve(35.,25.,T);
 float dusk=curve(51.,61.5,T)*curve(74.,66.,T);
 float density=.0069+.0164*dawn+.0066*dusk;
 float motion=noise(p.xy*vec2(.062,.108)-mtime*vec2(.025,.011));
 float coverage=curve(6.,28.,span)*curve(-.32,.11,p.z);
 float amount=heightFog(eye,p,density,.38)*coverage*(.19+.76*motion);
 vec3 tint=mix(vec3(.059,.14,.26),vec3(.474,.587,.58),day);
 tint=mix(tint,vec3(.707,.384,.206),dusk*.47+heat*.193);
 tint+=vec3(.212,.103,.055)*dawn;
 return mix(c,tint,amount);
}
