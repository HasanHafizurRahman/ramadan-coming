"""Read the actual glass in the shipped scene and check the light-up sequence."""
import gzip
from pathlib import Path
from math import cos, sin, pi
from collections import Counter
import numpy as np

from cast.mesh_codec import decode
scene = decode((Path(__file__).resolve().parents[1]/"dist/island.dat").read_bytes())
n = int.from_bytes(scene[4:8], "little")
v = np.frombuffer(scene, np.uint8, n*20, offset=16).reshape(n, 20)
v = v[(v[:,7] == 0) & ((v[:,6] == 33) | (v[:,6] == 34))]
xyz = v.view("<i2")[:,:3] / 780
glass = (v[:,8:11] / 255)**2 / .81
start = v[:,19] * (1.7 / 255) - .22

def at(top, expected, onset):
    # Keep bulbs on the overhead wire and unrelated buildings out of this volume.
    d = xyz - top
    mask = (np.linalg.norm(d[:,:2], axis=1) < .85) & (d[:,2] > -1.8) & (d[:,2] < .01)
    assert mask.sum() > 32, (top, "missing pendant", mask.sum())
    assert np.max(abs(start[mask] - onset)) < .004, (top, onset, np.unique(start[mask]))
    colors = glass[mask]
    if np.count_nonzero(v[mask,6] == 33) >= 32:
        kind = "crescent"
    elif np.count_nonzero(colors[:,2] > .57) >= 12:
        kind = "lantern"
    elif np.count_nonzero(colors[:,1] < .485) >= 12:
        kind = "star"
    else:
        raise AssertionError(("unknown glass", top))
    assert kind == expected, (top, kind, expected)
    return kind

# Porch and each neighbour in order along the lane. Heading is in radians relative to south.
at((-7.65, 24.68, 5.176), "crescent", .39)
at((-5.03, 24.3, 4.587), "star", .608)
at((-10.27, 24.3, 4.587), "lantern", .444)
homes = [
    (-31.2, 21.68, 1.02, .14, 3.25, "crescent"),
    (-21.42, 22.18, .781, -.15, 3.25, "lantern"),
    (-15.01, 21.9, .926, .074, 5.97, "star"),
    (.02, 22.45, .93, -.112, 5.97, "lantern"),
    (7.45, 22.51, .96, .035, 3.25, "star"),
    (15.19, 22.77, .978, -.215, 5.97, "lantern"),
    (23.84, 22.69, 1.14, .16, 3.25, "crescent"),
    (31.94, 22.74, 1.02, -.097, 5.97, "star")
]
shapes = Counter()
for x, y, scale, angle, h, name in homes:
    p = (x+scale*3.06*sin(angle+pi), y-scale*3.06*cos(angle+pi), 1.62+scale*(h-.547))
    shapes[at(p, name, .24+.015*abs(x+7.65))] += 1
print("Verified glass and wake cues for all three porch lamps and",dict(shapes),"on neighbouring houses.")
