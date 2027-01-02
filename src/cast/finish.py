"""Frame-synchronised review exports. Set STUDY_ROOT and DELIVER if needed."""
import subprocess as sp,os,json,sys
from pathlib import Path

root=Path(os.getenv("STUDY_ROOT","output/study")).resolve()
dest=Path(os.getenv("DELIVER",str(root/'review'))).resolve()
dest.mkdir(parents=True,exist_ok=True)
shots=json.loads(sp.check_output(["node","--input-type=module","-e","import {studies} from './dist/study.mjs'; console.log(JSON.stringify(studies))"]))
assert len(shots)==4 and sum(e-s for n,s,e in shots)==300

def ff(*args):
    sp.run(['ffmpeg','-nostdin','-y','-v','error','-xerror',*map(str,args)],check=True)
def probe(path):
    return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))['streams'][0]
def join(kind):
    folder=root/kind
    desc=folder/'join.txt'
    records=[]
    for i,entry in enumerate(shots):
        file=folder/(str(i)+'.mp4')
        info=probe(file)
        assert int(info['nb_frames'])==entry[2]-entry[1]
        assert info['avg_frame_rate']=='24/1'
        records.append('file '+file.name)
    desc.write_text('\n'.join(records)+'\n')
    path=folder/'joined.mp4'
    ff('-f','concat','-safe','0','-i',desc,'-an','-map','0:v:0','-c:v','copy',path)
    assert int(probe(path)['nb_frames'])==300
    return path

def bars(label,accent):
    main='inputs/Manrope_700Bold.ttf'
    ser='inputs/CormorantGaramond_700Bold.ttf'
    chain=[
        'setsar=1','settb=1/24','setpts=N','format=yuv420p',
        'pad=1280:800:0:80:color=0x15191D',
        f'drawbox=x=38:y=25:w=4:h=30:color=0x{accent}:t=fill',
        f"drawtext=fontfile={main}:text='{label}':x=64:y=(80-text_h)/2-1:fontsize=32:fontcolor=0x{accent}"]
    f=0
    for i,(title,a,b) in enumerate(shots):
        caption=f'0{i+1}    {title}'
        end=f+b-a
        chain.append(f"drawtext=fontfile={ser}:text='{caption}':x=w-tw-38:y=(80-th)/2:fontsize=38:fontcolor=0xFAEED8:enable='between(n,{f},{end-1})'")
        f=end
    return ','.join(chain)

def master(which):
    if which=='comparison':
        previous=join('original')
        latest=join('wide')
        graph="[0:v]"+bars('Phase 16A','CDD2D2')+"[a];[1:v]"+bars('Phase 16B','FFC782')+"[b];[a][b]vstack=inputs=2:shortest=1,settb=1/24,setpts=N[out]"
        picture=root/'comparison.mp4'
        ff('-threads',2,'-i',previous,'-threads',2,'-i',latest,'-filter_complex_threads',2,
           '-filter_complex',graph,'-map','[out]','-r','24','-fps_mode','cfr','-threads',3,
           '-c:v','libx264','-preset','veryfast','-crf','15.5','-g',48,'-colorspace','bt709',
           '-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-pix_fmt','yuv420p',picture)
        label='Comparison'
    else:
        picture=join(which)
        label={'tall':'Portrait','wide':'Landscape'}[which]
    path=dest/('Ramadan_16B_'+label+'.mp4')
    ff('-i',picture,'-i',root/'preview.wav','-map','0:v:0','-map','1:a:0','-c:v','copy',
       '-metadata','title=Ramadan Coming · Phase 16B · '+label,
       '-metadata','comment=Family study • Sehri, the signal, homecoming and iftar',
       '-af','volume=1.1dB','-ar','48000','-ac','2','-c:a','aac','-b:a','256k','-movflags','+faststart',path)
    print(label, path.stat().st_size, flush=True)

if __name__=='__main__':
    for task in sys.argv[1:] or ['wide','tall','comparison']:
        master(task)
