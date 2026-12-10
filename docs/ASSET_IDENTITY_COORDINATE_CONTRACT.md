# Asset Identity and Coordinate Contract

**Status:** Draft repository contract; platform placement approval and source semantic provenance are pending  
**Date:** 13 November 2026  
**Applies to:** measured A3, A3–A4 transition, and A4 interior overlays

This document separates the coordinate frame used to author the measured assets from the coordinate/placement contract required by the consuming 3D platform. The former is evidenced by the current source and builder; the latter is not yet approved.

## 1. Stable identity

### 1.1 Canonical identifiers

The exact stable identifier is the Blender parent object name and its `object_id` value. For the current draft mapping, the same exact string must be used for `objectId` and `nodeName`.

Examples:

```text
DEV_A3_LIGHT_CEILING_01
DEV_A3_A4_TRANSITION_LIGHT_CEILING_01
DEV_A4_LIGHT_CEILING_01
ELEC_A3_PANEL_01
ELEC_A4_PANEL_01
```

The transition light's evidenced canonical identity is:

```text
objectId = DEV_A3_A4_TRANSITION_LIGHT_CEILING_01
nodeName = DEV_A3_A4_TRANSITION_LIGHT_CEILING_01
roomId   = A3_A4_TRANSITION
```

This matches the current measured Blender source and active transition GLB. The previous mapping token `DEV_A3_A4_LIGHT_TRANSITION_01` was stale and has been removed from the draft mapping; no model was renamed or re-exported for this correction.

### 1.2 Room tokens

Machine-readable room tokens are:

```text
A3
A4
A3_A4_TRANSITION
```

Human-readable labels such as “A3–A4 transition” may be used in UI text, but must not replace the machine token. File names may contain `A3_A4_transition`; file naming and `roomId` are separate contracts.

### 1.3 Hierarchy and selection

- Room roots remain `ROOM_A3_INTERIOR_ROOT`, `ROOM_A4_INTERIOR_ROOT`, and `ROOM_A3_A4_TRANSITION_ROOT`.
- Each canonical device parent remains separately selectable.
- Device subparts remain children of their device parent where the current model defines that relationship.
- Breaker slots and levers remain separate visual components; this does not authorize electrical control.
- Identifier strings must be unique within an exported GLB and stable across controlled revisions.
- The `QA_QUARANTINE_2026_11_13` collection is not active identity or export content.

### 1.4 Export metadata boundary

The current measured GLBs preserve node names but contain no glTF node `extras` values for `object_id` or `room_id`. Exact node name is therefore the current draft runtime selection identity. Source Blender custom properties must not be assumed to survive GLB export.

Adding GLB `extras`, a sidecar manifest, or another identity extension requires a separate platform decision. If added later, exact node-name compatibility should be retained during migration.

## 2. Builder-local coordinate datum

The measured source and builder currently document this local authoring frame:

- Units: metric, metres; intended scale is 1 Blender unit = 1 metre.
- Blender X: east/west.
- Blender Y: north/south.
- Blender Z: up.
- Local origin: south-west corner of A4 on the finished floor.
- Authoring order along X: A4, transition, A3 (west to east).
- Active measured exports are emitted from separate room roots.
- Measured exporter settings currently include `export_yup=True` and `export_apply=False`.

These statements describe the asset authoring datum and current exporter behavior. `export_yup=True` is not proof that the platform placement is aligned.

## 3. Consuming-platform boundary

The following remain pending confirmation from the platform team:

- consuming-platform origin and anchor;
- heading and rotation convention;
- ENU/RTC or other geographic placement transform;
- whether A3 and A4 use separate building-local frames or one shared aligned frame;
- target interpretation of units and glTF axis conversion;
- import, child-overlay, and picking behavior;
- whether names, GLB `extras`, or a sidecar manifest are authoritative.

Do not infer any of these values from GLB bounds, the measured scene's local origin, or a successful browser load. The measured scene is a shared authoring frame with independently exported room roots; that fact alone does not approve a shared platform frame.

## 4. Platform handoff checklist

Every item below is **PENDING PLATFORM CONFIRMATION** until the platform team answers it in writing:

### Coordinate and placement

1. **PENDING PLATFORM CONFIRMATION:** What is the consuming platform's world origin and asset anchor?
2. **PENDING PLATFORM CONFIRMATION:** What are the exact axis directions and handedness?
3. **PENDING PLATFORM CONFIRMATION:** Is the target frame ENU, RTC, building-local, or another convention?
4. **PENDING PLATFORM CONFIRMATION:** What heading and rotation convention is expected?
5. **PENDING PLATFORM CONFIRMATION:** Are A3 and A4 placed in one shared frame or separate building-local frames?
6. **PENDING PLATFORM CONFIRMATION:** Are units interpreted as metres, centimetres, or another scale?
7. **PENDING PLATFORM CONFIRMATION:** Does the platform perform its own glTF Y-up conversion?
8. **PENDING PLATFORM CONFIRMATION:** Should the asset root remain untransformed, or should a platform-provided root transform be applied?

### Identity, hierarchy, and picking

9. **PENDING PLATFORM CONFIRMATION:** Is exact GLB node name authoritative for selection, and are names case-sensitive?
10. **PENDING PLATFORM CONFIRMATION:** Are Blender custom properties expected to survive as glTF `extras`?
11. **PENDING PLATFORM CONFIRMATION:** Is a sidecar manifest required, and what schema/version rules apply?
12. **PENDING PLATFORM CONFIRMATION:** Must room roots remain separate and must each device parent remain independently selectable?
13. **PENDING PLATFORM CONFIRMATION:** Are child meshes selectable, and which canonical parent/pivot should picking return?
14. **PENDING PLATFORM CONFIRMATION:** Does the platform preserve node names through optimization, batching, or instancing?
15. **PENDING PLATFORM CONFIRMATION:** Are hidden, quarantined, or detached nodes ignored by the platform?

### Export and acceptance

16. **PENDING PLATFORM CONFIRMATION:** Are separate A3, transition, and A4 GLBs required?
17. **PENDING PLATFORM CONFIRMATION:** What export settings are mandatory, including axis conversion and applied transforms?
18. **PENDING PLATFORM CONFIRMATION:** What geometry, material, texture, and draw-call limits apply?
19. **PENDING PLATFORM CONFIRMATION:** What validation scene/tool constitutes acceptance, and who approves root-transform or identity-schema changes?
20. **PENDING PLATFORM CONFIRMATION:** Which source/export file and hash pair is the approved baseline?

## 5. Controlled export gate

Before a controlled export or geometry/material pass is accepted:

1. Confirm the platform identity and placement contract in writing.
2. Validate exact canonical node names and room tokens against the source and exported GLBs.
3. Preserve protected/manual transforms, including the TV, A3 switch, A3 camera, A4 manual switch, and other locked placements.
4. Explicitly exclude `QA_QUARANTINE_2026_11_13` and any detached legacy objects from the export allowlist.
5. Keep reference building files immutable.
6. Confirm separate selectable device parents and meaningful child pivots.
7. Record source/export hashes and compare protected transforms before and after the pass.
8. Keep Home Assistant entity IDs, circuits, credentials, and live breaker behavior outside this visual asset contract.

## 5. Current safety status

`config/device-mapping.example.json` remains `placeholder-unverified`. Entity IDs and circuit values remain null. Breaker panels remain selectable visual-only assets. This contract does not authorize Home Assistant integration, live control, or a coordinate change in Blender.

The measured builder is authoritative for the current active measured exports. The legacy builder under `blender/scripts/build_interior_assets.py` is not authoritative for those exports and must not be used to regenerate them without a separate review.
