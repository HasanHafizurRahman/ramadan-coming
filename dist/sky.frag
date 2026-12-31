in vec2 uv;
out vec4 frag;
// A sky dome photographed through a miniature lens. The dome moves a few
// degrees with the slow turn. Subpixel stars integrate over the pixel footprint.
float dust(vec2 q){
 mat2 twist=mat2(.841,.541,-.541,.841);
 float s=.0, amp=.51;
 for(int j=0;j<5;j++){
   s+=amp*noise(q);
   q=2.17*twist*q+vec2(2.3,6.7); amp*=.501;
 }
 return s;
}
vec3 starlight(vec2 v,float freq,float threshold,float rad,float watt,float seed){
 vec2 square=v*freq+seed;
 vec2 cell=floor(square);
 float pick=hash(cell+vec2(7.12,45.1));
 if(pick<threshold)return vec3(0.);
 vec2 d=(fract(square)-.155-.69*vec2(hash(cell+153.4),hash(cell+2.56)))/freq*720.;
 float lum=(pick-threshold)/(1.-threshold);
 float light=lum*lum*lum;
 float phase=hash(cell.yx+72.83);
 float twinkle=1.+.135*sin(mtime*(1.53+phase*2.69)+phase*296.);
 float pixel=720./max(size.y,1.);
 float sigma=rad*(.55+.75*light);
 float s=sigma*sigma+.11*pixel*pixel;
 float energy=exp(-.5*dot(d,d)/s)*sigma*sigma/s;
 if(light>.18&&freq<38.){
    float radius=length(d);
    energy+=.092*light*exp(-radius*.51);
    if(freq<18.){
      vec2 spike=exp(-abs(d)*2.05);
      energy+=.23*(spike.x+spike.y)*exp(-.41*radius)*light;
    }
 }
 vec3 spectrum=mix(vec3(.515,.758,1.04),vec3(1.1,.846,.59),smoothstep(.4,.91,phase));
 return watt*energy*spectrum*twinkle*(.17+.88*lum);
}
vec3 firstLight(vec2 q,vec2 moon){
 vec2 v=q+vec2(.041*(fw.x+.724),.022*(fw.z+.41));
 vec2 arc=rot(v, -.213);
 float high=curve(.025,.306,q.y-.042*q.x);
 float arch=arc.y-.395+.285*arc.x*arc.x;
 vec2 driftPos=vec2(4.8*arc.x,12.*arch);
 float fine=dust(2.45*driftPos+5.16);
 float wide=dust(driftPos+vec2(2.72,.041*mtime));
 float warp=arch+.21*(wide-.51)+.048*(fine-.46);
 float band=exp(-8.8*abs(warp));
 float lanes=curve(.39,.79,wide+.18*(fine-.5));
 float veil=pow(.27+wide*.94+fine*.26,3.);
 vec3 rim=mix(vec3(.023,.047,.119),vec3(.104,.055,.116),curve(-.74,.14,v.x));
 vec3 glow=band*rim*veil*(.36+.94*lanes);
 glow+=vec3(.017,.023,.081)*(.22+.65*wide)*high;
 glow+=vec3(.003,.028,.044)*exp(-9.*abs(warp+.097))*fine;
 glow+=vec3(.018,.039,.10)*exp(-9.1*abs(q.y-.158))*wide;
 glow+=(.23+band*.99)*starlight(v,122.,.63,.41,.226,25.37);
 glow+=(.59+band*.57)*starlight(v,53.,.73,.57,.589,9.2);
 glow+=starlight(v,28.,.81,.78,1.51,82.34);
 glow+=starlight(v,12.6,.908,1.256,2.45,105.3);
 float r=length(moon);
 return glow*curve(.029,.114,r)*curve(-.087,.283,q.y+.035)
   +vec3(.042,.076,.161)*exp(-9.19*r)+vec3(.185,.193,.216)*exp(-48.*abs(r-.022))*curve(-.015,.022,moon.x-moon.y);
}

void main(){
 vec2 pos=uv-.5;
 float screenEdge=ss(abs(pos.x)*1.9);
 vec2 q=vec2(pos.x*aspect,pos.y);
 float night=1.-day;
 vec2 v=q+vec2(.378+.17*fw.x,-.198);
 float band=exp(-abs(q.y-.090+q.x*.051)*6.2);
 vec3 dark=vec3(.002,.008,.034);
 vec3 indigo=mix(dark,vec3(.136,.223,.267),day);
 vec3 horizon=mix(vec3(.029,.081,.199),vec3(1.11,.655,.29),sqrt(day));
 horizon=mix(horizon,vec3(1.068,.286,.091),heat*.78);
 vec3 c=mix(indigo,horizon,band);
 vec2 st=(q+vec2(.12*fw.x+.004*mtime,0))*vec2(3.25,6.53);
 float clouds=noise(st)*.635+noise(st*2.23)*.273+noise(st*5.1)*.108;
 // Slow stratified cloud banks and a narrow luminous horizon.
 float high=noise(st*vec2(.739,2.6)-vec2(.009*mtime,.0));
 c*=1.+(clouds-.57)*.84;
 float low=curve(.13,.57,day)+curve(.032,.16,day)*.28;
 vec2 sun=q+vec2(.38+.17*fw.x,-.11);
 c+=vec3(1.,.282,.053)*exp(-abs(sun.y+.03*(high-.46))*16.)*low*(.24+.34*heat);
 c+=(.3+.38*clouds)*vec3(.003,.018,.047)*exp(-abs(q.y-.23)*7.)*night;
 c+=curve(.43,.85,.73*clouds+.3*high)*vec3(.197,.147,.121)*low;
 c+=vec3(.474,.22,.043)*exp(-length(sun)*6.)*heat;

 float l=length(v);
 c+=vec3(1.,.51,.19)*(.076+heat*.97)*exp(-l*5.);
 c=mix(vec3(.009,.014,.046),c,curve(-.53,.23,q.y));
 c*=1.-.33*screenEdge*screenEdge;
 c+=vec3(.007,.046,.079)*exp(-length(vec2(q.x*.65,q.y+.34))*3.);
 vec2 moon=q-vec2(min(.628,aspect*.345)+fw.x*.043,.32+.021*sin(.091*mtime)*curve(97.3,90.,nowSec));
 float r=length(moon);
 float mm=(1.-curve(.026,.0275,r))*curve(.0257,.0267,length(moon-vec2(-.009,.008)));
 c+=night*curve(.337,.095,day)*(vec3(3.14,2.22,1.31)*mm+vec3(.14,.19,.29)*exp(-21.*r));
 float stars=curve(18.91,8.8,T);
 if(stars>.0&&q.y>-.09){
   c*=1.-.276*stars*curve(.051,.32,q.y);
   c+=stars*firstLight(q,moon);
 }
 vec2 tile=q*30.+vec2(.12*mtime+fw.x,0);
 vec2 id=floor(tile);float phase=hash(id);
 vec2 point=fract(tile)-.22-.54*vec2(hash(id+18.),phase);
 float f=length(point);
 c+=(1.-stars)*step(.82,phase)*exp(-57.*f)*curve(-.04,.42,q.y)*night*vec3(1,.831,.632)*(.78+.41*cos(3.2*mtime+phase*83.));
 float sg=ss(length(q*vec2(.83,1.6)+vec2(0,.47)));
 c*=.69+.31*sg;
 frag=storeHdr(c,0.);
}
