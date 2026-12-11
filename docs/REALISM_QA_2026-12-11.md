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
