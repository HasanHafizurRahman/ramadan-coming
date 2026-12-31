#pragma once
// The same +X-facing geometry works on water and land. Floating birds ride
// with the centre of buoyancy below the base of the wing.
// A directional coat grown on the rest surface. Each tuft inherits its
// parent's joint, including the primaries, ears, tail and swinging paws.
void groom(int first,F scale,bool bird,bool small){
 const int stop=world.faces.size(),lastBone=bones.size();
 int at=0,prev=-1;
 const F rate=(bird?(small?1060:1730):(small?6130:7730))/(scale*scale);
 while(at+1<lastBone&&bones[at+1].first<=first)at++;
 for(int i=first;i<stop;i++){
  auto f=world.faces[i];
  if(f.m.id!=FUR&&f.m.id!=FEATHER)continue;
  while(at+1<lastBone&&bones[at+1].first<=i)at++;
  int bone=bones[at].second;
  auto a=world.pt[f.a],b=world.pt[f.b],c=world.pt[f.c];
  V nn=cross(b.pos-a.pos,c.pos-a.pos);
  F area=.5f*sqrtf(nn.len2());
  u32 key=hash32(31719u*i+491);
  int count=int(area*rate+hash01(key));
  if(count==0)continue;
  if(prev!=bone){joint(bone);prev=bone;}
  for(int k=0;k<count;k++){
   auto rand=[&](){return hash01(++key);};
   F w=sqrtf(rand()),u=w*rand(),v=w-u;
   auto pt=[&](V a,V b,V c){return a*(1-w)+b*u+c*v;};
   V n=norm(pt(a.n,b.n,c.n));if(n.len2()<.98f)continue;
   // Short nap over the face, finer flecks on down, longer fur at the chest.
   F length=(bird?(small?.017f:.025f):(small?.031f:.033f))*scale*(.59f+.82f*rand());
   if(bone==1)length*=bird?.46f:.393f;
   if(!bird&&bone>=3)length*=.56f;
   V lay=(bird?V{-1,0,-.16}:bone==2?V{-.27,0,.80}:V{-.55,0,-.801})+V{.38f*rand()-.19f,.62f*rand()-.31f,.17f*rand()};
   V tangent=norm(lay-n*dot(n,lay));
   V across=norm(cross(n,tangent));
   V root=pt(a.pos,b.pos,c.pos)-n*(length*.087f);
   V tip=root+(tangent*.845f+n*(.177f+.421f*rand()))*length;
   V dx=across*(length*(.086f+.084f*rand()));
   V tipNormal=norm(n+tangent*.29f+across*(.33f*rand()-.165f));
   M mat=f.m*(.776f+.571f*rand());
   world.add(root+dx,root-dx,tip,mat,n,n,tipNormal);
  }
 }
}
void flock(V p,F s){
 int start=world.faces.size();
 const int id=tags.back().second;
 const bool duckling=(id-80)%6!=0,swim=id<86||id>=92;
 const int n=duckling?21:26;
 const bool pied=duckling&&id%3!=0;
 if(swim)p.z=-.181f*s;
 Sculpt b(p,s);b.tailored=true;
 M down(duckling?V{.918,.679,.271}:V{.846,.795,.65},FEATHER);
 M top(duckling?V{.613,.361,.123}:V{.673,.622,.482},FEATHER);
 M mandible(.971,.308,.024,BILL),orange(.774,.169,.014,BILL);
 M pupil(.006,.004,.002,EYE);
 if(pied){top=M(.271,.152,.064,FEATHER);down=down*(id%3==1?.956:.892);}
 joint(0);
 b.strand({{{-.421,0,.383},.004,.016},{{-.333,0,.326},.046,.087},
    {{-.224,0,.292},.115,.131},{{-.12,0,.267},.146,.161},{{.012,0,.256},.152,.165},
    {{.156,0,.266},.145,.138},{{.226,0,.292},.123,.099},{{.264,0,.332},.064,.064},
    {{.276,0,.355},.02}},down,n,Y);
 b.strand({{{.108,0,.29},.092},{{.174,0,.346},.101},{{.192,0,.406},.081},
    {{.194,0,.469},.063},{{.226,0,.531},.065},{{.251,0,.55},.054}},down,n);
 for(F j:{-1.f,1.f}){
   // Folded primaries sweep back out of the soft covert feathers.
   b.strand({{{-.37,.059f*j,.359},.006,.007},{{-.251,.105f*j,.331},.048,.036},
     {{-.135,.127f*j,.307},.072,.041},{{-.032,.135f*j,.297},.089,.039},
     {{.051,.131f*j,.306},.077,.034},{{.119,.118f*j,.323},.029,.021}},
     duckling?top:down*.944,n);
   for(int k=0;k<3;k++)for(int m=0;m<5;m++){
     F x=-.208f+.047f*m+.019f*(k%2),z=.352f-.028*k;
     F y=j*(.171f-1.44f*sq(x+.079f)-.91f*sq(z-.292f));
     V base={x,y,z};
     b.strand({{base+V{-.071f,-.017f*j,.016},.002},
       {base+V{-.026f,.0,.004},.016,.004},{base+V{.021f,-.007f*j,-.003},.006,.003}},
       (duckling?top:down)*(.68+.37*hash01(k*97+m*17+id)),6);
   }
   for(int i=0;i<(duckling?3:6);i++){
    F y=j*(.117f+i*.008f),z=.369f-i*.021f;
    b.strand({{{-.346f+.027f*i,y*.689f,z+.01f*i},.002},
      {{-.182f+.011f*i,y,z},.017,.014},{{-.069f+i*.008f,y*1.08f,z+.007f},.01,.009}},
      top*(.916+.121*(i%2)),5);
   }
 }
 joint(1);
 b.oval({.257,0,.555},duckling?V{.123,.106,.116}:V{.107,.091,.099},down,n,12);
 if(duckling)b.oval({.25,0,.598},{.109,.096,.078},top,n,10);
 b.strand({{{.314,0,.539},.048,.054},{{.352,0,.528},.032,.054},
           {{.384,0,.517},.021,.049},{{.425,0,.514},.017,.057},
           {{.45,0,.514},.014,.043},{{.461,0,.514},.006,.021}},mandible,n);
 b.strand({{{.331,0,.501},.014,.043},{{.415,0,.491},.007,.048},{{.447,0,.497},.005,.028}},orange,8);
 for(F j:{-1.f,1.f}){
  F y=(duckling?.098f:.081f)*j;
  if(pied){
    b.strand({{{.149,.063f*j,.55},.003},{{.196,.093f*j,.565},.014,.005},
      {{.242,.104f*j,.577},.013,.004},{{.303,.094f*j,.574},.013,.004},{{.33,.071f*j,.573},.004}},top*.61,7);
    b.strand({{{.174,.079f*j,.6},.002},{{.247,.104f*j,.59},.011,.004},{{.32,.086f*j,.589},.006}},down,6);
  }
  b.strand({{{.342,.044f*j,.507},.003},{{.409,.053f*j,.502},.0025},{{.446,.036f*j,.502},.001}},
          M(.275,.074,.006,BILL),6);
  b.oval({.301,y*.97f,.571},{.024,.013,.025},down*.59,14,8);
  b.oval({.304,y,.572},{.018,.012,.019},pupil,12,8);
  b.oval({.311f,y+.011f*j,.578},{.0051,.0041,.0051},M(1.03,.947,.836,EYE),8,5);
  b.oval({.372,.031f*j,.543},{.011,.005,.004},M(.219,.065,.006,BILL),6,4);
 }
 if(!swim)for(F j:{-1.f,1.f}){
  joint(j>0?2:3);
  V h{-.042,.072f*j,.025};
  b.strand({{{-.009,.072f*j,.174},.028},{{-.051,.072f*j,.089},.021},{h,.015}},orange,7);
  auto toe=[&](int i){return h+V{.118f-.022f*abs(i),.055f*i,-.018};};
  for(int i=-1;i<2;i++){
   if(i<1)tri(b(h),b(toe(i)),b(toe(i+1)),mandible);
   b.seam(h,toe(i),.012,mandible,.004);
  }
 }
 groom(start,s,true,duckling);
 joint(0);
}

