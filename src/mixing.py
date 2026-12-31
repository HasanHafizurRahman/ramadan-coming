"""The three sung cues and one uninterrupted Fajr phrase from the two supplied tracks."""
import os, subprocess
from pathlib import Path
import numpy as np
from scipy.io.wavfile import read,write
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.ndimage import uniform_filter1d,maximum_filter1d
root=Path(os.environ.get('RELEASE_ROOT','/tmp/release'))
sr=48000
def stem(name):
 rate,a=read(root/(name+'.wav'))
 assert rate==sr and a.shape==(98*sr,2) and np.isfinite(a).all()
 return a
fx=np.zeros((98*sr,2),np.float32)
def db(d):
 return 10**(d/20)
def fade(t,a,b):
 x=np.clip((t-a)/(b-a),0.,1.)
 return x*x*(3-2*x)
def window(t,a,b,c,d):
 return fade(t,a,b)*fade(t,d,c)
def rms(x):return np.sqrt(np.mean(x*x))
def decode(env,seconds):
 path=Path(os.environ[env])
 cmd=['ffmpeg','-v','error','-nostdin','-xerror','-threads','1','-i',str(path),'-vn','-map','0:a:0','-t',str(seconds),'-ar',str(sr),'-ac','2','-f','f32le','-']
 return np.frombuffer(subprocess.check_output(cmd),'<f4').reshape(-1,2)
t=np.arange(len(fx))/sr
song=np.zeros_like(fx)
azan=np.zeros_like(fx)
# Times in seconds. Source in, source out, destination, nominal RMS, fades, low cut.
def cue(bus,source,lo,hi,at,level,attack,release,hp):
 x=source[round(lo*sr):round(hi*sr)].astype('float64')
 assert len(x)==round(hi*sr)-round(lo*sr) and np.isfinite(x).all() and rms(x)>.001
 s=round(at*sr);e=s+len(x)
 assert e<=len(bus) and not bus[s:e].any()
 # Only remove rumble. Keep the singer's breaths, the recorded stereo image and decay.
 y=sosfilt(butter(2,hp,fs=sr,btype='highpass',output='sos'),x,axis=0)
 u=np.arange(len(y))/sr
 # Smoothly ride sustained phrases. Link channels and leave the unvoiced
 # tail alone, including its recorded echo. No pitch or tempo adjustment.
 power=(np.square(y).mean(axis=1)+1.e-15)
 smoothed=uniform_filter1d(uniform_filter1d(power,round(.63*sr)),round(.331*sr))
 delta=10*np.log10(np.maximum(smoothed,1.e-12)/power.mean())
 ride=np.clip(-.372*delta,-2.37,2.15)*fade(delta,-22,-11)
 ride=uniform_filter1d(ride,round(.26*sr))
 y*=db(ride)[:,None]
 gain=db(level)/rms(y)
 bus[s:e]=y*(gain*window(u,0,attack,u[-1]-release,u[-1]))[:,None]
 print('Cue',lo,hi,'at',at,'to',e/sr,'gain',round(20*np.log10(gain),1),'dB',flush=True)
nasheed=decode('NASHEED_CLIP',103)
fajr=decode('FAJR_CLIP',9)
# At media time zero, play the original from sample zero. The first line
# emerges over the initial windows. Keep the natural decay before the azan.
intro=5.0
cue(song,nasheed,0,17.073-intro,intro,-34.6,.012,.202,51)
cue(azan,fajr,.232,7.889,17.073,-35.95,.27,.968,76)
cue(song,nasheed,22.615,48.263,31.284,-34.46,.504,1.065,51)
# Use the complete continuation of the returning refrain, to sample 4704000.
# Fade only at the edge of the last frame to avoid a hard speaker transient.
cue(song,nasheed,69.201,101.313,65.888,-33.9,.416,.032,51)
# Hand-drawn automation has smooth slopes and stable plateaus. Recompute
# only the sample interval touched by each move.
def moves(*segments):
 out=np.zeros(len(t),np.float32)
 for a,b,c,d,g in segments:
  k=slice(max(0,round(sr*a)),min(len(t),round(sr*d)))
  out[k]+=window(t[k],a,b,c,d)*g
 return out
