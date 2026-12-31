"""Ramadan Coming. Deterministic stereo foley for the 93 s cut, on a scene clock with 5 s preroll."""
import os
from pathlib import Path
import numpy as np
import scipy.signal as sig
from scipy.io.wavfile import write
sr=48000
seconds=98
t=np.arange(sr*seconds)/sr; n=len(t); pi=np.pi
rng=np.random.default_rng(1797)
fx=np.zeros((n,2))
def band(y,l,h,order=2):
 return sig.sosfilt(sig.butter(order,(l,h),'bandpass',fs=sr,output='sos'),y)
def filt(n,l,h):
 x=band(rng.normal(size=n),l,h)
 return x/(np.std(x)+1.e-10)
def drift(x,f):
 k=np.arange(-2,x[-1]*f+2)
 return np.interp(x*f,k,rng.normal(size=len(k)))
def rise(x,a,b):
 p=np.clip((x-a)/(b-a),0,1)
 return p*p*(3-2*p)
def env(x,a,b,c,d):
 return rise(x,a,b)*rise(x,d,c)
def timeaxis(sec):return np.arange(int(sec*sr))/sr
def place(src,start,level=1.,pan=0.,dest=None):
 if dest is None:dest=fx
 i=int(sr*start)
 for c,num in ((0,-1),(1,1)):
  delay=int(max(0,-pan*num)*.00052*sr)
  k=i+delay
  if k>=n:continue
  dest[k:k+len(src),c]+=level*np.sqrt(1+num*pan)*src[:n-k]
def damp(x,attack,tail):
 return (1-np.exp(-x/attack))*np.exp(-x/tail)
def resonator(x,f,q):
 return sum(a*np.sin(2*pi*(f*r)*x+ph)*np.exp(-x/dur) for r,a,dur,ph in q)
from math import sin,cos
R=rng.uniform
def air(a,D,vol,lo,hi,pan=0,detail=.14,speed=9,atk=.22,rel=.27):
 # Diffuse steam and foamy water fade into the gaps between local events.
 # Leave short latch, spoon, splash and heel contacts alone.
 vol*=1.-.864*rise(D,.49,1.95)
 x=timeaxis(D)
 y=filt(len(x),lo,hi)
 y*=env(x,0,D*atk,D*(1-rel),D)*(1+detail*drift(x,speed))
 place(y,a,vol,pan)
def contact(a,f,vol,p,scale=1,metal=False):
 x=timeaxis(.43*scale)
 if metal:
  parts=[(1,.47,.079,.1),(1.519,.24,.126,1),(2.573,.11,.043,0),(.57,.173,.156,0),(3.08,.132,.071,2),(1.014,.157,.133,.2)]
 else:parts=[(1,.65,.063,0),(1.61,.44,.037,1),(3.29,.37,.03,.3),(4.7,.21,.018,.4)]
 y=resonator(x,f,[(r,g,d*scale,phase) for r,g,d,phase in parts])
 y+=filt(len(x),f*1.42,7400 if metal else 2700)*.29*np.exp(-x*192/scale)
 place(y*env(x,0,.0008,x[-1]-.03,x[-1]),a,vol,p)
def metal(a,f=1432,vol=.037,p=.13,span=1):
 contact(a,f,vol*.629,p,span*.751,True)
def bubble(a,f,level,pan,dec=.024):
 x=timeaxis(dec*6.4)
 ph=2*pi*f*(x+.063*x*x/dec+.0005*(1-np.exp(-670*x)))
 place(damp(x,.002,dec)*np.sin(ph),a,level,pan)
def wings(a):
 for j in range(7):
  p=(j-3)*.216
  air(a+.121*j,.112,.0057*(1-.45*abs(p)),164,541,p,atk=.36,rel=.56)
  air(a+.124*j,.154,.0035,975,4974,p,atk=.41,rel=.55)
def cloth(a,D,v,p=0):
 air(a,D,v,784,5890,p,.32,42,.45,.47)
 air(a+.04,D,v*.86,157,1200,p,.29,28,.44,.43)
def river(a,D,g):
 for j in range(int(11*D)):
  q=R(0,D);p=R(-.95,.91);u=g*min(1,q*3,(D-q)*1.81)*(.58 if int(q*2.83+3*p)%4==0 else .164)
  air(a+q,R(.12,.57),u*R(.00031,.00112),R(290,500),R(1135,3267),p)
  for k in range(4):bubble(a+q+.05*k,R(267,1935),u*R(.0018,.007),p,R(.003,.012))
def birds(a,p,g=1,speed=1):
 F=R(1240,1740)
 for j in range(int(R(2,5))):
  D=R(.145,.285)*speed;x=timeaxis(D)
  f=F*(1+.19*np.sin(5*x/D+j*.64)+.029*np.sin(71*x)+.1*drift(x,9))
  ph=np.cumsum(f)*2*pi/sr
  y=(np.sin(ph)+.106*np.sin(ph*2.01))*env(x,0,.032,.45*D,D)
  place(y,a+j*.275*speed,R(.003,.0085)*g,p)
def steps(a,count,pace,g,p,panEnd):
 for i in range(count):
  b=a+pace*i+R(0,.018);pan=p+(panEnd-p)*i/count
  contact(b,R(119,178),R(.017,.047)*g,pan,.66)
  air(b,.094,g*.0081,208,1245,pan,.3,38,.141,.77)
  air(b+.03,.127,g*.00355,1350,6766,pan,.38,51,.25,.68)
