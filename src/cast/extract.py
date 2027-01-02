"""Import a sculpted surface from 3D Slicer. The file reader uses NumPy."""
import argparse, hashlib, pathlib, glob, re
import struct
import numpy as np
from pathlib import Path
root=Path(__file__).resolve().parent
def read_vtp(path):
    data=path.read_bytes()
    if hashlib.sha256(data).hexdigest()!='fefab39f1f82ac57a19e0e5dfb36211be7d0ccd4ec033a0e8c1961697e960a83':
        raise ValueError('Expected the Slicer 5.12.4 human orientation mesh. Vertex order is significant.')
    off=data.index(b'_',data.index(b'<AppendedData'))+1
    def read(k,dtype):
        n=struct.unpack_from('<Q',data,off+k)[0]
        return np.frombuffer(data,dtype,offset=off+k+8,count=n//np.dtype(dtype).itemsize).reshape(-1,3)
    v=read(423968,'<f4')
    f=read(636004,'<i8')
    # Only the connected skin island. Discard helper geometry, old eyes, soles, and color attributes.
    assert v.shape==(17665,3) and f.shape==(34660,3)
    return v[:13380].astype(float), f[(f<13380).all(1)].astype(int)
def find():
    bundled=root.parent.parent/'inputs'/'Human.vtp'
    if bundled.is_file():
        return bundled
    paths = sorted(glob.glob('/opt/slicer/*/share/Slicer-*/OrientationMarkers/Human.vtp'))
    return Path(paths[-1]) if paths else None
if __name__=='__main__':
    print(read_vtp(find())[0].shape)
