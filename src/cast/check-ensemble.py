"""Compare actual packed geometry at all the marked positions.
Each staged appearance has a numeric ID. An ID can also drive a prop on joint 15.
"""
import numpy as np, hashlib
from pack import parts, placements, read, here, project, actors
current=read(project/'dist/island.dat')
v,tri,split=parts(current)
roles=np.loadtxt(here/'marks.txt')
ids=roles[:,0].astype(int)
assert len(ids)==len(set(ids))==109
A=sorted(placements);B=sorted(set(ids)-set(A))
assert len(A)==14 and len(B)==95
old,faces,oldsplit=parts(read(here/'16B.dat'))
def cast(array,keys):
    return np.isin(array[:,7],keys)&(array[:,15]!=15)
def unchanged(a,f,s,changed):
    m=cast(a,changed)
    take=~m[f[:,0]]
    assert (m[f]==m[f[:,0],None]).all()
    remap=np.cumsum(~m,dtype='u4')-1
    return (hashlib.sha256(a[~m].tobytes()).hexdigest(),hashlib.sha256(remap[f[take]].tobytes()).hexdigest(),take[:s].sum())
assert unchanged(old,faces,oldsplit,B)==unchanged(v,tri,split,B),'A non-ensemble item changed'
ordered=np.argsort(v[:,7],kind='stable')
prev=np.argsort(old[:,7],kind='stable')
ordvals={id(v):v[ordered,7],id(old):old[prev,7]}
def group(a,order,i):
  start,end=np.searchsorted(ordvals[id(a)],[i,i+1])
  g=a[order[start:end]]
  return g[g[:,15]!=15]
count=0
for row in roles:
    i=int(row[0])
    g=group(v,ordered,i)
    a=group(old,prev,i)
    assert len(g)>750 and len(a)>0,i
    assert set(range(1,9)).issubset(g[:,15]),i
    assert {18,19}<=set(g[:,6])
    p=g.view('<i2')[:,:3]/780.
    assert np.max(np.ptp(p,axis=0))<2.15,i
    assert g[:,15].max()<=32
    assert np.min(np.linalg.norm(g[:,12:15].view('i1').astype(float),axis=1))>80,i
    if i in A:
        assert np.array_equal(g,a),i
        cloth=g[np.isin(g[:,6],[19,20])]
        u=(cloth[:,17]>>4)+16*(cloth[:,18]&7)
        assert np.ptp(u)==127 and np.ptp(cloth[:,19])==255
        count+=len(cloth)
    else:
        assert not np.array_equal(g,a),i
assert tri.max()==len(v)-1 and 0<split<len(tri)
print('14 family placements,',count,'fabric vertices, 95 supporting placements. Original set and props unchanged.')
print(len(v),'vertices,',len(tri),'triangles.',len(actors()),'base wardrobe configurations.')