def pour(a,D,p):
 air(a,D,.0059,580,3045,p,.21,32,.074,.16)
 air(a,D,.004,208,931,p,.25,32,.07,.13)
 for i in range(232):
  f=R(.01,.996)
  bubble(a+D*f,R(289,1192)*(1+.78*f),R(.0016,.0084),p+R(-.135,.135),R(.004,.027))
 for k in (0,.104,.298):bubble(a+D+k,R(680,1400),.0077,p,.022)
# Isolate devotional recordings from the score. The sound of the village continues underneath.
pad=Path(os.environ.get('RELEASE_ROOT','/tmp/release'));pad.mkdir(exist_ok=True)
def knock(a,p,g,count=2):
 for j in range(count):
  b=a+j*.33;f=230-16*j if count>1 else 334;v=(.066-.014*j)*g
  contact(b,f,v,p,1.27);contact(b+.006,f*.43,v*.49,p,1.69)
  air(b,.27,.0037*g,170,1291,p,.17,7,.06,.91)
  # The jetty echoes across the bank.
  x=timeaxis(.648)
  body=resonator(x,f*.655,[(1,.49,.112,.43),(1.77,.22,.049,1),(2.291,.43,.062,.1),(4.86,.092,.024,0.)])
  body=body*rise(x,0,.0015)
  place(body,b+.001,.034*g,p)
  place(body,b+.086,.009*g,-p*.83)
def cricket(a,b,pan,level):
 f=R(3426,4022)
 for k in np.arange(a,b,R(.66,1.35)):
  x=timeaxis(.37)
  w=np.maximum(0,np.sin(2*pi*x*R(17.3,22.6)))**2.3
  y=(np.sin(2*pi*(f+R(-31,31))*x)+.19*np.sin(2*pi*(f+236)*x))*w*env(x,0,.063,.205,.35)
  place(y,k,level*R(.51,1.31),pan)
def splash(a,p,g):
 contact(a-.11,137,.034*g,p,1.52)
 air(a,.774,.012*g,78,671,p,.21,11,.17,.69)
 air(a+.044,.544,.0068*g,840,2646,p,.18,33,.075,.69)
 for k in range(22):bubble(a+R(.027,.591),R(289,1211),R(.002,.012)*g,p,R(.004,.027))
def cycleBell(a,pan):
 x=timeaxis(2.2)
 y=resonator(x,970,[(1,.31,.44,0),(1.017,.16,.264,0),(2.28,.25,.19,.3),(2.32,.22,.34,.31),(3.76,.19,.058,.17)])
 place(y*rise(x,0,.002),a,.022,pan);place(y*rise(x,0,.003),a+.123,.013,pan)
# No continuous noise floor. Restore only the short insect phrases from
# the original take. Jump over the old wind generators without rendering
# them or moving any of the following foley cues on the random stream.
for p,state in zip((-.86,.8),[{'bit_generator': 'PCG64', 'state': {'state': 10593110968859445506616027339668383813, 'inc': 239728987995110386354687865802459220225}, 'has_uint32': 0, 'uinteger': 0}, {'bit_generator': 'PCG64', 'state': {'state': 113193038089788468649871011426569247825, 'inc': 239728987995110386354687865802459220225}, 'has_uint32': 0, 'uinteger': 0}]):
 rng.bit_generator.state=state
 for a,b,g in [(0,11,.00118),(13.5,17,.00062),(61,62.71,.00031),(68.12,79.85,.001)]:
  cricket(a,b,p,g*.32)
rng.bit_generator.state={'bit_generator': 'PCG64', 'state': {'state': 186167849272130133919135233107877337284, 'inc': 239728987995110386354687865802459220225}, 'has_uint32': 0, 'uinteger': 0}
sky=fx;fx=np.zeros_like(sky)
for a,d,g in [(0,5.5,.29),(4.5,5.5,.43),(12.5,4.5,.145),(17,5,.121),(21,4.3,.423),(24.3,6,.61),(30.4,6.8,.99),(36.4,4.2,.28),(43,3,.319),(54.92,3.4,.185),(58.89,3.67,.657),(64.73,5.0,.952),(69.6,2.1,.74),(71.26,4.3,.235),(76.91,3.2,.71)]:
 river(a,d,g)
water=fx;fx=sky
for a,p,g in [(17.78,.69,.28),(19.13,-.42,.66),(20.86,.72,.611),(22.06,.66,.615),(22.46,-.44,.84),(24.04,-.27,.834),(24.77,.67,.58),(25.48,-.73,.95),(26.73,.54,.84),(27.8,-.51,.62),(29.1,.56,.74),(31.94,-.43,.55),(34.15,.6,.63),(37.16,-.52,.59),(38.87,.58,.96),(40.84,-.452,.64),(43.13,.732,.77),(46.81,-.7,.34),(52.96,-.26,.72),(55.4,.63,.46),(57.8,-.63,.32),(59.3,.74,.47),(67.87,.6,.41)]:
 birds(a,p,.467*g,R(.73,1.257))
# Keep the sky and insect bed, nearby water, actions and the family call
# independent all the way to the final vocal balance.
sky=fx
fx=np.zeros_like(sky)
# The windows on opposite shores light on separate beats. Keep the distance
# in the perspective of the little latches. No dialogue or breakfast signals.
for a,p,v in [(8.19,.36,.76),(8.716,-.422,.67),(9.104,.39,.38),(9.329,-.631,.29)]:
 contact(a,207,.029*v,p,.777);cloth(a+.051,.29,.0035*v,p)
 contact(a+.18,267,.014*v,p,.78)
# Pan in with the veranda. The cook takes the knob at 10.775, breaks the
# seal just after 10.95, reseats the lid at 15.37. Steam tapers as it closes.
air(9.62,5.96,.00113,372,1461,-.27,.284,6,.221,.23)
air(11.028,1.393,.00441,986,6922,-.35,.17,18,.118,.62)
air(11.058,4.167,.00184,803,4595,-.29,.32,16,.12,.15)
for a in R(10.35,15.21,118):
 bubble(a,R(119,711),R(.0011,.0056),-.26,R(.009,.038))
