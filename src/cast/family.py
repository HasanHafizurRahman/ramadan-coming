"""Ramadan Coming • 16B. Fit three clothed characters to the original landmarks.

X points into the scene along the nose, Y is anatomical left, Z is up.
All measurements in the author space are in metres before actor scale.
The input is the connected surface extracted by extract.py. Only clothed
figures, with the source areas inside the clothes culled, go into the scene.
"""
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
from functools import lru_cache
from math import pi
from extract import read_vtp,find
from compact import compact
import os
from pathlib import Path
from numpy import sin,cos,exp,sqrt,abs,maximum,minimum
TAU=2*pi
skin,cotton,silk,hair,eye=18,19,20,21,22
def unit(a):
    return a/maximum(1e-12,np.linalg.norm(a,axis=-1,keepdims=True))
def mix(x,y,t):
    return x+(y-x)*t
def soft(l,h,x):
    t=np.clip((x-l)/(h-l),0,1)
    return t*t*(3-2*t)
def g(x):
    return exp(-x*x)
def xyz(*cols):
    return np.stack(np.broadcast_arrays(*cols),axis=-1)
def normals(v,f):
    a,b,c=v[f].transpose(1,0,2)
    n=np.cross(b-a,c-a)
    return unit(sum(np.stack([np.bincount(idx,d,minlength=len(v)) for d in n.T],axis=-1) for idx in f.T))
def grid(rows,cols,loop):
    a=np.arange(rows*cols).reshape(rows,cols)
    b=np.roll(a,-1,axis=1)
    edge=cols if loop else cols-1
    return np.stack((np.stack((a[:-1],b[:-1],b[1:]),-1)[:,:edge],
                     np.stack((a[:-1],b[1:],a[1:]),-1)[:,:edge]),axis=2).reshape(-1,3)
def curve(P,t):
    return CubicSpline(np.linspace(0,1,len(P)),P,bc_type='natural',axis=0)(t)
@lru_cache(maxsize=1)
def source():
    path=os.getenv('SLICER_SURFACE')
    return read_vtp(Path(path) if path else find())

