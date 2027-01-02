"""Phase 16E. Fit the supporting cast at the actual marks from the scene baker.
Run from the project root after restoring 16B.dat. All distances are metres.
"""
from pack import *
from compact import vtkDecimatePro,vtkPoints,vtkPolyData,vtkCellArray,numpy_to_vtk,numpy_to_vtkIdTypeArray,vtk_to_numpy
from functools import lru_cache
S=actors()
special={133,135,136,138,139,140,170}
close=special|{152,245}
def marks():
    for row in (here/'marks.txt').read_text().splitlines():
        i,x,y,z,s,a,c,role=map(float,row.split())
        yield int(i),(x,y,z,s,a),int(c),int(role)
# Full surfaces down to foreground, quieter silhouettes at the back.
def reduce(v,t,keep):
    p=vtkPolyData();pts=vtkPoints()
    pts.SetData(numpy_to_vtk(np.ascontiguousarray(v[:,:3]),deep=True))
    cells=vtkCellArray();cells.SetData(3,numpy_to_vtkIdTypeArray(np.ascontiguousarray(t.ravel(),dtype='int64'),deep=True))
    p.SetPoints(pts);p.SetPolys(cells)
    opt=vtkDecimatePro();opt.SetInputData(p)
    opt.SetTargetReduction(1-keep);opt.SplittingOff();opt.BoundaryVertexDeletionOn()
    opt.SetFeatureAngle(95);opt.SetDegree(44);opt.Update()
    q=opt.GetOutput()
    dist,idx=cKDTree(v[:,:3]).query(vtk_to_numpy(q.GetPoints().GetData()))
    assert np.max(dist)<1e-5
    return v[idx],vtk_to_numpy(q.GetPolys().GetConnectivityArray()).reshape(-1,3).astype('u4')
def section(name,skip,dh=0,only=None):
    a,t=S[name]
    ok=~np.isin(a[:,9],skip)
    if only is not None: ok &= np.isin(a[:,9],only)
    idx,faces=np.unique(t[ok[t].all(1)],return_inverse=True)
    v=a[idx].copy()
    v[:,2]+=dh
    return v,faces.reshape(-1,3).astype('u4')
@lru_cache(None)
def fit(body,seated,cap,detail):
    boy=body=='boy';man=body=='father';woman=body=='mother'
    name=body+('_jetty' if not seated else '_seated' if woman else '_morning' if cap else '_evening')
    skip=[25,32]
    if not detail:skip += [29]
    if not seated and (man or woman):skip+=list(range(9,15))
    if man and not seated:skip+=[26]
    if not seated and cap:skip+=[2]
    pieces=[section(name,skip)]
    if not seated and cap:pieces.append(section(body+'_morning',[],.54,[2]))
    if not seated and (man or woman):
        x,t=section('boy_jetty',[],0,list(range(9,15)))
        x[:,1]*=1.083 if man else .987
        x[:,0]*=1.056
        pieces.append((x,t))
    n=0;fs=[];vs=[]
    for a,t in pieces:
        fs.append(t+n);vs.append(a);n+=len(a)
    v=np.vstack(vs);t=np.vstack(fs)
    # Decimate the skin and folds, keeping the thin eyelids intact on featured players.
    facial=np.isin(v[:,9],np.arange(16,24))
    if detail:
        ids,remap=np.unique(t[facial[t].all(1)],return_inverse=True)
        a,f=reduce(v,t[~facial[t].any(1)],.535)
        v,t=np.vstack([a,v[ids]]),np.vstack([f,remap.reshape(-1,3).astype('u4')+len(a)])
    else:
        # The wide lens sees a continuous face with a fine dark lash line.
        keep=~np.isin(v[:,9],[16,19,20,21,22,23])
        v,t=reduce(v,t[keep[t].all(1)],.19)
    return v,t
