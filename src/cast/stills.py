"""Generate the web cover, the two sets of chapter pictures and all 600 turntable angles.
Every frame is a fresh projection of the 3D model. Originals stay in place until a batch validates.
"""
from feature import EXE,ROOT,ENV
from pathlib import Path
import subprocess as sp, os,sys
settings={k:v for k,v in ENV.items() if k!='FILM'}
settings['LP_NUM_THREADS']=os.getenv('STILL_THREADS','1')
folder=ROOT/'stills'
folder.mkdir(parents=True,exist_ok=True)
def batch(name,w,h,quality,source,pattern,count):
    print('Starting',name,flush=True)
    stage=folder/name
    stage.mkdir(exist_ok=True)
    log=folder/(name+'.log')
    pattern=Path(pattern)
    (stage/pattern).parent.mkdir(parents=True,exist_ok=True)
    expected=[pattern if count==1 else Path(str(pattern)%i) for i in range(count)]
    data=sp.check_output(['node',*source.split()],env=settings)
    assert len(data)==892*4*count
    def valid(file):
        if not file.is_file():return False
        view=file.read_bytes()
        return view[:4]==b'RIFF' and view[8:12]==b'WEBP' and len(view)==int.from_bytes(view[4:8],'little')+8
    offset=0
    if os.getenv("STILL_RESUME")=='1':
        while offset<count and valid(stage/expected[offset]):offset+=1
        data=data[offset*892*4:]
    ff=['ffmpeg','-nostdin','-y','-v','error','-threads','1','-f','rawvideo','-s',f'{w}x{h}','-pix_fmt','rgba','-i','-','-filter_threads','1','-vf','vflip','-threads','1','-q:v',str(quality),'-c:v','libwebp','-start_number',str(offset),'-f','image2',str(stage/pattern)]
    if offset<count:
        with log.open('w') as out, sp.Popen([str(EXE),str(w)],env=dict(settings,HEIGHT=str(h)),stdin=sp.PIPE,stdout=sp.PIPE,stderr=out) as render:
            with sp.Popen(ff,stdin=render.stdout) as video:
                render.stdout.close()
                render.stdin.write(data)
                render.stdin.close()
            assert video.returncode==0
        assert render.returncode==0
    for file in expected:assert valid(stage/file),file
    for file in expected:(stage/file).replace(Path('dist')/file)
    print(name,count,'checked and installed',flush=True)
plans=[
 ('details-wide',1216,684,88,'src/focus.mjs w','focus/w%d.webp',12),
 ('details-tall',648,1404,88,'src/focus.mjs p','focus/p%d.webp',12),
 ('cover',1920,1080,93,'src/poster.mjs 1.7777777 1','first.webp',1),
 ('phone',864,1872,91,'src/poster.mjs 0.46153846 1','phone.webp',1),
 ('tall',900,1600,89,'src/poster.mjs .5625 1','tall.webp',1),
 ('ring',960,540,83,'src/poster.mjs 1.7777777 36','orbit/%02d.webp',36),
 ('wide',768,432,74,'src/orbit.mjs','orbit/t%03d.webp',264),
 ('upright',480,1040,79,'src/orbit.mjs portrait','portrait/p%03d.webp',300)]
if __name__=='__main__':
    if not EXE.exists():sp.run(['bash','src/gl'],env=dict(settings,NODI_RENDERER=str(EXE)),check=True)
    if not Path('world.bin').exists():sp.run([sys.executable,'src/cast/mesh_codec.py','decode','dist/island.dat','world.bin'],check=True)
    for task in plans:
        if len(sys.argv)==1 or task[0] in sys.argv[1:]:batch(*task)
