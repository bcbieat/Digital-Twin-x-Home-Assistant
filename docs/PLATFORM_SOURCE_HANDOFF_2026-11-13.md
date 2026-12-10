# Platform and Source Handoff — 13 November 2026

**Status:** Awaiting written responses  
**Purpose:** Collect the minimum source-provenance, platform-placement, selection, export, and authorized mapping decisions required before controlled export or model-detail work.

This handoff does not request a Blender save, source restore, GLB export, Home Assistant credential, or live hardware operation.

## 1. Current verified state

- Canonical transition-light node: `DEV_A3_A4_TRANSITION_LIGHT_CEILING_01`
- Canonical transition room token: `A3_A4_TRANSITION`
- Draft mapping status: `placeholder-unverified`
- Home Assistant entity and circuit values: null/unverified
- Breaker semantics: selectable and visual-only
- Active GLBs currently use exact node names as practical selection identity; they contain no `object_id` or `room_id` node `extras`.
- Builder-local datum: metres; Blender X east/west, Y north/south, Z up; origin at A4 south-west finished-floor corner.
- Builder-local datum is not an approved platform anchor.
- Geometry/material work, close-up rendering, controlled export, and runtime mapping are blocked pending the responses below.

## 2. Source-owner response

Please answer without restoring, overwriting, or resaving either Blender file.

| Question | Response |
|---|---|
| Which source file/revision is authoritative for future work? | `PENDING SOURCE OWNER CONFIRMATION` |
| Is the current working `.blend` the intended user-edited source? | `PENDING SOURCE OWNER CONFIRMATION` |
| What semantic edits were made after the QA-captured source, if known? | `PENDING SOURCE OWNER CONFIRMATION` |
| Should `.blend1` remain backup evidence only? | `PENDING SOURCE OWNER CONFIRMATION` |
| Are TV, A3 switch, A3 camera, A4 manual switch, and other user placements protected? | `PENDING SOURCE OWNER CONFIRMATION` |
| Should `QA_QUARANTINE_2026_11_13` remain preserved and excluded from export? | `PENDING SOURCE OWNER CONFIRMATION` |
| Who approves the source revision used by the next export-validation task? | `PENDING SOURCE OWNER CONFIRMATION` |

### Source evidence

| Evidence | Recorded identity |
|---|---|
| QA-captured source SHA-256 | `e32cedc5afb7d285c70274a313832e21d42375047feb8a4436863ffbacb137b5` |
| Current working `.blend` | `3b90c5e40fd714e5682835e7c02ecd07ece358fdeb7b485f2d030600afb1f3af`, 763,920 bytes |
| `.blend1` backup | `7d23057e8d5b84db8c7ee234a263c2cb68688fe768c8d969cb0f8b7d96febe9a`, 676,451 bytes |
| Git HEAD | `1a3692231904f4f86fe4010494e8c5d188e7a0bf` |
| Git source blob ID | `7f838e2039783033170f459ac6bd94271050a038` — Git object ID, not SHA-256 |

The files are byte-different. That fact does not identify Blender semantic changes or their author.

## 3. Platform-owner response

Please answer each item in writing. Do not infer responses from GLB bounds, browser loading, `export_yup=True`, or the builder-local origin.

### Coordinate and placement

| # | Question | Response |
|---:|---|---|
| 1 | What is the platform world origin and overlay anchor? | `PENDING PLATFORM CONFIRMATION` |
| 2 | What axis directions and handedness are required? | `PENDING PLATFORM CONFIRMATION` |
| 3 | Is the target frame ENU, RTC, building-local, or another convention? | `PENDING PLATFORM CONFIRMATION` |
| 4 | What heading and rotation convention is required? | `PENDING PLATFORM CONFIRMATION` |
| 5 | Are A3 and A4 placed in one shared frame or separate local frames? | `PENDING PLATFORM CONFIRMATION` |
| 6 | How does the platform interpret model units? | `PENDING PLATFORM CONFIRMATION` |
| 7 | Does the import pipeline apply glTF Y-up conversion? | `PENDING PLATFORM CONFIRMATION` |
| 8 | Should assets retain local root transforms or receive a platform-provided transform? | `PENDING PLATFORM CONFIRMATION` |

