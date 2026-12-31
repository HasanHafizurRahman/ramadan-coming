#pragma once
// The family share a bone layout, but have different skulls, hairlines,
// hands, shoulders, posture, clothes and footwear.
void portrait(const Sculpt &b,F h,bool child,bool veil,bool cap,bool beard,bool near,M skin,M cloth,F seed){
 const F k=child?1.251f:veil?1.006f:1.019f;
 const F widen=child?1.079f:veil?1.025f:1.031f;
 const int N=near?36:14;
 auto H=[&](F x,F y,F z){return V{.026f+(x-.026f)*k,y*k*widen,1.485f-h+(z-1.485f)*k};};
 auto part=[&](F x,F y,F z,V r,M c,int div=9,F a=0.f){
   b.oval(H(x,y,z),r*k,c,near?div:5,near?max(div/2,4):3,a);
 };
 M dark(.014,.007,.005,HAIR),hair=dark*(.79f+.91f*seed),lip(skin.color*V{.805,.399,.438},SKIN);
 if(!near&&!child&&seed>.829)hair=M(.123,.096,.078,HAIR)*(.8+seed);
 // Sample the skin and the attached features from one profile. The sockets,
 // zygoma and corner of the jaw are part of the head, with no cheek spheres.
 vector<Section> skull{
   {.066,1.476,.027,.035},{.055,1.486,.054,.05},{.042,1.502,.074,.065},
   {.034,1.517,.088,.074},{.029,1.531,.096,.081},{.024,1.546,.101,.087},
   {.022,1.561,.103,.092},{.022,1.578,.105,.095},{.021,1.591,.105,.096},
   {.021,1.603,.104,.096},{.020,1.616,.105,.096},{.019,1.628,.11,.096},
   {.017,1.642,.113,.096},{.011,1.664,.114,.096},{.005,1.69,.106,.094},
   {0,1.713,.093,.085},{0,1.732,.072,.065},{0,1.75,.033,.032},{0,1.756,0,0}
 };
 if(child)for(auto &q:skull){
   F w=sm(1.577,1.498,q.z);
   q.ry*=1.f+.127f*w;
   q.rx+=.006f*w; q.x-=.0045f*w;
 }
 if(near)skull=fairProfile(skull);
 auto bell=[](F x){return expf(-x*x);};
 auto sculpt=[&](F x,F y,F z){
   F cheek=(child?.0095f:.0064f)*bell((z-1.568)/.027)*bell((abs(y)-.052)/.031);
   F socket=.0065*bell((z-1.605)/.016)*bell((abs(y)-.039)/.028);
   F muzzle=.0029*bell((z-1.53)/.018)*bell(y/.023);
   F brow=.0023*bell((z-1.625)/.012)*bell((abs(y)-.039)/.03);
   F jaw=.002*bell((z-1.498)/.012)*bell(y/.032);
   x+=brow+jaw;
   return x+cheek+(.009f*abs(y)/.095f)*sm(1.48,1.54,z)*sm(1.685,1.632,z)+muzzle-socket;
 };
 auto face=[&](F y,F z,F lift=0.f){
   int r=1;while(r<int(skull.size()-1)&&skull[r].z<z)++r;
   Section l=skull[r-1],u=skull[r];F t=sat((z-l.z)/(u.z-l.z));
   F s=y/max(.001f,lerp(l.ry,u.ry,t));
   F f=lerp(l.x,u.x,t)+lerp(l.rx,u.rx,t)*sqrtf(max(0.f,1-s*s));
   return H(sculpt(f,y,z)+lift,y,z);
 };
 b.surface(near?46:16,near?36:9,true,skin,[&](int r,F t){
   auto q=skull[r*(near?1:2)];F a=TAU*t,x=cosf(a),y=sinf(a)*q.ry;
   F d=q.x+q.rx*x;
   return H(lerp(d,sculpt(d,y,q.z),sm(.2,.51,x)),y,q.z+.028f*sm(.1,.8,-x)*sm(1.584,1.493,q.z));
 });
 const F z=child?1.598f:1.604f;
 for(int j:{-1,1}){
  if(!veil)part(.005,j*.092,1.575,{.023,.015,.037},skin*.89,10);
  if(!near){
   part(.117,.039*j,z,{.007,.014,.007},hair,6,-j*.44);
   part(.12,.038*j,z+.018,{.007,.023,.003},hair,6,-j*.36);
   continue;
  }
  if(!veil){
   part(.009,.105*j,1.577,{.014,.004,.023},lip*.88,9);
   part(.018,.105*j,1.569,{.01,.005,.012},skin,8);
  }
  // 16 aperture, 17 iris, 18 eyebrows, 19 lip line, 20/21 vermilion,
  // 22/23 upper/lower lid. Each patch deforms in the same anatomical space.
  const F o=child?.039f:.04f, half=child?.0253f:veil?.0239f:.0224f;
  auto lidAt=[&](F u,F w,F pad=0.f){
    F x=2*u-1,rad=max(.0f,1-x*x),y=j*(o+half*x);
    F v=z+.0018f*x+(w-.4f)*(child?.0224f:veil?.0198f:.0178f)*powf(rad,.684f);
    return face(y,v,.0037f+.0045f*rad+pad);
  };
  joint(16);
  b.surface(16,5,false,M(.481,.39,.323,EYE),[&](int i,F u){return lidAt(u,i*.2f);},j<0);
  joint(17);
  // Iris follows the curvature of the exposed eye. Keep specular points small.
  auto iris=[&](F r,F front,F dz,M mat){
    b.surface(16,3,true,mat,[&](int i,F t){
      F a=TAU*t,rr=r*i/3,y=j*(o-.0016f)+cosf(a)*rr,v=z+dz+sinf(a)*rr;
      return face(y,v,front-.0011f*i*i/9);
    },true);
  };
  iris(child?.0113:.00983,.0101,.0014,M(.018,.008,.005,EYE));
  iris(child?.0092:.00835,.0112,.0008,M(.135,.058,.022,EYE));
  iris(child?.00694:.0065,.0128,.002,M(.006,.003,.002,EYE));
  b.oval(face(j*(o-.0016)+.0032,z+.0054,.0143),V{.00169,.00296,.00285}*k,M(1.05,.994,.839,EYE),8,4);
  for(int v:{0,1}){
    joint(v?22:23);
    b.surface(16,3,false,v?skin*.875:skin*.969,[&](int i,F t){
     V p=lidAt(t,v,.0021); F f=i/3.f;
     return mix(p,face(j*(o+half*(2*t-1)),z+(v?.021f:-.015f)+.002f*(t-.5f),-.0006),f)
                +X*(.0035f*k*sinf(f*PI));
    },j*(v?1:-1)<0);
    vector<Knot> rim;
    for(int i=0;i<=14;i++){
     F t=i/14.f;
     rim.push_back({lidAt(t,v,.0034f),k*(.0005f+(.4f+.6f*sinf(t*PI))*(v?(veil?.0019f:.00143f):.00046f))});
    }
    b.strand(rim,v?M(.038,.015,.009,HAIR):lip*.84,6,Z);
  }
  joint(18);
  vector<Knot> brow;
  for(int i=0;i<=11;i++){
    F u=i/11.f,y=(.015f+.054f*u)*j;
    F height=z+(child?.026f:veil?.024f:.0225f)+.0054f*sinf(PI*u)-.0035f*u+.0011f*j;
    brow.push_back({face(y,height,.0015f),.0024f*k,(.0009f+(child?.00233f:veil?.00275f:.0042f)*sm(1.05,.43,u))*(.8f+.29f*sinf(u*PI))*k});
  }
  b.strand(brow,M(.046,.019,.009,HAIR)*(child?1.86:1.14),8,Z);
  joint(2);
  part(.133,.011*j,1.556,{.009,.009,.006},skin*.911,10);
  part(.137,.01*j,1.552,{.0038,.0041,.002},lip*.41,8);
 }
 // Continuous tapered nose, including the transition into the brow and philtrum.
 if(near)b.surface(14,8,false,skin,[&](int i,F t){
   F zz[]={1.548,1.552,1.557,1.563,1.573,1.593,1.611,1.624,1.635};
   F w[]={.009,.014,.018,.019,.016,.013,.012,.014,.018};
   F ridge[]={.001,.013,.024,.027,.021,.012,.007,.003,.0};
   F u=t*2-1;
   return face(w[i]*u,zz[i],(child?.74f:veil?.87f:1.f)*ridge[i]*powf(max(.000001f,1-u*u),1.68f)-.00055f);
 });
 else part(.125,0,1.572,{.019,.011,.024},skin*.95,6);
 if(near){
   auto mouth=[&](F u,int row,F f){
    F v=2*u-1,y=(child?.027f:.029f)*v,w=1-v*v;
    F line=1.528f+(child?.0046f:veil?.0041f:.0029f)*v*v-.0011f*bell(v/.2);
    F cupid=.0048f+.0023f*bell((abs(v)-.284)/.21);
    F zz=line+w*(row==20?lerp(.0004,cupid,f):row==21?lerp(-.0075,-.00086,f):lerp(-.0014,.0008,f));
    return face(y,zz,.0016f+w*(row==19?.0044f:.0033f+.0023f*sinf(PI*f)));
   };
   for(int row:{19,20,21}){
    joint(row);
    b.surface(20,4,false,row==19?M(.059,.011,.008,SKIN):row==20?lip*.84:lip*1.12,[&](int i,F t){return mouth(t,row,.25f*i);});
   }
   joint(2);
 }else part(.123,0,1.528,{.004,.02,.0028},lip*.59,7);
 if(beard){
  M chin=hair*1.49;
  for(int j:{-1,1}){
    b.strand({{H(.031,j*.092,1.62),.008f*k},{H(.042,j*.088,1.568),.009f*k},
       {H(.061,j*.073,1.528),.012f*k},{H(.085,j*.05,1.5),.015f*k},
       {H(.099,0,1.482),.016f*k}},chin,near?10:5);
    if(near){
      vector<Knot> line;
      for(int i=0;i<=8;i++){
        F t=i*.125f;
        line.push_back({face((.002+.03*t)*j,1.541-.012*t*t,.0023),k*(.0017f+.0026f*sinf(PI*t))});
      }
      b.strand(line,hair*1.74,7);
    }
  }
  if(near)for(int i=0;i<131;i++){
   F y=.137f*(hash01(i*31+837)-.5f),z=1.488f+.032f*sq(y/.069f)+.013f*hash01(2431+i);
   V a=face(y,z,.005),end=a+V{-.001f,.0023f*sinf(i*3.1),-.009f-.012f*hash01(i+164)};
   b.seam(a,end,.00191,chin*(.84+.76*hash01(i*7+11)),.00037,3);
  }
  part(.067,0,1.479,{.045,.051,.023},chin,12);
  if(near)b.surface(34,7,false,chin,[&](int i,F t){
    F u=2*t-1,f=i/7.f, zz=lerp(1.485f+.043f*u*u,1.505f+.034f*u*u,f);
    return face(.071*u,zz,.003f+.0013f*cosf(49*u)+.003f*(1-f));
  });
 }
 if(!veil){
  // Hair cap follows the hairline down behind the ears, with an asymmetric part.
  b.surface(N,10,true,hair,[&](int r,F t){
   F a=t*TAU,f=r*.1f,slope=sm(-.31,.794,cosf(a));
   F alpha=lerp(-.87f+slope*1.142f+.047f*sinf(9*a+seed*5),1.57f,f);
   F m=cosf(alpha)*(1+.021f*sin(7*a+alpha));
   return H(.006+.123*m*cosf(a),.11*m*sinf(a),1.63+.147*sinf(alpha));
  });
  if(near)for(int j:{-1,1})for(int i=0;i<10;i++){
    F a=1.036f+.048f*i,bend=.048f*cosf(i*1.81f);
    auto tuft=[&](F u,F z){return H(.01+.122f*cosf(u),j*.11f*sinf(u),z);};
    b.strand({{tuft(a,1.685),.008f*k},{tuft(a+.08,1.637),.008f*k},
        {tuft(a+.11+bend,1.604+.016f*cosf(i)),.001f*k}},hair*(.82+.089*i),5);
  }
  if(!cap&&near)for(int i=0;i<7;i++){
   F y=(i-3)*.023f;
   b.strand({{H(.069,y-.024,1.741),.006f*k},{H(.107,y,1.721),.022f*k},
             {H(.116-.008*abs(i-3),y+.017,1.681+.009*sinf(i)),.012f*k},
             {H(.116-.007*abs(i-3),y+.028,1.663+.008*sinf(i)),.001f*k}},hair*(1+.122*i),7);
  }
  if(cap){
   M top(.609,.56,.453,COTTON);
   auto hat=[&](F low,F high,F r1,F r2,M m){
    b.surface(N,1,true,m,[&](int i,F t){
     F a=t*TAU,ra=i?r2:r1;
     return H(.009+ra*cosf(a),.883*ra*sinf(a),(i?high:low)+.012f*std::cos(a));
    });
   };
   hat(1.652,1.666,.12,.124,top*.562);hat(1.666,1.712,.124,.121,top);
   hat(1.712,1.747,.121,.108,top*.792);hat(1.747,1.77,.108,.087,top);
   hat(1.77,1.779,.087,.068,top*.91);
   // The crown is a closed, level disc under the embroidered seams.
   b.surface(N,3,true,top,[&](int i,F t){
     F a=TAU*t,r=1.f-i/3.f;
     return H(.009+.068*r*cosf(a),.060044*r*sinf(a),1.79-.011*r*r+.012f*r*cosf(a));
   });
   if(near){
    hat(1.663,1.669,.125,.125,M(.424,.307,.167,SATIN));
    hat(1.709,1.715,.123,.123,top*.493);
    hat(1.74,1.745,.113,.111,top*.66);
    part(.009,0,1.79,{.016,.013,.006},top*.722,8);
    for(int i=0;i<24;i++){
     F t=i*TAU/24;
     auto spot=[&](F a,F z){return H(.009+.124f*cosf(a),.11f*sinf(a),z+.012f*cosf(a));};
     b.seam(spot(t-.078,1.683),spot(t,1.699),.0023f*k,top*.696);
     b.seam(spot(t,1.699),spot(t+.078,1.683),.0023f*k,top*.696);
    }
   }
  }
 }else{
  // Cut the opening from the actual contour. The border falls beneath the chin.
  struct Hood{F z,front,back,width,gap;};
  vector<Hood> rows={{1.411,.122,-.137,.131,.06},{1.475,.134,-.135,.126,.07},
    {1.52,.121,-.137,.12,.676},{1.579,.131,-.139,.117,.936},{1.637,.144,-.129,.116,.797},
    {1.675,.146,-.117,.11,.41},{1.692,.141,-.111,.105,.01},{1.737,.104,-.095,.089,0},
    {1.776,.06,-.054,.049,0},{1.788,0,0,0,0}};
  if(near){
   vector<Hood> fall;
   for(int i=0;i<9;i++){
    Hood a=rows[max(0,i-1)],r=rows[i],s=rows[i+1],d=rows[min(9,i+2)];
    auto mid=[&](F Hood::*k){return fairMid(a.*k,r.*k,s.*k,d.*k);};
    fall.push_back(r);
    fall.push_back({mid(&Hood::z),mid(&Hood::front),mid(&Hood::back),mid(&Hood::width),max(.0f,mid(&Hood::gap))});
   }
   fall.push_back(rows.back());rows.swap(fall);
  }
  auto hood=[&](int i,F t){
   auto r=rows[i];F a=r.gap+t*(TAU-2*r.gap);
   F drape=.004f*cosf(8*a+(near?.34f:.68f)*i)*sm(1.78,1.675,r.z);
   drape+=.007f*sinf(3*a-.51f*i)*sm(1.62,1.468,r.z);
   return H(lerp(r.back,r.front,.5+.5*cosf(a))+drape,sinf(a)*(r.width+drape),r.z);
  };
  b.surface(N,rows.size()-1,false,cloth*1.076,hood);
  for(F t:{0.f,1.f}){
   vector<Knot> edge;
   for(int i=0;i<=(near?12:6);i++)edge.push_back({hood(i,t),near?.005f:.004f});
   b.strand(edge,M(.902,.493,.151,SATIN),5,X);
  }
 }
}