songDb=moves(
 (5.04,5.32,5.751,6.53,-.72),(6.51,7.08,8.26,8.91,1.18),
 (8.791,8.967,9.247,9.799,-1.39),(10.039,10.41,11.486,12.113,-1.77),
 (12.584,13.062,13.681,14.28,-.71),(14.018,15.241,16.818,17.114,4.86),
 (30.96,31.39,31.65,32.57,-1.24),(33.04,34.19,35.9,36.91,.54),
 (36.28,37.49,38.82,40.2,-1.28), (40.55,41.23,41.62,42.38,-2.37),
 (43.73,44.67,46.11,47.25,-.57), (47.11,47.85,49.19,50.18,-1.54),
 (50.48,51.18,51.95,52.67,-2.29), (52.83,53.96,54.88,55.73,-.62),
 (55.42,56.34,56.84,57.08,-1.37), (65.72,66.52,66.64,67.42,-.47),
 (67.03,67.87,68.31,69.02,.65),(68.54,69.16,69.67,70.63,-1.86),
 (70.16,70.409,70.98,71.34,-1.31),(71.09,71.58,72.44,73.39,1.54),
 (74.36,75.11,76.64,77.94,-1.93),
 (76.97,77.41,78.62,79.1,-.81),(78.53,79.29,82.32,83.69,-3.83),
 (83.69,84.33,84.75,85.87,1.09),(85.47,86.56,87.82,89.27,-1.76),
 (87.61,88.56,90.32,91.76,-1.84),(90.94,92.66,94.61,95.98,.86),
 (95.16,97.74,98.01,98.1,-3.35))
song*=db(songDb)[:,None]
azan*=db(moves((17.13,17.52,18.36,18.95,1.15),(18.61,19.14,19.77,20.51,-.86),
               (20.15,21.45,22.53,24.6,2.41)))[:,None]
# Which part of the auditory foreground is occupied by a voice? Use the
# actual take as the detector. A quiet breath gets a smaller space than a vowel.
def vocal(bus):
 y=sosfilt(butter(2,(280,4820),fs=sr,btype='bandpass',output='sos'),bus,axis=0)
 envelope=uniform_filter1d(np.square(y).mean(axis=1),int(.125*sr))
 amp=10*np.log10(np.maximum(envelope,1.e-13))
 return uniform_filter1d(fade(amp,-57.,-36.),int(.265*sr)).clip(0,1)
sung=vocal(song); call=vocal(azan)
# Gentle spectral space for the supplied recordings. Preserve the moving
# stereo edges of the isolated water, cloth and surface sounds.
def clear(bed,midLo,midHi,dip):
 filt=butter(2,(midLo,midHi),fs=sr,btype='bandpass',output='sos')
 for i in range(2):
  y=sosfiltfilt(filt,bed[:,i])
  bed[:,i]+=y*(db(-dip)-1)
# The first 1.56 seconds are the submitted recording alone. Open each
# microphone bed separately, including all its early reflection returns.
entrance={'sky':(6.56,8.51),'water':(6.91,9.18),
          'props':(6.99,7.86),'answer':(7.3,8.4)}
def add(name,level,points,rider,mask):
 stemBus=stem(name)
 if mask:clear(stemBus,mask[0],mask[1],mask[2]*sung+mask[3]*call)
 stemBus*=db(level+moves(*points)+rider)[:,None]
 a,b=entrance[name]
 k=round(b*sr)
 stemBus[:k]*=fade(t[:k],a,b)[:,None]
 # Centre the near arrivals below 200 Hz and give the tails a slight
 # crossfeed. Keep the short consonants of the voice out of this circuit.
 floor=butter(1,195,fs=sr,btype='lowpass',output='sos')
 side=(stemBus[:,0]-stemBus[:,1])*.5
 mono=sosfilt(floor,side)*.67
 stemBus[:,0]-=mono
 stemBus[:,1]+=mono
 fx[:]+=stemBus
# Locations get closer and further away over successive cuts. Downbeats
# occur before rather than on the picture edits to keep ambience continuous.
add('sky',-.11,[
 (-1,.05,.58,1.94,1.73),(1.41,3.29,7.2,9.57,-.66),
 (9.31,10,12.22,12.84,-3.51),(12.53,13.23,14.94,15.5,-1.95),
 (15.57,16.46,17.04,17.71,.72),(16.66,17.25,20.3,22.49,-2.58),
 (21.37,22.99,24.7,26.26,.91),(27.46,28.34,30.19,30.96,.42),
 (30.62,31.51,35.43,36.83,-1.14),(36.31,37.68,39.47,40.77,.64),
 (43.85,45.18,51.86,53.21,-1.12),(54.38,55.28,55.89,56.76,.71),
 (58.46,59.61,61.05,62.1,1.66),(60.76,62.83,65.31,66.94,-2.29),
 (68.04,69.11,70.73,71.92,-1.91),(74.04,75.12,76.93,77.87,1.71),
 (77.36,78.03,78.66,79.12,.62),(78.87,79.28,79.724,80.32,2.08),
 (79.96,80.38,82.56,82.89,-2.31),(82.61,83.04,84.92,85.49,-3.81),
 (87.14,88.09,89.95,90.63,-2.47),(91.73,93.78,96.44,97.94,1.54)],-1.48*sung-2.09*call,(625,4115,2.48,4.47))