for b in R(9.32,15.78,71):
 v=.2+.8*float(rise(b,9.2,10.67))
 air(b,R(.022,.126),v*R(.0007,.0037),632,6198,R(-.48,-.217),.23,47,.08,.774)
 if R(0,1)<.132:contact(b+.014,R(316,676),.0052*v,-.298,.26)
for a,f,v,d in [(10.797,423,.009,.74),(10.998,634,.029,1.21),(11.056,1036,.014,.8),
 (15.357,641,.032,.934),(15.38,1047,.022,.67),(15.435,638,.013,.6)]:
 metal(a,f,v,-.308,d)
for a,f,p,v in [(11.996,1498,.214,.023),(12.883,957,-.19,.014),(13.235,1157,.056,.017),(14.049,873,-.219,.019),(14.809,1421,.236,.021)]:
 metal(a,f,v,p,.77)
for a,p in [(10.316,-.24),(11.291,.24),(12.99,.084),(14.121,-.087),(15.958,.13)]:
 cloth(a,.527,.0022,p)
# Restore the recorded procedural take for morning so changes in the number
# of steam particles never re-randomize the remainder of the soundtrack.
rng.bit_generator.state={'bit_generator': 'PCG64', 'state': {'state': 30791146735115508191775039079892994363, 'inc': 239728987995110386354687865802459220225}, 'has_uint32': 0, 'uinteger': 0}
# The Fajr sequence is kept free of singing.
wings(18.02);wings(22.41)
for a,p in [(16.54,.173),(20.42,-.487),(22.18,.577)]:air(a,2.23,.0021,144,1895,p,.299,3,.61,.33)
# A far koel and its shorter answer move from the minaret to the pond.
def koel(a,p,level):
 for i in range(2):
  x=timeaxis(.83)
  pitch=467+42*i+118*rise(x,.09,.42)+114*rise(x,.42,.57)-75*rise(x,.61,.82)+4*np.sin(64*x)
  ph=2*pi*np.cumsum(pitch)/sr
  call=(np.sin(ph)+.28*np.sin(ph*2)+.04*np.sin(3*ph))*env(x,.01,.112,.53,.781)*(1-.27*env(x,.219,.29,.34,.42))
  place(call,a+i*.976,level*(1-.12*i),p)
  place(call,a+.21+i*.976,level*.185,-p)
koel(22.707,-.482,.0021)
koel(24.821,.531,.00197)
for a,p in [(26.97,.13),(27.72,.047),(28.21,.12)]:
 cloth(a,.51,.0035,p);air(a+.235,.21,.0027,1752,6294,p)
# Advance the original noise sequence silently. The new two footprints
# use their own generator below to isolate the rest of the sound design.
steps(30.95,9,.299,0,-.43,-.19)
for a,p in [(31.51,.235),(32.848,.27),(35.76,.206),(61.16,.22),(67.84,-.24)]:splash(a,p,.637)
# Short paddy rustles and bamboo. A bicycle pauses for the ducks.
air(36.65,3.93,.00052,1040,6810,-.564,.23,13,.42,.19)
air(37.69,3.45,.00063,738,4998,.511,.23,12,.47,.22)
steps(37.12,7,.483,.582,-.47,.19)
for i in range(13):contact(40.485+.071*i+.0033*i*i,421,.009,.55-.03*i,.623)
cycleBell(41.325,.182)
# A freewheel runs down and a chain comes to rest on the lane.
for i in range(19):
 a=40.419+.032*i+.00216*i*i
 contact(a,R(745,818),.0062,.218-.024*i,.32,True)
air(40.41,1.66,.0042,248,1571,.156,.19,32,.078,.49)
for a,p in [(41.82,-.12),(42.32,-.29),(43.16,-.39)]:
 x=timeaxis(.361);ph=2*pi*np.cumsum(363+137*env(x,.009,.084,.123,.32)+8*drift(x,19))/sr
 duck=sum(np.sin(ph*k)*w for k,w in [(1,.19),(2,.33),(3,.69),(4,.43),(5,.136)])
 place((duck+.17*filt(len(x),854,2872))*env(x,.017,.064,.142,.29),a,.0031,p)
for j in range(6):
 x=timeaxis(.234);a=41.048+j*.38
 f=R(490,708);phase=2*pi*f*(x+.12*x*x-.08*x*np.sin(18*x))
 y=(np.sin(phase)+.71*np.sin(phase*2.01)+.34*np.sin(phase*2.98))*env(x,0,.05,.081,.185)
 place(y,a,.00185,-.31)
# Bazaar.
steps(43.77,10,.376,.544,.73,-.17);steps(50.32,7,.407,.67,-.51,.28)
air(44.6,8.49,.00167,1400,5079,.11,.24,16,.359,.273)
air(47.44,3.064,.00303,613,3611,-.22,.26,11,.06,.27)
air(47.49,3.1,.00128,3891,9791,-.173,.23,21,.04,.22)
contact(47.849,983,.026,-.123,.55,True)
for a in [49.01,49.27,49.5,49.76,50.06]: bubble(a,R(488,934),.017,-.136,.0128)
for a in R(46.27,50.47,142): air(a,.021,.0028,1224,7605,R(-.32,.24),.31,62,.04,.89)
for a in [44.92,45.38,46.144,47.01,47.818,48.01,49.924,50.352,51.65,52.46,54.78,55.81,56.93,57.89,58.178,74.12,74.88,84.98,85.65]:
 p=R(-.47,.46);metal(a,R(894,1478),R(.015,.029),p,R(.75,1.45));contact(a+.03,R(174,286),R(.009,.03),p)