class Person:
    def __init__(self,who,seated,cap=False,boat=False,small=False):
        self.name=who
        self.boy=who=='son'
        self.ma=who=='mother'
        self.dad=who=='father'
        self.sit,self.cap,self.boat,self.small=seated,cap,boat,small
        self.h=.54 if seated else 0
        self.part=[]
        self.rng=np.random.default_rng(4963+17*self.ma+5*self.boy)
        def pick(a,b,c): return c if self.boy else b if self.ma else a
        self.pick=pick
        self.tone=np.array(pick([.312,.123,.063],[.432,.192,.104],[.426,.185,.085]))
        self.ink=np.array([.017,.009,.006])
        self.coat=np.array(pick([.537,.477,.394],[.267,.019,.046],[.683,.251,.023]))
        self.edge=np.array(pick([.363,.285,.17],[.61,.293,.102],[.427,.151,.021]))
        self.pants=np.array(pick([.29,.258,.202],[.085,.012,.024],[.026,.047,.061]))
        self.shoulder=pick(.186,.169,.164)
        self.top=pick(1.6,1.591,1.578)
        self.sz=pick(.0106,.01069,.01293)
        self.lat=pick(.01094,.01046,.01311)
        self.dep=pick(.01038,.0101,.01196)
        self.faceX=pick(.015,.019,.019)
        self.k=pick(1,.926,.863)
        self.zarm=pick(1.363,1.354,1.34)
    def add(self,v,f,tag,mat,col,tag2=0,weight=0,ao=.96,n=None,uv=(0,0)):
        v=v.reshape(-1,3).astype(float)
        f=f.reshape(-1,3).astype(int)
        if n is None:n=normals(v,f)
        n=n.reshape(-1,3)
        if np.ndim(col)==1: col=np.broadcast_to(col,v.shape)
        def flat(a):return np.broadcast_to(np.asarray(a).ravel(),(len(v),))
        a,b=flat(tag),flat(tag2)
        w=np.clip(flat(weight),0,1)
        self.part.append((np.column_stack([v,n,np.asarray(col).reshape(-1,3),a,flat(mat),b,w,flat(ao),flat(uv[0]),flat(uv[1])]),f))
    def surface(self,v,tag,mat,col,tag2=0,weight=0,ao=.96,loop=True,flip=False):
        f=grid(*v.shape[:2],loop)
        self.add(v,f[:,::-1] if flip else f,tag,mat,col,tag2,weight,ao)
    def headSpace(self,side,d,z):
        # Features follow the soft tissue of the brow, cheek, bridge and chin.
        # The boy has shorter midface / nose, fuller cheeks and wider cranium.
        u=abs(side)
        t=soft(8,12,d)
        mouth=g((z-67.55)/1.7)*g(u/2.25)
        cheek=g((u-4)/1.9)*g((z-70.8)/2.1)
        under=soft(72,64,z)
        skull=soft(75,82,z)
        tip=g((z-70.9)/1.55)*g(u/1.48)
        ridge=g((z-72.82)/1.78)*g(u/.88)
        plane=g((z-75.86)/.78)*g((u-3.3)/2.78)
        fall=self.pick(.028,-.045,.084)
        width=1+fall*under+self.pick(.024,.01,.048)*skull+self.pick(.011,.041,.064)*cheek
        chin=self.pick(.51,-.21,-.56)*g((z-65)/1.32)*t
        bridge=self.pick(.383,.036,-.28)*ridge+self.pick(.404,.01,-.577)*tip
        cheekbone=self.pick(.122,.34,.593)*cheek
        x=d-4.58+chin+t*(bridge+cheekbone+self.pick(.286,-.086,-.133)*plane
                        +self.pick(.05,.15,-.25)*mouth)
        x+=.056*sin(1.7*side+.13*z)*t*g((z-68.3)/4.)
        x+=t*(.106*sin(.64*side+.31)*cheek+.056*ridge*sin(.56*z))
        y=side*width+.059*t*g(u/2.3)*sin(z*.69)
        zz=z-74.2+under*self.pick(-.09,.22,1.1)*t+self.pick(0,.2,.88)*skull
        zz+=t*(.049*side*.34-.059*sin(side*.567)*g((z-74)/2.9)+.165*g((u-2.45)/.87)*mouth)
        return xyz(self.faceX+self.dep*x,y*self.lat,self.top+zz*self.sz-self.h)
    def face(self):
        v,f=source()
        mask=(v[:,2]>56.7)&(abs(v[:,0])<9.5)
        f=f[mask[f].all(1)]
        ids,fx=np.unique(f,return_inverse=True)
        s,d,z=v[ids].T
        u=abs(s)
        q=self.headSpace(s,d,z)
        # Blend the base of the neck into the sternum, preserving the nape.
        neck=soft(64.1,58,z)
        q[:,0]=mix(q[:,0],(d-2.5)*.0109,neck)
        q[:,1]=mix(q[:,1],s*self.pick(.011,.0095,.0092),neck)
        q[:,:2]*=(1.-.388*soft(63.11,58.8,z))[:,None]
        if self.cap:
            crown=soft(75.86,84,z)
            q[:,2]-=.012*crown
            q[:,:2]*=(1.-.075*crown)[:,None]
        q[:,2]=mix(q[:,2],1.4+.016*(z-57)-self.h,neck)
        f=fx.reshape(-1,3)[:,::-1]
        n=normals(q,f)
        assert np.mean(n[(q[:,0]>.096)&(abs(q[:,1])<.04),0])>0
        # Per-vertex pigmentation follows local bone landmarks, including lid margins.
        t=soft(9,12.8,d)
        nostril=g((u-.994)/.49)*g((z-69.991)/.301)*soft(13.71,14.93,d)
        cheek=g((u-4.15)/1.9)*g((z-70.73)/1.92)*t
        orbit=g((u-3.12)/1.83)*g((z-74.32)/.913)*t
        ylip=67.686+.209*(u/2.4)**2
        lip=g((z-ylip)/(.821-.39*soft(.4,2.3,u)))*soft(2.68,1.77,u)*t
        crease=g((z-ylip)/.117)*t*soft(2.57,2.02,u)
        colour=self.tone*(1+xyz(.119*cheek,-.073*cheek,-.153*cheek))
        colour=mix(colour,self.tone*[.88,.463,.55],lip[:,None])
        colour*=1-(.28*orbit+.684*nostril+.6*crease)[:,None]
        ear=soft(6.72,7.93,u)*g((z-72)/3.)
        colour*=1+xyz(.11*ear,-.156*ear,-.2*ear)
        # Sideburns and a short grown beard with a narrow uncovered lower lip.
        pepper=self.rng.random(len(u))
        if self.dad:
            jaw=soft(1.41,-.52,z-(66.47+4.3*soft(1,6.83,u))+.61*pepper)
            jaw*=soft(60,64,z)*soft(3,6,d)
            beard=maximum(jaw,soft(5.56,6.27,u)*soft(72.96,71.25,z)*soft(69,71,z))
            must=g((z-(69.012-.215*u**1.48))/.41)*soft(2.81,2.04,u)*t
            moustache=maximum(beard,must)*soft(.81,.21,lip)
            colour=mix(colour,self.ink*(1.12+1.43*pepper[:,None]),.93*moustache[:,None])
            q+=n*(moustache*(.002+.0017*pepper+.004*g(u/3)*soft(67,65,z)))[:,None]
        if not self.ma:
            # Hairline follows the temple down behind the ear.
            top=73.15+5.6*soft(5,13.24,d)-3.28*soft(6.02,6.7,u)*soft(9,7,d)
            top=mix(67.9+1.1*cos(s*.58),top,soft(-.1,4.78,d))
            temple=soft(-.14,.67,z-top+.152*sin(4*s))*soft(7.62,6.9,u)
            colour=mix(colour,(.69+.96*pepper[:,None])*self.ink,temple[:,None])
            q+=n*(temple*.0038)[:,None]
        shade=1-.21*soft(12,6,d)*soft(64,60,z)-.053*orbit-.23*nostril
        shade*=1-.124*soft(76,79,z)*t
        # Keep the entire skin at part 2. The animation deforms the continuous
        # lid and lip margins instead of detaching the face at material cuts.
        self.add(q,f,2,skin,colour,1,soft(64.5,58.3,z),shade)
        self.features()
        if self.ma:self.veil()
        else:self.haircut()
    def features(self):
        brow_col=self.ink*self.pick(1,1.49,1.89)
        for sign in [-1,1]:
            def eyePoint(u,y,b=0):
                # A small almond aperture bounded by both lids.
                z=74.116+.122*u+y
                return self.headSpace(sign*(2.97+u*1.407),13.48-.42*u*u-.35*u-.21*y*y+b,z)
            a,r=np.meshgrid(np.linspace(-1,1,17),np.linspace(-1,1,7))
            top=(1-a*a)*.52;bot=-(1-a*a)*.302
            q=eyePoint(a,mix(bot,top,(1+r)/2),-.008)
            self.surface(q,16,eye,[.395,.295,.201],loop=False,flip=sign<0)
            for tag,edge,thick in [(22,top,.175),(23,bot,-.091)]:
                ramp=(r+1)*.5
                y=edge+ramp*thick*(1-a*a)
                self.surface(eyePoint(a,y,.025+.09*sin(ramp*pi)),tag,skin,
                        self.tone*([.29,.181,.17] if tag==22 else [.718,.56,.49]),loop=False,flip=(sign<0)!=(tag==23))
            a,r=np.meshgrid(np.linspace(-1,1,11),np.linspace(-1,1,7))
            q=eyePoint(.362*a+.016*sign,.1+.423*r*sqrt(maximum(0,1-a*a)),.059)
            col=mix(self.ink*2.51,self.ink*.43,soft(.741,.39,abs(a)+.33*abs(r))[:,:,None])
            self.surface(q,17,eye,col,loop=False,flip=sign<0)
            u,r=np.meshgrid(np.linspace(0,1,15),[0,.49,1])
            y=1.04+4.38*u
            d=14.184-.15*u-.158*u*u-1.46*u**4
            z=75.637+.639*sin(pi*.89*u)-.145*u+.115*sign
            z+=self.pick(.08,.287,.205)+(r-.46)*(.444+.135*sin(TAU*u))*soft(1.07,.62,u)
            self.surface(self.headSpace(sign*y,d+.09*sin(pi*r),z),18,hair,brow_col,loop=False,flip=sign<0)
        # Keep an oral seam behind the lip contours when the jaw opens.
        a,r=np.meshgrid(np.linspace(-1,1,19),np.linspace(0,1,4))
        u=2.38*a
        z=67.69+.079*a*a
        for tag,h,d,c in [(19,.36,14.686,[.24,.15,.21]),(20,.454,14.819,[.731,.35,.443]),(21,-.44,14.826,[.982,.526,.594])]:
            span=(1-a*a)*h
            u0=(r-.5)*2 if tag==19 else r
            self.surface(self.headSpace(u,d-.786*a*a+.15*r+.12*sin(pi*r),z+span*u0),tag,skin,self.tone*c,loop=False,flip=tag==21)
    def haircut(self):
        # Scalloped hairline, directional locks along the part, and soft nape.
        # The father has a close crop at the temples. His son wears his hair
        # loose except when reading or praying.
        a,t=np.meshgrid(np.arange(64)/64*TAU,np.linspace(0,1,17))
        def cut(a,t):
            back=soft(.5,-.87,cos(a))
            lower=78.41-10.08*back-4.02*g((cos(a)-.34)/.21)+.34*sin(7*a+.44)+.85*sin(a*2-.49)+.19*sin(10*a)+.085*sin(22*a)
            start=np.arcsin(np.clip((lower-74.6)/10.7,-1,.95))
            phi=mix(start,pi*.501,t)
            w=cos(phi)
            curls=sin(14*a+.42*phi+3.36*t)+.52*sin(27*a-3.31*t)+.37*sin(37*a+2*t)
            crown=(.87+.17*curls+self.boy*.61)*soft(-.22,.49,cos(a))*soft(.03,.31,t)
            side=sin(a)*w*(7.55+curls*.17+.39*self.boy)+t*.275
            dep=4.57+cos(a)*w*(10.02+.141*curls+.51*self.boy)+.28*crown
            h=74.5+(10.77+.63*self.boy+.176*curls)*sin(phi)+crown
            top=self.headSpace(side,dep,h)
            if self.cap:
                under=soft(75.24,83,h)
                top[:,:,:2]*=(1-.136*under)[:,:,None]
                top[:,:,2]-=.029*under
            elif self.boy:
                top[:,:,2]-=.012*soft(79,88,h)
            return top
        self.surface(cut(a,t),2,hair,self.ink*(.792+.26*sin(a*15+2.9*t)+.118*cos(a*28))[:,:,None])
        if not self.cap:
            # Curved strips from a side part to the forehead. Preserve small
            # interruptions of the contour that still read at film distance.
            for i in range(63 if self.boy else 32):
                a0=self.rng.uniform(-1.83,1.82)
                length=self.rng.uniform(.17,.561)
                fall=self.rng.uniform(.034,.132)
                w=self.rng.uniform(.042,.149)
                r,u=np.meshgrid(np.array([-1.,-.1,1.]),np.linspace(0,1,6))
                A=a0+r*w*(1-.961*u**2)+.38*u+.166*u*u+.07*sin(u*pi+a0)
                T=length*(1-u)-fall*u
                q=cut(A,T)
                q[:,:,0]+=self.dep*(.42*(1-r*r)+.122)*cos(A)
                q[:,:,1]+=self.lat*(.43*(1-r*r)+.146)*sin(A)
                q[:,:,2]+=self.sz*(.458*(1-r*r)+.343*soft(.6,.981,u))*sin(pi*u)
                self.surface(q,2,hair,self.ink*self.rng.uniform(.67,1.83),loop=False,flip=True)
            return
        # Low-profile cotton prayer cap, fitted to the top of this skull.
        a,r=np.meshgrid(np.arange(44)*TAU/44,np.arange(9))
        profile=np.array([[10.63,8.27,76.45],[10.67,8.31,76.84],[10.7,8.29,77.26],
                          [10.5,8.13,80.47],[10.32,7.94,81.32],[9.86,7.74,83.33],
                          [8.58,6.95,84.92],[6.12,5.19,85.76],[.005,.005,86.05]])
        x,y,z=profile[r].transpose(2,0,1)
        rad=1+.008*sin(6*a)+.011*cos(9*a+.27*r)
        q=self.headSpace(y*rad*sin(a),4.94+x*cos(a)*rad,z+.948*cos(a)*soft(86,76,z)+.178*sin(a-.5))
        q[:,:,2]+=(.004+.01*self.boy)*soft(78,84,z)
        col=np.array([.53,.484,.38])*np.array([.51,.762,.967,.934,.86,.862,.855,.921,.958])[r,None]
        self.surface(q,2,cotton,col)
    def veil(self):
        # One continuous edge falls from the temples to the front of the
        # shoulder and turns back under the opposite side of the chin.
        path=np.array([
           [1.317,.149,-.148,.204,.0],[1.383,.145,-.141,.161,.0],
           [1.448,.13,-.129,.127,.0],[1.478,.128,-.117,.113,.17],
           [1.502,.126,-.108,.108,.472],[1.531,.13,-.105,.104,.752],
           [1.569,.134,-.099,.098,.782],[1.614,.144,-.096,.095,.777],
           [1.639,.14,-.093,.094,.593],[1.653,.136,-.092,.091,.314],
           [1.658,.133,-.09,.09,0],[1.683,.118,-.075,.077,0],
           [1.703,.085,-.058,.059,0],[1.714,.047,-.023,.032,0],
           [1.718,.016,.015,.0002,0]])
        t,r=np.meshgrid(np.linspace(0,1,53),np.linspace(0,1,49))
        z,front,back,w,gap=curve(path,r).transpose(2,0,1)
        gap=maximum(0,gap)
        a=gap+(TAU-2*gap)*t
        dist=.0031*sin(6*a+z*11)+.0017*cos(11*a-3*z)
        dist*=soft(1.684,1.462,z)
        dist+=.0038*cos(9*a-6*z)*soft(1.63,1.418,z)
        dist+=.004*g((minimum(t,1-t)-.034)/.023)*soft(1.704,1.642,z)
        seam=soft(.057,.0,minimum(t,1-t))*soft(1.688,1.652,z)
        x=mix(back,front,.5+.5*cos(a))+dist*cos(a)+.002*seam
        y=(w+dist)*sin(a)
        q=xyz(x,y,z-self.h+.005*sin(2*a+1.6)*soft(1.55,1.419,z))
        self.panel(q,2,cotton,self.coat*(.91+.245*seam-.076*sin(6*a+11*z))[:,:,None],1,soft(1.516,1.364,z))
        for i in (0,-1):
            p=q[11:33,i]
            ridge=p.copy();ridge[:,0]+=.0026;ridge[:,1]+=.0024*(1 if i==0 else -1)
            hem=ridge.copy();hem[:,1]+=.004*(1 if i==0 else -1);hem[:,0]-=.002
            self.surface(np.stack((p,ridge,hem),1),2,silk,self.edge*.86,loop=False,flip=i<0)
    def arms(self,j):
        # Sculpted hands from the palm to the fingertips. Remove the reference
        # wrist rotation with its metacarpal frame and restore left/right chirality.
        h=self.h
        A=3 if j==1 else 6
        v,f=source()
        sh=np.array([0,self.shoulder*j,self.zarm-h])
        el=np.array([.021,j*(self.shoulder+.036),self.zarm-.295-h])
        w=np.array([.079,j*(self.shoulder+.033),self.zarm-.552-h])
        dd=np.array([.455,.592,-.666])
        d=unit(dd);s=unit(np.cross([.696,.249,.672],d));n=np.cross(d,s)
        a=(v-[43,17,21.7])@np.array([d,s,n]).T
        use=(v[:,0]>32)&(v[:,2]<28)&(a[:,0]>-.73)
        indices,fx=np.unique(f[use[f].all(1)],return_inverse=True)
        along,across,up=a[indices].T
        # The palm axis aims through the middle finger. Curl increases towards
        # the little finger. The thumb stays opposed by the thenar eminence.
        side=(across+.923-.102*along)*self.k
        length=self.pick(.00846,.00801,.00831)
        dist=(along-.34)*length
        fall=soft(.089,.19,dist)
        if self.boat:
            dist-=.035*fall
        q=w+xyz(dist,-j*side*.00846,(up-.784)*.0107*self.k-(.027 if self.boat else .012)*fall)
        self.add(q,fx.reshape(-1,3)[:,::(-j)],A+2,skin,self.tone*[.942,.908,.868],A+1,.354*soft(.032,-.007,dist))
        # Use the reference's upper-arm and forearm anatomy for the sleeve.
        # A common bend ring straddles the elbow in a relaxed bind pose.
        direction=unit(w-el)
        b=unit(np.cross(direction,[0,1,0]));c=np.cross(b,direction)*(-1)
        end=self.pick(.641,.899,.814)
        a,r=np.meshgrid(np.arange(16)*TAU/16,np.linspace(end-.109,1.093,11))
        length0=self.pick(.044,.034,.037)
        rad=(length0*(1-soft(.608,1,r))+.028)*.71
        X=el+((w-el)*r[:,:,None])+rad[:,:,None]*(cos(a)[:,:,None]*b+sin(a)[:,:,None]*c)
        self.surface(X,A+1,skin,self.tone*.89,A+2,.56*soft(.879,1.04,r),flip=False)
        keys=[
          [-.058,-.002,-.053,.022,.019],[-.044,-.004,-.038,.053,.042],
          [-.024,0,-.017,.071,.057],[.009,.003,-.009,.078,.068],
          [.046,.003,-.002,.076,.067],[.11,.0,.011,.069,.063],
          [.183,.0,.025,.065,.062],[.227,-.003,.029,.061,.058],
          [.268,-.004,.035,.057,.056],[.292,-.009,.036,.061,.054],
          [.315,-.006,.036,.061,.056],[.341,.0,.035,.058,.056],
          [.365,.004,.035,.061,.056],[.397,.005,.034,.059,.055],
          [.426,.004,.032,.057,.054],[.457,.0,.032,.054,.052],
          [.498,0,.032,.05,.048],[.53,0,.032,.047,.044],[.55,0,.032,.045,.043]]
        endL=.295+.257*end
        ls=np.r_[np.linspace(-.058,endL-.048,35),endL-.041,endL-.029,endL-.016,endL-.012,endL-.006,endL]
        a,u=np.meshgrid(np.linspace(0,TAU,29),ls)
        keys=np.array(keys)
        dx,dy,rx,ry=CubicSpline(keys[:,0],keys[:,1:],bc_type='natural')(u).transpose(2,0,1)
        ax=np.interp(u,[0,.295,.552],[0,.021,.079])
        roll=soft(.171,.314,u)*soft(.427,.296,u)
        border=soft(endL-.055,endL-.039,u)
        wave=sin(a*3+j*.84+23*u)
        dr=.0028*sin(a*5+11*u+j)+.0019*sin(7*a-23*u)+roll*.0061*cos(112*u+3*wave)
        dr+=(.004*soft(.09,.42,u)+.006*self.dad)*g((endL-u-.046)/.012)-.0028*border
        # Ease around the forearm and a folded, double-thickness cuff.
        dr+=.0064*roll+.0047*g((u-.178)/.116)+.0071*g((u-endL+.024)/.02)
        dr+=.0048*sin(77*u+3*sin(2*a+.7*j))*g((u-.263)/.153)
        vx=dx+ax+(rx*self.k+dr)*cos(a)
        vy=j*(self.shoulder+dy)+(ry*self.k+dr)*sin(a)
        vz=self.zarm-u-h-.011*j*sin(a)*soft(.124,-.062,u)
        vz+=.006*wave*roll+.0045*g((u-.407)/.085)*sin(2*a+1)
        q=xyz(vx,vy,vz)
        ao=(1-.256*soft(.199,.141,j*vy)*soft(.329,.047,u)-.113*roll-.081*border)
        val=1+.075*sin(3*a+wave)*roll-.112*g((u-endL+.042)/.011)-.089*border
        col=self.coat*val[:,:,None]
        col[-2]=self.edge*.93
        col[-1]=self.coat*.877
        # Explicit complementary skin weights avoid severing a sleeve at bends.
        tag=np.where(u>.295,A+1,A)
        parent=np.where(u<.135,1,np.where(u>.295,A,A+1))
        amount=np.where(u<.135,.822*soft(.116,-.035,u),np.where(u>.295,soft(.39,.201,u),soft(.201,.39,u)))
        self.panel(q,tag,cotton,col,parent,amount,ao,flip=True,uv=(a/TAU,(u+.058)/(endL+.058)),join=True)
        # A dark folded-back inner facing hides the hollow sleeve at the cuff.
        seam=q[-1];cen=seam[:-1].mean(0)
        facing=np.stack([seam,cen+.92*(seam-cen)+[-.001,0,.002],cen+.52*(seam-cen)+[-.004,0,.018]])
        self.panel(facing,A+1,cotton,self.coat*.643,ao=.68,flip=True,uv=(np.tile(a[-1]/TAU,(3,1)),.816),join=True)
    def chest(self):
        # Fit the upper garment to horizontal support samples of the chest.
        # Underarm, collar and hem use independent patterns.
        v,f=source()
        x,y,z=v.T
        ok=(z>=7)&(z<58)&(abs(x)<np.interp(z,[7,25,38,44,52,57],[17.2,16,16,16.4,18,14]))
        v=v[ok]
        zref=np.arange(10,58,2)
        samples=[]
        for t in zref:
            p=v[abs(v[:,2]-t)<1.7,:2]
            samples.append([np.percentile(p[:,1],97),np.percentile(p[:,1],3),np.percentile(abs(p[:,0]),99)])
        samples=gaussian_filter(np.array(samples),[1.2,0])
        xback=self.pick(-.119,-.106,-.097)
        rad=self.pick(.174,.161,.144)
        neck=self.pick(1.449,1.435,1.424)
        if self.sit:
            keys=[[.569,.245,-.153,.279],[.596,.266,-.164,.295],[.664,.302,-.16,.298],
                  [.716,.286,-.159,.274],[.77,.236,-.149,.233],[.825,.16,-.141,.211],[.865,.151,-.137,.187]]
        else:
            hem=self.pick(.516,.349,.564)
            keys=[[hem,.173,xback-.023,rad+.052],[hem+.043,.17,xback-.024,rad+.053],
                  [hem+.141,.163,xback-.022,rad+.039],[.806,.143,xback-.022,rad+.032],[.889,.147,xback-.016,rad+.029]]
        if self.dad and self.sit:
            keys=[[.724,.321,-.19,.34],[.75,.316,-.194,.337],[.79,.289,-.189,.298],
                  [.826,.226,-.168,.257],[.866,.172,-.141,.218],[.902,.154,-.139,.194]]
        if self.boy and not self.sit:
            keys[-1]=[.884,.141,-.109,.167]
        for k in range(0,len(zref)-4,2):
            z=zref[k]*.01032+.817
            front,back,side=samples[k]
            scale=self.pick(1.055,.979,.875)
            weight=self.pick(.61,.32,.42)
            center=.032+.009*soft(1.17,1.346,z)
            x1=(front*.01-center)*scale+.02
            x0=(back*.01-center)*scale-.02
            s=side*.01*scale+.023
            zfill=g((z-1.234)/.085)
            x1=mix(self.pick(.136,.115,.112),x1,.69)+.012*self.ma*zfill+.01*self.dad*g((z-1.06)/.128)
            x0=mix(xback,x0,.55)
            s=mix(rad,s,.52)+.012*self.ma*g((z-.906)/.103)
            keys.append([z,x1,x0,s])
        k=self.zarm
        keys=keys[:-1]
        keys.extend([[k-.018,.098,-.123,self.shoulder+.013],[k+.018,.08,-.104,self.shoulder+.005],
                     [k+.043,.063,-.089,self.shoulder-.021],[neck-.012,.061,-.064,.098],[neck,.066,-.061,.069]])
        keys=np.array(keys)
        assert np.all(np.diff(keys[:,0])>0),keys
        a,r=np.meshgrid(np.linspace(-pi,pi,65),np.linspace(0,1,57))
        s,fr,ba,wd=curve(keys,r).transpose(2,0,1)
        A=cos(a);B=sin(a)
        d=g((s-1.105)/.128)
        bottom=soft(1.012,.593,s)
        crease=sin(5*a+4.041*s)+.67*sin(9*a-4*s+.26)+.24*sin(19*a+4.1*s)
        strain=sin(37*s+2.43*cos(2*a-4*s)+1.2*sin(3*a+.64))
        dr=(.0034+.005*bottom)*crease+.0063*d*strain+.0014*sin(13*a+s*7)
        dr+=.0068*g((s-1.28)/.103)*sin(52*s+6*cos(a+.367))*B*B
        if self.sit:
            dr+=.014*bottom*sin(58*s+3*sin(3*a)+sin(7*a))
        # The straight-cut front hangs from the ribcage. Raised seams
        # at the vents interrupt the broad folds running down to the hem.
        dr*=.86
        centre=g((s-1.07)/.235)
        dr+=.0095*centre+.0047*sin(11*a+3.42*s+.38*sin(6*a))*soft(1.26,.69,s)
        dr+=.0026*g((abs(a)-1.57)/.07)
        dr+=.0064*sin(59*s-10*abs(B)+1.1*sin(4*a))*g((s-1.201)/.124)*B**2
        dr+=.004*g((s-.898)/.084)*sin(63*s+8*B)
        dr+=.0076*g((s-1.071)/.196)*self.boy+.0065*g((s-.989)/.075)*self.boy
        if self.boy and not self.sit:
            loose=soft(.683,.855,s)*soft(1.22,1.071,s)
            wd=mix(wd,.166-.041*(s-.86),loose)
            ba=mix(ba,-.117+.04*(s-.857),loose)
            fr=mix(fr,.143-.057*(s-.856),loose)
            dr*=1.-.34*loose
        if self.dad and self.sit:
            # Cut the front above the checked lungi over the crossed shins.
            s+=soft(.863,.681,s)*(.013+.037*(.5+.5*A))
        if self.ma:
            # Fitted blouse is tucked inside the waistband of the sari.
            keep=1.-.29*soft(1.077,.928,s)
            fr*=keep;ba*=keep;wd*=keep
            dr*=keep
            s=maximum(s,.897)
        # Slightly squared upper chest and asymmetric collar, with a narrow placket.
        x=mix(ba,fr,.5+.5*A)+dr*A+.006*g((s-1.271)/.11)*A*B*B
        y=wd*B+dr*B+.0031*sin(3*s+.71)
        Z=s-self.h+(.01*sin(2*a+1.2)+.012*sin(3*a-.51))*bottom
        Z+=.008*sin(a+.21)*soft(1.179,1.365,s)
        if not self.sit:
            # Raise the side vent to let the thigh come forward.
            Z+=bottom**2*soft(.85,1,abs(B))*.071
        q=xyz(x,y,Z)
        shade=1-.166*d*(.5+.5*strain)-.071*soft(.81,.54,s)-.149*g((s-1.4)/.04)
        if self.sit:
            shade-=.31*soft(.708,.579,s)
            tag2=0; amount=soft(.962,.66,s)
        else:
            tag2=np.where(B>0,9,12)
            amount=soft(1.033,.689,s)*(.173+.774*soft(.001,.117,abs(y)))
        col=self.coat*(1+.036*sin(4*a-2.74*s)-.035*bottom)[:,:,None]
        col[0]*=.72
        if self.ma:
            cut=np.where(s[:,0]>.897)[0][0]-1
            q=q[cut:];col=col[cut:];shade=shade[cut:];amount=amount[cut:]
            if not self.sit: tag2=tag2[cut:]
        else:
            self.front=np.stack([q[:,32,2],q[:,32,0],q[:,32,1]],1)
        self.panel(q,1,cotton,col,tag2,amount,shade,join=True)
        if self.ma:
            self.wrap()
        else:
            self.band(neck)
            if self.dad:self.gamcha()
    def legs(self,j):
        # Rest-pose fabric follows thigh breadth and calf taper sampled at each
        # level of the underlying leg. Feet and individual toes keep their surface.
        v,f=source()
        side=9 if j==1 else 12
        x,y,z=v.T
        if self.sit and not self.boy:
            if j>0:self.lower()
            return
        if self.sit:
            # Crossed shins at different heights, shin falling under the opposite thigh.
            for k in range(2):
                points=[[0,.077,.195,.124,.112],[.047,.128,.159,.135,.106],[.151,.2,.135,.128,.118],
                        [.207,.253,.148,.119,.109],[.28,.283,.154,.092,.093],[.312,.279,.15,.063,.065],
                        [.341,.277,.141,.01,.016]] if k==0 else [
                        [.258,.27,.15,.054,.052],[.302,.241,.14,.078,.084],
                        [.324,.154,.131,.081,.071],[.333,.068,.101,.073,.071],
                        [.311,-.09,.074,.064,.069],[.298,-.133,.077,.068,.066],[.293,-.16,.083,.047,.052]]
                a,t=np.meshgrid(np.arange(19)*TAU/19,np.linspace(0,1,18))
                cx,cy,cz,rx,rz=curve(points,t).transpose(2,0,1)
                W=.0041*sin(5*a+5*t)+.0053*sin(3*a-28*t)
                if k==0:
                    xx=cx-(rx+W)*cos(a)*.61
                    yy=cy+(rx+W)*cos(a)*.78
                else:
                    xx=cx+(rx+W)*cos(a)
                    yy=cy
                if k==0:
                    # The upper thigh stays within the panjabi behind its side
                    # vent. Keep the forward knee and visible shins at full girth.
                    tuck=soft(.190,.073,xx)
                    yy*=1.-.36*tuck
                    xx+=.033*tuck
                zz=maximum(.011,cz+(rz+W)*sin(a)*.891+.012*j)
                shade=.569+.369*soft(.028,.218,zz)
                self.surface(xyz(xx,yy*j,zz),0,cotton,self.pants*shade[:,:,None],ao=shade,flip=j<0)
            return
        ok=(x*j>0)&(z<-3)
        if not self.boy:
            if j>0:self.lower()
        else:
            J=abs(x)
            ok=(x*j>0)&(z<-3)
            levels=np.array([-72,-69,-65,-61,-56,-52,-48,-43,-39,-36,-34,-31,-26,-22,-17,-11,-6,-4])
            r=[]
            for k in levels:
                keep=ok&(abs(z-k)<2.88)
                a,b=y[keep],J[keep]
                r.append([np.ptp(a)/2,np.ptp(b)/2,(np.max(a)+np.min(a))/2])
            a,t=np.meshgrid(np.arange(21)*TAU/21,np.linspace(0,1,40))
            # The boundary at the ankle rests against the instep.
            zz=.125+.764*t
            L=np.interp(zz,[.125,.459,.852],[-69,-36,-4])
            u,w,c=CubicSpline(levels,gaussian_filter(np.asarray(r),[.91,0]),bc_type='natural')(L).transpose(2,0,1)
            press=g((zz-.456)/.076)+g((zz-.177)/.056)
            fold=.0045*sin(5*a+8*zz)+.003*cos(7*a-zz*6.37)+.0068*press*sin(95*zz+4*sin(a+.18*j))
            depth=mix(.064,.094,t)*.32+.68*(u*.0104+.016)
            width=mix(.062,.079,t)*.43+.57*(w*.0094+.017)
            xx=(c-2.51)*.005+.02*g((zz-.46)/.081)+(depth*self.k+fold)*cos(a)
            yy=j*(.098-.005*t)+(width*self.k+fold)*sin(a)
            # The loose outside cloth covers the thigh. The inner garment narrows
            # from its visible knee to the waist, allowing space for the swing.
            hem=self.pick(.522,.349,.564)
            tuck=soft(hem-.039,hem+.103,zz)
            xx*=1-.524*tuck
            yy=(yy-j*.098)*(1-.44*tuck)+j*(.098-.033*tuck)
            q=xyz(xx,yy,zz+.008*sin(a+2*t)*soft(.34,.097,zz))
            wt=soft(.384,.552,zz)
            mat=self.pants*(.92-.109*press-.077*g((zz-.15)/.009))[:,:,None]
            # No hidden overlap at the seat seam.
            q[:,:,2]=minimum(q[:,:,2],.842)
            self.surface(q,np.where(zz>.459,side,side+1),cotton,mat,
                       np.where(zz>.459,side+1,side),np.where(zz>.459,1-wt,wt),.85+.101*sin(a*2))
        ok=ok&(z<-65.4)
        ids,tr=np.unique(f[ok[f].all(1)],return_inverse=True)
        u,vv,r=v[ids].T
        x0=vv-3;w0=abs(u)-18.38-.134*x0
        length=self.pick(.01035,.00982,.01047)
        sole=0 if self.boat else .014
        q=xyz(x0*length,(.098+w0*.0104)*j,(r+80.95)*.0102+sole)
        self.add(q,tr.reshape(-1,3)[:,::-1],side+2,skin,self.tone*.854,side+1,.981*soft(.106,.158,q[:,2]))
        if not self.boy:
            # The visible ankle continues up inside the ankle-length wrap.
            a,t=np.meshgrid(np.arange(17)/17*TAU,np.linspace(0,1,7))
            r=.032+.008*t+.004*cos(3*a+.5*t)
            self.surface(xyz(-.009+(r+.004)*cos(a),.098*j+r*sin(a),.071+.179*t),
                         side+1,skin,self.tone*(.751-.31*t[:,:,None]),side+2,.716*soft(.168,.071,.071+.179*t))
        if not self.boat:
            a,t=np.meshgrid(np.arange(33)*TAU/33,[0,.23,.82,1])
            front=.06+.128*cos(a)
            y=.098*j+(.0475+.008*sin(a)+.007*cos(a))*sin(a)
            self.surface(xyz(front,y,.003+.013*t+.006*g((front-.186)/.028)),side+2,hair,[.036,.021,.016])
            a,t=np.meshgrid(np.arange(33)*TAU/33,[0,1])
            front=front[:2];y=y[:2]
            self.surface(xyz(.06+(front-.06)*t,.098*j+(y-.098*j)*t,.003+.006*g((front-.186)/.028)),side+2,hair,[.024,.013,.009])
            t,a=np.meshgrid([0,.35,.79,1],np.linspace(-1,1,13))
            xx=.068+.046*t+.013*cos(a*pi)+a*.01*j
            self.surface(xyz(xx,y.mean()+.053*a,.018+.059*sqrt(maximum(0,1-a*a))-.014*t),side+2,hair,[.066,.03,.014],loop=False)
    def build(self):
        self.face()
        self.chest()
        for j in [-1,1]:
            self.arms(j)
            self.legs(j)
        indices=[];data=[];count=0
        for v,f in self.part:
            v,f=compact(v,f)
            a,b,c=v[f,:3].transpose(1,0,2)
            f=f[np.linalg.norm(np.cross(b-a,c-a),axis=1)>1e-8]
            indices.append(f+count)
            data.append(v)
            count+=len(v)
        v,f=np.vstack(data),np.vstack(indices)
        assert np.isfinite(v).all() and np.isfinite(f).all()
        # All shaded areas are unambiguously clothed and all channels must bind.
        assert set(range(1,9)) | set(range(16,24)) <= set(v[:,9])
        assert (v[:,12]>=0).all() and (v[:,12]<=1).all()
        assert v[:,2].min()>-.01 and v[:,2].max()<1.85
        return v,f
