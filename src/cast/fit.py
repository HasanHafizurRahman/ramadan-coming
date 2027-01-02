"""Emit a versioned cast library. One shared mesh per wardrobe + rest pose."""
from pathlib import Path
from weaving import Dressed as Person
import numpy as np,struct
roster={
'father_morning':('father',True,True),
'father_jetty':('father',False,False),
'father_oar':('father',False,False,True),
'mother_seated':('mother',True),
'mother_jetty':('mother',False),
'boy_morning':('son',True,True),
'boy_evening':('son',True,False),
'boy_jetty':('son',False,False),
'father_evening':('father',True,False)
}
def build():
    tmp=Path(__file__).with_name('actors.tmp')
    with tmp.open('wb') as file:
        file.write(b'RB16')
        file.write(struct.pack('<I',len(roster)))
        for name,args in roster.items():
            person=Person(*args)
            v,f=person.build()
            file.write(struct.pack('<24sII',name.encode(),len(v),len(f)))
            file.write(v.astype('<f4').tobytes()); file.write(f.astype('<u4').tobytes())
            print(f'{name:20} {len(v)} vertices, {len(f)} triangles')
    tmp.replace(tmp.with_suffix('.bin'))
if __name__=='__main__': build()