for a in R(49.05,49.87,13):bubble(a,R(695,1571),.012,-.09,.017)
cloth(50.38,.52,.007,.44);pour(51.055,1.104,-.129)
for j in range(4):bubble(52.164+j*.108,1120+j*127,.013-.002*j,-.165,.023)
metal(52.54,1594,.03,.192,.77)
steps(53.17,8,.321,.64,.37,-.136);cloth(55.31,.76,.0073,-.287)
metal(55.719,943,.018,.038,.56)
contact(57.826,313,.044,-.29)
# Incandescent lamps come up quietly. Avoid an artificial ascending scale.
for i in range(6):
 a=65.99+.412*i
 air(a,.138,.0014,512,1900,-.39+.076*i,.27,21,.04,.69)
# Stern brushing timber. The two steps follow the two contact frames.
x=timeaxis(.718);a=69.261;f=92+84*env(x,0,.39,.426,.61)+6*drift(x,12)
phase=np.cumsum(f)*2*pi/sr
wood=(np.sin(phase)+.31*np.sin(phase*2.007)+.19*np.sin(phase*5.01))*env(x,.01,.21,.29,.702)
place(wood*.014,a,1.,-.28)
contact(69.434,106,.089,-.28,1.99);air(69.48,.312,.008,76,787,-.19)
# The front sole lands, then the trailing foot clears the raised deck.
for a,p,f,v in [(70.42,-.176,124,.054),(70.89,-.105,137,.043),(73.42,-.064,152,.025),(73.87,.018,131,.027)]:
 contact(a,f,v,p,.94);contact(a+.016,f*2.58,.38*v,p,.76)
 air(a+.015,.13,.0068,171,1669,p,.26,41,.1,.84)
steps(73.14,3,.251,.461,-.151,-.039)
cloth(70.031,.476,.0037,.151);cloth(71.176,.69,.0065,-.106)
cloth(71.713,.72,.0034,.133);cloth(72.55,.63,.0029,-.17)
cloth(73.36,.67,.0035,-.27)
for p in [-.544,-.18,.167,.515]:cloth(87.865+R(.0,.27),R(.8,1.279),.0038,p)
# Receding scale and distance separate the near bank from the open river.
for a,p in [(32.7,.249),(34.377,-.318),(59.16,.48),(65.19,-.43),(69.65,-.25)]:
 x=timeaxis(1.37)
 noise=filt(len(x),57,137)
 h=noise*env(x,.01,.241,.35,1.28)*(.94+.16*drift(x,4))
 place(h,a,.000221,p)
# Small acoustic details sit at picture scale. The two ends of the river share
# an air layer, while the bank and the bamboo have different resonances.
props=fx
fx=np.zeros_like(sky)
def brush(a,span,pan1,pan2,level):
 # Each bundle catches the same gust a little later. The narrow, dry tips
 # rustle over a much broader, slower moving band of leaf noise.
 for j in range(11):
  u=j/10; p=pan1+u*(pan2-pan1)
  b=a+.625*span*u+R(-.021,.021);D=R(.23,.39)*span
  v=level*(.45+.55*sin(u*pi))*.154
  air(b,D,v*.53,475,2028,p,.29,11,.47,.49)
  air(b+.025,D*.77,v*.293,2482,7080,p,.41,27,.36,.56)
  for k in range(6):
   q=R(0,.81)
   air(b+q*D,R(.028,.134),v*R(.11,.39),1854,5413,p,.44,45,.29,.56)
def lap(a,p,v):
 v*=.31
 # Crest against mud, air in the wash, and the returning suck under the bank.
 D=R(.55,1.17)
 air(a,D,.0038*v,132,487,p,.24,9,.25,.65)
 air(a+.051,D*.82,.0028*v,420,1836,p,.27,16,.12,.56)
 air(a+.24,D*.85,.0013*v,1292,4098,p*.86,.35,21,.13,.59)
 for i in range(16):
  k=R(.12,.91)
  bubble(a+D*k,R(370,1430),v*R(.0014,.0056)*(1-k),p,R(.003,.019))
def squeak(a,p,v,lo,dur):
 x=timeaxis(dur)
 f=lo*(1+.52*env(x,.02,dur*.61,dur*.72,dur)+.037*drift(x,61))
 ph=2*pi*np.cumsum(f)/sr
 y=np.sin(ph)+.46*np.sin(2.019*ph)+.12*np.sin(4.06*ph)
 y*=env(x,0,dur*.31,dur*.64,dur)*(1+.23*drift(x,34))
 place(y,a,v,p)
for a,d,left,right,g in [(.09,2.79,-.66,.36,.0016),(4.48,3.31,.69,-.27,.0017),(21.16,3.97,-.58,.6,.0012),
 (24.28,2.5,.41,-.53,.0019),(28.49,2.35,-.59,.47,.00155),(31.41,2.19,.46,-.63,.0013),
 (36.55,2.73,-.77,.36,.00345),(37.93,2.88,-.45,.82,.0032),(40.17,1.99,.58,-.61,.00187),
 (43.06,1.58,.36,-.66,.00133),(53.03,2.81,.4,-.34,.00201),(55.66,2.97,.62,-.46,.00175),
 (58.95,3.13,-.54,.69,.00161),(66.57,3.92,.46,-.77,.00137),(71.38,3.17,-.6,.47,.00135),
 (74.74,3.61,.77,-.4,.00196),(76.92,3.04,-.54,.68,.00211)]:
 brush(a,d,left,right,g)
