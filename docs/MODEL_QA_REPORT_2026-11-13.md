# Model QA Report — 13 November 2026

**QA ID:** `model-qa-2026-11-13-read-only`  
**Scope:** Inventory, hierarchy, transform, floor-clearance, identity, and export-node QA for the measured A3, A3–A4 transition, and A4 interiors.  
**Mode:** Read-only inspection; no builder, source save, GLB export, import, geometry edit, transform edit, deletion, or quarantine action was run in this QA pass.

> This report records the current source scene and active measured GLBs. It is not a survey, collision certification, coordinate-contract confirmation, target-device test, or Home Assistant integration approval.

## 1. Inputs and integrity

| Input | SHA-256 / status |
|---|---|
| `blender/source/iv_a3_a4_measured_interior_furniture_blockout_v1.blend` | `e32cedc5afb7d285c70274a313832e21d42375047feb8a4436863ffbacb137b5` |
| `blender/exports/A3_interior_measured.glb` | `f4b334e2647f9d20c2d46e2df47fce783bbe794efa8930c910277ec0a4fadfc5` |
| `blender/exports/A3_A4_transition_interior_measured.glb` | `e7b7b38a66b0dc4f189157673ac836fce1c70d31297a1c669be12101623822bf` |
| `blender/exports/A4_interior_measured.glb` | `85a6152b0b11ba160c5e57315c0b58a97003cbdb9f02924a1873796d8108a932` |
| `reference_buildings/A3.glb` (reference-only) | `c2ebb1920ebc6cd364238f621cfc89996b7e42b4ac1b38fda693dc123466ce42` |
| `reference_buildings/A4.glb` (reference-only) | `72d1260e4121ec01b0602633ce7ae8038e3078403eee76e4f9e328f550dbeab1` |

The Blender session reported the source as saved and clean at the time of inspection. Hashes were captured without opening, saving, or rewriting any project asset. The reference-building files were hash-checked only.

## 2. Method and limits

- Blender 5.2.3 LTS scene inspection used world matrices and world-space mesh bounds in metric units (`scale_length = 1.0`).
- The source scene contains **879 meshes**, 4 font objects, 7 empties, and 1 camera. Its primary content roots are `ROOM_A3_INTERIOR_ROOT` (285 objects), `ROOM_A3_A4_TRANSITION_ROOT` (200), and `ROOM_A4_INTERIOR_ROOT` (326).
- The three GLB containers were parsed without Blender: GLB v2 structure, node names, mesh/primitive counts, and glTF `extras` metadata were inspected.
- AABB overlap/contact is only a screening signal. It does not prove a real collision, clearance, mounting error, or field position without mesh-level review and site confirmation.
- This pass verifies model-state evidence only. It does **not** establish global origin, heading, platform placement, installation heights, electrical circuits, or Home Assistant entities.

## 3. Active export inventory

| Export | Nodes | Meshes / primitives | Named device/electrical nodes | Duplicate node names | `extras` identity metadata |
|---|---:|---:|---:|---:|---|
| A3 | 125 | 124 / 124 | 52 | 0 | None |
| A3–A4 transition | 31 | 30 / 30 | 12 | 0 | None |
| A4 | 118 | 117 / 117 | 43 | 0 | None |
| **Total** | **274** | **271 / 271** | **107** | **0** | — |

All active GLBs are valid GLB v2 containers. Device nodes are present and uniquely named within each export, including both panels, their six slot/levers, switches, outlets, lights, camera (A3), and TV (transition).

The exports carry **no glTF node `extras` values** for `object_id` or `room_id`. Node names are therefore the current export-level selection identity. This is sufficient for name-based lookup only if consumers preserve exact node names; semantic metadata cannot currently be read directly from a GLB node.

## 4. Source-scene identity and hierarchy

Excluding the pre-existing QA quarantine collection, the source has **17 canonical device/electrical parent objects** under the three expected room roots. All 17 have a non-empty `object_id` and `room_id`; no duplicate canonical `object_id` was found.

| Area | Canonical parent objects | Result |
|---|---:|---|
| A3 | 7 | AC, camera, ceiling light, 2 outlets, switch, visual-only panel are under `ROOM_A3_INTERIOR_ROOT` |
| Transition | 4 | Ceiling light, 2 outlets, TV are under `ROOM_A3_A4_TRANSITION_ROOT` |
| A4 | 6 | AC, ceiling light, 2 outlets, switch, visual-only panel are under `ROOM_A4_INTERIOR_ROOT` |

The inspected device parents have unit scale. Expected subparts are appropriately parented to their corresponding device/panel where applicable—for example switch rockers, outlet sockets, light diffusers, camera face/lens/pivot, and panel slots/levers.

### Confirmed protected/manual objects — observed, not modified

