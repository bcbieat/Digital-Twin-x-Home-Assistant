"""Shrink a visual master GLB for the web (about 25 MB -> 5 MB).

Pipeline (gltf-transform CLI, run through npx so nothing is installed
globally; needs Node.js and internet the first time):
  1. resize  - textures larger than 1024 px are scaled down
  2. webp    - textures re-encoded as WebP (EXT_texture_webp, quality 85)
  3. draco   - geometry compressed with Draco (KHR_draco_mesh_compression)

Node and mesh names are kept, so the dashboard's name-based rules and device
picking still work. The dashboard decodes Draco with THREE.DRACOLoader.

The untouched Blender export is kept next to the output as <name>.raw.glb
(ignored by git) so the pipeline can be re-run or tuned.

Usage:
    python tools/optimize_glb.py                      # newest _vNN.glb
    python tools/optimize_glb.py path/to/model.glb
"""
import glob
import os
import re
import shutil
import subprocess
import sys

CLI = ["npx", "-y", "@gltf-transform/cli@4.5.1"]
EXPORT_DIR = os.path.join("blender", "exports", "digital_twin_master")
MAX_TEXTURE = 1024
WEBP_QUALITY = 85


def latest_glb():
    def version(path):
        m = re.search(r"_v(\d+)\.glb$", path)
        return int(m.group(1)) if m else -1
    glbs = [p for p in glob.glob(os.path.join(EXPORT_DIR, "*_v*.glb")) if not p.endswith(".raw.glb")]
    if not glbs:
        sys.exit(f"No GLB found in {EXPORT_DIR}")
    return max(glbs, key=version)


def run(args):
    print("  $", " ".join(args))
    subprocess.run(args, check=True, shell=(os.name == "nt"))


def optimize(glb, fresh_export=False):
    """fresh_export=True: glb was just written by Blender, so it becomes the new .raw.glb."""
    raw = glb[:-4] + ".raw.glb"
    if fresh_export or not os.path.exists(raw):
        shutil.copy2(glb, raw)
    tmp1, tmp2 = glb[:-4] + ".tmp1.glb", glb[:-4] + ".tmp2.glb"
    try:
        run(CLI + ["resize", raw, tmp1, "--width", str(MAX_TEXTURE), "--height", str(MAX_TEXTURE)])
        run(CLI + ["webp", tmp1, tmp2, "--quality", str(WEBP_QUALITY)])
        run(CLI + ["draco", tmp2, glb])
    finally:
        for t in (tmp1, tmp2):
            if os.path.exists(t):
                os.remove(t)
    print(f"Optimized {os.path.basename(glb)}: "
          f"{os.path.getsize(raw) / 1e6:.1f} MB -> {os.path.getsize(glb) / 1e6:.1f} MB")


if __name__ == "__main__":
    optimize(sys.argv[1] if len(sys.argv) > 1 else latest_glb())
