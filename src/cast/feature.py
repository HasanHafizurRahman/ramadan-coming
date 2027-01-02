"""Render either gate from the same performance in independent, resumable reels.
Run from the project root. Use python3 src/cast/feature.py and then python3 src/cast/finish-feature.py.
"""
import os, sys, time, queue, subprocess as sp, threading, concurrent.futures as cf
from pathlib import Path
ROOT=Path(os.environ.get('RELEASE_ROOT','output')).resolve()
ROOT.mkdir(parents=True,exist_ok=True)
ENV=dict(os.environ,FILM='1',OPENBLAS_NUM_THREADS='1')
for flag in ('SAMPLES','BOARDS'):ENV.pop(flag,None)
ENV.setdefault('LP_NUM_THREADS','2')
ENV.setdefault('MS','4')
EXE=Path(os.environ.get('NODI_RENDERER',ROOT/'screen-nodi')).resolve()
FLAGS=['-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709']
# Every boundary is a frame number including pre-roll. No handle is shown twice.
marks=[120,192,264,370,480,588,696,792,888,972,1056,1144,1212,1272,1356,1416,1500,1581,1674,1776,1836,1890,1962,2076,2160,2232,2290,2352]
ranges=dict(zip(marks,marks[1:]))
sizes={'Landscape':(1280,720),'Portrait':(720,1280)}
def correct(path,n):
    if not path.is_file():return False
    return sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',str(path)]).strip()==str(n).encode()
def encode(folder,start,end,w,h,source):
    path=folder/f'{start}.mp4'
    temp=path.with_suffix('.pending.mp4')
    grade='vflip,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,eq=contrast=1.018:saturation=1.029:gamma=1.019,unsharp=5:5:0.185:3:3:0'
    # Phase 15 closing type stays low on the landscape and inside the phone's safe area.
    if end>2290:
        fs,y=(36,'h-48') if w>h else (41,'h-294')
        grade+=f",drawtext=fontfile=inputs/CormorantGaramond_700Bold.ttf:text='R A M A D A N    C O M I N G':fontcolor=0xFFE7BE:fontsize={fs}:x=(w-text_w)/2:y={y}:shadowcolor=0x090e20@0.88:shadowx=1:shadowy=2:alpha='clip((t+{start}/24-95.423)/.87,0,1)'"
    flags=['ffmpeg','-nostdin','-v','error','-y','-xerror','-threads','1','-f','rawvideo','-pix_fmt','rgba','-s',f'{w}x{h}','-framerate','24','-i','-','-filter_threads','1','-vf',grade,'-an',*FLAGS,'-c:v','libx264','-threads','1','-preset','veryfast','-crf','15.6','-g','48','-bf','3','-pix_fmt','yuv420p','-video_track_timescale','24000',str(temp)]
    with sp.Popen(flags,stdin=sp.PIPE) as enc:
        for f in range(start,end):
            frame=source.read(w*h*4)
            if len(frame)!=w*h*4:raise RuntimeError(f'Lost renderer at {f}')
            enc.stdin.write(frame)
            if (f-start)%12==0:(folder/f'{start}.state').write_text(str(f-start+1))
    assert enc.returncode==0 and correct(temp,end-start)
    temp.replace(path)
    (folder/f'{start}.state').unlink(missing_ok=True)
def worker(gate,i,todo):
    w,h=sizes[gate]
    folder=ROOT/gate
    with open(folder/f'worker-{i}.log','a') as log:
        pipe=sp.Popen([str(EXE),str(w)],env=dict(ENV,HEIGHT=str(h)),stdin=sp.PIPE,stdout=sp.PIPE,stderr=log)
        try:
            while True:
                try:start=todo.get_nowait()
                except queue.Empty:break
                if (ROOT/'pause').exists():break
                end=ranges[start]
                stamp=time.monotonic()
                packet=(folder/'camera.bin').read_bytes()[(start-120)*3680:(end-120)*3680]
                assert len(packet)==(end-start)*3680
                print(time.strftime('%H:%M:%S'),gate,i,'begin',start,end,flush=True)
                th=threading.Thread(target=lambda:(pipe.stdin.write(packet),pipe.stdin.flush()))
                th.start()
                encode(folder,start,end,w,h,pipe.stdout)
                th.join()
                print(time.strftime('%H:%M:%S'),gate,i,'done',start,end,round(time.monotonic()-stamp,1),flush=True)
        finally:
            pipe.stdin.close()
            pipe.stdout.close()
            if pipe.wait()!=0:raise RuntimeError(f'{gate}/{i} failed')
def main():
    if not Path('world.bin').exists():
        sp.run([sys.executable,'src/cast/mesh_codec.py','decode','dist/island.dat','world.bin'],check=True)
    if not EXE.exists():sp.run(['bash','src/gl'],env=dict(ENV,NODI_RENDERER=str(EXE)),check=True)
    plan=[264,1674,1962,1581,1056,1272,888,1144,370,192,1356,1416,1500,480,588,696,792,972,1212,1776,1836,1890,2076,2160,2232,2290,120]
    assert sorted(plan)==sorted(ranges)
    gates=sys.argv[1:] or list(sizes)
    if (ROOT/'pause').exists():raise SystemExit('Remove the pause file in the output directory to resume.')
    n=int(os.getenv('PER_GATE','2'))
    jobs=[]
    for gate in gates:
        folder=ROOT/gate;folder.mkdir(exist_ok=True)
        w,h=sizes[gate]
        packets=sp.check_output(['node','src/player.mjs','120','2352','1',str(w/h)],env=ENV)
        assert len(packets)==2232*3680
        (folder/'camera.bin').write_bytes(packets)
        todo=queue.Queue()
        for start in plan:
            if correct(folder/f'{start}.mp4',ranges[start]-start):continue
            todo.put(start)
        jobs.extend((gate,i,todo) for i in range(min(n,todo.qsize())))
    with cf.ThreadPoolExecutor(max_workers=2*n) as pool:
        for task in cf.as_completed([pool.submit(worker,*job) for job in jobs]):task.result()
if __name__=='__main__':main()
