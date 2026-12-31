"""Decode the release files and inspect edit boundaries, final duration, moving picture and audio."""
import subprocess as sp
from pathlib import Path
import json, os
import numpy as np
root=Path(os.environ.get('RELEASE_ROOT','/tmp/release'))
sources=[(root/'Ramadan_Coming_Final_Landscape.mp4',1280,720),(Path('dist/film.mp4'),960,540)]
# Read the exact film cuts. The internal camera rail marks are continuous.
cut_script="import {shots,cutIn} from './dist/view.mjs'; console.log(JSON.stringify(shots.slice(1).map(s=>Math.round((s[0]-cutIn)*24))))"
cuts=json.loads(sp.check_output(['node','--input-type=module','-e',cut_script]))
assert cuts[0]==32*24 and len(cuts)==19 and cuts==sorted(set(cuts))
for path,width,height in sources:
 probe=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
 v,a=probe['streams']
 assert v['width']==width and v['height']==height
 assert v['pix_fmt']=='yuv420p' and v['codec_name']=='h264' and v['avg_frame_rate']=='24/1' and int(v['nb_frames'])==2232
 assert a['sample_rate']=='48000' and a['channels']==2 and a['codec_name']=='aac'
 assert abs(float(probe['format']['duration'])-93)<.042 and abs(float(a['duration'])-93)<.042
 assert path.stat().st_size<25000000 or max(width,height)==1280
 data=path.read_bytes()[:512000];assert data.find(b'moov')>=0 and data.find(b'moov')<data.find(b'mdat')
 def unpack(args):
  return sp.check_output(['ffmpeg','-v','error','-xerror','-nostdin','-threads','3','-i',str(path)]+args+['-'])
 # Inspect limited-range luma directly. Extract first to avoid chroma conversion
 # and padded rows in the grayscale scaling.
 w,h=96,54
 frames=np.frombuffer(unpack(['-filter_threads','2','-an','-vf',f'extractplanes=y,scale={w}:{h}:flags=area,format=gray','-f','rawvideo']),np.uint8).reshape(-1,h,w)
 assert len(frames)==2232
 l=(frames.mean((1,2))-16)*255/219
 print("Minimum and final mean gray level (0–255)",l[:-18].min(),l[-1])
 # The illuminated village and the title are both visible to the final sample.
 assert l.min()>8 and l[-1]>.85*l[-19]
 assert frames[-1,-4:,20:-20].max()>63 and frames[-1,:-7].max()>120
 assert np.mean(abs(frames[0].astype(float)-frames[-1]))>6
 step=np.abs(np.diff(frames.astype(np.int16),axis=0)).mean((1,2))
 assert not np.any(np.convolve(step<.01,np.ones(6),mode='valid')==6)
 print('Opening and join, mean step and frame 720 step',step[:720].mean(),step[719])
 assert step[719]<2*max(step[718],step[720])+1
 edges=[round(float(step[k-1]),2) for k in cuts]
 assert min(edges)>2.
 track=np.frombuffer(unpack(['-vn','-f','f32le']),'<f4').reshape(-1,2)[:48000*93]
 assert len(track)==48000*93
 assert np.isfinite(track).all() and .05<np.max(abs(track))<1.0
 assert np.mean(np.abs(track[:,0]-track[:,1]))>.001
 assert (np.mean(track.reshape(93,-1)**2,axis=1)>.00000001).all()
 print(path, len(frames),'frames, cut deltas',edges,'peak dB',round(float(20*np.log10(np.max(abs(track)))),2),path.stat().st_size,'bytes')
