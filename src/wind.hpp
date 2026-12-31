// Motions evaluated in world space, not image warps. Refit the Embree BVH.
struct Range{int start,end;V center; F height;int type;};
vector<Range> motion;
vector<Pt> rest;
void prepMotion(){
 rest=world.pt;
}
void animate(F tick){
 for(auto& a:motion){
  V p=a.center;
  if(a.type==0){
   F h=.029f*sinf(2.47f*tick+p.x)+.013f*cosf(tick*3.82+p.y);
   F pitch=.008f*sinf(2*tick+p.y);
   V d={.066f*sinf(1.4f*tick+p.x),.048f*sinf(.94*tick+p.y),h};
   for(int i=a.start;i<a.end;i++){
    V pt=rest[i].pos;
    world.pt[i].pos=pt+d+Z*((pt.x-p.x)*pitch);
   }
  }else{
   F l=.23f*p.x+.12f*p.y;
   F gust=.067f*sinf(tick*1.9+l)+.149f*sinf(.867*tick+.4*l);
   if(a.type==2)gust*=.38;
   for(int i=a.start;i<a.end;i++){
    V pt=rest[i].pos;
    F b=sat((pt.z-p.z)/a.height);
    float v=(gust+.023f*sinf(tick*3.41f+pt.y*1.49f+pt.x))*b*b;
    world.pt[i].pos=pt+V{v,-v*.35f,-.078f*v*(pt.x-p.x)};
   }
  }
 }
 RTCGeometry g=rtcGetGeometry(world.scene,0);rtcUpdateGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0);rtcCommitGeometry(g);rtcCommitScene(world.scene);
}