add('water',-1.05,[
 (22.81,24.43,26.421,27.97,1.691),(2.08,3.05,4.5,5.57,-1.17),
 (5.12,6.16,8.51,9.59,1.14),(8.89,9.93,16.41,17.51,-3.34),
 (21.15,22.42,23.64,24.91,1.2),(23.67,25.21,25.98,27.34,2.53),
 (26.79,27.59,28.74,30.47,-3.72),(30.65,31.49,36.45,37.61,-2.1),
 (44.28,46.53,55.32,56.72,-1.55),(57.86,59.06,60.4,61.93,1.63),
 (60.51,62.33,65.47,66.71,-6.83),(66.32,67.91,69.46,70.81,-1.23),
 (69.18,69.56,70.25,71.28,-1.42),(71.33,72.33,75.7,76.95,-2.09),
 (76.78,77.59,78.63,79.28,.77),(79.93,80.58,81.99,82.89,-2.65),
 (82.41,83.08,85.62,86.43,-3.54),(91.43,92.78,96.38,97.82,1.36)],-1.22*sung-1.91*call,(457,2796,2.3,3.88))
add('props',-.63,[
 (15.98,16.398,16.624,16.92,2.08),(3.4,4.5,6.31,7.68,-.71),
 (8.35,8.94,10.12,10.77,-2.38),(10.12,10.83,12.63,13.22,-2.67),
 (12.4,13.23,15.04,15.49,-2.52),(15.02,15.43,16.68,17.25,-3.63),
 (17.09,17.63,20.02,21.7,-3.91),(21.79,22.46,22.91,23.74,1.48),
 (24.25,25.22,26.11,26.94,1.94),(26.69,27.36,28.53,29.21,2.17),
 (29.03,29.87,30.77,31.48,-3.67),
 (31.27,31.46,31.92,32.4,-.84),(32.93,33.55,35.14,36.53,-.44),
 (36.71,37.29,39.88,40.36,2.37),(40.14,40.52,40.92,41.22,1.42),
 (41.16,41.31,41.62,41.94,-1.17),(41.82,42.14,43.37,43.95,3.32),
 (43.6,44.16,46.59,47.5,-.74),(47.2,47.74,49.93,50.47,1.16),
 (50.53,51.03,52.08,52.49,-1.17),(52.65,53.2,54.7,55.49,1.07),
 (55.2,55.55,56.04,56.45,-.88),(56.79,57.42,57.99,58.54,1.64),
 (58.78,60.51,62.19,62.67,-3.24),(65.86,66.98,68.29,68.92,-.31),
 (68.65,69.12,69.87,70.18,-6.68),(69.9,70.18,70.55,70.93,-1.51),
 (71.41,72.02,74.6,75.18,-1.3),(74.81,75.36,76.33,77.41,-3.08),
 (76.41,76.98,77.49,77.99,1.76),(78.95,79.32,80.37,80.97,-3.82),(81.66,82.09,82.48,82.97,2.33),
 (83.91,84.7,85.83,86.39,-1.14),(86.51,87.07,90.6,91.72,-1.96)],
 -.55*sung-1.47*call,(815,3410,1.67,3.41))
add('answer',-1.12,[
 (63.31,63.83,64.38,64.79,-.42),(64.88,65.27,65.51,65.94,.33)],0,None)
def bridge(out,sr):
 # Small echoes of the far shore, where the camera rises from the pond and
 # floats over the river. Every response is short and tied to an event.
 ripples=[(29.57,-.39,.00208),(30.025,-.104,.00252),(30.712,.19,.00204),(31.215,.29,.0017),
          (59.71,.31,.0027),(60.431,.08,.0026),(61.791,-.43,.00304),(62.52,-.28,.00281),(63.163,-.16,.00209)]
 r=np.random.default_rng(1565)
 for start,pan,vol in ripples:
  for j in range(r.integers(3,7)):
   f=r.uniform(280,814)
   x=np.arange(11520)/sr; life=r.uniform(.022,.049)
   a=round(sr*(start+r.uniform(.031,.091)*j))
   y=np.exp(-x/life)*(1-np.exp(-x/.006))*(np.sin(6.2831853*f*x*(1+.24*x))+.143*np.sin(6.2831853*f*x*1.93))
   y*=vol*(1-.13*j)
   out[a:a+len(x)]+=y[:,None]*np.sqrt([1.-pan,1.+pan])
   out[a+6718:a+6718+len(x)]+=.21*y[:,None]*np.sqrt([1.+pan,1.-pan])
 # Two short distant bird calls, separated by an open space for the oar.
 for start,length,pan,f,vol in [(29.693,.46,-.376,897,.00093),(30.498,.324,.387,681,.00085),(61.67,.564,.41,663,.00087)]:
  x=np.arange(round(sr*length))/sr; u=x/length
  y=f*(1+.18*np.sin(3.71*u)-.058*np.cos(11.41*u)+.008*np.sin(61*u))
  phase=np.cumsum(y)*(6.2831853/sr)
  body=(np.sin(phase)+.131*np.sin(phase*2))*(np.sin(np.pi*u)**2.3)
  a=round(sr*start)
  for gain,delay in [(1,0),(.243,.176),(.125,.268)]:
   k=a+round(delay*sr)
   out[k:k+len(u)]+=(body*vol*gain)[:,None]*np.sqrt([1.-pan,1.+pan])
 return out
