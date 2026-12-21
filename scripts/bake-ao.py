"""Blender CPU bake. Vertex order stays identical to the glTF accessor order."""
import sys, struct
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sin, cos, sqrt
path = sys.argv[-1]
with open(path, 'rb') as file:
    count, = struct.unpack('<I', file.read(4))
    points = [Vector(v) for v in struct.iter_unpack('<fff', file.read(12*count))]
    normals = [Vector(v).normalized() for v in struct.iter_unpack('<fff', file.read(12*count))]
    faces = list(struct.iter_unpack('<III', file.read()))
tree = BVHTree.FromPolygons(points, faces, all_triangles=True)
radius = (max(p.y for p in points)-min(p.y for p in points))*.027
rays = []
for i in range(12):
    r = sqrt((i+.5)/12)
    rays.append((cos(i*2.39996)*r, sin(i*2.39996)*r, sqrt(1-r*r)))
ao = bytearray()
for p,n in zip(points,normals):
    u=n.orthogonal().normalized()
    v=n.cross(u)
    origin=p+n*(radius*.008)
    hits=sum(tree.ray_cast(origin, u*x+v*y+n*z, radius)[0] is not None for x,y,z in rays)
    ao.append(255-hits*3)
with open(path+'.ao','wb') as file:
    file.write(ao)
