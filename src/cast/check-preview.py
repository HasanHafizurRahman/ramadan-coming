"""Decode each file, validate every presentation time, and check motion and sound."""
from pathlib import Path
import json,os,subprocess,re,sys,hashlib
import numpy as np
def command(*args):
    return subprocess.check_output(list(map(str,args)))
def check(path):
    info=json.loads(command('ffprobe','-loglevel','error','-show_streams','-show_format','-of','json',path))
    v,a=info['streams']
    label=path.stem.split('_')[-1]
    dims={'Landscape':(1280,720),'Portrait':(720,1280),'Comparison':(1280,1600)}
    assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p' and v['color_space']=='bt709' and v['color_range']=='tv'
    assert (v['width'],v['height'])==dims[label]
    assert int(v['nb_frames'])==300 and v['avg_frame_rate']=='24/1'
    assert a['sample_rate']=='48000' and a['channels']==2 and a['codec_name']=='aac'
    for s in (info['format'],v,a):assert abs(float(s['duration'])-12.5)<.001
    times=command('ffprobe','-loglevel','error','-select_streams','v:0','-show_entries','packet=pts_time','-of','csv=p=0',path)
    pts=np.sort(np.array([float(t) for t in times.splitlines()]))
    assert len(pts)==300 and np.max(abs(pts-np.arange(300)/24))<.00001
    with path.open('rb') as f:head=f.read(256000)
    assert head.find(b'mdat')>head.find(b'moov')>0
    prefix=['ffmpeg','-v','error','-nostdin','-xerror','-threads','2','-i',path]
    b=command(*prefix,'-an','-filter_threads','1','-vf','extractplanes=y,scale=128:96:flags=area,format=gray','-f','rawvideo','-')
    frames=np.frombuffer(b,np.uint8).reshape(300,96,128).astype(float)
    luma=frames.mean((1,2))
    diff=abs(np.diff(frames,axis=0)).mean((1,2))
    assert luma.min()>24 and luma.max()<220
    assert np.all(diff[[101,155,227]]>7)
    assert np.all(diff>.035)
    s=command(*prefix,'-map','0:a:0','-c:a','copy','-f','adts','-')
    metering=subprocess.run(['ffmpeg','-hide_banner','-nostats','-threads','1','-i',str(path),'-vn','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],stderr=subprocess.PIPE,check=True,text=True).stderr.split('Summary:')[-1]
    loud,peak=[float(re.search(r'\b'+name+r':\s+(-?[0-9.]+)',metering).group(1)) for name in ('I','Peak')]
    assert -18<loud<-12 and peak<=-1
    print(f'{label} {dims[label]} 300 frames, 24 fps, 12.500 seconds. Minimum change {min(diff):.3f}. Integrated {loud} LUFS, peak {peak} dBTP.')
    return hashlib.sha256(s).hexdigest()
paths=list(map(Path,sys.argv[1:])) if len(sys.argv)>1 else list(Path(os.getenv('DELIVER','output/Review')).glob('Ramadan_16D_*.mp4'))
assert paths
assert len({check(p) for p in paths})==1
print("Decoded and checked",len(paths),"file(s).")