### Identity, hierarchy, and picking

| # | Question | Response |
|---:|---|---|
| 9 | Are exact GLB node names authoritative and case-sensitive? | `PENDING PLATFORM CONFIRMATION` |
| 10 | Does the pipeline preserve custom properties as glTF node `extras`? | `PENDING PLATFORM CONFIRMATION` |
| 11 | Is a sidecar identity manifest required? If so, what schema/version? | `PENDING PLATFORM CONFIRMATION` |
| 12 | Must A3, transition, and A4 roots remain separate? | `PENDING PLATFORM CONFIRMATION` |
| 13 | Must every canonical device parent remain independently selectable? | `PENDING PLATFORM CONFIRMATION` |
| 14 | When a child mesh is clicked, which node/ancestor should be returned? | `PENDING PLATFORM CONFIRMATION` |
| 15 | Does optimization, batching, or instancing preserve node names and selection? | `PENDING PLATFORM CONFIRMATION` |
| 16 | Are quarantined, hidden, or detached nodes ignored by import and picking? | `PENDING PLATFORM CONFIRMATION` |

### Export and acceptance

| # | Question | Response |
|---:|---|---|
| 17 | Are separate A3, transition, and A4 GLBs required? | `PENDING PLATFORM CONFIRMATION` |
| 18 | Which export settings and root-transform policy are mandatory? | `PENDING PLATFORM CONFIRMATION` |
| 19 | What limits apply to file size, primitives/draw calls, triangles, materials, and textures? | `PENDING PLATFORM CONFIRMATION` |
| 20 | What test scene/tool constitutes acceptance, who approves it, and which source/export hash pair is approved? | `PENDING PLATFORM CONFIRMATION` |

## 4. Home Assistant administrator response

Do not paste tokens, passwords, secrets, or authorization headers into this file or Git.

| Question | Response |
|---|---|
| Who is authorized to provide the A3/A4 entity inventory? | `PENDING HOME ASSISTANT ADMIN CONFIRMATION` |
| Which entities are approved for read-only state display? | `PENDING HOME ASSISTANT ADMIN CONFIRMATION` |
| Which devices, if any, are approved for control through a reviewed backend? | `PENDING HOME ASSISTANT ADMIN CONFIRMATION` |
| What backend/security boundary will keep credentials out of browser code? | `PENDING HOME ASSISTANT ADMIN CONFIRMATION` |
| Is any breaker hardware remotely controllable and professionally approved? | `NO AUTHORIZATION RECORDED — KEEP VISUAL-ONLY` |

## 5. Approval gate

A controlled-export plan may be prepared only after:

1. The source owner identifies the authoritative source revision and confirms protected/manual objects.
2. The platform owner answers all placement, identity, picking, export, budget, and acceptance questions.
3. An approved source/export hash pair and acceptance environment are named.
4. The export-validation plan uses an explicit allowlist and excludes reference and quarantine content.
5. Home Assistant mapping remains separate unless an authorized inventory and secure backend design are supplied.

Until then, do not save/restore Blender, run builders, export GLBs, refine geometry/materials, activate mapping, or claim platform readiness.

## 6. Supporting evidence

- [`ASSET_IDENTITY_COORDINATE_CONTRACT.md`](ASSET_IDENTITY_COORDINATE_CONTRACT.md)
- [`MODEL_QA_REPORT_2026-11-13.md`](MODEL_QA_REPORT_2026-11-13.md)
- [`BLENDER_WORKFLOW.md`](BLENDER_WORKFLOW.md)
- [`INTERIOR_ASSET_PLAN.md`](INTERIOR_ASSET_PLAN.md)
- [`PERFORMANCE_BASELINE.md`](PERFORMANCE_BASELINE.md)
- `config/device-mapping.example.json`
