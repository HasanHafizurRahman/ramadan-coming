"""Measure EBU R128 first, then apply a single gain to retain designed silences."""
import re, os, subprocess
from pathlib import Path
d=Path(os.environ.get('RELEASE_ROOT','/tmp/release'))
def measure(path):
 cmd=['ffmpeg','-nostdin','-hide_banner','-nostats','-i',str(path),'-af','ebur128=peak=true:framelog=verbose','-f','null','-']
 result=subprocess.run(cmd,stderr=subprocess.PIPE,check=True,text=True).stderr.split('Summary:')[-1]
 print(result.strip(),flush=True)
 return [float(re.search(r'\b'+tag+r':\s+(-?[0-9.]+)',result).group(1)) for tag in ('I','Peak')]
i,peak=measure(d/'score.wav')
# Retain the reference mix gain, subject to the true peak ceiling.
gain=min(.12,-2.01-peak)
print('Fixed master gain',round(gain,2),'dB',flush=True)
subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(d/'score.wav'),'-af',f'volume={gain}dB','-ar','48000','-ac','2','-c:a','pcm_s24le',str(d/'mix.wav')],check=True)
