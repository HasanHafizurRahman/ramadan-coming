"""Assemble each gate with the locked, user-approved mix. Produce a small web cut too."""
from pathlib import Path
import os, sys, subprocess as sp, tempfile
from feature import ROOT,FLAGS,marks,ranges,sizes,correct
OUT=Path(os.getenv('DELIVER',ROOT/'Review')).resolve()
OUT.mkdir(parents=True,exist_ok=True)
MIX=Path('inputs/approved.m4a').resolve()
assert MIX.is_file()
def sound(f):
    return sp.check_output(['ffmpeg','-v','error','-nostdin','-i',str(f),'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-'])
def ff(*args):
    sp.run(['ffmpeg','-nostdin','-v','error','-xerror','-y',*map(str,args)],check=True)
def assemble(gate):
    dest=OUT/('Ramadan_16E_'+gate+'.mp4')
    directory=ROOT/gate
    assert sum(e-s for s,e in ranges.items())==2232
    entries=[]
    for i,end in ranges.items():
        path=directory/f'{i}.mp4'
        if not correct(path,end-i):raise RuntimeError('Check '+str(path))
        entries.extend([f'file {i}.mp4',f'duration {(end-i)/24:.9f}'])
    listing=directory/'cuts.ffconcat'
    listing.write_text('ffconcat version 1.0\n'+'\n'.join(entries)+'\n')
    tmp=dest.with_suffix('.tmp.mp4')
    ff('-f','concat','-safe','1','-i',listing,'-i',MIX,'-map','0:v','-map','1:a','-c','copy','-video_track_timescale','24000','-metadata','title=Ramadan Coming','-metadata','comment=Bangladesh • Phase 16 • '+gate,'-movflags','+faststart',tmp)
    assert correct(tmp,2232) and sound(tmp)==sound(MIX)
    tmp.replace(dest)
    print(dest.name, dest.stat().st_size, 'bytes. Original audio retained.',flush=True)
    return dest
def web(gate,source):
    w,h=sizes[gate]
    dest=Path('dist')/('film.mp4' if w>h else 'film-portrait.mp4')
    tmp=ROOT/(gate+'-web.mp4')
    # One network request for the chosen orientation. The two files have the
    # same unedited AAC stream, video start and sample count as the master.
    with tempfile.TemporaryDirectory(dir=ROOT) as scratch:
        options=['-threads','2','-i',source,'-vf',f'scale={3*w//4}:{3*h//4}:flags=lanczos','-filter_threads','1','-map','0:v:0','-pix_fmt','yuv420p','-c:v','libx264','-threads','3','-g','48','-b:v','1710k','-maxrate','2690k','-bufsize','4610k','-preset','fast','-passlogfile',Path(scratch)/'web',*FLAGS]
        ff(*options,'-pass','1','-an','-f','null','-')
        ff(*options,'-pass','2','-map','0:a:0','-c:a','copy','-movflags','+faststart',tmp)
    assert tmp.stat().st_size<25_000_000 and correct(tmp,2232) and sound(tmp)==sound(MIX)
    tmp.replace(dest)
    print(dest,dest.stat().st_size,flush=True)
if __name__=='__main__':
    for gate in sys.argv[1:] or sizes:
        source=assemble(gate)
        if os.getenv('WEB','1')=='1':web(gate,source)