// Full sleeves compress at the elbow. A thumb opposes four slightly cupped fingers.
void hand(const Sculpt& b,V w,F j,bool near,bool grip,bool idle,M skin){
 V d=idle?V{.315,0,-.95}:X,up=cross(d,Y);
 auto A=[&](F x,F y,F z){return w+d*x+Y*y+up*z;};
 b.strand({{A(-.021,0,0),.026,.029},{w,.025,.031},{A(.046,0,.001),.023,.042},
           {A(.076,0,-.002),.016,.04},{A(.092,0,-.012),.011,.033}},skin,near?9:5);
 if(!near){
   b.strand({{A(.061,0,-.002),.018,.038},{A(.099,0,-.006),.014,.036},
      {A(.133,.002,grip?-.031:-.017),.01,.026},{A(.142,.006,grip?-.043:-.023),.004,.014}},skin,6);
   b.strand({{A(.016,-.019*j,0),.017},{A(.047,-.041*j,.007),.014},{A(.091,-.049*j,.005),.006}},skin,5);
   return;
 }
 for(int i=0;i<4;i++){
   F v=(i-1.5f)*.019f*j,L=.148f-.008f*abs(i-1)-.007f*(i==3);
   b.strand({{A(.069,v,0),.0108f},{A(.104,v*1.04,-.003),.0096f},
     {A(L-.016,v*1.07,grip?-.019:-.013),.0086f},
     {A(grip?L-.019:L,v,grip?-.046:-.024),.0071f},
     {A(grip?L-.026:L+.006,v,grip?-.052:-.029),.002f}},skin,6);
 }
 b.strand({{A(.01,-j*.022,0),.016},{A(.046,-j*.047,.005),.014},
    {A(.075,-j*.051,.014),.011},{A(.092,-j*.047,.012),.006}},skin,7);
}

