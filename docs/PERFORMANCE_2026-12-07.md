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

## Production check after deploy (v27)

Same machine and method, `https://iv3diotproject.vercel.app/app/room_3d_preview_v2`:

| | v26 (morning) | v27 (after deploy) |
|---|---|---|
| GLB transferred | 13.6 MB, 3.5 s | 2.0 MB, 1.7 s |
| Page ready (status READY / TOP VIEW) | 13.2 s* | 9.7 s |
| Top overview | 1,714 calls | 370 calls, 12.1 ms |
| A3 camera corner | 1,165 calls | 230 calls, 15.7 ms |
| Transition camera (new preset) | - | 134 calls, 12.0 ms |

\* v26 GLB was already in the browser cache for that reading.

Console: no errors (the hero image 404 is fixed). After the GLB arrives,
most of the remaining load time is Draco/WebP decoding and first-frame shader
compilation.

## 9 Dec 2026: load breakdown, mobile profile and on-device HUD

Production v36 on the Acer Nitro (built-in browser pane, visible):

| Step | Time from navigation |
|---|---|
| DOM ready | 1.1 s |
| GLB downloaded (2.0 MB transferred) | 2.7 s |
| Draco decode + scene setup, status READY | 3.2 s |

The earlier "~7 s after download" reading on 7 Dec was taken with the pane
hidden (background tab throttling); with the pane visible the whole load is
about 3 s. Draco decode of the model takes ~0.4 s; materials are not the
bottleneck (the 355 scene materials compile to only 4 shader programs), so
no material merge is needed.

Mobile profile (`QUALITY`): on touch devices or screens < 820 px the
dashboard caps pixel ratio at 1.25 (was 1.7), uses a 1024 px shadow map
(was 2048) and hard-edged PCF shadows. Override with `?quality=high` or
`?quality=low`.

On-device HUD: add `?perf=1` to the URL to show FPS, worst frame, draw
calls, triangles, GLB size/time, model-in / ready / first-frame times, GPU
and user agent, with a Copy button. Use this to record real phone results:

`https://iv3diotproject.vercel.app/app/room_3d_preview_v2?perf=1`

## 2026-12-11 — Re-check after v65–v79 (Visual Master v79)

### Size
| | v64 | v79 |
|---|---|---|
| GLB on disk | 5.30 MB | 5.66 MB (+0.35) |
| Sent by Vercel (brotli `content-encoding: br`) | — | **2.41 MB** |

v79 GLB breakdown: JSON chunk 1.99 MB (1,869 Draco meshes, 7,171 accessors, node extras ~0.34 MB), geometry 2.24 MB, 34 WebP images 1.43 MB.

Largest textures:
- `rug_jute_round_normal` 331 KB (A3 round rug)
- `rug_persian_v2_basecolor` 139 KB (new in v74)
- `outlet_box_distressed_basecolor` 95 KB
- `TEX_A4_Throw_Herringbone_Normal` 94 KB (new in v73)

### Load time (headless Chrome + SwiftShader, cache off, uncompressed local server, so this is worst case)
| Network | v64 ready | v79 ready |
|---|---|---|
| 20 Mbps / 40 ms | 3.97 s | 3.87 s |
| 9 Mbps 4G / 70 ms | 6.93 s | 7.28 s (+0.35 s) |

With brotli on Vercel the real transfer is ~43% of these sizes, so download time on 4G is about 2.1 s instead of 5.3 s.

The built-in browser pane numbers (`?perf=1`) were not usable: the pane was hidden during load (DOMContentLoaded 9.8 s, first frame delayed) and the GLB came from cache.

### Conclusion
The v65–v79 detail work added ~0.35 MB raw (~0.15 MB over the wire). No action needed. Optional saving: resize `rug_jute_round_normal` to 512² (~-250 KB). Real mobile `?perf=1` numbers are still pending from the user.

## 2026-12-11 — Real mobile measurement (v82, user's phone)
Device: iPhone, iOS 18.7, Apple GPU. Opened from the Messenger in-app browser, Wi-Fi, Top view, `?perf=1`.

| Metric | Value |
|---|---|
| FPS | **44.4** (worst frame 29 ms) |
| Quality profile | low (auto), dpr 2 → 1.25 |
| Canvas | 517 × 615 |
| Draw calls / triangles | 411 / 541,511 |
| GLB | 0 KB, 131 ms (cached, or Safari doesn't report transfer size) |
| Model in | 1,486 ms |
| Ready | **1,769 ms** |
| First frame | 2,499 ms |

Times are measured from the start of the dashboard script, not from the tap on the link.

Reading:
- Smooth enough to use: ~44 fps, and the worst frame (29 ms) is well under the 50 ms "visible stutter" level.
- The auto profile correctly picked `low`, so the A3 mirror reflection stays off on this phone.
- The GLB was served from cache, so this is a repeat-visit load. A first visit over 4G adds about 2 s of download (2.4 MB brotli; see the 11 Dec re-check above).
- Draw calls (411) are higher than the desktop figure (~340) because the mobile canvas is portrait and shows more of the room at once. The scene isn't GPU-bound at this level.

### First visit, 4G (Safari Private, no cache), same iPhone
| Metric | Cached (Wi-Fi) | **First visit (4G)** |
|---|---|---|
| GLB | 0 KB, 131 ms | **2,154 KB, 1,364 ms** (~12.6 Mbps) |
| Model in | 1,486 ms | 2,356 ms |
| Ready | 1,769 ms | **2,546 ms** |
| First frame | 2,499 ms | **3,256 ms** |
| FPS (worst frame) | 44.4 (29 ms) | 44.4 (27 ms) |

A first visit over 4G costs only ~0.8 s more than the cached load. The brotli GLB (2.1 MB on the wire) downloads in 1.4 s. The demo is ready to use in about 2.5 s, and the first frame shows at 3.3 s from script start. No size work needed for mobile.

## 16 Dec re-check: dashboard extras grew from 97 KB to 160 KB
Same page and model (v86), extras of 15 Dec (`d81c4a4`) against 16 Dec (`a9f784e`). Headless Chrome with a software GPU, 2 runs each; the GPU-bound numbers (FPS, task time) are not meaningful here, so only script cost and ready time are compared.

| | 15 Dec extras | 16 Dec extras |
|---|---|---|
| `room_3d_extras.js` size (gzip) | 97 KB (32 KB) | 160 KB (52 KB) |
| `room_3d_extras.css` (gzip) | 33 KB (7 KB) | 46 KB (10 KB) |
| Ready, desktop | 1.33 / 1.44 s | 1.39 / 1.32 s |
| Ready, 9 Mbps 4G + 4× slower CPU | 9.0 / 9.5 s | 9.4 / 8.8 s |
| Script time per second after ready, desktop | 28.6 / 27.3 ms | 28.5 / 28.2 ms |
| Script time per second, 4× slower CPU | 78 / 84 ms | 76 / 92 ms |

Result: no measurable change. The extra 23 KB on the wire costs about 0.02 s on 4G, and the new 1-second people/camera tick does not raise script time. No optimisation needed now; re-check on the iPhone with `?perf=1` after the next big feature.
