"""Check every frame timestamp, camera packet, edit, title, audio track and web export."""
import json, os, subprocess as sp, sys
from pathlib import Path
from feature import ROOT,sizes,marks
import numpy as np
OUT=Path(os.getenv('DELIVER',ROOT/'Review')).resolve()
def capture(*args):
    return sp.check_output(list(map(str,args)))
def track(f):return capture('ffmpeg','-v','error','-nostdin','-i',f,'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-')
sound=track('inputs/approved.m4a')
cuts=json.loads(capture('node','--input-type=module','-e',"import {shots,cutIn} from './dist/view.mjs'; console.log(JSON.stringify(shots.slice(1).map(s=>Math.round((s[0]-cutIn)*24))))"))
assert len(cuts)==19 and cuts[0]==768
def verify(path,w,h):
    info=json.loads(capture('ffprobe','-v','error','-show_streams','-show_format','-of','json',path))
    v,a=info['streams']
    assert [v['width'],v['height']]==[w,h] and v['avg_frame_rate']=='24/1' and v['pix_fmt']=='yuv420p'
    assert v['codec_name']=='h264' and int(v['nb_frames'])==2232 and v['color_space']=='bt709'
    assert a['codec_name']=='aac' and a['channels']==2 and a['sample_rate']=='48000'
    assert all(abs(float(rec['duration'])-93)<.00005 for rec in [v,a,info['format']])
    assert abs(float(a['start_time']))<1e-6 and track(path)==sound
    with path.open('rb') as f:front=f.read(480000)
    assert front.find(b'mdat')>front.find(b'moov')>0
    ts=capture('ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts_time','-of','csv=p=0',path)
    t=np.sort(np.array([float(x) for x in ts.splitlines()]))
    assert t.shape==(2232,) and np.max(abs(t-np.arange(2232)/24))<.00001
    X,Y=(160,90) if w>h else (90,160)
    raw=capture('ffmpeg','-nostdin','-v','error','-xerror','-threads','3','-i',path,'-an','-filter_threads','1','-vf',f'extractplanes=y,scale={X}:{Y}:flags=area,format=gray','-f','rawvideo','-')
    frames=np.frombuffer(raw,np.uint8).reshape(2232,Y,X)
    mean=frames.mean((1,2))
    assert mean.min()>23 and mean.max()<225 and mean[-1]>.83*mean[-20]
    step=abs(np.diff(frames.astype(np.int16),axis=0)).mean((1,2))
    assert not np.any(np.convolve(step<.01,np.ones(6),mode='valid')==6)
    edges=step[np.array(cuts)-1]
    assert min(edges)>2.
    # Every artificial render boundary must follow its shot's camera, with no single-frame jump.
    joins=[s-121 for s in marks[1:-1] if s-120 not in cuts]
    for i in joins:
        assert step[i]<3.5*max(step[i-1],step[i+1])+1,(i,step[i-1:i+2])
    if w>h:band=frames[-1,-7:,40:-40]
    else:band=frames[-1,119:134,11:-11]
    assert band.max()>67 and frames[-1].max()>124
    print(path.name,f'{w}×{h}',len(t),'frames at 24 fps, 93.000 s • 19 cuts •',len(joins),'internal joins • AAC matches •',path.stat().st_size,'bytes.',flush=True)
if __name__=='__main__':
    gates=sys.argv[1:] or list(sizes)
    for name in gates:
        w,h=sizes[name]
        verify(OUT/f'Ramadan_16E_{name}.mp4',w,h)
        if os.environ.get('WEB','1')=='1':
            verify(Path('dist')/('film.mp4' if w>h else 'film-portrait.mp4'),w*3//4,h*3//4)
    if len(gates)==2:
        arr=[np.fromfile(ROOT/g/'camera.bin','<f4').reshape(2232,920) for g in gates]
        a,b=arr
        assert all(np.isfinite(x).all() for x in arr)
        assert np.all(np.any(a[:,:28]!=b[:,:28],axis=1))
        assert np.array_equal(a[:,28:892],b[:,28:892])
        assert np.allclose(a[:,26],(np.arange(2232)+120)/24,rtol=0,atol=4e-6)
        print('Each frame has an independent camera and identical body animation across the two aspects.')