sky+=fx
fx=water
for a,d,g in [(0,9.63,.69),(20.63,6.91,.81),(30.71,6.47,1.16),(57.87,5.3,1.1),(65.74,6.06,1.06),(76.61,3.04,.73)]:
 for i in range(int(1.8*d)):
  delay=R(.01,d-.65)
  lap(a+delay,R(-.84,.84),g*R(.43,1.09))
# Wavelets dragged by the lead bird, and a separate dip and lift of her bill.
for i in range(6):
 p=.565-i*.192
 air(24.71+i*.191,1.97,.00114,510,1887,p,.29,12,.47,.34)
 for j in range(9):bubble(25.13+R(.12,2.47),R(410,1540),R(.001,.0032),p,.0106)
for a,p in [(25.573,-.22),(25.989,-.24)]:
 air(a,.116,.0043,411,1804,p,.31,38,.092,.68)
 air(a+.018,.172,.0022,1670,5441,p,.29,49,.063,.78)
 for i in range(9):bubble(a+R(.006,.18),R(574,1453),R(.002,.0076),p,R(.004,.017))
for a,p in [(26.076,-.21),(26.233,-.24)]:bubble(a,R(822,939),.009,p,.018)
# The first oarlocks on open water, a far stroke, then the returning skiff.
for a,p,g in [(31.51,.23,.66),(32.848,.28,.55),(35.76,.19,.85),(60.84,.24,.38),(67.84,-.21,.73)]:
 squeak(a-.154,p,.0031*g,148,.26)
 air(a+.214,.732,.0036*g,261,1477,p,.21,26,.147,.59)
 for j in range(13):
  bubble(a+R(.514,.96),R(472,1937),R(.003,.009)*g,p+R(-.12,.12),R(.004,.014))
fx=props
# Sliding wood and the hinge at the first window.
for a,p,v in [(8.15,.35,.83),(8.647,-.413,.61),(9.037,.44,.43),(9.273,-.55,.292)]:
 squeak(a+.047,p,.0027*v,219,.178)
 air(a+.025,.221,.0044*v,160,897,p,.3,29,.18,.28)
# Wet simmer broken by large, irregular air pockets. A softened lid rattle.
for a in (10.477,10.763,11.216,11.881,12.124):
 air(a,.244,.0035,208,987,-.24,.38,52,.144,.77)
 for j in range(11):bubble(a+R(.013,.138),R(122,470),R(.0023,.0081),-.18,R(.006,.021))
for a in (10.34,10.84,10.929):
 contact(a,651,.0068,-.27,.54,True)
 contact(a+R(.029,.066),468,.0042,-.29,.36,True)
# A finger traces paper on the rehal. No page flip is shown.
for a,p in [(27.27,-.206),(28.095,.108)]:
 air(a,.399,.00295,871,4069,p,.45,47,.23,.58)
 for k in range(8):
  air(a+R(.04,.283),R(.008,.041),.0019,2411,6811,p,.17,67,.17,.73)
contact(28.435,327,.0065,.107,.74)
# Footprints on a bamboo walkway, then a freewheel and the small brake.
squeak(37.86,-.24,.00355,221,.295)
squeak(39.275,.107,.00291,195,.411)
air(40.354,1.788,.00273,103,483,.18,.21,14,.145,.69)
squeak(41.096,.14,.0015,644,.159)
for a,p in [(25.18,.43),(25.272,.38),(25.858,.05),(27.413,.33),(27.59,.287),(42.344,-.14),(43.277,-.32)]:
 D=R(.092,.163);x=timeaxis(D)
 f=(R(1705,2298)+396*np.sin(3.69*x/D)+46*drift(x,43))
 ph=2*pi*np.cumsum(f)/sr
 y=(np.sin(ph)+.3*np.sin(2.02*ph)+.076*filt(len(x),1890,5880))*env(x,0,.026,.436*D,D)
 place(y,a,R(.00192,.00353),p)
# The first, wider shot hears the bazar through cloth. In the insert the skimmer
# moves out of the oil and the foam thins to individual drops.
for a,p in [(44.23,.53),(45.49,-.3),(46.23,.36),(50.46,.36),(52.3,-.38)]:
 cloth(a,R(.431,.894),.00251,p)
for a,p,f in [(45.64,.489,444),(46.35,.57,610),(47.67,-.157,717),(50.17,-.14,775)]:
 contact(a,f,.0187,p,.7,True)
 air(a+.014,.128,.00373,1028,4794,p,.22,57,.08,.739)
for a in R(47.56,50.49,493):
 v=.45+.58*(1-rise(a,47.92,49.02))+.33*rise(a,49.38,49.81)
 p=R(-.39,.187)
 air(a,R(.007,.037),v*R(.0017,.0044),R(1224,3034),R(5611,9493),p,.32,64,.058,.85)
 if R(0,1)<.37:bubble(a,R(444,1944),v*R(.0015,.0067),p,R(.002,.008))
for a in (49.033,49.275,49.492,49.764,50.07):
 air(a,.143,.00382,1411,7069,-.12,.35,61,.051,.81)
# As the enamel cup fills, the air cavity gets smaller. Excite a moving
# resonator with a noisy stream rather than adding a sustained pitched note.
x=timeaxis(1.203)
res=382/(1.02-.58*rise(x,.03,1.14))**.65
u=2*pi*np.cumsum(res*(1+.062*drift(x,24)))/sr
y=filt(len(x),24,108)*np.sin(u)+.6*filt(len(x),41,154)*np.cos(2.042*u)
place(y*env(x,0,.127,1.055,1.191),51.014,.0046,-.132)
metal(50.849,885,.0132,-.106,.51)
air(51.108,1.119,.00281,2169,5119,-.1,.19,36,.14,.23)
# Pads on the lane beside sandal steps. The dog stops at the same time as the plate.
for k in range(6):
 for q,w in [(0,.85),(.109,.59)]:
  b=53.186+.337*k+q
  air(b,.073,.00242*w,540,1984,.531-.057*k,.24,59,.08,.72)
  contact(b,239,.0092*w,.47-.056*k,.279)