def costume(i,mark,c,role,old):
    x,y,z,s,a=mark
    seat=role in (2,5);woman=c in (1,2)
    body='mother' if woman else 'boy' if s<.8 or c==4 else 'father'
    cap=(role==1 or c in (0,5) or i in [138,139]) and not woman
    # Carry the family colours through to the same two marks at prayer.
    if i in (195,197):body='father' if i==195 else 'boy'
    v,t=fit(body,seat,cap,i in close)
    v=v.copy()
    tag=v[:,9];mat=v[:,10]
    rnd=np.random.default_rng(i+1687)
    skin=mat==18;hair=mat==21
    face=(tag==2)|((tag>=16)&(tag<=23))
    # Independent brow ridge, jaw breadth, crown and beard on each mark.
    h=v[:,2]+(.54 if seat else 0)
    forehead=np.clip((h-1.56)/.157,0,1)
    v[face,1]*=rnd.uniform(.936,1.085)+np.clip((1.574-h[face])/.094,0,1)*rnd.uniform(-.084,.07)
    v[face,0]*=rnd.uniform(.935,1.074)
    v[face,2]+=forehead[face]*rnd.uniform(-.009,.018)
    v[skin,6:9]*=rnd.uniform(.77,1.097)*np.array([1.0,rnd.uniform(.935,1.042),rnd.uniform(.896,1.037)])
    if i==138:
        v[hair&(tag==2),6:9]=[.251,.223,.179]
        v[skin&face,6:9]*=[.91,.906,.979]
    elif body=='father':
        v[hair&(tag==2),6:9]*=rnd.uniform(.718,2.625)
    # Match the art direction in the light bake, preserving tonal variation in cloth.
    base=old[(old[:,6]==19)&(old[:,15]==1),8:11]
    dye=(np.median(base,axis=0)/255)**2/.81 if len(base) else [.28,.152,.086]
    dye={140:[.03,.198,.181],133:[.194,.041,.079],139:[.116,.288,.33],170:[.117,.219,.21],138:[.51,.503,.414],195:[.70,.583,.437],197:[.673,.259,.029]}.get(i,dye)
    dye=np.array(dye)*rnd.uniform(.885,1.036)
    cloth=(mat==19)&(tag!=2)
    upper=cloth&((tag<=8)&(tag!=0)|(tag>=24))
    color=v[:,6:9]
    for k in np.unique(tag[upper]):
        rows=upper&(tag==k)
        l=color[rows]@[.23,.68,.09]
        shade=np.clip(l/np.maximum(.002,np.median(l)),.36,1.74)
        color[rows]=shade[:,None]*dye*(.81 if k in (24,31) else 1.)
    pants=cloth&~upper
    color[pants]=np.array([.382,.327,.24] if role==1 or i in (135,136,138) else [.067,.072,.075])*rnd.uniform(.71,1.18)
    color[mat==20]=.74*dye+.26*np.array([.65,.45,.191])
    color[(tag==2)&(mat==19)]*=rnd.uniform(.785,1.07)
    if i not in special:
        # Fold the measured rest arm into the three standard crowd joints.
        boy=body=='boy'
        half=.164 if boy else .169 if woman else .186
        z0=1.34 if boy else 1.354 if woman else 1.363
        arms=(tag>=3)&(tag<=8)
        k=np.clip((z0-h[arms])/.295,0,2)
        k=np.where((tag[arms]==5)|(tag[arms]==8),2,k)
        v[arms,0]+=np.interp(k,[0,1,2],[0,.011,.012])
        v[arms,1]+=np.interp(k,[0,1,2],[.195-half,.182-half,.179-half])*np.sign(v[arms,1])
        v[arms,2]+=np.interp(k,[0,1,2],[1.373-z0,1.376-z0,1.392-z0])
        if i==6:
            # Seated river passenger, elbows forward and hands resting on the knees.
            hand=(tag==5)|(tag==8);fore=(tag==4)|(tag==7)
            for mask,axis,angle in [(fore,[.032,0,.541],-1.08),(hand,[.091,0,.30],-.18)]:
                r=np.array([[cos(angle),0,sin(angle)],[0,1,0],[-sin(angle),0,cos(angle)]])
                v[mask,:3]=(v[mask,:3]-axis)@r+axis
                v[mask,3:6]=v[mask,3:6]@r
            v[hand,0]+=.181;v[hand,2]+=.075
        v[tag>=24,9]=1
    out,t=pack(i,(body,*mark),{body:(v,t)},old)
    if i not in special:
        out[:,11]=round(s*204)
        out[:,17]=round(float(np.median(old[:,17])))
        out[:,18]&=248
        out[:,19]=round(float(np.median(old[:,19])))
    return out,t
def populate(data):
    v,f,split=parts(data)
    m={i:(mark,c,r) for i,mark,c,r in marks() if i not in placements}
    assert len(m)==95
    mask=np.isin(v[:,7],list(m))&(v[:,15]!=15)
    erase=mask[f[:,0]]
    assert (mask[f]==erase[:,None]).all()
    keep=~mask
    remap=np.cumsum(keep,dtype='u4')-1
    vs=[v[keep]];fs=[remap[f[:split][~erase[:split]]]]
    n=len(vs[0]);summary=[]
    for i,(mark,c,role) in m.items():
        old=v[mask&(v[:,7]==i)]
        a,b=costume(i,mark,c,role,old)
        assert all(tag in a[:,15] for tag in range(1,9)),i
        summary.append((i,len(a),len(b)))
        vs.append(a);fs.append(b+n);n+=len(a)
    boundary=sum(t.size for t in fs)
    fs.append(remap[f[split:][~erase[split:]]])
    scene=np.vstack(vs);tri=np.vstack(fs)
    print('fitted',len(m),'additional players',sum(k for i,k,t in summary),'vertices')
    print('scene',n,'vertices',len(tri),'triangles')
    assert tri.max()+1==len(scene)==n
    return struct.pack('<4I',0x4e4f4449,n,tri.size,boundary)+scene.tobytes()+tri.tobytes()
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--base',type=Path,default=here/'16B.dat')
    p.add_argument('--out',type=Path,default=project/'world.bin')
    a=p.parse_args()
    a.out.write_bytes(populate(read(a.base)))
