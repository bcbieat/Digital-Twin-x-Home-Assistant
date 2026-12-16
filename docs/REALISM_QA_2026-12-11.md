# Realism QA — 11 Dec 2026 (Visual Master v80)

## v80 — Fringe, A3 photo pass, mirror reflection, texture trim
- **A4 sofa throw fringe:** `POLISH_68_A4_CHAIR_01/02_THROW_FRINGE` adds 40 tassels per chair (4.5 cm ±0.6, 1.6 cm apart, with a knot bead) along the lower hem of both side panels, x 0.165–0.535. Material: PROP_A4_Throw_Fringe, moss (0.17, 0.26, 0.045).
- **A3 photo comparison** (SE, NE, mirror corner, breaker):
  - The breaker box with its two black conduits, the banner, AC, chairs and wagon already match.
  - `DECOR_A3_DOOR_MAT` (DECOR_Navy_Chenille_Mat) changed from bright royal blue to dark navy (0.014, 0.016, 0.07), roughness 1.
  - **Mirror:** the arch mirror showed flat dark grey (metal with no environment); in the photo it reflects the room. The dashboard now builds a `THREE.Reflector` planar mirror from the `STAGE7_A3_ARCH_MIRROR_SILVER_PANE` geometry (`setupMirror()`).
    - The photo's reflection was not used as a texture because it shows real people.
    - The reflection renders the scene a second time while visible, so it is off in Top view (`syncMirror`) and with `?quality=low`.
- **Texture trim:** `rug_jute_round_normal` (A3 round rug) 1024² → 512², packed as `rug_jute_round_normal_512`. GLB 5.66 → 5.45 MB; no visible change in the JUTE view.
- **Floating scan** of all 53 parts added since v62 (POLISH_62–68, logo tags, tripod and wall-hook lanterns, fringe): BVH overlap / inside / ≤3 mm. **0 floating.**
- QA views: FRINGE, JUTE, MIRRORC, Isometric (mirror on), Top view (mirror off). No console errors.

## v81 — Wall switches matched to photos
Compared with `สวิตช์ไฟ(A3).jpg` / `สวิตช์ไฟ(A4).jpg`:
- **Switch boxes:** they rendered golden-brown in the web. The new `ELEC_Switch_Box_Black_Distressed` is the outlet-box texture × (0.42, 0.42, 0.44), exported as baseColorFactor. Used on the DEV_A3/A4_SWITCH_WALL_01 boxes, the A3 outer faceplate and the A4 seam. The outlet boxes are unchanged; they already matched `Power_plug(A3,_A4).jpg`.
- **A3 rocker:** changed to pewter (`ELEC_Switch_Rocker_Pewter`, 0.13/0.12/0.10, metallic 0.75). The A4 rockers stay brass, as in its photo.
- **Conduits:** `DEV_A3_SWITCH_WALL_01_DETAIL_CONDUIT` is hidden because the A3 photo has no conduit. `DEV_A4_SWITCH_WALL_01_DETAIL_CONDUIT` changed from grey plastic to weathered black steel, like the conduit running up the frame in the A4 photo.
- AC A3 (energy label, Mitsubishi front) and the outlets already matched their photos.
- QA views: SWA3, SWA4 side by side with the photos. No console errors.

## v82 — A4 breaker conduits + CCTV check
- `Breaker(A4).jpg` shows 2 black conduits coming out of the bottom of the Bi-Tek box. The model had none.
- Added `DECOR_A4_WALL_CONDUIT_01`:
  - 2 pipes, ⌀21 mm, at y 0.155 / 0.23, x 0.062, from the box bottom (z 1.535) to the floor
  - 4 wall clips per pipe and a floor flange
  - material QA_Presentation_Dark_Plastic, same as the A3 conduit
- BVH check: clear of `ARCH_A4_STEEL_POST_SW` and `ARCH_A4_WEST_SILL_RAIL`. The first try at y 0.125 cut into the corner post.
- CCTV vs `Camera(อยู่มุมห้อง A3 ทิศ NE).jpg`: already matches (black body and front, white mount and cable). In Top-view QA shots it looks white only because the HTML device pin covers it. Shoot QA with `setCamera('iso')` to hide the pins.
- QA views: BRKA4LOW, CAMA3 (iso). No console errors.

## Full floating scan + video-tour pass (v82, no model change)
- **Full-model floating scan:** all 1,862 exported meshes (BVH overlap, inside test, nearest-surface distance > 3 mm). Only 4 hits, all expected:
  - `ARCH_A3_EAST_WINDOW_01/02` glass sits 5 mm behind its frame
  - `POLISH_25_A3/A4_MUGK15VA_LOWER_VANE` keeps a 3 mm vent gap
