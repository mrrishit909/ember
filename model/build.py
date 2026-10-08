"""EMBER kit: a conifer tree and a house prop. Deterministic.
Run: Blender -b -P model/build.py   (writes model/source.blend, model/exports/*.glb, model/renders/poster.png)"""
import bpy, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "exports")
os.makedirs(OUT, exist_ok=True)
os.makedirs(os.path.join(HERE, "renders"), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def mat(name, color, metal=0.0, rough=0.5, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m

M = {
    "bark": mat("Bark", (0.2, 0.14, 0.1), 0, 0.9),
    "needle": mat("Forest", (0.14, 0.23, 0.16), 0, 0.8),
    "roof": mat("Roof", (0.18, 0.17, 0.16), 0, 0.7),
    "wall": mat("Wall", (0.55, 0.52, 0.48), 0, 0.75),
    "ember": mat("Ember", (0.94, 0.29, 0.14), 0, 0.3, (0.94, 0.29, 0.14), 2.0),
}

def obj(name, mesh_fn, material, loc=(0, 0, 0), parent=None):
    bpy.ops.object.select_all(action="DESELECT")
    mesh_fn()
    o = bpy.context.active_object
    o.name = name
    o.location = loc
    o.data.materials.append(M[material] if isinstance(material, str) else material)
    if parent:
        o.parent = parent
    return o

def empty(name, loc, parent=None):
    e = bpy.data.objects.new(name, None)
    scene.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True

# --- conifer tree: trunk plus three cone tiers
tree_root = empty("Tree", (0, 0, 0))
trunk = obj("TreeTrunk", lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.08, depth=0.6), "bark", (0, 0, 0.3), tree_root)
for i, (r, h, z) in enumerate([(0.55, 0.9, 0.9), (0.4, 0.7, 1.4), (0.25, 0.55, 1.85)]):
    obj(f"TreeTier{i+1}", lambda r=r, h=h: bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=r, depth=h), "needle", (0, 0, z), tree_root)

# --- house: a simple gabled box
house_root = empty("House", (0, 0, 0))
body = obj("HouseBody", lambda: bpy.ops.mesh.primitive_cube_add(size=1), "wall", (0, 0, 0.5), house_root)
body.scale = (1.2, 1, 1)
roof = obj("HouseRoof", lambda: bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.95, depth=0.5, rotation=(0, 0, math.pi / 4)), "roof", (0, 0, 1.25), house_root)
roof.scale = (1, 0.72, 1)
ember = obj("HouseEmber", lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.06), "ember", (0.5, 0.4, 1.0), house_root)
smooth(ember)

def hide(o):
    o.hide_render = True
    for c in o.children: hide(c)
hide(ember)
bpy.ops.object.camera_add(location=(2.4, -2.6, 1.6)); cam_o = bpy.context.active_object
cam_o.name = "PosterCam"; scene.camera = cam_o; cam_o.data.lens = 38
cam_o.rotation_euler = (1.2, 0, 0.6)
for name, loc, e, col in (("Key", (-2, -3, 3), 900, (1, 0.7, 0.4)), ("Rim", (3, 2, 2), 700, (0.94, 0.29, 0.14)), ("Fill", (0, -1, -1), 150, (0.14, 0.23, 0.16))):
    bpy.ops.object.light_add(type="POINT", location=loc); l = bpy.context.active_object
    l.name = name; l.data.energy = e; l.data.color = col
world = bpy.data.worlds.new("Charcoal"); scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.012, 0.011, 0.01, 1)
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.filepath = os.path.join(HERE, "renders", "poster.png")

def export(name, parents):
    bpy.ops.object.select_all(action="DESELECT")
    def pick(o):
        o.select_set(True)
        for c in o.children: pick(c)
    for p in parents: pick(p)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name), export_format="GLB", use_selection=True,
                              export_apply=True, export_yup=True, export_cameras=False, export_lights=False)

export("tree.glb", [tree_root])
export("house.glb", [house_root])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "source.blend"))
try:
    bpy.ops.render.render(write_still=True)
except Exception as e:
    print("poster render failed:", e)
print("BUILD OK")