// Slender village dog and a smaller, rounder veranda cat.
// Bones 1/2 are the skull and the tail. Bones 3–6 distinguish the four paw phases.
void companion(V p,F s,bool cat){
 int start=world.faces.size();
 Sculpt b(p,s);b.tailored=true;joint(0);
 M coat=cat?M(.617,.226,.033,FUR):M(.485,.195,.046,FUR);
 M bib(.676,.569,.427,FUR),ear(.247,.066,.015,FUR),sable(.058,.031,.015,FUR);
 M ink(.012,.008,.006,EYE);
 F k=cat?.853f:1.f;
 b.strand({{{-.362,0,.477},.051,.056},{{-.318,0,.442},.122,.102},
    {{-.223,0,.425},.14,.127},{{-.108,0,.442},.121,.105},{{.01,0,.435},.14,.114},
    {{.151,0,.418},.167,.126},{{.233,0,.438},.162,.113},{{.302,0,.475},.105,.088},
    {{.344,0,.509},.047,.06}},coat,20);
 b.strand({{{.147,0,.417},.133,.109},{{.218,0,.524},.134,.123},
   {{.283,0,.601},.109,.099},{{.342,0,.675},.093,.089}},coat,18);
 b.strand({{{.278,0,.336},.009,.018},{{.314,0,.411},.034,.067},
    {{.341,0,.503},.037,.066},{{.351,0,.568},.03,.051},
    {{.356,0,.583},.02,.055}},bib,13);
 
 if(!cat)for(int i=0;i<14;i++){
    F y=.073f*(i/7.f-1),z=.523f-.076f*abs(i/7.f-1);
    b.strand({{{.335,y,z+.025f},.011},{{.372,y*.71f,z-.039f},.009},
     {{.342,y*.9f,z-.103f-.021f*sinf(i*.93)},.001}},bib*(.86+.17f*hash01(2*i)),5);
 }
 if(cat)for(int i=0;i<6;i++){
  F x=-.258f+i*.077f;
  b.oval({x,0,.5f+.021f*cosf(1.5f*i)},{.016,.114,.046},ear*1.53,12,7);
 }
 joint(1);
 b.oval({.317,0,.639},{.121,.098,.113},coat,24,13);
 b.loft({{.384,.571,.068,.056},{.364,.608,.111,.094},{.374,.642,.124,.123},
    {.365,.695,.127,.123},{.347,.754,.109,.101},{.331,.798,.061,.059},
    {.33,.807,.005,.007}},coat,28);
 F nose=cat?.504f:.58f;
 b.strand({{{.414,0,.639},.068,.089},{{.45,0,.649},.063,.083},
    {{nose-.039f,0,.644},.047,.059},{{nose,0,.649},.028,.039}},
    cat?bib:coat*1.13,14);
 b.oval({nose,0,.656},{.025f,.041f*k,.029f*k},cat?M(.244,.059,.042,SKIN):ink,18,10);
 b.strand({{{.398,0,.593},.034,.074},{{.469,0,.588},.025,.068},
   {{nose-.017f,0,.611},.012,.028}},bib,13);
 if(!cat){
  b.strand({{{.423,0,.607},.015,.059},{{.503,0,.606},.019,.06},{{.567,0,.62},.009,.025}},ink,13);
  b.strand({{{.49,0,.6},.008,.037},{{.539,0,.591},.012,.033},{{.557,0,.565},.008,.019},
     {{.556,0,.559},.004,.009}},M(.455,.078,.067,SKIN),10);
 }
 for(F j:{1.f,-1.f}){
  if(cat){
   b.oval({.45f,.046f*j,.638},{.043,.052,.038},bib,12,6);
   for(int i=0;i<3;i++){
     F x=.409f-.025f*i;
     b.strand({{{x,.074f*j,.775f-.013f*i},.002},{{x,.109f*j,.734f-.012f*i},.011},{{x,.117f*j,.681f-.01f*i},.001}},ear,6);
   }
  }else{
   b.oval({.459f,.08f*j,.707},{.025,.02,.024},ear*.56,12,8);
   for(int i=0;i<4;i++)b.seam({.497f,.051f*j,.655f-.007f*i},{.554f,.107f*j,.661f-.012f*i},.0016,bib,.0006);
  }
  b.strand({{{.428,.081f*j,.627},.003},{{.483,.067f*j,.608},.005},
       {{nose-.013f,.032f*j,.618},.004}},sable,6);
  b.oval({.449f,.082f*j,.706},{.024,.024,.023},sable,15,9);
  b.oval({.463f,.091f*j,.708},{.016,.015,.016},cat?M(.242,.367,.158,EYE):M(.117,.054,.019,EYE),14,8);
  b.oval({.475f,.099f*j,.708},{.009,.008,.012},ink,11,6);
  b.oval({.481f,.104f*j,.715},{.0048,.0041,.0052},M(1.08,.98,.84,EYE),8,5);
  b.oval({.44f,.073f*j,.737},{.029,.013,.011},cat?coat*1.463:bib*.848,9,5,.46f*j);
  F z=(cat?.874:.913)+j*.012;
  b.strand({{{.321,.071f*j,.733},.064,.058},{{.319,.098f*j,.793},.051,.047},
    {{.286,.112f*j,z-.048f},.023,.031},{{.282,.131f*j,z},.005,.005}},cat?coat:ear*.83,18);
  b.strand({{{.365,.097f*j,.771},.009,.028},{{.356,.103f*j,.803},.012,.031},
    {{.304,.116f*j,z-.023f},.004,.004}},cat?M(.434,.118,.074,FUR):M(.379,.117,.063,FUR),12);
  if(cat)for(int r=0;r<4;r++)b.seam({.455f,.069f*j,.655f-.008f*r},{.51f,.191f*j,.659f-.015f*r},.002,bib,.001);
 }
 joint(2);
 if(!cat){
  b.strand({{{-.268,0,.47},.048},{{-.372,0,.509},.044},{{-.454,0,.559},.041},
    {{-.521,0,.66},.036},{{-.545,0,.744},.027},{{-.522,0,.819},.022},
    {{-.463,0,.852},.015}},coat,12);
  b.strand({{{-.471,0,.848},.017},{{-.426,0,.846},.012},{{-.392,0,.819},.002}},bib,10);
 }else{
  b.strand({{{-.282,0,.491},.037},{{-.418,0,.609},.04},{{-.469,.02,.816},.034},
    {{-.478,.032,.95},.033},{{-.551,.04,1.007},.029}},coat,11);
  b.strand({{{-.53,.04,1.003},.031},{{-.582,.042,.966},.029},{{-.586,.045,.913},.008}},bib,9);
 }
 for(int j:{1,-1})for(int front:{0,1}){
  joint((front?3:5)+(j<0));
  F y=j*.079,x=front?.218f:-.281f;
  if(front){
    b.strand({{{.19,y,.56},.047,.04},{{.213,y,.453},.09,.067},
     {{.181,y,.309},.061,.049},{{.211,y,.214},.038,.031},{{x,y,.118},.028},
     {{x,y,.078},.027}},coat,11);
  }else{
    b.strand({{{-.249,y,.523},.067,.051},{{-.251,y,.419},.115,.075},
      {{-.184,y,.302},.083,.053},{{-.225,y,.235},.061,.049},
      {{-.321,y,.144},.031},{{-.307,y,.093},.025}},coat,13);
  }
  b.strand({{{front?x:-.317f,y,.12},.03},{{x,y,.066},.026},{{x+.019f,y,.039},.034}},bib,9);
  b.oval({x+.028f,y,.033},{.062,.043,.032},bib,15,8);
  for(int r=-1;r<=1;r++)b.oval({x+.069f,y+.02f*r,.021},{.025,.013,.018},bib*.867,7,4);
 }
 groom(start,s,false,cat);
 joint(0);
}
