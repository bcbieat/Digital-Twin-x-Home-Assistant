# Opening the dashboard locally

The 3D dashboard is `app/room_3d_preview_v2.html`. It loads the current model
`blender/exports/digital_twin_master/a3_a4_transition_visual_master_vNN.glb`.

## Option 1: local web server (recommended)

```
python -m http.server 8000
```

Then open <http://localhost:8000/app/room_3d_preview_v2.html>.

## Option 2: open the HTML file directly (file://)

Browsers block loading the `.glb` from `file://`, so the page falls back to
`<model>.embed.js`, which holds the same GLB as base64. These files (about
7 MB for the optimized v27 model) are **not committed to git** (see `.gitignore`). Create the one
for the current model first:

```
python tools/make_embed_js.py
```

The Blender export script (`blender/scripts/export_visual_master_web.py`) also
writes it on every export.