- **Video tour** (62 frames at 1 fps), angles the photos don't cover:
  - Frames 1–8: exterior; out of scope for the interior model.
  - Frames 13–19 and 27–32 (A3 north end): blinds match. East window 02 (north) is rolled up and window 01 (south) is fully down in the same brown fabric. In the QA shot it looks grey only because the lamp light cone falls on it.
  - Frames 46–49 (A4 ceiling, door wall): string lights run along the wall-top steel beam with swags across, as in the model. The AC, door and shelf positions match.
- No new differences found that need a model change.

## Dashboard — softer ceiling-light cones
- The fake light cones under the 3 ceiling lamps (`createVisualEffects`) were open cones with one uniform additive opacity. They showed as hard white wedges and vertical bands over furniture in almost every view; the photos and video show no visible beams.
- Added `softLightCone(shader)` via `onBeforeCompile`:
  - fades alpha toward the cone bottom (`pow(height, 1.4)`)
  - fades at the silhouette (`pow(|N·V|, 1.6)`)
  - the ×2.0 gain keeps the glow strength under the lamp
- Dimmer and on/off logic (`updateVisualEffects`, `state.dim`) is unchanged.
- QA: ISOCCTV, SOFA4 before/after; the hard edges are gone. No console errors.

## Dashboard — Alerts & incidents moved into the notification bell
- The bell in the top bar only showed a toast ("No new incidents"), which contradicted the Alerts panel (4 devices with issues). The Alerts section is now a dropdown under the bell. The ids (`incident-strip`, `incident-summary`, `incident-list`, `incident-count`) are unchanged, so `renderOperationalStatus` and `openIncident` work as before.
- `notif-badge`: red count of devices that need attention (unavailable, unknown or stale = 4 in the mock data; the chips still break it down by issue). `toggleNotif`/`closeNotif` close the dropdown on an outside click or Esc. Clicking an incident row or FOCUS FIRST closes it and focuses the device. The list limit went from 3 to 12 rows.
- Removed from the right inspector, along with its "hide while a device is selected" rule. Mock HA state stays in the inspector, collapsed.
- QA: desktop 1600×1000 and mobile 414×860. Badge = 4, 4 rows, row click → "CCTV A3" selected and the dropdown closes, Esc closes it, no console errors.

## Dashboard — Day / night lighting toggle
- New moon button (`#night-toggle`) in the right-hand viewport toolbar, after PBR. Calls `setNight()`.
- **Night:**
  - Background is darker and exposure drops 1.12 → 0.95.
  - Window and door view textures are tinted dark blue.
  - The OSB roof's daylight emissive drops to ×0.12.
  - The sun becomes dim blue moonlight (0.1).
- **Lamps drive the room light** (`updateDayNightLights()`, every frame):
  - lit = average of the 3 ceiling lights' on/dim state
  - warm hemisphere light = 0.05 + 0.34·lit
  - fill = 0.02 + 0.1·lit
  - PBR environment intensity = ×(0.08 + 0.32·lit)
  - Turning the lamps off at night leaves the room dark except the string lights. No new light objects were added, so there's no extra shader or mobile cost.
