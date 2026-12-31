in vec2 uv;
uniform sampler2D image;
out vec4 frag;
#ifdef FILM
uniform vec4 shutter[7];
vec2 filmGate(vec4 p,vec4 axisX,vec4 axisY,vec4 forward){
 return vec2(dot(axisX,p),dot(axisY,p))/max(.5,dot(forward,p));
}
vec3 expose(vec4 orig){
 if(orig.w<.013)return readHdr(orig.rgb);
 float x=clamp((orig.w-.506)/.49,-.989,.989);
 float travel=.45*x/(1.-abs(x));
 float distanceToEye=max(.802,focus+span*travel);
 vec2 st=(uv-.5)/lens;
 vec4 p=vec4(eye+distanceToEye*(fw+st.x*rightv+st.y*up),1.);
 vec2 velocity=filmGate(p,shutter[3],shutter[4],shutter[5])-filmGate(p,shutter[0],shutter[1],shutter[2]);
 vec2 px=velocity*size.xy;
 // Limit blur on nearby scenery passing the edge of frame.
 float lengthPx=length(px);
 velocity*=min(1.,16./max(.01,lengthPx));
 float offset=abs(travel-shutter[6].x);
 float radius=clamp((offset-shutter[6].y)*2.42,0.,1.)*min(size.y,size.x)*.0079;
 vec3 base=readHdr(orig.rgb);
 if(lengthPx<.56&&radius<.38)return base;
 vec3 total=base*1.18;
 float totalWeight=1.18;
 float level=clamp(log2(max(.96,radius*.65)),0.,2.39);
 for(int i=0;i<10;i++){
    float f=float(i);
    vec2 d=vec2(cos(f*2.3999632),sin(f*2.3999632))*sqrt(.06+.094*f);
    vec2 here=uv+velocity*(f*.1-.45)+radius*d/size.xy;
    vec4 tap=textureLod(image,here,level);
    float boundary=abs(orig.a-tap.a);
    float weight=1.-.82*curve(.087,.28,boundary);
    total+=weight*readHdr(tap.rgb);totalWeight+=weight;
 }
 return total/totalWeight;
}
#endif
vec3 tone(vec3 v){
 return clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0.,1.);
}
// Perspective anchored wisps. Envelope measured vertically in metres, animated with coherent noise.
float plume(vec3 pos,float r,float h,float phase){
  vec4 c=project3(pos);
  if(c.w<=.05)return 0.;
  vec2 d=(uv-.5-c.xy*.5/c.w)*vec2(aspect,1.)*c.w/lens.y;
  float y=d.y/h;
  if(y<-.04||y>1.12||abs(d.x)>2.8*r)return 0.;
  float sec=mtime+phase;
  float drift=.36*sin(sec*1.87-5.1*y)+.21*sin(3.17*sec-7.*y)+.17*cos(.93*sec-2.1*y);
  float sheet=noise(vec2(y*3.17-sec*.64,phase+sec*.218));
  drift+=.77*(sheet-.5);
  float x=d.x/r+(drift-.42)*y;
  float broad=.173+(.43+.397*sheet)*y;
  float f=noise(vec2(x*2.1+phase,y*3.68-1.25*sec))+.44*noise(vec2(x*4.2,y*7.82-2.721*sec));
  float filaments=noise(vec2(x*4.11+f*1.41,y*10.7-sec*2.163));
  float roll=curve(.12,.88,y);
  float density=exp(-x*x/(broad*broad))*(.72+.47*filaments);
  float strand=x+.47*roll*cos(y*6.7-sec*2.22);
  density+=.46*roll*exp(-7.*strand*strand/(broad*broad));
  return curve(-.04,.084,y)*curve(1.064,.23,y)*density*curve(.132,1.23,f);
}
#ifdef FILM
// Match the Explore touch feedback. The small guide appears only when
// selecting a destination on the wide island. It is projected in world space.
vec3 touchGuide(vec3 c){
 float drag=curve(.21,1.76,T);
 bool orbit=T<2.07;
 vec2 center=vec2(.749-.237*drag,.37+.064*sin(drag*2.19));
 float age=(T-.213)/1.634;
 if(!orbit){
   vec3 dest;
   if(T<3.68){dest=vec3(-7.65,25.43,3.86);age=(T-2.319)/.91;}
   else if(T<23.12){dest=vec3(-7.91,31.13,.38);age=(T-21.454)/.89;}
   else if(T<45.2){dest=vec3(25.56,5.11,4.02);age=(T-44.034)/.786;}
   else {dest=vec3(-11.78,-5.45,1.39);age=(T-59.097)/.827;}
   if(age<0.||age>1.)return c;
   vec4 clip=project3(dest);
   center=.5+.5*clip.xy/max(.01,clip.w);
 }
 float t=ss(age),press=curve(0.,.115,t)*curve(1.,orbit?.81:.34,t);
 vec2 d=(uv-center)*size.xy*720./size.y;
 float r=length(d);
 if(r>48.)return c;
 float radius=orbit?11.7-.6*curve(.09,.21,t)+4.7*curve(.803,1.,t):11.+21.*curve(.13,1.07,t);
 float band=abs(r-radius);
 float core=curve(4.4,3.,r)*(orbit?.72:curve(.59,.28,t));
 float ink=max(core,curve(1.51,.48,band));
 float halo=curve(4.,1.,band)*.48+curve(12.5,4.,r)*.37;
 c*=1.-halo*.56*press;
 return mix(c,vec3(1.,.957,.851),press*ink*(orbit?.7:.89));
}
#endif
void main(){
 vec4 orig=textureLod(image,uv,0.);
#ifdef FILM
 vec3 c=expose(orig);
#else
 vec3 c=readHdr(orig.rgb);
 float dof=orig.a*min(size.y,1.16*size.x)*.00565;
 vec3 blurred=textureLod(image,uv,clamp(log2(.95+dof),.0,3.3)).rgb;
 c=mix(c,readHdr(blurred),.812);
#endif
 vec3 blur2=textureLod(image,uv,2.2).rgb;
 vec3 blur3=textureLod(image,uv,4.33).rgb;
 vec3 blur4=textureLod(image,uv,5.12).rgb;
 vec3 bloom=max(vec3(0.),readHdr(blur2)-.154)*.28+max(vec3(0.),readHdr(blur3)-.088)*.34+readHdr(blur4)*.134;
 float portraitStrength=curve(1.46,.59,aspect);
 float lampMist=curve(.281,.022,day);
 c+=bloom*vec3(.751,.689,.643)*(.798+.159*lampMist-.1*portraitStrength)*(1.-.235*curve(10.,3.,span));
 // Two scattering radii for candlelight. Use the rendered emitter for
 // occlusion. Stay out of the cool starlight and protect the brass edges.
 float finalPass=curve(9.,9.96,nowSec)*curve(86.5,86.01,nowSec);
 if(finalPass>.001 && day<.41){
    vec3 nearGlow=readHdr(blur2),farGlow=readHdr(blur4);
    float lit=ss((nearGlow.r-.84*nearGlow.b-.145)*2.72);
    float halo=curve(.103,.663,farGlow.r-.772*farGlow.b);
    float intensity=finalPass*curve(.41,.126,day);
    float e=curve(.05,.96,c.r-.41*c.b);
    vec3 luma=c/(vec3(1.)+max(c-vec3(.47,.341,.234),vec3(0.))*vec3(.38,.26,.18));
    c=mix(c,luma,intensity*lit*.835);
    // Falloff outside the flame. Retain dark corners and separation between bulbs.
    c+=vec3(.061,.036,.013)*intensity*(.746*lit+.853*halo)*(1.-e)*curve(.015,.094,farGlow.r);
 }
 // Blend only the hot light, keeping edges on brass, cloth and the night sky.
 vec3 b1=textureLod(image,uv,1.51).rgb;
 vec3 hot=max(vec3(0.),readHdr(b1)-vec3(.53,.42,.276));
 c+=vec3(.206,.166,.132)*hot;
 c+=max(vec3(0.),readHdr(blur3)-vec3(.325,.284,.22))*vec3(.081,.087,.083);
 // A diffused edge on bright practical lights, kept out of the shadows.
 vec3 scatter=readHdr(blur4);
 c+=max(vec3(0.),scatter-vec3(.154,.19,.306))*.087*vec3(1.,.491,.153);

 if(T<8.&&fw.y<-.12){
   // Chimneys follow the fires. Place the wisps over the pitched roofs,
   // outside the line of sight to the pond. The wind blows to the right.
   float smoke=curve(5.41,6.07,T)*plume(vec3(30.81,32.55,6.41),.98,3.7,7.);
   smoke+=curve(5.91,6.64,T)*plume(vec3(23.92,22.48,10.18),1.24,4.31,23.);
   smoke+=curve(6.27,6.85,T)*plume(vec3(-31.2,21.63,6.52),.94,3.82,9.);
   c+=vec3(.079,.122,.181)*smoke*curve(7.82,7.34,T);
 }
 if(T<19.4&&fw.y<-.12){
   float fire=curve(19.4,16.11,T)*(.16+.84*curve(8.,9.55,T))*curve(7.24,7.66,T);
   float hot=plume(vec3(-5.67,24.89,2.859),.369,1.17,0.)+.49*plume(vec3(-5.84,24.89,2.847),.262,.977,5.77);
   c=mix(c,vec3(1.05,.758,.447),ss(hot*fire*(.046+(.339+.127*curve(12.94,11.93,T))*curve(11.05,11.59,T)*curve(15.39,14.95,T))));
   if(span<20.){
    float rice=plume(vec3(-7.14,25.48,2.28),.111,.39,1.1)+plume(vec3(-8.17,25.48,2.27),.095,.31,2.34);
    float stew=plume(vec3(-7.78,25.65,2.313),.085,.28,1.69);
    c+=vec3(.192,.173,.14)*fire*curve(20.,13.,span)*(rice*1.16+1.1*stew);
   }
   if(span>16.){
    float s=plume(vec3(-14.8,21.35,8.26),1.48,5.3,5.)+plume(vec3(.19,22.6,8.44),1.16,5.66,19.)+plume(vec3(8.,22.62,5.72),1.24,5.21,36.);
    c+=fire*vec3(.107,.138,.184)*s*curve(16.,23.,span);
   }
 }else if(T>44.&&T<51.&&fw.y>.09){
   float fry=plume(vec3(24.94,4.34,2.78),.43,1.417,14.7);
   fry+=.54*plume(vec3(25.19,4.35,2.77),.214,.851,9.2);
   float heatRise=curve(44.,44.89,T)*curve(50.73,49.34,T);
   c+=vec3(.203,.165,.125)*fry*heatRise;
 }
 if(span>18.&&T<31.){
   float g=exp(-pow(abs(uv.y-.48-.047*sin(uv.x*7.67+mtime*.58))*5.67,2.));
   float wisps=noise(vec2(uv.x*6.27-.185*mtime,uv.y*12.6));
   c+=vec3(.027,.055,.096)*(.51+.76*curve(15.,23.,T))*g*wisps*curve(31.,25.,T)*curve(18.,26.,span);
 }
 float gold=curve(17.,21.45,T)*curve(44.,35.,T)+curve(45.,58.,T)*curve(71.5,64.,T);
 if(gold>.01&&span>4.){
   // Oblique light scattered in mist along the river and between trees.
   vec2 screen=(uv-.5)*vec2(aspect,1.);
   vec2 origin=vec2(-.41*min(aspect,1.47)-.125*fw.x,.674);
   vec2 ray=screen-origin;
   float sl=ray.x/max(.1,-ray.y);
   float beam=noise(vec2(sl*5.7,.052*mtime))+.38*noise(vec2(sl*17.,.044*mtime));
   float shaft=exp(-2.32*abs(sl-.374))*curve(-.39,.38,screen.y)*curve(4.,14.,span);
   c+=gold*vec3(.158,.081,.026)*shaft*(.235+.66*beam*beam);
 }
 vec2 uv2=uv-.5;
 float fall=dot(uv2,uv2);
 c*=1.0-.815*fall;
 // Cool moon fill, honey-coloured halation and a soft toe.
 vec3 shadows=(1.-curve(.01,.32,dot(c,vec3(.23,.66,.11))))*vec3(.0016,.0042,.007);
 c=c*vec3(1.04,.992,.964)+shadows*mix(.48,.86,day);
 c*=mix(vec3(.91,.997,1.046),vec3(.995,.99,.943),sqrt(day));
 if(T<20.){
   // Hold the lamp whites and lift the moonlit foliage at the pond edge.
   float moonlight=curve(20.,15.65,T)*curve(16.,35.,span)*(.71-.42*wake)*(.28+.72*curve(6.,8.,T));
   c+=vec3(.124,.192,.255)*max(vec3(0.),sqrt(max(c,vec3(0.)))-.016)*moonlight;
 }
 c=tone(c*mix(1.084,.844,day));
 c=pow(c,vec3(.465));
 c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.069);
 c+=(hash(gl_FragCoord.xy+vec2(.23,.67))-.5)*.009;
#ifdef FILM
 if((T>=44.&&T<44.88)||(T>=59.&&T<59.96))c=touchGuide(c);
#endif
 frag=vec4(c,1.);
}
