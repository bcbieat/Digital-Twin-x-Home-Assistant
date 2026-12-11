# Device mapping: dashboard keys, GLB nodes and Home Assistant

**Status:** current for dashboard `app/room_3d_preview_v2.html` and model v84 (11 Dec 2026). Home Assistant `entityId` values are still empty: they need the entity inventory from the HA admin.

Machine-readable copy: `config/device-mapping.dashboard.json`.

## Coordinates

- Blender world metres, Z up, +Y = north. Origin at the A4 south-west outer corner; rooms run west to east: A4 (x 0–2.4), transition (x 2.4–4.4), A3 (x 4.4–6.8), depth y 0–3.56.
- The web scene uses three.js axes: `(x, z, -y)`.

## Devices

| Dashboard key | HA domain (proposed) | Room | GLB node | Where | Breaker circuit |
|---|---|---|---|---|---|
| `lightA3` | `light` | A3 | `DEV_A3_LIGHT_CEILING_01` | Ceiling light A3 (5.6, 1.78, 2.38 m) | `lightA3` |
| `lightMiddle` | `light` | A3_A4_TRANSITION | `DEV_A3_A4_TRANSITION_LIGHT_CEILING_01` | Ceiling light, transition (3.4, 1.78, 1.86 m) | `lightA4` |
| `lightA4` | `light` | A4 | `DEV_A4_LIGHT_CEILING_01` | Ceiling light A4 (1.2, 1.78, 2.38 m) | `lightA4` |
| `acA3` | `climate` | A3 | `DEV_A3_AC_WALL_01` | Wall AC A3 (5.6, 0.18, 2.44 m) | `acA3` |
| `acA4` | `climate` | A4 | `DEV_A4_AC_WALL_01` | Wall AC A4 (1.2, 0.18, 2.43 m) | `acA4` |
| `plugA3SE` | `switch` | A3 | `DEV_A3_OUTLET_WALL_01` | Smart outlet A3 east wall, south end (6.75, 0.63, 0.46 m) | `plugA3` |
| `plugA3NE` | `switch` | A3 | `DEV_A3_OUTLET_WALL_02` | Smart outlet A3 east wall, north end (6.77, 2.93, 0.46 m) | `plugA3` |
| `plugA3TransitionSouth` | `switch` | A3_A4_TRANSITION | `DEV_A3_A4_TRANSITION_OUTLET_WALL_01` | Smart outlet transition south wall (A3 side) (4.63, 0.09, 0.38 m) | `plugA3` |
| `plugA4TransitionNorth` | `switch` | A3_A4_TRANSITION | `DEV_A3_A4_TRANSITION_OUTLET_WALL_02` | Smart outlet transition north wall (A4 side) (2.55, 3.47, 0.35 m) | `plugA4` |
| `plugA4SW` | `switch` | A4 | `DEV_A4_OUTLET_WALL_01` | Smart outlet A4 west wall, south end (0.05, 0.63, 0.46 m) | `plugA4` |
| `plugA4NW` | `switch` | A4 | `DEV_A4_OUTLET_WALL_02` | Smart outlet A4 west wall, north end (0.05, 2.93, 0.46 m) | `plugA4` |
| `tv` | `media_player` | A3_A4_TRANSITION | `DEV_TRANSITION_TV_01` | Google TV on stand, transition (3.15, 3.22, 0.85 m) · plugged into `plugA4TransitionNorth` | `plugA4` |
| `cctv` | `camera` | A3 | `DEV_A3_CAMERA_01` | CCTV camera A3 NE corner (6.66, 3.3, 1.99 m) · plugged into `plugA3NE` | `plugA3` |

## Plugged loads

Two devices draw power through a smart outlet. The dashboard treats them as loads of that outlet (`pluggedInto` in the JSON):

| Load | Outlet | Behaviour in the dashboard |
|---|---|---|
| `tv` | `plugA4TransitionNorth` | Turning the outlet off turns the TV off. The TV can't be turned on while the outlet is off. |
| `cctv` | `plugA3NE` | Same rule for the CCTV camera. |

A device is shown as **on** only when its own state is on, its room main and breaker circuit are on, and (for plugged loads) its outlet is on. Turning an outlet off only dims the outlet's status LED; the outlet body keeps its normal colour.

The other outlets (`plugA3SE`, `plugA3TransitionSouth`, `plugA4SW`, `plugA4NW`) have nothing modelled plugged into them except the A4 NW power strip (laptop chargers, decorative only).

## Breakers (visual only)

| Dashboard key | Room | GLB node prefix | Circuits | Control |
|---|---|---|---|---|
| `breaker_A3` | A3 | `WIP_HERO_A3__REBUILD__BREAKER*` | `lightA3`, `acA3`, `plugA3` | visual only, never wired to live control |
| `breaker_A4` | A4 | `WIP_HERO_A4__REBUILD__BREAKER*` | `lightA4`, `acA4`, `plugA4` | visual only, never wired to live control |

## Dashboard state shape (mock)

```json
{
 "mains":    {"A3": true, "A4": true},
 "breakers": {"lightA3": true, "lightA4": true, "acA3": true, "acA4": true, "plugA3": true, "plugA4": true},
 "devices":  {"lightA3": true, "...": true},
 "dim":      {"lightA3": 100, "lightMiddle": 100, "lightA4": 100},
 "ac":       {"acA3": {"set": 24, "mode": "cool", "fan": "auto", "room": 28.5}}
}
```

A Home Assistant adapter only has to fill these keys from entity states (read-only). Schemas for the mock state, activity and history feeds are in `config/*.schema.json` (see `docs/MOCK_INTEGRATION_SCHEMA.md`).

## Notes for the integration team

- Node names are stable identifiers; do not rename `DEV_*` objects in Blender without updating this table.
- Decorative objects were merged at load for performance; `DEV_*`, `ELEC_*` and breaker parts are never merged, so picking by name keeps working.
- 11 Dec 2026 fix: the TV was assigned to breaker circuit `plugA3`, but it is plugged into the transition north outlet on circuit `plugA4`. Code (`circuitOf`), JSON and this table now say `plugA4`.
- 9 Dec 2026 fixes: outlet keys previously matched any child name containing `_01` and the NE/NW/North labels were swapped with SE/SW/South; CCTV cable parts were grouped under `tv`. Keys now follow the table above.

- Passive load (no HA entity): the A4 digital clock (`POLISH_66_A4_DIGITAL_CLOCK_*`) is plugged into `plugA4NW`. When that outlet, the `plugA4` breaker or the A4 main is off, the dashboard blanks the clock screen and LEDs (`passiveLoads` in `room_3d_preview_v2.html`).