- **Emissives:**
  - Lamp diffuser glow ×1.7 and light cones ×1.9 at night.
  - String-light bulbs glow warm (0xffa64d, intensity 0.85, so tone mapping doesn't wash them out to white).
  - Filaments are brighter.
- Day restores everything. Toggling PBR at night keeps night scaling (`setRealism` wrapper around `setRealismBase`).
- QA: iso and A4 views in day, night, and night with lamps off. Hemisphere 0.39 with lamps on, 0.05 off. No console errors.

## v83 — Exterior south façade (video frames 1–8)
- The existing exterior already matched: gable ends, black steel frames and posts, glass doors, deck.
- Added from the video:
  - `EXT_A3/A4_SOUTH_SIGN_PLATE`: 45×55 cm white aluminium plates with 4 screws, on the outer face (y = 0) left of each door, at z 0.95–1.5.
  - `EXT_A3/A4_ROOM_BLADE_SIGN` with `_TEXT_E/_W`: house-shaped oak blade signs on a black steel bracket at the top-left of each door (z ~1.73–1.93), lettered "A3"/"A4" on both faces (Blender text converted to mesh, PROP_Logo_Print_Dark).
- **Dashboard fix — glass seen from outside:** the window and door view planes (`gardenGlass`) are textures of the outside view for looking out from inside. From outside they showed a garden photo stuck on the glass. `updateViewGlass()` now swaps them to `WEB_GLASS_FROM_OUTSIDE` (dark, 50 % see-through, reflective) when the camera is outside the footprint and below roof height. From outside you see into the room; inside and Top view are unchanged. Night mode also picks up the view materials while the camera is outside.
- QA: EXT1, EXT4, EXT3 (outside) and EYE2 (inside) next to video frames 1 and 5. No console errors.

## Dashboard — Mobile layout: model first
- Before: on phones (≤ 860 px) the page stacked as sidebar → model → inspector, so you had to scroll past the brand block, building intro, space-layer hint, room cards, building health and scenes (~800 px) before reaching the 3D model.
- Now:
  - Flex `order` puts the topbar first, then the model (`.stage`), then the room list (`.rail`), then the inspector.
  - On mobile the rail's brand block and building intro are hidden; the stage title already says "Room A3 / A4 overview".
  - Spaces is a horizontal swipe row (scroll-snap, 148 px cards).
- "‹ Back to campus" is removed on all sizes (it only showed a "future route" toast). The i18n string is kept.
- QA: 390×844. The model and room row fit the first screen, and tapping Room A4 works (active = A4). The 1366×768 desktop layout is unchanged. No console errors.

## Dashboard — Clean-up and new panels (A–G)
- **A. Room status from data:** room cards now compute device count and issues from `mockMapping.rooms` and `mockStates` (offline = red, unknown/stale = amber). Before, the text was hard-coded.
- **B. Compact pins:** pins are now a 24 px dot. The name shows on hover, focus, or when selected, so the floor is no longer covered.
- **C. Duplicates removed:**
  - The 2D/3D buttons are gone; both did the same top view.
  - The Layers button is gone; it only showed a toast.
  - The rail brand block is gone; the topbar already has it.
  - The "Space layer" hint is gone.
  - The inspector Total load / Current row is hidden (ids kept); Building health already shows them.
- **D. Inspector tabs:** Devices | Breakers (TH: อุปกรณ์ | เบรกเกอร์), with Devices first. `setInspectorTab(t)`.
- **E. Power sparkline:** a 60-sample (2 min) buffer under Building health. It is pushed on every `renderControls()` and sampled every 2 s with ±1.5 % demo ripple. It shows the min–max range.
- **F. Temperature heatmap:**
  - What it is: a `WEB_TEMP_HEATMAP` plane at y = 0.045 with a canvas gradient A4 → transition (average) → A3, from `state.ac[k].room`.
  - How it looks: soft edges, opacity 0.62, redrawn every 1.5 s while on.
  - Controls: toolbar thermometer toggle plus a legend. On mobile the legend sits top-right, clear of the toolbar.
- **G. Loading card:** `GLTFLoader` onProgress drives a progress card (% and MB). It falls back to a 5.9 MB estimate when the length is not computable, as with brotli. It shows an error state on failure and fades out on ready. Pins stay hidden until `body.model-ready`.
- QA:
  - Desktop 1366×768 and mobile 390×844.
  - Toggling AC/TV moves the sparkline (1,710–3,060 W).
  - Heatmap at A4 24.6 ° / A3 28.4 °: blue → red.
  - Throttled load: the card shows 31 % · 1.6 MB and is removed on ready.
  - Thai labels on the tabs.
  - No console errors.

## v84 — Power cable for the A4 NW digital clock
- `POLISH_69_A4_CLOCK_PLUG`: a black copy of the power-strip wall plug, in the free left socket of `DEV_A4_OUTLET_WALL_02` (the NW smart outlet). The power strip keeps the right socket.
- `POLISH_69_A4_CLOCK_CABLE`: a 4.4 mm black cable that dips below the plug, then runs up the wall in front of the sill rail and into the clock's bottom-left corner. It stays clear of the ficus trunk. Material: `PROP_Clock_Body_Black`.
- This matches the dashboard rule that the clock goes dark when `plugA4NW` is off.
- Backup: `blender/source/__pre_clock_cable_backup.blend`.

## v85 — A4 string-light swag removed
- Removed at the user's request: `DECOR_A4_STRING_LIGHTS_SWAG_WIRE` together with `_SWAG_BULBS` and `_SWAG_FILAMENTS`. The bulbs hung on that wire (about 4 cm away), so they would have floated without it.
- The main A4 string light (`DECOR_A4_STRING_LIGHTS_WIRE/BULBS/FILAMENTS`) stays.
- Backup: `blender/source/__pre_remove_swag_backup.blend`.

## v86 — People-counting camera 2 in A4 (16 Dec)
- `DEV_A4_CAMERA_01` (+ bracket, mount, pivot, face, lens, bezel, status LED, service slot, cable collars, clamp): a copy of the A3 camera (`DEV_A3_CAMERA_01`, same make and model), turned 180° and placed in the A4 SW corner, diagonal to the A3 camera in the NE corner. It sits on the corner post above the A4 breaker, looking into the room.
- `DEV_A4_CAMERA_01_CABLE_02`: new white 6.4 mm cable (`CCTV_Mount_White`). It leaves the short drop cable, runs down the south wall just past the breaker, wraps the SW steel post at outlet height, passes in front of the wall conduit and runs along the west wall into the plug.
- `DEV_A4_CAMERA_01_POWER_PLUG`: in the left socket of the SW outlet `DEV_A4_OUTLET_WALL_01` (the right socket stays free). No clashes with the post, breaker, conduit, shelf or ivy (checked with BVH overlap).
- Backup: `blender/source/__pre_a4_camera_backup.blend`.
