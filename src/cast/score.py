"""Build a short review mix with the user's opening vocal and shot-synchronous production effects.
Run from the project root after producing the full unmastered stems with STEMS=1.
"""
import numpy as np
import os, json, subprocess
from pathlib import Path
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d,uniform_filter1d

folder=Path(os.getenv("STUDY_ROOT","output/study"))
folder.mkdir(exist_ok=True,parents=True)
tracks=Path(os.getenv("RELEASE_ROOT","output"))
rate=48000
def extract(name):
    rate0,y=wavfile.read(tracks/(name+'.wav'),mmap=True)
    assert rate==rate0 and y.shape==(rate*98,2)
    return y
shots=json.loads(subprocess.check_output(["node","--input-type=module","-e",
        "import {studies} from './dist/study.mjs'; console.log(JSON.stringify(studies));"]))
step=rate//24
count=sum(end-start for _,start,end in shots)*step
assert count==600000
# Use only the approved first cue. Keep its unbroken lead-in and full decay.
voice=extract("vocal")[5*rate:5*rate+count].astype(np.float64)
assert not np.any(voice[round(12.073*rate):])
fx=extract("village")
mix=np.zeros_like(voice)
at=0
def fade(x):
    u=np.clip(x,0.,1.)
    return u*u*(3.-2.*u)
def db(d):
    return 10**(d/20)
for i,(name,s,e) in enumerate(shots):
    ln=step*(e-s)
    cross=round(.077*rate)
    pre=cross if i>0 else 0
    post=cross if i+1<len(shots) else 0
    samples=fx[s*step-pre:e*step+post]
    k=np.arange(-pre,ln+post,dtype=float)
    env=fade((k+pre)/(2*cross if pre else .10*rate))*fade((ln+post-1-k)/(2*cross if post else .32*rate))
    mix[at-pre:at+ln+post]+=samples*env[:,None]*db([2.7,.44,2.95,3.4][i])
    print(name,at/rate, (at+ln)/rate, "source frame",s)
    at+=ln
# Preserve the answering tap under the continuous recording, with a short
# reduction on the voice rather than a discontinuity at the picture cut.
t=np.arange(count)/rate
dip=fade((t-4.64)/.368)*fade((5.935-t)/.584)
mix+=voice*db(-2.88*dip[:,None])
mix*=7.05
pk=np.max(abs(mix),axis=1)
end=maximum_filter1d(pk,1099)
atten=np.minimum(1.,.669/np.maximum(end,1e-8))
atten=uniform_filter1d(atten,551)
mix*=atten[:,None]
assert np.max(abs(mix))<.674 and np.isfinite(mix).all()
print("Samples",len(mix),"peak",20*np.log10(abs(mix).max()))
wavfile.write(folder/'preview.wav',rate,mix.astype('<f4'))
