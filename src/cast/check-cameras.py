"""Verify matching lenses between casts and identical acting between formats."""
import numpy as np
import os, subprocess
from pathlib import Path
root=Path(os.getenv("STUDY_ROOT","output/study")).resolve()
def stream(folder,aspect):
    raw=subprocess.check_output(['node','src/cast/proof.mjs','all','all',str(aspect)],
            env=dict(os.environ,FILM='1'),cwd=folder)
    x=np.frombuffer(raw,dtype='<f4').reshape(300,920)
    assert np.isfinite(x).all()
    return x
wide=stream('.',16/9)
tall=stream('.',9/16)
prev=stream(root/'before',16/9)
assert np.array_equal(prev[:,:28],wide[:,:28]), 'Camera or scene time differs'
assert np.array_equal(prev[:,892:],wide[:,892:]), 'Shutter or focus differs'
assert np.array_equal(prev[:,28:860],wide[:,28:860]), 'Underlying human animation changed'
assert np.all(np.abs(wide[:,860:892])<=1.) and np.any(prev[:,860:892]!=wide[:,860:892]), 'Check cloth response'
assert np.array_equal(tall[:,28:892],wide[:,28:892]), 'Acting differs across orientations'
assert np.all(np.any(tall[:,:28]!=wide[:,:28],axis=1)), 'Portrait camera was skipped'
print('300 matched camera samples across both casts and 300 matched poses across both formats.')
