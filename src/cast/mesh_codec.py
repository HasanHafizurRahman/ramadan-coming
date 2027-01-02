"""Lossless triangle index prediction for the published WebGL mesh.

Animation and native rendering use the original NODI stream. Only the web
archive stores index differences. The version flag accepts older meshes too.
"""
from pathlib import Path
import sys, struct, gzip
import numpy as np

RAW=0x4e4f4449
DIFFERENCES=0x42444931
def indices(b):
    m,vertices,count,base=struct.unpack_from('<4I',b)
    if not (m in (RAW,DIFFERENCES) and base<=count and count%3==0 and len(b)==16+20*vertices+4*count):
        raise ValueError('Scene layout mismatch')
    return m, np.frombuffer(b,dtype='<u4',offset=16+20*vertices)
def decode(b):
    if b[:2]==b'\x1f\x8b':b=gzip.decompress(b)
    if struct.unpack_from('<I',b)[0]==RAW:return b
    data=bytearray(b)
    m,x=indices(data)
    np.cumsum(x,dtype='<u4',out=x)
    struct.pack_into('<I',data,0,RAW)
    return bytes(data)
def encode(b):
    data=bytearray(b)
    m,x=indices(data)
    if m!=RAW:raise ValueError('Expected the unpacked native scene')
    x[1:]=x[1:]-x[:-1]
    struct.pack_into('<I',data,0,DIFFERENCES)
    z=gzip.compress(data,compresslevel=6,mtime=0)
    if decode(z)!=b:raise ValueError('Index round trip failed')
    return z
if __name__=='__main__':
    mode,src,*dest=sys.argv[1:]
    data={'encode':encode,'decode':decode}[mode](Path(src).read_bytes())
    if dest:Path(dest[0]).write_bytes(data)
    else:sys.stdout.buffer.write(data)
