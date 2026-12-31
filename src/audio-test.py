"""Measure mono compatibility, level and cue contrast on the decoded 93 s delivery."""
import sys, os, subprocess as sp, re
from pathlib import Path
import numpy as np
import scipy.signal as sig
root=Path(os.environ.get("RELEASE_ROOT","/tmp/release"))
def level(v):
 return 10*np.log10(max(1.e-13,float(np.mean(v*v))))
def check(file):
 p=['ffmpeg','-v','error','-nostdin','-xerror','-threads','1','-i',str(file),'-vn','-ac','2','-ar','48000','-f','f32le','-']
 y=np.frombuffer(sp.check_output(p),'<f4').reshape(-1,2)[:4464000]
 assert y.shape==(4464000,2) and np.isfinite(y).all()
 mono=y.mean(axis=1)
 radio=sig.sosfilt(sig.butter(2,[239,6900],fs=48000,btype='bandpass',output='sos'),mono)
 def spot(t,d=.087,x=radio):
  q=round(48000*t)
  return level(x[q:q+round(48000*d)])
 def cues(a,b):
  rms=np.round([spot(t,.116) for t in [a,a+.33,b]],2)
  background=np.round([spot(t-.262,.194) for t in [a,b]],2)
  print('Knocks at',a,'&',b,'dB on filtered mono',rms,'background',background)
  assert min(rms[0]-background[0],rms[2]-background[1])>6
  assert rms[1]-background[0]>3
 print(file.name,'mono loss',round(level(y)-level(mono),2),'dB, stereo correlation',round(np.corrcoef(*y.T)[0,1],3))
 assert level(y)-level(mono)<2.5
 # Final frame is 2000 samples. Keep its first half audible, then
 # terminate on a smooth 32 ms release rather than a second of silence.
 assert level(y[:480])<-54
 assert -38<level(y[-2000:-1000])<-10 and level(y[-48:])<-61
 assert level(y[-240:])<level(y[-1400:-920])-15
 assert level(y[round(11.82*48000):round(12.01*48000)])>-44
 # Compare the actual recorded opening in short blocks, at zero offset,
 # to both decoded deliveries. Bypass the 0.3 s breath and quiet tail.
 source=Path(os.environ.get("NASHEED_CLIP","inputs/Wherever We Are, You Are Near.mp3"))
 voice=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-nostdin','-i',str(source),'-t','10','-vn','-ac','2','-ar','48000','-f','f32le','-']),'<f4').reshape(-1,2)
 hp=sig.butter(2,51,fs=48000,btype='highpass',output='sos')
 voice=sig.sosfilt(hp,voice,axis=0)
 agreement=[]
 for a in (.32,.94,1.76,2.64,3.69,4.36,5.18,6.31,7.43,8.54,9.07):
  k=slice(round(a*48000),round((a+.55)*48000))
  agreement.append(np.corrcoef(y[k].ravel(),voice[k].ravel())[0,1])
 print('Lowest first-phrase correlation at the original timestamps',round(min(agreement),4))
 assert min(agreement)>.85
 print('Last frame and last millisecond' ,round(level(y[-2000:]),2),round(level(y[-48:]),2))
 assert np.mean(y.reshape(465,-1)**2,axis=1).min()>1.e-10
 cues(58.96,60.39)
 print('Call and receding echo per second',*[round(spot(12+i,1,mono),1) for i in range(8)])
 print('Last verse per second',*[round(spot(61+i,1,mono),1) for i in range(32)])
 proc=sp.run(['ffmpeg','-v','info','-hide_banner','-nostats','-nostdin','-i',str(file),'-vn','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],stderr=sp.PIPE,check=True,text=True)
 txt=proc.stderr.partition('Summary:')[-1]
 i,lra,peak=[float(re.search(r'\b'+tag+r':\s+(-?[0-9.]+)',txt).group(1)) for tag in ('I','LRA','Peak')]
 print('LUFS, LRA, true peak',i,lra,peak,flush=True)
 assert -16.4<=i<=-15.1 and 7.5<lra<11.7 and peak<=-1.65
for f in (list(map(Path,sys.argv[1:])) or [root/'mix.wav']):check(f)