| Object | Root / parent | World location (m) | World Z bounds (m) | Result |
|---|---|---:|---:|---|
| `DEV_A3_SWITCH_WALL_01` | `ROOM_A3_INTERIOR_ROOT` | (6.7600, 3.0103, 1.2200) | 1.1850–1.2550 | Observed only; no write was made |
| `DEV_A3_CAMERA_01` | `ROOM_A3_INTERIOR_ROOT` | (6.6500, 3.2800, 2.0700) | 1.9949–2.1451 | Observed only; no write was made |
| `DEV_TRANSITION_TV_01` | `ROOM_A3_A4_TRANSITION_ROOT` | (3.4000, 3.2173, 0.8475) | 0.6375–1.0575 | Observed only; no write was made |
| `DEV_A4_SWITCH_WALL_01` | `ROOM_A4_INTERIOR_ROOT` | (0.5200, 0.0450, 1.5000) | 1.4650–1.5350 | Has `manual_placement`, `do_not_modify`, and location/rotation/scale transform-lock metadata; observed only |

Because the QA pass performed no mutation or save/export operation, these transforms were not changed by this work. This is an audit result, not evidence that their field placement is confirmed.

## 5. Floor-clearance and quarantine observations

The active device/electrical parents inspected have positive lower Z bounds. Expected contact with architectural surfaces is present: wall-mounted outlets/switches/panels occupy shallow wall-adjacent bounds, ceiling lights occupy the ceiling zone, and the TV base/stand touches Z=0. These are not classified as unintended collisions by this screening pass.

### Pre-existing quarantine content

The current source already contains `QA_QUARANTINE_2026_11_13`; it was not changed in this pass.

| Candidate | Count | Current evidence | Disposition |
|---|---:|---|---|
| `FURN_*_CAMP_CHAIR_*_LEG_*` | 24 | Unparented; world location (0,0,0); Z bounds -0.1763–0.1763 m; tagged `qa_status: quarantined` with reason “orphan steel-frame chair leg entirely below floor” | Preserve in quarantine; do not restore/delete until a controlled furniture-repair review |
| `DEV_A4_SWITCH_WALL_01.001` / `.002` and rocker children | 4 objects | In quarantine, at world origin, with `qa_status: quarantined`; reason identifies legacy A3-metadata switch copies at wrong location | Preserve in quarantine; do not export or use for mapping |
| `ROOM_A3_INTERIOR_ROOT.003` | 1 empty / 3-object root subtree | Root of one quarantined switch copy; no active device should use this root | Keep excluded from active export/mapping scope until a controlled cleanup |

The source has no mesh whose **entire** world-space bounds are below Z=0. The 24 quarantined legs cross below Z=0 and are not counted as active content. `ARCH_FLOOR_A3_A4` spans Z=-0.08–0.00 m, which is consistent with floor thickness and is not a defect by itself.

## 6. Export and mapping findings

### F-01 — Transition light mapping ID mismatch (resolved in draft mapping; high confidence)

- **Finding:** the previous mapping token `DEV_A3_A4_LIGHT_TRANSITION_01` did not match the measured source/active transition GLB node `DEV_A3_A4_TRANSITION_LIGHT_CEILING_01`.
- **Review outcome:** the draft mapping now uses `DEV_A3_A4_TRANSITION_LIGHT_CEILING_01` for both `objectId` and `nodeName`, with canonical `roomId: A3_A4_TRANSITION`, as defined in `docs/ASSET_IDENTITY_COORDINATE_CONTRACT.md`.
- **Scope:** resolved at mapping/documentation level only. No Blender object was renamed, no GLB was re-exported, and the transition GLB hash remains unchanged.
- **Remaining gate:** platform acceptance of the naming/room token and coordinate contract is still pending. Entity and circuit fields remain null; no live control was enabled.

### F-02 — Export identity is name-only (high confidence)

- Active source parent objects carry `object_id` and `room_id`, but the parsed active GLB nodes have no `extras` metadata.
- **Impact:** downstream selection can resolve stable node names, but cannot independently validate room/role/ID from GLB metadata.
- **Safe next action:** define the platform’s identity contract before adding GLB `extras`, sidecar manifest data, or consolidation. Preserve separately selectable device nodes and current protected transforms.

### F-03 — Source quarantine should remain outside active scope (high confidence)

- The invalid chair-leg and legacy-switch-copy objects are already reversibly quarantined and retain QA reasons.
- **Impact:** a future export or selector that indiscriminately traverses the scene could accidentally include them.
- **Safe next action:** during the next controlled export, verify the export allowlist excludes `QA_QUARANTINE_2026_11_13`; do not delete the preserved evidence without approval.

### F-04 — v2 active-scene overlap screening (screening only)