cloth(57.16,.58,.0039,-.05)
contact(57.838,756,.012,-.22,.73,True)
# Rope under tension as the hull settles, weight on the board, then the date.
squeak(69.639,-.31,.0027,173,.388)
air(69.74,.47,.00263,340,1988,-.22,.31,37,.24,.56)
squeak(70.302,.098,.0025,137,.286)
contact(84.617,551,.0117,-.07,.53,True)
cloth(85.133,.48,.0031,.075)
# Cotton shifts across each row a fraction of a second apart.
for k in range(4):
 for p in (-.56,.6):
  air(87.93+R(-.07,.071)+.09*k,.981,.00168,260,2354,p,.27,24,.42,.43)
# The son's smaller knock has the same higher fundamental in both places.
fx=np.zeros_like(sky)
# Keep the later jetty exchange isolated from breakfast.
rng.bit_generator.state={'bit_generator': 'PCG64', 'state': {'state': 35409623433697695701106264659466842686, 'inc': 239728987995110386354687865802459220225}, 'has_uint32': 0, 'uinteger': 0}
knock(63.96,.316,.874);knock(65.39,-.283,.775,1)
answer=fx
# New layers join existing buses, with the movement keys in seconds.
fx=sky
# Quiet evening. Fireflies are silent. Realistic distant cricket replies have
# spaces between them, and recede well before the final shot.
for pan,state in zip((-.81,.82),[{'bit_generator': 'PCG64', 'state': {'state': 132395152068702802971054819775696796274, 'inc': 239728987995110386354687865802459220225}, 'has_uint32': 0, 'uinteger': 0}, {'bit_generator': 'PCG64', 'state': {'state': 241616191080411485500007081007834715659, 'inc': 239728987995110386354687865802459220225}, 'has_uint32': 0, 'uinteger': 0}]):
 rng.bit_generator.state=state
 cricket(79.43,97.961,pan,.000237)
rng.bit_generator.state={'bit_generator': 'PCG64', 'state': {'state': 330824306560757637454182497092935448907, 'inc': 239728987995110386354687865802459220225}, 'has_uint32': 0, 'uinteger': 0}
birds(78.992,-.43,.153,1.17)
fx=water
river(77.85,2.47,.34);river(80.367,6.146,.119);river(86.24,7.61,.28);river(91.702,6.83,.742)
for a,p,v in [(72.57,.45,.323),(73.553,-.268,.33),(78.971,.21,.352),(92.47,-.68,.378),(94.65,.53,.34),(96.14,-.64,.48)]:lap(a,p,v)
fx=props
# The same turquoise cup touches the breakfast board and, later, the mat.
air(14.046,.216,.00273,613,2802,-.248,.35,24,.21,.58)
contact(16.481,313,.027,-.26,.78)
contact(16.487,756,.014,-.24,.72,True)
cloth(14.071,.67,.0026,-.03)
# A muted, answering creak across the water. Let the held hug breathe.
squeak(31.49,-.37,.00191,168,.297)
cloth(70.5,.412,.00355,.02);cloth(72.393,.513,.0034,-.15)
air(71.304,.79,.00107,158,421,-.04,.12,12,.24,.61)
for p in [-.645,-.17,.23,.61]:
 cloth(75.024+R(0,.31),R(.51,.942),.0027,p)
 cloth(80.868+R(0,.19),R(.42,.791),.0023,p)
# Decreasing hub tick rate and one placed foot, as the cyclist arrives home.
air(76.45,1.146,.00284,133,1038,.04,.159,20,.12,.28)
for x in np.arange(0,1,.046):
 contact(76.442+1.131*(1-(1-x)**.593),781+R(-38,32),.0043*(1-.62*x),.31-.58*x,.158,True)
squeak(77.183,-.124,.00172,621,.218);steps(77.568,1,.31,.386,-.08,-.1)
# Frying tapers out at the last skimmer contact. No utensil hits during the pause.
air(77.69,1.08,.00294,811,4495,.083,.239,27,.27,.41)
metal(78.836,987,.012,.016,.62)
air(78.812,.638,.00061,349,1513,-.46,.187,18,.096,.717)
for i in range(4):air(79.026+.1*i,.133,.00164,354,1642,.48-.13*i,.22,29,.095,.641)
for a,p in [(84.996,-.29),(85.288,.13),(85.826,.415),(86.182,-.16)]:
 contact(a,R(459,1221),.0097,p,.44,True)
 cloth(a-.236,.462,.00214,p)
# Cane plants are solved at whole strides, matching the elder's slower gait.
for i in range(1,4):
 lo=0.;hi=1.
 for _ in range(25):
  f=(lo+hi)/2
  if f*f*(3-2*f)<i*.746/2.41:lo=f
  else:hi=f
 when=85.94+5.35*f
 contact(when,426,.0136,-.233+.04*i,.527,True)
 contact(when+.008,172,.0173,-.23+.04*i,.414)
 steps(when-.26,1,.48,.238,-.22+.052*i,-.14)
for p in [-.43,-.13,.19,.53]:cloth(90.268+R(.0,.122),1.092,.0028,p)
# From the full island to the pond. The latches follow the lights at the
# edge of the frame. Keep their transients shorter than the room reflections.
# Use a separate seed to preserve every later river and porch take.
hold_rng=rng
rng=np.random.default_rng(51203);R=rng.uniform
fx=props
for a,p,g in [(5.352,-.563,.53),(5.921,-.479,.32),(6.344,.439,.46),(6.815,-.632,.37),(7.321,.072,.674)]:
 contact(a,213,.018*g,p,.796)
 air(a+.023,.221,.0031*g,184,1190,p,.28,29,.18,.28)
 squeak(a+.041,p,.00159*g,244,.161)
 contact(a+.195,261,.009*g,p,.62)
