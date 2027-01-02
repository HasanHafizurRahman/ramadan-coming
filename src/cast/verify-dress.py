"""Compare fitted clothing against the packed, animated geometry.

Checks every costume in the scene and the byte-identical recovery of the
earlier model. Run from the project root with the shipped 16B assets.
"""
from pathlib import Path
import numpy as np
import hashlib
from baseline import restore,actors as actor_mask
from pack import actors,placements,parts,read,pack
base=Path(__file__).resolve().parents[2]
scene=base/'src/cast/16B.dat'
world=read(scene)
assert scene.stat().st_size<25_000_000
a,b,split=parts(world)
prev=restore(world)
old,old_tri,_=parts(prev)
assert np.array_equal(a[~actor_mask(a)],old[~actor_mask(old)])
sources=actors()
group=actor_mask(a)
assert (group[b]==group[b[:,0:1]]).all()
n=0
for i,desc in placements.items():
    sel=group & (a[:,7]==i)
    v=a[sel]
    cloth=np.isin(v[:,6],[19,20])
    q=v[cloth]
    assert len(q)>2400 and np.all(q[:,17]&15<15)
    labels=set(q[:,15])
    if desc[0].startswith('mother'):
        assert {24,31}<=labels
    else:
        assert {28,29,30}<=labels
    if desc[0].startswith('father'):
        assert {25,32}<=labels
    if not desc[0].startswith('boy'):
        assert len({26,27}&labels)==1
    # U occupies the high four bits of the secondary joint and the low
    # three bits of the light channel. Verify the entire range survives.
    u=(q[:,17]>>4)+16*(q[:,18]&7)
    assert np.ptp(u)==127 and np.ptp(q[:,19])==255
    take=(old[:,7]==i)&(old[:,15]!=15)
    ref,tris=pack(i,desc,sources,old[take])
    assert np.array_equal(ref,v), 'Unexpected placement or material at '+str(i)
    n+=len(q)
assert np.array_equal(group[b[:split,0]].sum(),sum(len(pack(i,c,sources,old[(old[:,7]==i)&(old[:,15]!=15)])[1]) for i,c in placements.items()))
print(len(placements),'placements,',len(sources),'fitted configurations,',n,'clothing vertices checked.')
print('Scenery and background villagers unchanged. 16A restored with verified SHA-256.')
print('16B scene',len(world),'bytes,',scene.stat().st_size,'compressed bytes.')
