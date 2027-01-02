"""Make the unlabelled family study from the new take without a second encode."""
from pathlib import Path
from feature import ROOT, correct
import subprocess as sp, os, sys
dest=Path(os.getenv('DELIVER', ROOT/'Review')).resolve()
dest.mkdir(exist_ok=True, parents=True)
new=ROOT/'comparison'/'New.mp4'
out=dest/'Ramadan_16C_Landscape.mp4'
assert correct(new,300)
sp.run(['ffmpeg','-v','error','-y','-xerror','-nostdin','-i',new,'-i','inputs/study.m4a',
        '-map','0:v:0','-map','1:a:0','-c','copy','-metadata',
        'title=Ramadan Coming • Family performance','-movflags','+faststart',out],check=True)
sp.run([sys.executable,'src/cast/check-preview.py',out,dest/'Ramadan_16D_Comparison.mp4'],check=True)
