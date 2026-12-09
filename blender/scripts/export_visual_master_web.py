"""Export the web Digital Twin GLB (visual master) with modifiers APPLIED.

Why: earlier exports used export_apply=False, so the Bevel modifiers in the
.blend (1,200+ objects) never reached the web and devices showed as sharp
boxes. This script applies modifiers on export, without changing the .blend.

Run inside Blender with the source file open:
    Scripting tab -> Open -> this file -> Run Script
or headless:
    blender -b blender/source/iv_a3_a4_uv_texture_workflow_v16_breakerA3_highend_SINGLE_FILE_v22.blend \
            -P blender/scripts/export_visual_master_web.py

Settings mirror the v3 export (GLB, Y-up, extras, materials, no cameras/lights),
plus export_apply=True. After export the GLB is optimized for the web
(tools/optimize_glb.py: textures <=1024 px WebP, Draco geometry); the plain
export is kept as *.raw.glb. Bevels narrower than SKIP_BEVEL_BELOW are switched off
for the export only (invisible at web viewing distance, ~1/3 of the extra
geometry); they are restored afterwards and the .blend is NOT saved.
"""
import json
import os
import base64

import bpy

VERSION = "v61"                 # bump for each new export
SKIP_BEVEL_BELOW = 0.001       # metres; set to 0 to export every bevel
WRITE_EMBED_JS = True          # file:// fallback used by room_3d_preview_v2.html
OPTIMIZE = True                # WebP textures + Draco geometry via tools/optimize_glb.py (needs Node.js)

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(bpy.data.filepath)))
OUT_DIR = os.path.join(ROOT, "blender", "exports", "digital_twin_master")
MANIFEST = os.path.join(OUT_DIR, "visual_master_web_manifest.json")
OUT_GLB = os.path.join(OUT_DIR, f"a3_a4_transition_visual_master_{VERSION}.glb")

with open(MANIFEST, encoding="utf-8") as f:
    wanted = set(json.load(f)["objects"])

# 1. temporarily disable sub-threshold bevels
toggled = []
for obj in bpy.data.objects:
    for mod in obj.modifiers:
        if mod.type == "BEVEL" and mod.width < SKIP_BEVEL_BELOW and mod.show_viewport:
            toggled.append((mod, mod.show_viewport, mod.show_render))
            mod.show_viewport = mod.show_render = False

# 2. select exactly the manifest objects that are visible
prev_sel = [o for o in bpy.data.objects if o.select_get()]
for obj in bpy.data.objects:
    obj.select_set(False)
selected = [o for o in bpy.data.objects if o.name in wanted and o.visible_get()]
for obj in selected:
    obj.select_set(True)
missing = sorted(wanted - {o.name for o in selected})

try:
    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        use_selection=True,
        export_apply=True,          # <- the fix: bake Bevel and other modifiers
        export_extras=True,
        export_cameras=False,
        export_lights=False,
        export_yup=True,
        export_materials="EXPORT",
        export_tangents=False,
    )
finally:
    for mod, vp, rn in toggled:
        mod.show_viewport, mod.show_render = vp, rn
    for obj in bpy.data.objects:
        obj.select_set(obj in prev_sel)

if OPTIMIZE:
    import importlib.util
    spec = importlib.util.spec_from_file_location("optimize_glb", os.path.join(ROOT, "tools", "optimize_glb.py"))
    opt = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(opt)
    try:
        opt.optimize(OUT_GLB, fresh_export=True)
    except Exception as exc:  # keep the plain export usable if Node/npx is missing
        print(f"WARNING: optimize step failed ({exc}); {os.path.basename(OUT_GLB)} is the unoptimized export")

if WRITE_EMBED_JS:
    with open(OUT_GLB, "rb") as f:
        data = base64.b64encode(f.read()).decode()
    with open(OUT_GLB.replace(".glb", ".embed.js"), "w") as f:
        f.write("window.__VISUAL_MASTER_GLTF_DATA_URI='data:model/gltf-binary;base64," + data + "';")

print(f"Exported {len(selected)} objects -> {OUT_GLB}")
print(f"Sub-{SKIP_BEVEL_BELOW*1000:g}mm bevels skipped for web: {len(toggled)}")
if missing:
    print(f"Manifest objects not exported (hidden or absent): {len(missing)} e.g. {missing[:5]}")