A focused AABB screen was run against the current v2 source after the scoped GLB export. It considered 30 canonical top-level device/electrical bodies under the three active room roots and excluded the quarantine collection.

- **No active mesh is entirely below the floor.** Five active meshes cross the floor boundary: the intentional floor thickness, one mirror base, and three round-table detail legs. These are not classified as device defects by this screen.
- **Expected mounting contacts:** six significant intersections were architectural wall/jamb/floor contacts and are treated as expected embedded or wall-mounted relationships.
- **Review candidates:** the A3 camera assembly produced seven paired AABB signals among the camera body, bracket, mount, cable, and pivot. These are parts of the same camera assembly and require visual/mesh-level review; they are not automatically unintended collisions.
- **No device was moved or modified by this screen.** AABB intersection is only a screening signal and cannot prove a collision or clearance failure.

**Disposition:** geometry overlap QA is partially complete. Expected architectural contacts are recorded; camera assembly signals remain an observation item for a later close visual review. No broad automatic collision correction is authorized.

## 7. Status of panel behavior and external mapping

`config/device-mapping.example.json` remains `placeholder-unverified`. Both panel entries remain `capabilities: ["select", "visual-only"]` with null `entityId` and `circuit` values. This QA does not validate or authorize Home Assistant IDs, circuit assignment, credentials, control behavior, or breaker operation. Breaker levers remain visual-only.

## 8. Source-integrity provenance gate

A later read-only integrity check found that the live source no longer matches the SHA-256 captured at the start of this QA report. The current and backup files were not restored, overwritten, opened-and-saved, or exported during this review.

| Evidence | Identity / observation |
|---|---|
| QA-captured source SHA-256 | `e32cedc5afb7d285c70274a313832e21d42375047feb8a4436863ffbacb137b5` |
| Current working `.blend` | SHA-256 `3b90c5e40fd714e5682835e7c02ecd07ece358fdeb7b485f2d030600afb1f3af`; 763,920 bytes; modified `2026-11-13T07:34:06.1487610Z` |
| `.blend1` backup | SHA-256 `7d23057e8d5b84db8c7ee234a263c2cb68688fe768c8d969cb0f8b7d96febe9a`; 676,451 bytes; modified `2026-11-13T05:09:47.4276555Z` |
| Git HEAD | `1a3692231904f4f86fe4010494e8c5d188e7a0bf` |
| Git-tracked source blob | `7f838e2039783033170f459ac6bd94271050a038` (Git object ID, not SHA-256) |
| Live Blender session | Source path loaded; `is_saved: true`, `is_dirty: true`; protected objects and quarantine still present in the read-only snapshot |

The current `.blend` and `.blend1` are byte-different. The current working source also differs from the Git/index version. These facts do **not** identify which Blender datablocks changed, whether the differences are geometry, transforms, materials, metadata, Blender serialization, or who/what caused them. The Git object ID uses a different identity scheme and must not be compared directly to the SHA-256 values.

Treat the current `.blend` as a user-edited source candidate and `.blend1` as preserved backup evidence. Do not restore either from Git or from each other. Active GLBs are previously exported derivatives; this report does not prove they were exported from the current working-source bytes. The provenance review is therefore complete only at byte/metadata level; semantic provenance remains unresolved and requires the source owner’s clarification.

## 9. Field and platform blockers

The following must be supplied or approved before a placement/export/integration gate can pass:

1. Surveyed room coordinates, reference origin, axes, heading, and unit/placement contract for the consuming platform.
2. Confirmed device installation locations, heights, model identifiers, and electrical schedule/circuit information.
3. Platform budget and policy for hierarchy, per-node selection, material/texture handling, and GLB metadata or sidecar identity.
4. Authorized Home Assistant entity inventory and a security-reviewed backend design; browser code must not contain credentials or live breaker control.
5. Target-device and production-network performance acceptance criteria.
6. Close-up visual review of panel, switch, and outlet geometry/materials is complete for the current v2 visual-detail pass; any future refinement remains separately authorized.

## 10. Recommended sequence

1. Resolve source provenance with a read-only review; preserve the working `.blend` and `.blend1` without restore/save/overwrite. The byte-level evidence above cannot establish semantic scene changes.
2. Obtain written platform answers for the identity, placement, coordinate, import, and picking questions listed in `docs/ASSET_IDENTITY_COORDINATE_CONTRACT.md`.
3. Only after source provenance is clarified, platform contract is approved, and a separate authorization is given, plan a controlled export validation that explicitly excludes the quarantine collection and checks protected transforms before/after.
4. Produce the required close-up reviews against confirmed references and dimensions, then schedule the non-destructive breaker/switch/outlet geometry-material pass as a separate authorized task.
5. Repeat QA and the existing GLB performance baseline after any future approved export; do not infer target-device acceptance from the current development baseline.
