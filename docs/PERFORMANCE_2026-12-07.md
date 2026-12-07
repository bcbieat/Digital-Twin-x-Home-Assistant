# Performance pass: 2026-12-07 (visual master v26 -> v27)

Dashboard: `app/room_3d_preview_v2.html` · Three.js r128

## What changed

| Change | Where | Effect |
|---|---|---|
| Static mesh merge at load (`mergeStaticMeshes`) | dashboard | Meshes that share the same final material and vertex layout are merged after the web colour rules and realism setup run. Devices (`DEV_*`, `ELEC_*`, breaker parts, click targets, simulation visuals, bevelled shells) and transparent materials are left untouched. Roof/ceiling meshes are merged separately and stay in the top-view cutaway list. |
| Static shadow map | dashboard | `renderer.shadowMap.autoUpdate = false`; the shadow map is re-rendered only after load, cutaway changes and the PBR toggle. |
| Web-optimized GLB | `tools/optimize_glb.py`, called by `blender/scripts/export_visual_master_web.py` | Textures scaled to at most 1024 px and stored as WebP (quality 85), geometry compressed with Draco. Node and mesh names are kept. The dashboard decodes with `THREE.DRACOLoader`. |
| Transition camera preset | dashboard | Camera lowered from 2.5 m to 1.85 m. At 2.5 m it was above the transition roof and showed only the roof. |

## Results

Download (v26 raw vs v27 optimized):

| | v26 | v27 |
|---|---|---|
| GLB file | 25.0 MB | 5.0 MB |
| GLB gzip (what the network carries) | 15.1 MB | 2.2 MB |
| `.embed.js` (file:// fallback, local only) | 33.3 MB | 6.7 MB |

Rendering, measured on the production page in the Claude desktop browser pane
(Acer Nitro, the pane runs on Intel UHD Graphics), 1280x720 canvas, median of
30 synchronous frames (`renderer.render` + `gl.readPixels`):

| View | Draw calls before -> after | Frame time before -> after |
|---|---|---|
| Top overview | 1,714 -> 370 | 17.6 ms -> 10.4 ms |
| Isometric | 1,714 -> 370 | 16.5 ms -> 10.4 ms |
| A3 camera corner | 1,165 -> 230 | 25.1 ms -> 17.1 ms |
| Transition (old preset) | 278 -> 139 | 17.5 ms -> 13.5 ms |

Scene meshes: 1,711 -> 443 (149 merged meshes replace 1,493 static ones; 162
click targets unchanged). The merge takes about 50 ms at load.

Visual check: screenshots of top, isometric, A3/A4 camera and breaker views
before and after differ by less than 0.1 % of pixels (WebP/Draco rounding).

## Notes and limits

- Earlier frame-time readings on the same machine ranged from 17 to 31 ms for
  the same view, depending on whether the browser pane was visible. Compare
  before/after pairs from the same session only.
- Interior close-ups are now limited by pixel shading (PCF soft shadows,
  physical materials) more than by draw calls.
- The 16 Nov baseline (28.24 FPS, 765 render calls) used an older, much smaller
  model, so it is not directly comparable.
- Next export: running the Blender export script now optimizes automatically
  (needs Node.js for `npx`). The plain export is kept as `*.raw.glb` (ignored
  by git and Vercel).