# Let a few distinct sounds carry through the two unaccompanied shots.
# The calls fade as soon as the original recordings return.
fx=bridge(fx,sr)
lift=window(t,22.78,24.44,30.71,31.81)*4.91
lift+=window(t,56.36,56.878,61.71,63.59)*4.38
lift+=window(t,58.83,59.61,62.57,63.62)*3.25
lift-=window(t,57.7,57.8,58.02,58.3)*2.65
fx*=db(lift)[:,None]
# Preserve exact silence before the entrance and the held breath before
# the date is shared. The voice rides across this deliberate room in the mix.
fx*=1.-window(t,78.997,79.166,81.327,81.493)[:,None]
assert not np.any(fx[:round((intro+1.56)*sr)])
assert not np.any(fx[round(79.17*sr):round(81.31*sr)])
assert rms(song[round(79.17*sr):round(81.31*sr)])>db(-47)
assert rms(fx[round(7.6*sr):round(8.6*sr)])>db(-72)
for a,b in [(17.073,31.284),(56.932,65.888)]:
 assert not np.any(song[round(a*sr):round(b*sr)])
assert not np.any(azan[song.any(axis=1)])
for l,u in [(5.31,17.073),(66.63,98)]:
 for k in range(round(l*sr),round(u*sr),round(sr*.2)):
  stop=min(round(u*sr),k+round(sr*.2))
  if stop-k>.035*sr:assert rms(song[k:stop])>db(-52)
for l,u in [(5.36,5.49),(16.884,16.996),(97.9584,97.9975)]:
 assert rms(song[round(l*sr):round(u*sr)])>db(-55)
if os.getenv('STEMS'):
 write(root/'vocal.wav',sr,song)
 write(root/'azan.wav',sr,azan)
for a,b in [(5,5.34),(5.34,6.27),(6.27,7.62),(7.62,8),(8,8.45),(8.45,10.83),(10.83,12.99),(13.2,15.2),(15.45,16.98),(17.4,21.1),(21.1,24.6),(25,28),(28,31),(31.4,36.62),(37,40.32),(41,42),(46.2,50.5),(50.8,52.4),(57,59),(62.61,63.92),(63.6,65.78),(66.4,69),(69,70.5),(71,74.35),(75,79),(79.96,82.75),(83,86.5),(87,91.69),(92,97.42),(97.9584,98)]:
 print(a,b,'RMS dB FX, song, Fajr',*[round(20*np.log10(max(rms(v[round(a*sr):round(b*sr)]),1e-6)),1) for v in (fx,song,azan)],flush=True)
write(root/'village.wav',sr,fx)
# Keep the river a little longer. Independent musical release ends on
# the last video frame, even after the background has faded into the title.
mix=fx*window(t,intro,intro+.095,97.39,97.996)[:,None]+song+azan
# Linked stereo look-ahead limiter. A future peak opens a short attack
# followed by a slower recovery. No independent left and right clipping.
mix*=7.05
peak=np.max(abs(mix),axis=1)
ahead=round(.009*sr);release=round(.092*sr)
horizon=maximum_filter1d(peak,size=2*ahead+1,mode='nearest')
limit=20*np.log10(np.maximum(horizon,1.e-7)/.654)
gain=-np.where(limit<-1.3,0,np.where(limit>1.3,limit,(limit+1.3)**2/5.2))
g=uniform_filter1d(gain,2*ahead-1)
# One-pole recovery, resetting on peaks. The centered smoother is entirely
# inside the detector's plateau and cannot miss a sample in either channel.
hold=-maximum_filter1d(-g,size=release+1,origin=release//2,mode='nearest')
g=np.minimum(g,uniform_filter1d(hold,release+1,mode='nearest'))
mix*=db(g)[:,None]
print('Max attenuation dB',round(-g.min(),2),'limited samples %',round(np.mean(g<-.1)*100,2))
assert np.max(abs(mix))<.655 and np.isfinite(mix).all()
write(root/'score.wav',sr,mix[round(intro*sr):].astype('<f4'))
