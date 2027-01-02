"""Phase 16B. Cut, drape and bind the family's Bengali clothing.

Garment tags 24 and 25 are the mother's shoulder wrap and father's gamcha.
26 and 27 distinguish standing and seated lower cloth. 28 through 32 are
the placket, buttons, stand collar, hanging sari end and gamcha fringe.
Each panel has its own woven coordinates in the garment's rest frame.
"""
import numpy as np
from scipy.interpolate import PchipInterpolator
from family import Person,unit,xyz,sin,cos,pi,TAU,g,soft,mix,maximum,minimum,abs,curve,grid,normals,cotton,silk

class Dressed(Person):
    def panel(self,q,tag,mat,col,tag2=0,w=0,ao=.96,flip=False,uv=None,join=False):
        rows,cols=q.shape[:2]
        faces=grid(rows,cols,False)
        if flip:faces=faces[:,::-1]
        n=normals(q.reshape(-1,3),faces).reshape(q.shape)
        if join:
            n[:,0]=n[:,-1]=unit(n[:,0]+n[:,-1])
        if uv is None:
            uv=np.meshgrid(np.linspace(0,1,cols),np.linspace(0,1,rows))
        self.add(q,faces,tag,mat,col,tag2,w,ao,n=n,uv=uv)

    def band(self,neck):
        # A lined stand collar, slight opening at the throat and raised piping.
        a,r=np.meshgrid(np.linspace(.061,TAU-.061,48),np.arange(8))
        t=np.array([1.18,1.02,.987,.976,.98,.932,.867,.858])[r]
        h=np.array([-.034,-.019,-.007,.01,.018,.022,.018,-.011])[r]
        drop=.013*cos(a)+.008*g(minimum(a,TAU-a)/.42)
        p=xyz(.006+.081*cos(a)*t,.082*sin(a)*t,neck-self.h+h-drop+.014)
        col=self.coat*np.array([.59,.763,.869,.91,.96,1.17,.66,.61])[r,None]
        col[r==4]=self.edge*.996
        self.panel(p,30,cotton,col)
        # Trace the actual centre panel rather than extending a stiff board
        # from the collar. Indented needle lines either side of the button run.
        rows=self.front
        cx=PchipInterpolator(rows[:,0],rows[:,1])
        cy=PchipInterpolator(rows[:,0],rows[:,2])
        y,z=np.meshgrid(np.array([-1.,-.933,-.871,-.778,-.52,-.27,.04,.63,.72,.91,1.]),
                        np.linspace(1.083-self.h,neck-self.h,35))
        u=(z+self.h-1.083)/(neck-1.083)
        widen=.036 if self.boy else .031
        raise0=.0084+.0025*sin(69*z+.56)-.005*g((abs(y)-.913)/.097)
        p=xyz(cx(z)+raise0-.0031*y*y,cy(z)+y*widen*(.72+.28*soft(0,.066,u)),z)
        col=self.coat*np.broadcast_to(np.array([.71,.66,.91,.987,.77,.82,.87,.898,.88,.6,.85])[None,:,None],(*y.shape,1))
        self.panel(p,28,silk,col,uv=((y+1)*.5,u))
        for i in range(4):
            # Small polished wood button with recessed holes.
            z0=neck-self.h-.045-.076*i
            r=.0093 if self.boy else .0085
            a,t=np.meshgrid(np.arange(14)/14*TAU,[0,.36,.68,.92,1])
            radius=r*np.array([.14,.89,1,.793,.008])[:,None]
            p=xyz(cx(z0)+.009+.0025*sin(69*z0+.56)+.008*t,cy(z0)+radius*cos(a),z0+radius*sin(a))
            self.surface(p,29,silk,np.array([.159,.052,.012])*(.58+.85*t[:,:,None]))

    def gamcha(self):
        # Red cotton, accordion-folded lengthwise. An offset pair of tails
        # avoids a straight line down the chest or the back.
        low=.783 if self.sit else .723
        knots=[[-.178,-.051,low+.049],[-.17,-.099,.955],[-.166,-.126,1.218],
               [-.136,-.135,1.363],[-.064,-.133,1.435],[-.011,-.136,1.451],
               [.068,-.132,1.419],[.143,-.118,1.305],[.17,-.101,1.189],
               [.183,-.086,1.06],[.201,-.063,.932],[.253 if self.sit else .195,-.046,low+.009]]
        a,t=np.meshgrid(np.linspace(-1.,1.,23),np.linspace(0,1,58))
        x,y,z=curve(knots,t).transpose(2,0,1)
        r=soft(.28,.65,t)
        ridge=sin(3.15*pi*a+.74*sin(8*t)+1.584*t)
        fold=.0101*ridge+.0042*cos(15*a-3.3*t)+.0054*sin(17*t+.77*a)
        x+=fold*(r*2-1)+.016*a*cos(t*6-.9)
        y+=a*.079*(1-.41*g((t-.486)/.148))+.008*sin(14*t+.5)
        z+=.034*a*cos(t*9+.634)+.006*sin(14*a)*soft(.771,.989,t)+fold*g((t-.469)/.11)
        if self.sit:
            x+=.089*soft(.81,1,t)
            x-=.024*soft(.16,0,t)
            z+=.023*soft(.84,1,t)
        c=np.array([.363,.017,.014])*(.91+.12*ridge)[:,:,None]
        c[:,[0,-1]]=[.158,.015,.012]
        q=xyz(x,y,z-self.h)
        d=np.cumsum(np.r_[0,np.linalg.norm(np.diff(q[:,11],axis=0),axis=1)])
        v=np.broadcast_to((d/d[-1])[:,None],t.shape)
        self.panel(q,25,cotton,c,0,soft(.963,.684,z)*self.sit,.915+.071*ridge,flip=True,uv=((a+1)/2,v))
        # Twisted, uneven tassels tied into the cut edges.
        for k,side in [(0,-1),(-1,1)]:
            for j in range(1,22):
                a,t=np.meshgrid(np.arange(5)/5*TAU,[0,.167,.33,.742,1])
                radius=.0031*(1-.41*t+.63*g((t-.19)/.09))
                pt=q[k,j]+xyz(side*(.012*t*t+.005*t*sin(j*2))+radius*cos(a),
                             .009*t*sin(j*.861)+radius*sin(a),-t*(.046+.011*cos(j*1.17)))
                c=[.55,.386,.239] if j%6 in (0,1,5) else [.244,.017,.01]
                self.surface(pt,32,cotton,c,0,soft(.963,.684,pt[:,:,2]+self.h)*self.sit,.84,flip=True)
    def wrap(self):
        # The rose sari crosses from the right hip to the left shoulder.
        # The top edge is gathered under the head covering, the outer edge
        # overlaps the waist. Cloth is measured across, then along its fall.
        a,t=np.meshgrid(np.linspace(-pi,pi,65),np.linspace(0,1,36))
        front=cos(a); side=sin(a)
        anchor=1.101+.175*side-.067*cos(2*a-.532)-.082*front
        z=mix(anchor,1.475+.024*side,t)
        z+=.017*sin(4*a+2*t)*(1-t)**2
        w,x1,x2=PchipInterpolator([.83,.934,1.039,1.166,1.264,1.317,1.354,1.401,1.47,1.53],
                     [[.204,.154,-.174],[.206,.177,-.169],[.198,.18,-.165],[.189,.173,-.159],
                      [.202,.165,-.156],[.222,.154,-.15],[.224,.141,-.144],[.193,.126,-.126],
                      [.112,.107,-.117],[.097,.098,-.111]],axis=0)(z).transpose(2,0,1)
        pleat=sin(18*t+.86*sin(3*a-2.2)+.46*sin(5*a-8*t))
        shoulder=soft(1.27,1.368,z)*soft(.73,.95,abs(side))
        fold=.0084*pleat+.0047*sin(36*t-3*side)+.0038*sin(11*a+2*t)+.007*soft(.132,.0,t)
        fold*=1.-.67*shoulder
        w-=.014*shoulder
        z-=.016*shoulder
        x=mix(x2,x1,.5+.5*front)+fold*front
        y=(w+fold)*side
        col=self.coat*(.833+.118*pleat+.19*t)[:,:,None]
        surface=xyz(x,y,z-self.h)
        self.panel(surface,24,cotton,col,2,soft(1.412,1.521,z),.891+.081*pleat,join=True)
        # The anchal turns over the left shoulder, then hangs down her back.
        # The end flares slightly over the sitting hip.
        w,t=np.meshgrid(np.linspace(-1,1,31),np.linspace(0,1,49))
        path=[[.034,.093,1.355],[-.067,.105,1.381],[-.144,.095,1.333],
              [-.173,.085,1.167],[-.178,.09,1.024],[-.183,.111,.847],
              [-.198,.137,.736],[-.217,.123,.617 if self.sit else .536]]
        x,y,z=curve(path,t).transpose(2,0,1)
        ridge=cos(11*w-3*t+.613*sin(8*t))
        x+=.045*w-.012*ridge-.009*sin(18*w+7*t)-.009*cos(9*t)
        y+=w*(.048+.048*soft(.075,.85,t))+.013*sin(6*t)
        z+=.015*w+.011*sin(7*w+t)+.009*ridge*soft(.21,0,t)-.016*soft(.217,0,t)
        z-=.061*abs(w)*soft(.29,.0,t)
        if self.sit:z=maximum(.564+soft(.41,1,w)*.012,z)
        col=self.coat*(1.08+.151*ridge)[:,:,None]
        self.panel(xyz(x,y,z-self.h),31,cotton,col,0,soft(.892,.645,z)*self.sit,.911+.071*ridge,uv=((w+1)/2,t))

    def lower(self):
        # A single wrapped lower garment spans the legs. The standing form
        # follows the two knees, then the two ankles, with slack at the bridge.
        # The sitting form instead travels over the crossed shins to the mat.
        a,t=np.meshgrid(np.linspace(-pi,pi,73),np.linspace(0,1,37))
        A=cos(a);B=sin(a)
        if self.sit:
            z,front,back,w=curve([[.016,.324,-.158,.277],[.025,.371,-.177,.331],
                [.045,.412,-.183,.358],[.097,.426,-.181,.367],
                [.152,.419,-.173,.367],[.203,.385,-.171,.348],
                [.234,.331,-.16,.328],[.271,.264,-.15,.297],[.323,.207,-.142,.25],
                [.375,.155,-.131,.201],[.434,.139,-.125,.186]],t).transpose(2,0,1)
            if not self.ma:
                tuck=1.-.467*soft(.125,.27,z)
                front*=.979*tuck;back*=.861*tuck;w*=.901*tuck
            else:
                z+=.055*soft(.531,1,t)
            end=soft(.37,.02,t)
            z+=.015*end*(.7*sin(5*a+1.83)+.45*sin(11*a))
            z+=.022*sin(2*a-.542)*g((t-.57)/.29)
            z=maximum(.013,z)
            uv=t
        else:
            hem=.139 if self.dad else .114
            upper=.84 if self.dad else 1.023
            z=hem+t*(upper-hem)
            z+=soft(.33,0,t)*(.011*sin(4*a-.14)+.014*sin(2*a+1))
            w,xr,xb=PchipInterpolator([.08,.15,.267,.455,.638,.81,.932,1.036],
                [[.227,.126,-.098],[.213,.117,-.1],[.203,.109,-.093],[.214,.12,-.104],
                 [.223,.135,-.132],[.214,.143,-.141],[.191,.136,-.136],[.161,.115,-.121]],axis=0)(z).transpose(2,0,1)
            tuck=1-.424*soft(.431,.702,z) if self.dad else 1.
            front=xr*tuck;back=xb*tuck;w*=tuck
            uv=t
        phase=7*a+1.361*t+1.05*sin(3.61*t)
        band=sin(phase)+.61*sin(12*a-3*t)+.23*sin(18*a-.851*t)
        ridge=g((a+.073-.076*t)/(.446 if self.ma else .344))
        centre=sin((a+.071)*23+1.61*t)
        fold=band*.0094+ridge*(.013+.018*centre)+.0031*sin(5*a+8*t)
        if self.sit:
            fold+=.011*sin(26*t+6*B)*g((t-.43)/.266)
            fold*=1-.53*soft(.65,1,t)
        else:
            fold*=1-.46*t
        q=xyz(mix(back,front,.5+.5*A)+fold*A,(w+fold)*B,z)
        ao=(.869+.067*band+.087*ridge*centre)*(.61+.39*soft(.012,.137,z))
        albedo=np.array([.209,.012,.048]) if self.ma else np.array([.057,.102,.143])
        col=albedo*(.994+.083*band+.13*ridge*centre)[:,:,None]
        if self.sit:
            self.panel(q,27,cotton,col,0,soft(.462,.267,z),ao,uv=(a/TAU+.5,uv),join=True)
        else:
            self.panel(q,26,cotton,col,0,0,ao,uv=(a/TAU+.5,uv),join=True)