# A close rustle as we pass the palms, then a small wake at the pond.
fx=sky
brush(6.122,1.83,.569,-.257,.00042)
fx=water
lap(6.87,.121,.431)
fx=props
# Heel, sole, short flex from the plank and a quieter cloth movement.
for when,pan,g in [(31.61,.26,.75),(32.218,.318,1)]:
 contact(when,186,.0101*g,pan,.64)
 contact(when+.041,322,.0041*g,pan,.51)
 air(when-.019,.147,.0018*g,291,1778,pan,.33,32,.2,.47)
 squeak(when+.023,pan,.00098*g,235,.171)
cloth(32.467,.422,.00164,.29)
# Separate streams for the fast child footsteps and the enamel lip. A
# lower, damped version of the sehri resonance repeats on the evening mat.
rng=np.random.default_rng(150115);R=rng.uniform
for at,pan,weight in [(68.51,.29,.28),(68.78,.24,.32),(69.05,.18,.36),
                      (69.31,.16,.33),(69.55,.114,.41),(69.74,.082,.34),
                      (70.512,.102,.78),(70.769,.043,1.),(71.02,-.028,.88),
                      (71.246,-.063,.76),(71.40,-.069,.52)]:
 contact(at,222+R(-14,17),.0182*weight,pan,.63)
 air(at-.018,.105,.0028*weight,244,2095,pan,.29,36,.19,.68)
cloth(70.67,.52,.0035,-.038)
cloth(71.76,.531,.0036,-.109)
contact(72.247,151,.0108,-.13,.455)
air(72.237,.122,.00233,171,758,-.13,.382,27,.13,.61)
for at,pan,amp in [(16.482,-.136,.96),(57.827,-.024,.855),(82.286,-.121,.81)]:
 contact(at+.005,1145,.0188*amp,pan,.86,True)
 contact(at+.019,1671,.0058*amp,pan,.63,True)
contact(82.289,313,.026,-.121,.79)
contact(82.296,756,.013,-.117,.73,True)
cloth(81.59,.577,.0028,-.14)
air(82.028,.247,.00167,497,2648,-.147,.374,21,.34,.51)
cloth(83.349,.613,.00347,.07)
cloth(84.335,.471,.00337,-.018)
rng=hold_rng;R=rng.uniform
# A few discrete ripples instead of constant surf. Individual bubbles
# detune as they collapse. They are tied to the bank, duck or blade position.
keep=rng
rng=np.random.default_rng(150516)
fx=water
def ripple(at,p,v):
 for j in range(6):
  d=rng.uniform(.011,.036)
  hit=at+(.063*j+rng.uniform(0,.035))*(1+.067*j*j)
  pan=p+rng.uniform(-.06,.06)
  bubble(hit,rng.uniform(370,881),v*(1-j*.126)*rng.uniform(.8,1.07),pan,d)
  bubble(hit+.013,rng.uniform(173,322),v*.31,pan*.82,d*1.525)
  air(hit-.009,.116,v*.087,323,1283,pan,.174,12,.27,.61)
for at,p,v in [(6.887,.24,.00192),(7.79,-.21,.00163),(9.032,-.48,.00147),
 (21.87,-.39,.0019),(23.816,-.44,.00274),(24.66,.51,.00322),(25.68,.19,.00363),
 (26.168,-.24,.00293),(27.633,-.531,.00221),(29.29,.3,.00173),(31.721,.226,.00253),
 (33.09,.238,.00276),(35.99,.212,.00223),(59.284,-.32,.00186),(60.913,.28,.00356),
 (62.69,.455,.00266),(66.448,-.38,.00222),(68.051,-.35,.00308),(69.689,-.401,.00254),
 (73.614,.31,.00167),(92.704,-.562,.00151),(95.166,.348,.00139)]:
 ripple(at,p,v)
# A single resonating enamel body in three spaces. The thin mat absorbs
# more of the high frequencies than the wooden veranda.
fx=props
for at,pan,level,tail in [(16.482,-.11,.0067,.194),(57.827,-.087,.0062,.129),(82.286,-.122,.0054,.116)]:
 x=timeaxis(.99)
 core=resonator(x,368.5,[(1,.82,tail,.23),(1.93,.34,tail*.66,.31),(3.19,.125,tail*.54,.17)])
 place(core*env(x,0,.003,.743,.98),at,level,pan)
# The far trees reply softly across the water. Only the natural, brief
# events have decays. Quiet gaps are intentionally empty.
fx=sky
for at,p in [(7.04,.53),(8.11,-.56),(14.6,-.47),(73.1,.31),(88.522,-.47),(93.77,.55)]:
 cricket(at,at+.22,p,.00046)
rng=keep
def space(signal,a,b,rt,mix,taps,lo,hi,blend=.21):
 # First arrivals vary with the distance to the bank or roof. The diffuse
 # return follows them. Drive a different impulse on each side of the scene.
 start=int(a*sr);stop=int(b*sr)
 y=signal[start:stop].copy()
 x=timeaxis(rt*1.15)
 edge=env(np.arange(len(y))/sr,0,blend,b-a-blend,b-a)
 for c in (0,1):
  ir=filt(len(x),lo,hi)*np.exp(-6.91*x/rt)*rise(x,taps[0][0]*.94,taps[-1][0]*.96)
  ir*=.62/np.linalg.norm(ir)
  for j,(dt,gain) in enumerate(taps):
   q=round((dt+(.0017+.0004*j)*((c+j)%2))*sr)
   ir[q]+=gain*(1-.155*((c+j)%2))
  data=(.72*y[:,c]+.28*y[:,1-c])*edge
  r=sig.oaconvolve(data,ir)
  length=min(n-start,len(r));signal[start:start+length,c]+=mix*r[:length]
