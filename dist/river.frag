in vec3 worldPos;
out vec4 frag;
uniform sampler2D image;
void main(){
 vec2 p=worldPos.xy;float time=mtime*.81;
 vec2 uv=gl_FragCoord.xy/size.xy;
 float dep=dot(worldPos-eye,fw);
 float q=noise(p*.623-vec2(time*.29,time*.84));
 vec2 pp=vec2(p.x+.65*q,p.y*3.5);
 float n=noise(pp*1.91+time*vec2(.9,-1.61))*.66+.34*noise(pp*vec2(4.1,5.27)+vec2(-time,time*2.11))-.5;
 vec2 d=p-boat-vec2(-6.82,-7.72);
 if(T>=54.)d.x=-d.x;
 float ripple=length(vec2(d.x*.456,.136*d.x+d.y));
 float wakeLine=sin(13.*ripple-time*4.)*exp(-.94*max(ripple-1.,0.));
 n+=.148*wakeLine;
 float contact=0.,lace=0.;
 if(p.y>20.){
   n*=.64;
   // The six little wakes share the exact centres and yaw of the moving birds.
   if(abs(p.y-30.8)<3.3 && p.x>-18. && p.x< -.8 && span<43.){
     for(int k=0;k<6;k++){
       float i=float(k),ph=mtime*.171-4.36+i*.013;
    if(T<23.)ph=mix(-.52+.13*(mtime-8.)+.025*i,ph,curve(11.9,23.,T));
       vec2 pos=vec2(-6.418-i*.62+3.94*sin(ph),30.8+.54*sin(i*1.26)+.62*cos(ph*2.)+.079*cos(i+mtime*3.));
       vec2 delta=p-pos;
       if(dot(delta,delta)>4.84)continue;
       float scale=k==0?1.:.57+.038*mod(i,3.);
       vec2 duck=rot(delta,.331*sin(ph*2.)-.063*sin(mtime*3.73+i*2.21))/scale;
       float rd=length(duck*vec2(.61,1.0));
       contact=max(contact,curve(.296,.118,rd));
       float aft=-duck.x;
       float w=abs(duck.y)-.13-aft*.259;
       float tail=curve(-.11,.28,aft)*curve(1.91,.31,aft);
       float bowRing=sin(rd*26.-mtime*5.+i)*exp(-2.31*rd);
       float arm=cos(w*29.+.61*sin(7.*aft-mtime*4.+i))*exp(-7.8*abs(w))*tail;
       n+=.158*bowRing+.135*arm;
       lace+=.42*max(0.,bowRing)+.65*max(0.,arm);
       if(k==0 && T>26.36 && T<27.98){
         float rad=length(duck-vec2(.434,.022)),h=rad-.76*(T-26.4);
         float circle=cos(35.*h)*exp(-5.33*abs(h))*curve(26.36,26.58,T)*curve(27.97,26.88,T);
         n+=.28*circle;lace+=max(0.,circle)*.56;
       }
     }
   }
 }
 vec2 offset=vec2((q-.5)*.54,n)*min(.047,.025*(67./span));
 vec4 r=texture(image,clamp(uv+offset,vec2(.0001),vec2(.9999)));
 vec3 shore=readHdr(r.rgb);
 vec3 sea=mix(vec3(.004,.036,.049),vec3(.025,.113,.101),day);
 sea*=.67+.44*q;
 float band=exp(-abs(dot(p,rightv.xy)+10.)*.12);
 vec3 hue=mix(vec3(.013,.039,.083),vec3(.134,.23,.263),day);
 vec3 sky=hue+vec3(1.33,.535,.134)*heat*band*(.54+n);
 float f=pow(1.-abs(normalize(worldPos-eye).z),2.);
 vec3 refl=mix(sky,shore,step(.001,shore.r+shore.g+shore.b));
 vec3 c=sea+refl*(.352+.27*f+.436*n);
 float spec=pow(ss(.33+1.71*n+.37*q),10.);
 c+=spec*(.021+.406*band)*(.11+.72*day+.6*heat)*vec3(1.,.731,.467);
 float x=p.x+11.86+.55*n;
 float tracks=exp(-abs(abs(x)-1.08)*2.75)*curve(-3.,-7.,p.y)*exp(-.17*abs(p.y+7.));
 float lamp=exp(-abs(d.x-2.13+n)*1.58)*exp(-.38*abs(d.y+2.1));
 c+=vec3(1.73,.58,.067)*(tracks*trail+lamp*(1.-day))*(spec*1.74+.15);
 c+=vec3(.48,.623,.51)*.36*pow(max(0.,wakeLine),3.);
 if(T>=29.83&&T<69.){
   float st=stroke(mtime);
   vec2 dd=d-vec2(1.71+.57*sin(st),-2.08);
   float rad=length(dd*vec2(.89,1.21));
   float ring=ss(cos(14.6*rad-2.*st)*.52+.46)*exp(-rad*2.13);
   c+=vec3(.7,.74,.67)*(.026+.55*ss(cos(st)*.69+.42))*ring*curve(29.83,31.,T)*(1.-curve(67.,69.,T));
 }
 if(p.y>20.){
   c*=1.-.52*contact;
   c+=vec3(.128,.205,.174)*lace*(.18+.82*day);
   float glint=pow(ss(.29+1.44*n+.46*q),4.);
   c+=vec3(1.22,.38,.056)*curve(.099,.783,wake)*exp(-abs(p.x+7.62+.73*n)*.73)*glint;
   c+=vec3(.026,.036,.084)*(1.-day);
 }
 if(p.y<0.&&T>=31.&&T<69.5){
   float aft=-d.x-2.72;
   float wd=abs(d.y+.149*d.x)-.55-.189*aft;
   float keel=curve(-.79,2.1,aft)*(1.-curve(3.1,9.6,aft))*exp(-3.42*abs(wd));
   c+=keel*vec3(.326,.464,.498)*(.73+.27*sin(13.7*wd+3.9*mtime))*(.48+.52*q)*curve(31.,33.,T)*curve(69.42,67.3,T);
 }
 c*=1.-.34*curve(-20.,-24.,p.y);
 if(p.y>20.&&T<21.){
   vec2 ar=vec2(p.x+7.67+(n-.12)*.76,p.y-28.97);
   float fire=curve(21.,16.,T)*curve(.033,.137,wake)*exp(-abs(ar.y)*.419);
   float pool=.57*exp(-abs(ar.x)*1.78)+.36*exp(-abs(abs(ar.x)-1.94)*1.88);
   c+=vec3(1.26,.33,.037)*pool*fire*(.49+1.67*n+.31*q);
 }
 c=riverAir(worldPos,c);
 frag=storeHdr(c,blurAmount(dep));
}
