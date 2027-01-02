"""16D review. Both halves use the same lens and timing, with each version's own acting."""
import os,subprocess as sp,sys,shutil,json,hashlib
import numpy as np
from pathlib import Path
from feature import ENV,ROOT,EXE,FLAGS,correct

PROJECT=Path(__file__).resolve().parents[2]
assert Path.cwd()==PROJECT
deliver=Path(os.getenv('DELIVER',ROOT/'Review')).resolve()
deliver.mkdir(exist_ok=True,parents=True)
work=ROOT/'comparison'
ref=work/'original'
work.mkdir(exist_ok=True)
def run(*args,**kw):
    sp.run(list(map(str,args)),check=True,**kw)
def setup():
    if not EXE.exists():run('bash','src/gl',env=dict(ENV,NODI_RENDERER=str(EXE)))
    (ref/'src/cast').mkdir(parents=True,exist_ok=True)
    (ref/'dist').mkdir(exist_ok=True)
    for pat in ('*.vert','*.frag','*.glsl','*.mjs'):
        for f in Path('dist').glob(pat):
            g=Path('src/cast/original')/f.name
            if f.name!='miniature.mjs':shutil.copyfile(g if g.exists() else f,ref/f)
    shutil.copyfile('src/cast/proof.mjs',ref/'src/cast/proof.mjs')
    run(sys.executable,'src/cast/mesh_codec.py','decode','src/cast/original/island.dat',ref/'world.bin')
    if not Path('world.bin').exists():run(sys.executable,'src/cast/mesh_codec.py','decode','dist/island.dat','world.bin')
    pairs=[]
    for path,kind in ((ref,'Original'),(PROJECT,'New')):
        b=sp.check_output(['node','src/cast/proof.mjs','all','all',str(16/9)],cwd=path,env=ENV)
        x=np.frombuffer(b,'<f4').reshape(300,920)
        assert np.isfinite(x).all()
        pairs.append(x)
        (work/(kind+'.bin')).write_bytes(b)
    assert np.array_equal(pairs[0][:,:28],pairs[1][:,:28])
    assert np.array_equal(pairs[0][:,892:],pairs[1][:,892:])
    assert np.any(pairs[0][:,28:892]!=pairs[1][:,28:892],axis=1).all()
    print('Matched all 300 camera, focus and shutter samples. Independent movement in both takes.',flush=True)
def render(kind):
    path=ref if kind=='Original' else PROJECT
    dest=work/(kind+'.mp4')
    if correct(dest,300):return
    tmp=work/(kind+'.part.mp4')
    # Keep complete RGBA frames during an interrupted study. Resume from an exact
    # 920-float camera record, then encode the completed take in a single pass.
    cache=work/(kind+'.raw')
    length=1280*720*4
    offset=cache.stat().st_size//length if cache.exists() else 0
    assert 0<=offset<=300
    with cache.open('ab') as raw:
        raw.truncate(offset*length)
        if offset<300:
            print(kind,'rendering from frame',offset,flush=True)
            with (work/(kind+'.bin')).open('rb') as packet,(work/(kind+'.log')).open('a') as log:
                packet.seek(3680*offset)
                run(EXE,'1280',cwd=path,env=dict(ENV,HEIGHT='720'),stdin=packet,stdout=raw,stderr=log)
    assert cache.stat().st_size==300*length
    with cache.open('rb') as frames:
        run('ffmpeg','-nostdin','-v','error','-xerror','-y','-threads','1','-f','rawvideo','-s','1280x720','-pix_fmt','rgba','-framerate','24','-i','-','-filter_threads','1','-vf','vflip,eq=contrast=1.018:saturation=1.029:gamma=1.019,unsharp=5:5:0.185:3:3:0,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','12.8','-threads','1','-g','48',*FLAGS,tmp,stdin=frames)
    assert correct(tmp,300)
    cache.unlink()
    tmp.replace(dest)
    print(kind,'rendered',flush=True)
def bar(label,hexcolour):
    line=[
        'setsar=1','settb=1/24','setpts=N','format=yuv420p',
        'pad=1280:800:0:80:color=0x101822',
        f'drawbox=x=40:y=25:w=4:h=30:color=0x{hexcolour}:t=fill',
        f"drawtext=fontfile=inputs/Manrope_700Bold.ttf:text='{label}':x=64:y=(80-text_h)/2:fontsize=31:fontcolor=0x{hexcolour}"]
    for i,(title,a,b) in enumerate([('Sehri',0,101),('The signal',102,155),('Homecoming',156,227),('Iftar',228,299)],1):
        line.append(f"drawtext=fontfile=inputs/CormorantGaramond_700Bold.ttf:text='0{i}    {title}':x=w-tw-40:y=(80-th)/2-1:fontsize=38:fontcolor=0xFAEED8:enable='between(n,{a},{b})'")
    return ','.join(line)
def join():
    out=deliver/'Ramadan_16D_Comparison.mp4'
    graph="[0:v]"+bar('Original','CBD1D8')+"[a];[1:v]"+bar('Phase 16','FFC782')+"[b];[a][b]vstack=inputs=2:shortest=1,settb=1/24,setpts=N[review]"
    run('ffmpeg','-nostdin','-v','error','-y','-xerror','-threads','1','-i',work/'Original.mp4','-threads','1','-i',work/'New.mp4','-i','inputs/study.m4a','-filter_complex_threads','1','-filter_complex',graph,'-map','[review]','-map','2:a:0','-c:a','copy','-c:v','libx264','-crf','15.4','-preset','veryfast','-g','48','-threads','2','-pix_fmt','yuv420p','-r','24','-fps_mode','cfr',*FLAGS,'-metadata','title=Ramadan Coming • The original cast and Phase 16','-movflags','+faststart',out)
    assert correct(out,300)
    run(sys.executable,'src/cast/check-preview.py',out)
    print(out,flush=True)
if __name__=='__main__':
    for task in sys.argv[1:] or ('setup','Original','New','join'):
        if task=='setup':setup()
        elif task=='join':join()
        else:render(task)