porch=[(.0093,.57),(.0176,.43),(.024,.23),(.039,.15)]
bank=[(.041,.29),(.071,.52),(.104,.32),(.161,.23)]
stall=[(.006,.45),(.013,.32),(.022,.29),(.03,.27)]
space(water,7.84,11.19,.431,.161,porch,140,4110)
space(answer,63.61,66.33,1.16,.286,bank,97,2077)
space(sky,21.67,31.17,1.19,.327,bank,323,2950)
space(water,23.24,30.42,.796,.29,bank,174,2577)
space(water,58.7,69.31,.913,.224,bank,141,2036)
space(props,16.27,16.995,.47,.262,porch,160,2429)
space(props,57.648,58.513,.702,.195,porch,203,2567)
space(props,81.982,82.787,.632,.172,porch,201,2914)
for a,b,rt,g,pattern,lo,hi in [
 (1.76,7.95,.731,.179,bank,191,2914),(7.81,16.92,.481,.238,porch,168,5280),
 (24.56,28.2,.752,.134,bank,181,2560),(27.97,31.1,.405,.244,porch,166,3900),
 (31,36.94,1.018,.169,bank,149,2761),(40.35,44.14,.521,.126,porch,147,3217),
 (43.94,53.23,.319,.187,stall,191,5561),(53.,58.81,.549,.159,porch,164,3100),
 (65.92,73.986,.959,.168,bank,151,2479),(74.001,76.43,.49,.206,porch,195,3510),
 (76.5,77.743,.412,.133,porch,124,3514),(77.752,79.07,.351,.176,stall,184,5212),
 (80.252,86.48,.511,.206,porch,169,3542),
 (86.51,92.12,1.791,.443,[(.023,.54),(.047,.46),(.061,.37),(.106,.25)],210,4941)]:
 space(props,a,b,rt,g,pattern,lo,hi)
# Let the last skimmer fall quiet before the return to the mat, with a
# second, shorter opening around the father's cup. Silence includes tails.
def hush(track,a,b,c,d,amount):
 x=slice(round(a*sr),round(d*sr))
 track[x]*=(1.-amount*env(t[x],a,b,c,d)[:,None])
hush(props,78.84,79.15,81.38,81.881,1.)
hush(water,78.73,79.09,81.63,82.619,1.)
hush(sky,78.64,79.117,81.66,82.782,1.)
hush(water,63.249,63.858,65.677,66.325,.741)
hush(sky,63.24,63.759,65.71,66.311,.856)
hush(sky,17.04,17.186,20.67,22.311,.799)
hush(props,17.02,17.261,20.325,22.282,.655)
hush(water,88.347,90.13,91.915,93.443,.51)
hush(sky,92.801,96.24,97.95,98.,.995)
# Remove sub-bass that is inaudible on small speakers and soften bright edges.
for name,track,lo,soft in [('sky',sky,126,.193),('water',water,104,.123),('props',props,64,.205),('answer',answer,73,.061)]:
 for c in (0,1):
  x=track[:,c]
  x[:]=sig.sosfilt(sig.butter(2,lo,btype='highpass',fs=sr,output='sos'),x)
  x-=soft*band(x,1860,4883)
  lp={'sky':4270,'water':4220,'props':7190,'answer':4190}[name]
  x[:]=sig.sosfilt(sig.butter(2,lp,btype='lowpass',fs=sr,output='sos'),x)
 write(pad/(name+'.wav'),sr,track.astype('float32'))
 print(name,'max',np.round(abs(track).max(),4),flush=True)
# A separate ambient sound for each location in Explore mode. Use a longer
# night bed made from both halves of the day. Crossfade both joins.
def section(track,a,b):return track[round(a*sr):round(b*sr)].copy()
def join(l,r,secs=1.25):
 q=round(secs*sr)
 u=rise(np.arange(q),0,q-1)[:,None]*pi*.5
 l[-q:]=l[-q:]*np.cos(u)+r[:q]*np.sin(u)
 return np.vstack((l,r[q:]))
def loop(name,track,secs=1.44):
 q=round(secs*sr)
 z=join(track,track[:q],secs)[q:]
 z=z*(.401/(1.e-7+abs(z).max()))
 write(pad/(name+'.wav'),sr,z.astype('float32'))
def location(a,b,skyLevel,waterLevel,spotLevel):
 return section(sky,a,b)*skyLevel+section(water,a,b)*waterLevel+section(props,a,b)*spotLevel
loop('night',join(location(.125,10.16,1.24,.81,.032),location(68.24,79.89,1.32,.69,.021)))
loop('amb',location(17.2,37.45,.93,.71,.033))
loop('pond',join(location(21.87,30.05,.78,.7,.58),location(4,9.72,.86,.81,.019)))
loop('field',join(location(29.3,40.573,1.13,.042,.05),location(52.92,59.715,1.19,.026,.034)))
loop('lane',location(36.76,46.97,.98,.04,.191),1.08)
loop('market',join(location(44.01,52.978,.98,.11,.37),location(52.97,58.673,.96,.071,.321),.693),1.07)
loop('kitchen',location(8.045,16.928,.83,.199,.43),.829)
loop('courtyard',join(location(15.45,24.339,1.17,.144,.076),location(86.79,93.58,1.04,.177,.099)))
