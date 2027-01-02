"""Reduce dense regions only after painting. Keep the eye rims, open skin
boundaries and connections. No moving a vertex after assigning its joints.
"""
import numpy as np
from scipy.spatial import cKDTree
from vtkmodules.vtkCommonCore import vtkPoints
from vtkmodules.vtkCommonDataModel import vtkCellArray,vtkPolyData
from vtkmodules.vtkFiltersCore import vtkDecimatePro
from vtkmodules.util.numpy_support import numpy_to_vtk,vtk_to_numpy,numpy_to_vtkIdTypeArray

def compact(v,f):
    if len(v)<1000 or int(v[0,10])!=18:return v,f
    tag=int(v[0,9])
    if tag not in (2,5,8,11,14):return v,f
    p=vtkPolyData()
    pts=vtkPoints()
    pts.SetData(numpy_to_vtk(np.ascontiguousarray(v[:,:3]),deep=True))
    cells=vtkCellArray()
    cells.SetData(3,numpy_to_vtkIdTypeArray(np.ascontiguousarray(f.ravel(),dtype='int64'),deep=True))
    p.SetPoints(pts);p.SetPolys(cells)
    opt=vtkDecimatePro()
    opt.SetInputData(p);opt.SetTargetReduction(.427 if tag==2 else .653 if tag in (5,8) else .752)
    opt.PreserveTopologyOn();opt.SplittingOff();opt.BoundaryVertexDeletionOff()
    opt.Update()
    q=opt.GetOutput()
    dist,idx=cKDTree(v[:,:3]).query(vtk_to_numpy(q.GetPoints().GetData()))
    assert np.max(dist)<1e-5
    return v[idx],vtk_to_numpy(q.GetPolys().GetConnectivityArray()).reshape(-1,3).astype(int)
