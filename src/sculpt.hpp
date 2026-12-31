#pragma once
// Local patterns stay in the rest frame. Normals are continuous across a profile,
// but each separate seam, facet or rim can still have a hard edge.
struct Section{F x,z,rx,ry,y=0;};
struct Knot{V p;F x,y=0;};
// Keep each designed contour, inserting tensioned cubic midpoints only on the
// detailed models. End knots are pinned, so cuffs and fingers still line up.
template<class T> T fairMid(T a,T b,T c,T d){
 return (b+c)*.5f+((b-a)+(c-d))*.049f;
}
vector<Section> fairProfile(vector<Section> pf){
 vector<Section> out;
 for(int i=0,l=pf.size()-1;i<l;i++){
   Section a=pf[max(0,i-1)],b=pf[i],c=pf[i+1],d=pf[min(l,i+2)];
   out.push_back(b);
   auto w=[&](F Section::* k){return fairMid(a.*k,b.*k,c.*k,d.*k);};
   out.push_back({w(&Section::x),w(&Section::z),max(.0f,w(&Section::rx)),max(.0f,w(&Section::ry)),w(&Section::y)});
 }
 out.push_back(pf.back());return out;
}
struct Sculpt{
 bool tailored=false;
 V origin,u,v; F s;
 Sculpt(V p,F scale=1,F a=0):origin(p),u(xy(a)),v(xy(a+PI/2)),s(scale){}
 V operator()(V q)const{return origin+(q.x*u+q.y*v+q.z*Z)*s;}
 V operator()(F x,F y,F z)const{return (*this)(V{x,y,z});}
 template<class Fn> void surface(int across,int steps,bool loop,M mat,Fn profile,bool flip=false)const{
  const int cols=across+!loop;
  vector<Pt> grid((steps+1)*cols);
  auto at=[&](int r,int i)->Pt& {
   i=loop?(i+cols)%cols:clamp(i,0,cols-1);
   return grid[clamp(r,0,steps)*cols+i];
  };
  for(int r=0;r<=steps;++r)for(int i=0;i<cols;++i)
   at(r,i).pos=(*this)(profile(r,(F)i/across));
  for(int r=0;r<=steps;++r)for(int i=0;i<cols;++i){
   auto delta=[&](int row){return at(row,i+1).pos-at(row,i-1).pos;};
   V d=delta(r);
   if(d.len2()<1.e-10f)d=delta(r? r-1:1);
   V along=at(r+1,i).pos-at(r-1,i).pos;
   at(r,i).n=norm(cross(d,along))*(flip?-1.f:1.f);
  }
  auto face=[&](Pt a,Pt b,Pt c){
   if(flip)swap(b,c);
   world.add(a.pos,b.pos,c.pos,mat,a.n,b.n,c.n);
  };
  for(int r=0;r<steps;++r)for(int i=0;i<across;++i){
   Pt a=at(r,i),b=at(r,i+1),c=at(r+1,i+1),d=at(r+1,i);
   face(a,b,c);face(a,c,d);
  }
 }
 void loft(vector<Section> pf,M mat,int n=14,F pleat=0,F phase=0)const{
  if(tailored&&n>=10&&pf.size()>=4)pf=fairProfile(pf);
  surface(n,pf.size()-1,true,mat,[&](int j,F t){
   const auto &q=pf[j];F a=TAU*t;
   F f=1+pleat*(.63f*sinf(5*a+q.z*4+phase)+.37f*sin(8*a-q.z*5.6f+phase));
   return V{q.x+q.rx*f*cosf(a),q.y+q.ry*f*sinf(a),q.z};
  });
 }
 void oval(V p,V rad,M mat,int n=10,int steps=6,F roll=0)const{
  surface(n,steps,true,mat,[&](int i,F t){
   F w=PI*(F(i)/steps-.5f),r=cosf(w); V q={rad.x*r*cosf(t*TAU),rad.y*r*sinf(t*TAU),rad.z*sinf(w)};
   return p+(roll?rot(q,roll):q);
  });
 }
 // Parallel transport keeps the oval cross-section from flipping at a bend.
 void strand(vector<Knot> path,M mat,int n=8,V axis=Y,F folds=0)const{
  int last=path.size()-1;
  bool smooth=tailored&&n>=10&&last>=2;
  if(smooth){
   vector<Knot> out;
   for(int i=0;i<last;i++){
    auto a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(last,i+2)];
    auto Yrad=[](Knot r){return r.y?r.y:r.x;};
    out.push_back(b);
    out.push_back({fairMid(a.p,b.p,c.p,d.p),max(.0002f,fairMid(a.x,b.x,c.x,d.x)),
                   max(.0002f,fairMid(Yrad(a),Yrad(b),Yrad(c),Yrad(d)))});
   }
   out.push_back(path.back());path.swap(out);last=path.size()-1;
  }
  vector<V> U,W;
  for(int i=0;i<=last;++i){
   V d=norm(path[min(i+1,last)].p-path[max(i-1,0)].p);
   if(abs(dot(axis,d))>.995f)axis=(abs(d.z)<.9f)?Z:X;
   V x=norm(cross(axis,d));axis=cross(d,x);
   U.push_back(x*path[i].x);W.push_back(axis*(path[i].y?path[i].y:path[i].x));
  }
  surface(n,last,true,mat,[&](int i,F t){
   F a=TAU*t;
   return path[i].p+(U[i]*cosf(a)+W[i]*sinf(a))*(1+folds*cosf(4*a+i*(smooth?.38f:.76f)));
  });
 }
 void seam(V a,V b,F rad,M mat,F end=-1,int n=5)const{
  strand({{a,rad},{b,end<0?rad:end}},mat,n);
 }
 void vessel(V b,vector<pair<F,F>> pf,M m,int n=22)const{
  surface(n,pf.size()-1,true,m,[&](int i,F t){return b+Z*pf[i].first+xy(TAU*t)*pf[i].second;});
 }
};
