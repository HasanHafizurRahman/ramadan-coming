"""Replace the cast without resampling a single light on the rest of the set.
Unmodified props and villagers are retained byte-for-byte. The packet uses
the former direct-light and extra channels for a second joint and weight.
"""
from pathlib import Path
import argparse,struct
from mesh_codec import decode
import numpy as np
from scipy.spatial import cKDTree
from math import pi,cos,sin
here=Path(__file__).resolve().parent
project=here.parent.parent
placements={
 5:('father_oar', -6.82+1.56*cos(-.14)+.09*sin(-.14),-7.72+1.56*sin(-.14)-.09*cos(-.14),.397,1,-.14),
 76:('father_morning',-6.687,25.46,2.046,1.03,pi),
 77:('mother_seated',-8.613,25.419,2.046,.936,0),
 78:('boy_morning',-7.629,24.795,2.046,.663,1.42),
 132:('boy_jetty',9.86,28.35,1.68,.716,0),
 137:('boy_jetty',-8.84,-1.46,1.733,.65,0),
 142:('father_evening',-10.2,4.77,1.808,1.02,1.57),
 143:('boy_evening',-9.17,4.77,1.808,.665,1.61),
 144:('mother_seated',-10.2,6.44,1.808,.946,-1.52),
 147:('boy_jetty',-11.78,-5.44,.833,.65,-.83),
 148:('mother_jetty',-12.24,-4.33,.836,.941,-1.04),
 149:('father_jetty',-11.75,-5.95,.832,1.02,1.7),
 178:('mother_seated',-7.31,25.11,2.047,.94,1.81),
 179:('boy_morning',-7.99,25.11,2.047,.64,1.28)
}
def actors():
    data={}
    with (here/'actors.bin').open('rb') as f:
        assert f.read(4)==b'RB16'
        for _ in range(struct.unpack('<I',f.read(4))[0]):
            name,n,k=struct.unpack('<24sII',f.read(32))
            v=np.fromfile(f,dtype='<f4',count=n*16).reshape(-1,16)
            t=np.fromfile(f,dtype='<u4',count=k*3).reshape(-1,3)
            assert t.max()<n
            data[name.rstrip(b'\0').decode()]=(v,t)
    return data
def pack(i,config,source,old):
    name,x,y,z,scale,a=config
    raw,tri=source[name]
    r=np.array([[cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1]])
    xyz=raw[:,:3]@r*scale+[x,y,z]
    n=raw[:,3:6]@r
    rgb=raw[:,6:9]
    tag,mat,tag2,w,ao=raw[:,9:14].T
    assert (w>=0).all() and (w<=1).all()
    out=np.zeros((len(raw),20),'u1')
    pp=np.rint(xyz*780).astype('<i2')
    out.view('<i2')[:,:3]=pp
    out[:,6]=mat
    out[:,7]=i
    out[:,8:11]=np.rint(np.sqrt(np.clip(rgb*.81,0,1))*255)
    out[:,11]=np.rint(w*255)
    out[:,12:15]=np.rint(n*127).astype('i1').view('u1')
    out[:,15]=tag
    out[:,16]=np.rint(np.clip(ao,0,1)*255)
    out[:,17]=tag2
    # Use the light field at the actor's mark, low-pass filtered so individual
    # threads and fingers cannot inherit a bright discontinuity.
    prev=old.view('<i2')[:,:3]/780
    _,nearest=cKDTree(prev).query(xyz,k=6)
    out[:,18]=np.rint(np.mean(old[nearest,18],axis=1)/8)*8
    out[:,19]=np.rint(np.median(old[:,19]))
    # The last byte was constant per placement. Restore that value in the
    # shader. We use 4 spare secondary-bone bits plus three unused bits of
    # the quantised local light for U. V uses the full former timing byte.
    tex=np.isin(mat,[19,20])
    coord=raw[tex,14:]
    assert (coord>=0).all() and (coord<=1).all() and (tag2[tex]<=15).all()
    u,v=np.rint(coord*[127,255]).astype('u1').T
    out[tex,17]|=(u&15)<<4
    out[tex,18]|=u>>4
    out[tex,19]=v
    # Remove any collapsed triangle at the diorama's millimetre precision.
    p=pp.astype('i4')
    a,b,c=p[tri].transpose(1,0,2)
    keep=(np.cross(b-a,c-a)!=0).any(1)
    ids,tr=np.unique(tri[keep],return_inverse=True)
    return out[ids],tr.reshape(-1,3).astype('<u4')
def read(path):
    return decode(path.read_bytes())
def parts(data):
    magic,n,k,coarse=struct.unpack_from('<4I',data)
    assert magic==0x4e4f4449 and len(data)==16+20*n+4*k
    return np.frombuffer(data,'u1',n*20,16).reshape(n,20),np.frombuffer(data,'<u4',k,16+20*n).reshape(-1,3),coarse//3
def bake(data,only=False):
    v,f,split=parts(data)
    actor_data=actors()
    table=np.zeros(256,bool);table[list(placements)]=True
    mask=table[v[:,7]]&(v[:,15]!=15)
    erase=mask[f[:,0]]
    assert (mask[f]==erase[:,None]).all()
    # Place all new geometry at the end of the primary triangle stream.
    keep=~mask
    if only: keep&=table[v[:,7]]
    map0=np.cumsum(keep,dtype='u4')-1
    use=keep[f[:,0]]
    data=[v[keep]]
    count=len(data[0])
    tris=[map0[f[:split][use[:split]]]]
    for key,config in placements.items():
        a,b=pack(key,config,actor_data,v[mask&(v[:,7]==key)])
        data.append(a);tris.append(b+count);count+=len(a)
    boundary=sum(t.size for t in tris)
    tris.append(map0[f[split:][use[split:]]])
    vert=np.vstack(data)
    tri=np.vstack(tris)
    assert tri.max()+1==count
    print('Scene',len(vert),'vertices',len(tri),'triangles')
    return struct.pack('<4I',0x4e4f4449,count,tri.size,boundary)+vert.tobytes()+tri.tobytes()
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('base',type=Path)
    p.add_argument('--out',type=Path,default=project/'world.bin')
    p.add_argument('--only',action='store_true')
    a=p.parse_args()
    a.out.write_bytes(bake(read(a.base),a.only))