F castSize[256]={};
void figure(V base,F s,F angle,int outfit,int role=0){
 const int id=tags.back().second;
 const bool rig=performer(id),near=rig||id==152||id==244||id==245||id==243,child=s<.80f,sit=role==2||role==5;
 const bool veil=outfit==1||outfit==2,cap=!veil&&(role==1||outfit==0||outfit==4||outfit==5);
 const bool father=outfit==0&&!child;
 Sculpt b(base,s,angle);b.tailored=near;
 auto part=[&](int i){joint(i);};
 castSize[id]=s;
 F dye=R(.74,1.08),tone=R(.73,1.3),seed=hash01(int(257*base.x+1321*base.y));
 M skin=M(.37,.155,.078,SKIN)*tone,cloth(kurta[outfit%9].color*dye,COTTON);
 if(!rig&&id>=210&&id<238){
   V dyes[]={{.029,.167,.156},{.721,.465,.234},{.259,.229,.264},{.464,.598,.55},{.291,.038,.049},{.145,.28,.381},{.73,.642,.521}};
   cloth=M(dyes[int(seed*6.99f)],COTTON)*dye;
 }
 if(rig&&child){skin=M(.461,.218,.114,SKIN);cloth=M(.781,.334,.029,COTTON);}
 if(rig&&veil){skin=M(.435,.201,.108,SKIN);cloth=M(.219,.032,.062,COTTON);}
 if(rig&&father){skin=M(.323,.138,.068,SKIN);cloth=M(.496,.442,.362,COTTON);}
 if(id==133){cloth=M(.024,.195,.161,COTTON);skin=M(.342,.151,.076,SKIN);}
 if(id==140){cloth=M(.026,.161,.166,COTTON);skin=M(.38,.174,.089,SKIN);}
 if(id==170)cloth=M(.028,.217,.284,COTTON);
 if(id>=180&&id<210){
  V colors[]={{.62,.56,.47},{.081,.283,.25},{.37,.442,.481},{.537,.396,.241},{.12,.197,.26}};
  cloth=M(colors[int(seed*4.99f)],COTTON)*dye;
 }
 const bool abba=id==76||id==5||id==142||id==149||id==195;
 if(abba){cloth=M(.538,.469,.357,COTTON);skin=M(.323,.138,.068,SKIN);}
 if((child&&rig)||id==197)cloth=M(.605,.241,.026,COTTON);
 if(id==139)cloth=M(.22,.51,.56,COTTON);
 if(id==138)cloth=M(.287,.376,.343,COTTON);
 const F h=sit?.54:0,wide=child?.937f:veil?.932f:lerp(.926,1.052,seed);
 int N=near?42:16,m=near?18:8;
 M pants=veil?cloth*.645:child||id==170?M(.041,.066,.088,COTTON):M(.357,.331,.263,COTTON);
 M trim=id==133?M(.756,.458,.183,SATIN):veil?M(.724,.365,.127,SATIN):child?M(.455,.128,.029,SATIN):cloth*.64;
 M shoe(.073,.035,.018,HAIR);
 auto Q=[&](F x,F y,F z){return V{x,y,z-h};};

 part(0);
 for(int j:{-1,1}){
   int bone=j>0?9:12;
   if(sit){
    // The shins cross below the knee line. Fabric bunches where the leg meets the mat.
    V a={-.01f,.113f*j,.194f},k={.257f,.302f*j,.142f},f={.322f,-j*.137f,.076f};
    b.strand({{a-X*.063,.092,.114},{a,.131,.127},{mix(a,k,.526),.12,.124},
      {k,.104,.107},{k+X*.067,.058,.082}},pants,m,Z,.062);
    b.strand({{k-Y*(j*.005),.095},{k+X*.075-Y*j*.061,.087},
       {V{.364f,.116f*j,.101f+j*.012f},.087,.096},{f,.057}},pants*.91,m,Z,.068);
    if(near)b.oval({.315f,-j*.167f,.067f},{.102,.064,.043},skin*.89,9,5,j*.39);
   }else{
    V hip{0,j*.093f,.852},knee{.029,j*.096f,.459},ankle{0,j*.098f,.09};
    part(bone);
    b.strand({{hip+Z*.04,.074},{hip,.097,.083},{mix(hip,knee,.42),.095,.081},
     {mix(hip,knee,.87),.085,.078},{knee,.081},{knee-Z*.036,.059}},pants,m,Y,.057);
    if(rig&&id!=170){
     // Split side panels follow the thigh independently as each knee passes under the hem.
     F end=veil?.967f:child?.742f:.714f;
     b.strand({{mix(hip,knee,-.047),.117f,.095f},{mix(hip,knee,.351),.12f,.101f},
       {mix(hip,knee,end-.051),.11f,.103f},{mix(hip,knee,end),.106f,.099f}},cloth,m,Y,.044);
    }
    part(bone+1);
    b.strand({{knee+Z*.064,.052},{knee,.082,.081},{mix(knee,ankle,.377)-X*.017,.081,.077},
     {mix(knee,ankle,.69),.062,.063},{ankle+Z*.061,.069,.065},{ankle+Z*.022,.058}},pants,m,Y,.073);
    part(bone+2);
    b.strand({{ankle+Z*.048,.041},{ankle,.042},{ankle-Z*.041,.047}},skin,m);
    V sole=ankle-Z*.09;
    b.strand({{sole+V{-.06,0,.052},.008,.029},{sole+V{-.035,0,.059},.041,.048},
     {sole+V{.047,0,.066},.042,.05},{sole+V{.111,0,.046},.023,.056},
     {sole+V{.179,0,.04},.018,.048},{sole+V{.188,0,.038},.003,.03}},skin*.88,m);
    if(id!=5&&role!=1){
     b.oval(sole+V{.066,0,.016},{.14,.062,.016},shoe,m,4);
     if(near)for(int i:{-1,1})
      b.seam(sole+V{.059f,i*.056f,.031f},sole+V{.127,0,.079},.013,shoe);
     if(near)b.oval(sole+V{.132,0,.062},{.044,.059,.017},shoe,11,6);
    }
   }
 }
 part(1);
 vector<Section> coat;
 if(sit){
  coat={{.005,.034,.205,.227},{.042,.129,.26,.284},{.065,.189,.258,.289},
        {.026,.264,.189,.236},{.006,.344,.153,.204}};
 }else{
  F z=id==170?.811f:veil?.401f:child?.526f:.564f;
  coat={{.011,z,.171f,.224f*wide},{.008,z+.046f,.166f,.22f*wide},{0,.88,.149f,.194f*wide}};
 }
 for(auto r:vector<Section>{{-.005,.956,.129,.176},{-.009,1.055,.117,.159},{.001,1.163,.121,.165},
   {.009,1.264,.131,.181},{-.005,1.342,.123,.196},{-.014,1.381,.11,.201},
   {-.009,1.411,.091,.162},{.003,1.448,.079,.083},{.008,1.451,.062,.061}}){
   r.z-=h;r.ry*=wide;coat.push_back(r);
 }
 // Woven cotton drapes vertically. Compression at the waist breaks the
 // vertical folds, and a narrow double-turned edge follows the low hem.
 if(near)coat=fairProfile(coat);
 const int steps=near?2:1;
 auto tunic=[&](int i,F t){
   int l=min(i/steps,int(coat.size()-2));
   Section u=coat[l],v=coat[l+1];
   F f=F(i-l*steps)/steps,z=lerp(u.z,v.z,f),x=lerp(u.x,v.x,f);
   F a=t*TAU,phi=TAU*seed,r=z+h,hem=sm(coat[0].z+.29,coat[0].z,z);
   F pull=sm(.802,1.095,r)*sm(1.325,1.043,r);
   // Tension folds start at the placket, fan over the hips and soften at the edge.
   F pleats=.049f*sinf(a*6+phi+3*r)+.036f*cosf(a*9-2.2f*r+phi);
   F stretch=sm(.94,1.165,r)*sm(1.42,1.197,r);
   pleats+=.027f*stretch*sinf(a*4.f+4*r)+.022f*cosf(13*a+2*phi)*hem;
   F width=1+pleats*(.69f+.66f*hem+.23f*pull)+pull*.054f*sinf(r*46+4*sinf(2*a)+phi);
   F swing=sinf(4*a+phi)*.008f+cosf(2*a)*.006f;
   F dy=lerp(u.ry,v.ry,f)*sinf(a)*width;
   return V{x+lerp(u.rx,v.rx,f)*cosf(a)*width,dy,z+swing*hem+.006f*pull*sinf(5*a+phi)};
 };
 b.surface(N,steps*(coat.size()-1),true,cloth,tunic);
 if(near)b.surface(N,1,true,cloth*.776,[&](int i,F t){return tunic(0,t)+Z*(i*.011)+xy(t*TAU)*.00195;});
 b.strand({{Q(-.002,0,1.392),.078},{Q(.007,0,1.442),.062},
           {Q(.024,0,1.527),.062},{Q(.012,0,1.553),.054}},skin*.81,m);
 if(!veil){
   b.loft({{.003f,1.406f-h,.094,.109},{.009f,1.444f-h,.076,.087},{.009f,1.463f-h,.074,.083}},cloth*1.084,m);
   if(near){
    if(child)for(int i=0;i<8;i++){
      F z=1.36f-.027f*i,x=.14f-.23f*abs(z-1.264f);
      for(F f:{-1.f,1.f}){
        V v=Q(x+.002,f*.019,z);
        b.seam(v,v+Y*(f*.018)+Z*.012,.0031,M(.92,.534,.129,SATIN));
        b.seam(v,v+Y*(f*.018)-Z*.012,.0031,trim);
      }
    }
    for(F f:{-.014f,.014f})b.strand({{Q(.089,f,1.458),.004},{Q(.106,f,1.366),.005},
      {Q(.145,f,1.264),.004},{Q(.121,f,1.164),.004},{Q(.116,f,1.12),.003}},trim,5);
    for(int k=0;k<4;k++)b.oval(Q(.139-.014*abs(2-k),0,1.39-.067*k),{.005,.008,.008},M(.42,.212,.037,BRASS),6,4);
   }
 }
 for(int j:{-1,1}){
  V sh=Q(0,j*.195,1.373),e=Q(.032,j*.218,1.081),w=Q(.091,j*.212,.84);
  if(role==1)w=Q(.144,j*-.028,1.157+j*.027);
  if(sit||role==3)w=Q(.346,j*.102,1.01);
  if(role==4)w=Q(.324,j*.223,1.162);
  const int arm=j>0?3:6;part(arm);
  F width=(child?.88f:veil?.91f:.968f);
  b.strand({{sh+Z*.054-Y*j*.059,.037,.031},{sh+Z*.028-Y*j*.028,.064f*width,.068f*width},{sh-Y*j*.012,.079f*width,.078f*width},
     {mix(sh,e,.231),.079f*width,.076f*width},{mix(sh,e,.71),.069f*width,.067f*width},
     {e,.071f*width,.063f*width},{e-Z*.047,.041}},cloth,m,Y,.051);
  part(arm+1);
  F len=veil?.936f:father?.725f:child?.878f:.645f;
  auto A=[&](F d){return mix(e,w,d);};
  b.strand({{A(-.11),.052},{A(.04),.067f*width},{A(.29),.071f*width},
     {A(len-.271),.066f*width},{A(len-.15),.056f*width},{A(len-.09),.064f*width},{A(len),.05f*width}},cloth*.97,m,Y,.067);
  b.strand({{A(len-.092),.064f*width},{A(len-.03),.061f*width},{A(len+.006),.055f*width}},trim,m);
  b.strand({{A(len-.04),.046f*width},{A(len+.034),.043f*width},
     {w,.029},{w+norm(w-e)*.014,.022}},skin,m);
  if(near){
    // Fold just above the stitched cuff, with a narrow double edge.
    for(F off:{-.074f,-.027f})
     b.strand({{A(len+off-.009f),(.062f-off*.06f)*width},
               {A(len+off+.005f),(.061f-off*.06f)*width}},cloth*1.16,m);
  }
  part(arm+2);hand(b,w,j,near,role==4||id==170||id==152||id==245,!rig&&role==0&&id!=152&&id!=245,skin);
 }
 part(1);
 if(veil){
  // Draped shawl, built clear of the face, over the neckline and both shoulders.
  vector<Section> fall={{.004,1.182,.143,.167},{.005,1.242,.158,.195},{-.01,1.312,.154,.24},
    {-.027,1.39,.146,.253},{-.015,1.431,.128,.199},{-.008,1.488,.115,.133},{-.027,1.537,.102,.111}};
  auto mantle=[&](int i,F t){
    auto q=fall[i];F a=t*TAU;
    F d=1+.051*cosf(a*7-.26*i)+.036*sinf(a*4+.24*i);
    return Q(q.x+q.rx*cosf(a)*d,q.ry*sinf(a)*d,q.z-(1.f-i/(fall.size()-1.f))*(.107f*cosf(a+.48f)+.082f*cosf(2*a)+.014f*sinf(4*a+.91f)));
  };
  if(near)fall=fairProfile(fall);
  if(rig)joint(24);
  b.surface(N,fall.size()-1,true,cloth*1.165,mantle);
  b.surface(N,1,true,trim,[&](int i,F t){return mantle(0,t)+Z*i*.011+xy(t*TAU)*.003;});
  if(near){
   b.surface(N,1,true,trim*.821,[&](int i,F t){return mix(mantle(0,t),mantle(1,t),.296f+.035f*i)+xy(t*TAU)*.003;});
   for(int i=0;i<36;i++){
     F t=i/36.f;
     auto P=[&](F a,F z){return mix(mantle(0,t+a),mantle(1,t+a),z)+xy((t+a)*TAU)*.004;};
     b.seam(P(-.012,.31),P(0,.51),.0027,trim*.907);
     b.seam(P(.012,.31),P(0,.51),.0027,trim*.907);
   }
  }
  if(near)for(int j:{-1,1}){
   vector<Knot> tail;
   for(int i=0;i<7;i++)tail.push_back({mantle(near?i*2:i,j*.081+.023*i),.006});
   b.strand(tail,cloth*1.44,6);
  }
 }else if(abba){
  // A red checked gamcha wraps over one shoulder, with woven edges and loose ends.
  vector<V> scarf={Q(-.144,-.126,.883),Q(-.154,-.123,1.183),Q(-.112,-.118,1.367),
    Q(-.025,-.124,1.454),Q(.086,-.124,1.403),Q(.15,-.105,1.279),
    Q(.15,-.097,1.013),Q(.178,-.097,.831)};
  if(rig)joint(25);
  int count=near?5:1;
  auto point=[&](int i,F t){
   F w=t-.5f,r=F(i)/count;int l=min(6,i/count);
   V x=mix(scarf[l],scarf[l+1],r-l);
   F d=.009f*cosf(6*PI*t+.41*r)+.003f*sinf(3*r+5*w);
   return x+V{d,w*.181f,d*.8f+.017f*w};
  };
  b.surface(near?20:5,7*count,false,M(.39,.018,.011,SATIN),point);
  for(F t:{.055f,.9f})b.surface(1,7*count,false,rice,[&](int i,F x){return point(i,t+x*.054)+V{.004,0,.004};});
  if(near)for(int i=0;i<10;i++){
    V p=point(7*count,.1f*i);b.seam(p,p-Z*(.028+.009*cosf(i)),.003,red,.001);
  }
 }
 part(2);portrait(b,h,child,veil,cap,father||(!child&&seed>.63&&!veil),near,skin,cloth,seed);
 part(15);
 if(id==132){
   V plate=b(.356,0,1.024);
   table::dish(plate-Z*.006,.171,.035,true,true);
   table::jilapi(plate+V{.061,-.018,.04},.692,.61,17,true);
   table::piyaju(plate+V{-.076,-.026,.051},.065,11,true);
   table::dateFruit(plate+V{-.013,.084,.061},.881,.035,121,true);
   // Cover the food for the walk, with a hand-stitched two-colour hem.
   auto cover=[](int i,F t){
     F v=i/16.f, a=2*PI*t;
     return V{.356,0,1.024}+xy(a)*(.267*v+.014*v*v*sinf(14*a))+Z*(.184-.181*powf(v,3)+.021*v*v*cosf(13*a));
   };
   b.surface(52,16,true,M(.877,.791,.559,COTTON),cover,true);
   for(int i:{14,15})b.surface(52,1,true,i==14?M(.014,.311,.298,COTTON):M(.894,.384,.042,COTTON),[&](int k,F t){return cover(i+k,t)+Z*.006;});
 }else if(role==3){
   b.vessel({.356,0,1.024},{{-.012,0},{0,.109},{.022,.192},{.04,.194},{.042,.181},{.017,.118},{.014,0}},
    M(.641,.588,.462,PORCELAIN),near?36:14);
   for(int i=0;i<(near?10:5);i++){
    F a=i*2.4,r=.045f*sqrtf(i);
    b.oval(V{.356,0,.0}+xy(a)*r+Z*(1.082-.199*r),{.055,.037,.027},i%3?M(.632,.187,.028,FRUIT):M(.219,.046,.009,FRUIT),near?8:5,4,a);
   }
 }
 if(role==4){rod(b(.345,.24,1.28),b(.45,-1.83,-.43),.04,oak,4);rod(b(.437,-1.43,-.061),b(.45,-1.93,-.58),.1,ebony,5,.066);}
 joint(0);
}
