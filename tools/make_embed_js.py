"""Rebuild the file:// fallback (.embed.js) for a visual master GLB.

The dashboard loads the .glb over HTTP. When app/room_3d_preview_v2.html is
opened straight from disk (file://), browsers block that request, so the page
loads <glb>.embed.js instead: the same GLB as a base64 data URI. These files
are large and are generated locally rather than committed to git.

Usage (no Blender needed):
    python tools/make_embed_js.py
    python tools/make_embed_js.py blender/exports/digital_twin_master/a3_a4_transition_visual_master_v26.glb
"""
import base64
import glob
import os
import re
import sys

EXPORT_DIR = os.path.join("blender", "exports", "digital_twin_master")


def latest_glb():
    def version(path):
        m = re.search(r"_v(\d+)\.glb$", path)
        return int(m.group(1)) if m else -1
    glbs = glob.glob(os.path.join(EXPORT_DIR, "a3_a4_transition_visual_master_v*.glb"))
    if not glbs:
        sys.exit(f"No visual master GLB found in {EXPORT_DIR}")
    return max(glbs, key=version)


def main():
    glb = sys.argv[1] if len(sys.argv) > 1 else latest_glb()
    with open(glb, "rb") as f:
        data = base64.b64encode(f.read()).decode()
    out = glb[:-4] + ".embed.js"
    with open(out, "w") as f:
        f.write("window.__VISUAL_MASTER_GLTF_DATA_URI='data:model/gltf-binary;base64," + data + "';")
    print(f"Wrote {out} ({os.path.getsize(out) / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
