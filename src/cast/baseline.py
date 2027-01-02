"""Restore the last cast for an exact A/B without distributing a second village.
Only the old actors and the original index locations are stored.
"""
from pathlib import Path
import numpy as np
import struct,hashlib,shutil,os,gzip
from pack import parts,placements,read
here=Path(__file__).resolve().parent
project=here.parent.parent
before=here/'previous'
patch=before/'family.gz'

def actors(v):
    return np.isin(v[:,7],list(placements)) & (v[:,15]!=15)

def extract(data):
    v,f,b=parts(data)
    mv=actors(v)
    mf=mv[f[:,0]]
    assert (mv[f]==mf[:,None]).all()
    record=(hashlib.sha256(data).digest()+data[:16]+np.packbits(mv).tobytes()+
            np.packbits(mf).tobytes()+v[mv].tobytes()+f[mf].tobytes())
    patch.write_bytes(gzip.compress(record,compresslevel=6,mtime=0))

def restore(current):
    v,f,_=parts(current)
    cast=actors(v)
    tri=cast[f[:,0]]
    data=gzip.decompress(patch.read_bytes())
    m,n,k,b=struct.unpack_from('<4I',data,32)
    assert m==0x4e4f4449 and k%3==0
    start=48
    def mask(count):
        nonlocal start
        l=(count+7)//8
        x=np.unpackbits(np.frombuffer(data,'u1',l,start))[:count].astype(bool)
        start+=l
        return x
    mv=mask(n)
    mf=mask(k//3)
    assert (~mv).sum()==(~cast).sum() and (~mf).sum()==(~tri).sum()
    a=np.empty((len(mv),20),'u1')
    a[mv]=np.frombuffer(data,'u1',int(mv.sum())*20,start).reshape(-1,20)
    start+=int(mv.sum())*20
    a[~mv]=v[~cast]
    faces=np.empty((len(mf),3),'<u4')
    faces[mf]=np.frombuffer(data,'<u4',offset=start).reshape(-1,3)
    faces[~mf]=np.flatnonzero(~mv)[f[~tri]]
    baseline=data[32:48]+a.tobytes()+faces.tobytes()
    assert hashlib.sha256(baseline).digest()==data[:32], 'Use the shipped 16B model to recover the previous cast.'
    return baseline

if __name__=='__main__':
    root=Path(os.environ.get('STUDY_ROOT','output/study')).resolve()/'before'
    assert root!=project
    baseline=restore(read(here/'16B.dat'))
    (root/'dist').mkdir(parents=True,exist_ok=True)
    (root/'world.bin').write_bytes(baseline)
    for pat in ['*.mjs','*.frag','*.vert','base.glsl']:
        for f in (project/'dist').glob(pat):
            if f.name=='miniature.mjs':continue
            shutil.copyfile((before/f.name) if (before/f.name).exists() else f,root/'dist'/f.name)
    (root/'src/cast').mkdir(parents=True,exist_ok=True)
    for n in ['preview','proof.mjs','mesh_codec.py','views.mjs','wardrobe.mjs']:
        shutil.copy2(here/n,root/'src/cast'/n)
    for n in ['screen.cpp','gl','player.mjs','optics.mjs']:
        shutil.copy2(here.parent/n,root/'src'/n)
    print('Restored original geometry with matching SHA256. Render with',root/'src/cast/preview')
