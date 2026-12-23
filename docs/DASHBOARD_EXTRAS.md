# Dashboard extras (14 Dec 2026)

Ideas taken from the Homely Nest demo (a 3D Home Assistant dashboard built with three.js) and adapted to Room A3 / A4.
Everything below is **UI only on demo data**. Nothing here talks to Home Assistant; the team that owns the HA connection can wire it later (see "Ideas for Home Assistant" at the end).

## Files

| File | What it is |
|---|---|
| `app/room_3d_extras.js` | All new features. Loaded after the main script in `room_3d_preview_v2.html`. It reuses the main page's globals (`state`, `active`, `applyVisuals`, `setNight`, `setHeatmap`, `camera`, `controls`, `cameraTween`, `SPACE_BOUNDS`, …) and wraps a few functions (`renderControls`, `renderEquipmentPins`, `setNight`, `setHeatmap`, `applyLanguage`). |
| `app/room_3d_extras.css` | Styles for the new parts, including the mobile layout (≤ 860 px). |

To switch everything off, remove the two lines that load these files from `room_3d_preview_v2.html`.
`window.VillageExtras` exposes the modules for testing. `?nowelcome` skips the welcome screen.

## Features

| # | Feature | Where | Notes |
|---|---|---|---|
| 1 | **Replay the day** | Toolbar ⟲ | Timeline 00–24 with lanes for lights, AC and TV, event dots, a building log, play/pause, and ‹ › for the last 7 days. The model, lights, night lighting and room temperatures follow the time. "Back to now" restores the live state. Today cannot go past the current time. While replaying, the quick actions are blocked. |
| 2 | **Quick action bar** | Bottom of the model | Shows "N devices on" (lights · AC), plus Leaving check, All off, Lights on/off and AC on/off. **All off** keeps CCTV and its outlet (A3 NE) on. **Leaving check** lists what is still on, with a checkbox for each. |
| 3 | **Energy & cost** | Toolbar ⚡ or click Building health | **Today tab:** kWh so far, cost at ฿4.18/kWh, live kW, the same weekday last week, hourly bars against a dashed line for last week, a split by system (AC A3/A4, lights, outlets, TV, CCTV) and by room, and an energy tip. **7 days tab:** daily bars (weekends shown grey), the 7-day total, the daily average and a month estimate. |
| 4 | **Room tags** | On the floor at the front of each room | Name, temperature and humidity. They turn orange at ≥ 27.5 °C and blue at ≤ 25 °C. Click a tag to zoom into the room. Hidden when zoomed out so far that they would overlap. |
| 5 | **Icon filter** | Chips under the title | All · Lights · Devices (AC, TV, breakers) · Sensors (CCTV + room tags). |
| 6 | **Welcome / help** | First visit, then the ? button in the top bar | Explains the demo, has 10 "Try it" buttons (unplug the clock, turn off AC A3, CCTV view, zoom into A4, heatmap, replay, energy, night, ask, leaving check) and a controls table for mouse, touch and keyboard. |
| 7 | **Weather + clock** | Top bar | Demo outdoor temperature from a daily curve, a sun/cloud/moon icon, and the live clock and date. Clicking it opens the display settings. **Day/night has 3 modes:** Auto (follows the real clock, night 18:00–06:00), Day or Night. Pressing the moon button switches Auto off. |
| 8 | **Ask the building** | Search box | Type a question and press Enter, or tap a suggestion. Rule-based answers cover lights, AC, temperature, power, cost, breakers, alerts, TV, CCTV, the clock and "what is still on". The answer comes in the language the question was typed in. |
| 9 | **Room zoom** | Double-click (double-tap) the floor, a room tag, or a count bubble | ‹ › moves to the next room (A4 → Transition → A3), and ✕ or Esc goes back to the whole building. The Spaces menu still does not zoom, as asked on 9 Dec. |
| 10 | **Display settings** | Toolbar sliders button | Settings: Day/night mode, Always show device names, Room tags, Icon groups (lights, devices, sensors) and Quick action bar, plus Reset. |
| 11 | **Remembered** | localStorage `iv-extras` | Filter, display settings, night/auto, heatmap and the "welcome seen" flag. |
| 12 | **Full screen + keyboard** | Toolbar ⛶ | **Move:** W A S D or arrows to pan, Q E or Shift+←→ to rotate, Shift+↑↓ to tilt, + − to zoom. **Other keys:** [ ] for the next room, / to search, Esc to close or leave. The keys work while the mouse is over the model, the page has focus, or it is full screen. |
| 13 | **Count bubbles** | Top view | Pins that overlap on screen (24 px, or 30 px on phones) merge into a bubble showing the count. Clicking it zooms into that room. |

## Demo data model

`simAt(day, minute)` describes a weekday in the innovation space:
- **Lights:** A3 07:45–18:30, A4 08:10–18:00, transition 08:00–19:00.
- **AC:** A3 09:00–17:00, A4 10:00–16:30.
- **TV:** 10:00–12:00 and 13:30–16:00.
- **People present:** 08:00–18:00.
- **Day-to-day:** each day shifts by about ±10 minutes and up to ±6 % in energy.
- **Weekends:** only the CCTV and outlet standby are on.

Power uses the same numbers as the main page: AC 1,200 W, lights 36 W at 100 %, TV 150 W, CCTV 12 W, and outlets 65 W when people are in (6 W otherwise). Room temperature follows the outdoor curve and drops to about 24.6 °C over 50 minutes after the AC starts. Energy is summed every 5 minutes.

## Ideas for Home Assistant (not built — for the HA team)

| Feature | What to plug in |
|---|---|
| Replay | Use the HA `history/period` API for the light, AC and TV entities, and the logbook API for the building log. Replace `simAt()` with the recorded states. |
| Energy | Use a whole-room energy sensor (kWh, `state_class: total_increasing`) and per-circuit sensors from the breaker meters, or HA's long-term statistics (`recorder/statistics_during_period`). Put the tariff in config instead of `RATE`. |
| Room tags | Use temperature and humidity sensors per room. The AC's `current_temperature` can stand in until those exist. |
| Weather | Use HA's `weather.*` entity, and `sun.sun` for Auto day/night instead of fixed hours. |
| Ask the building | Keep the rule-based answers on live states, or pass the question to HA Assist (`conversation/process`). |
| Leaving check / All off | Make these HA scripts or scenes, so a wall button or automation can run the same thing. |
| Alerts | Use device `unavailable` states and stale `last_updated` values, which the mock data already models. |
| Presence | An occupancy or motion sensor per room, which could also drive "leaving check" reminders. |

## Round 2 (14 Dec afternoon): matching the real IoT list

The backend team's device list is in [`IOT_HARDWARE.md`](IOT_HARDWARE.md). The dashboard now behaves like that hardware will.

### 1 · The UI matches what the hardware can do

| Change | Why |
|---|---|
| **Lights are on/off only.** The selected-light card shows "On / off only" instead of a brightness slider, and the Eco preset no longer dims. | The Tuya no-neutral switches cannot dim. |
| **Device badges.** *Real* (green) for the 3 lights and AC A3. *Partial* (amber) for AC A4 (needs a 2nd IR remote) and the TV (IR only if the remote can see it). *Simulated* (grey) for the 6 outlets, the CCTV and the breaker switches. | Shows which parts will be live when connected. |
| **Display settings → "Only devices we really have".** | Hides the simulated rows and the CCTV pin. |
| **Meter cards on the Breakers tab.** Per board: V, A, W, PF, % of MAIN 63 A, clamp 1 (board total), clamp 2 (AC, compressor running or fan only), and today's kWh, AC kWh, compressor hours and ฿. | One 2-clamp meter per board. |
| **Building health follows the meters.** It shows the total of both boards, with a per-board line (total W · AC W). | Same source of truth as the meter cards. |
| **Energy panel is split by what the meters measure.** AC A3, Other A3, AC A4, Other A4 (other = clamp 1 − clamp 2). The board cards show compressor hours. | The hardware cannot split lights, outlets and TV further. |

### 2 · Using the clamp meters

- **AC confirmed by its meter.** IR gives no feedback, so after an AC command the dashboard waits about 6 s in the demo. Then it shows *meter ✓ 1,180 W*, *fan only*, or **⚠ not responding** when the AC clamp sees no load. This appears on the device row, the selected AC card and the AC pin (red pulse).
- **Compressor duty.** Full power for 15 minutes after the AC starts, then it cycles at about 80 % (1,180 W running, 85 W with the fan only). The day model and the energy totals use the same duty.
- **Live alerts in the bell** ("From the meters (live)"), added on top of the mock-HA count:
  - AC not responding, with a *Send again* button;
  - meter offline;
  - board has no power (0 V);
  - load ≥ 60 % (warning) or ≥ 80 % (problem) of MAIN 63 A;
  - lights or AC still on after hours (after 18:30, before 07:00, or at weekends), with a *Switch off* button.
- **Simulate events (demo),** in Display settings: AC A4 ignores the IR command, meter A4 offline, high load on board A3, and "pretend it is after hours". These switches are not saved.
- **CSV · 30 days,** in the energy panel. Columns: date, weekday, A3 total/AC/other kWh, A4 total/AC/other kWh, total kWh, compressor hours per AC, and cost.

### 3 · System and automation

- **System health** (the "System OK" chip in the top bar):
  - **Edge (IRIV SmartHub CM5):** CPU temperature and load, RAM, eMMC, uptime and last backup.
  - **Zigbee devices from the list:** coordinator, 2 switches, 2 meters and the IR remote, each with its role, LQI and last-seen time.
  - The chip turns amber or red when a device is offline or an alert is a problem.
- **Schedules:**
  - **Defaults:** AC A3 09:00–17:00, AC A4 10:00–16:30, lights off 18:45 on weekdays, and all off 19:00 every day.
  - **Editing:** you can turn each rule on or off, change the time, days and action, run it now, add or delete rules, or reset to the defaults.
  - **Running:** rules run when the clock reaches their time, once per day (not while replaying), and are saved in this browser. The quick bar shows *Next: …*.
- **All off** now means the 3 Zigbee lights plus both ACs and the TV through IR. Outlets and the CCTV have no smart control.

### More ideas for Home Assistant

| Feature | What to plug in |
|---|---|
| Meter cards and alerts | The Tuya meter's voltage, current, power, power factor and energy entities (via Zigbee2MQTT or Local Tuya), one meter per board, clamp 1 and clamp 2. |
| AC confirmation | An automation: after an IR "on", if the AC clamp is under 200 W for 3 minutes, send a notification and resend once. |
| Compressor hours | A `history_stats` sensor on "AC clamp > 500 W". |
| System health | The System Monitor integration (CPU temperature, load, memory, disk), Zigbee2MQTT device `linkquality` and `last_seen`, and the backup sensor. |
| Schedules | HA automations or the Schedule helper, so they keep running when no browser is open. The dashboard would then only edit them. |

## Data source: plugging in real data (15 Dec)

All readings and commands in the extras pass through one place in `app/room_3d_extras.js`. The UI does not change when real data arrives.

### 1 · Readings in: `window.VillageDataSource`

Define it **before** `room_3d_extras.js` loads, and override only the functions you have real data for. Anything left out keeps using the demo model. As soon as one function is overridden, the top-bar badge changes from "DEMO DATA" to "LIVE · …" and lists which parts are live.
A full example with entity placeholders, polling through a backend proxy and command handling is in `app/village_data_source.example.js` (not loaded by default and not tested against a real HA).

| Function | Returns | Used by | Suggested source (from the IoT list) |
|---|---|---|---|
| `meter(room)` with room `'A3'` or `'A4'` | `{V, A, W, PF, acW, other, pct}`, or `{offline:true}`, or `{…, outage:true}` | Meter cards, Building health, alerts, energy "now" | The clamp meter on that board: voltage, current, power, PF, and clamp 2 power. `pct = A / 63 × 100` |
| `acState(k)` (optional) | `{on, set, mode, fan}` as the AC entity reports them, a missing value is `null`; the whole answer is `null` when the state is not known | AC card | AC climate entity. The card shows "—" for anything missing, never a demo value |
| `acStatus(k)` with k `'acA3'` or `'acA4'` | `{st, w}`, where `st` is `off`, `wait`, `comp`, `fan` or `fail` | Device rows, selected AC card, AC pin, "not responding" alert | AC entity state plus the clamp-2 power: above 500 W = `comp`, above 40 W = `fan`, near 0 W = `fail` |
| `roomReading(room)` with room `'A3'`, `'A4'` or `'TRANSITION'` | `{t, hum, bat?, lqi?, seen? (s), offline?, est?}` | Room tags, temperature panel, alerts, system health, signage, "ask" answers | Zigbee temp/humidity sensor, one per room (16 Dec plan). Transition has no sensor: `est:true` |
| `roomHistory(room)` | `[{m, t, hum}]` today, every 10 min (`m` = minute of the day) | 24 h chart in the temperature panel | Home Assistant history / statistics through the backend |
| `weatherNow()` | `{t, hum, icon, label}` | Top-bar weather chip | `weather.*` |
| `dayEnergy(date, upToMinute)` | `{total, A3, A4, acA3, acA4, otherA3, otherA4, lights, plugs, tv, cctv, acRun:{acA3,acA4}, hourly[24]}` in kWh (`acRun` in hours) | Energy panel, CSV, meter-card kWh | `recorder/statistics_during_period` on the meter energy sensors. The `lights`, `plugs`, `tv` and `cctv` fields can stay 0 with real meters. |
| `simAt(date, minute)` | `{dev:{key:on}, dim, occ, acW, temp:{acA3,acA4}, w}` | Day replay | `history/period` for the switch and AC entities, plus meter power |
| `health()` | `{cpu, tmp, ram, ramTotal, sd, sdTotal, boot (ms), backup (ms\|null), at (ms of the reading), z}` | System health; readings older than 2 min turn the Edge card yellow ("stale"), a backup older than 36 h is flagged | System Monitor (`processor_use`, `processor_temperature`, `memory_use/free`, `disk_use/free`, `last_boot`) + HA backup sensor |
| `zigbeeDevices()` | `[{n, r, type, lqi, seen, ok}]` | System health, top-bar chip | Zigbee2MQTT `bridge/devices` (`linkquality`, `last_seen`) |
| `occupancy(room)` | `{n}` people in `A3` / `A4` | Auto-off, room tags, camera zones, signage | People count from the camera system (Cogniser) — via the Edge / server |
| `occupancyHistory(room)` | `[{h, avg, max}]` one row per hour of today | People-per-hour chart | Hourly mean/max of the camera count (HA statistics) |
| `detections()` | `{at, cams:{1:[{x,z}],2:[{x,z}]}, people:[{x,z,room,cams}]}` | People dots on the model, merge summary | Floor positions from both cameras, merged on the Edge |
| `lightStatus(k)` with k `lightA3`, `lightMiddle`, `lightA4` | `{st:'off'\|'wait'\|'ok'\|'fail', w}` | Light rows, alert "on but dark" (resend) | Board clamp-1 power rises ~36 W within 5 s of the switch command |
| `activity()` | `[{at (ms), key, on, src:'wall'\|'device'\|'quick'\|'leave'\|'schedule'\|'auto'\|'alert'\|'remote', set?}]` today | Activity log (list button in the map toolbar) | HA logbook for the switch / climate / media entities |
| `acRunHours(k, sinceMs)` | compressor hours since a date | Maintenance: AC filter cleaning every 400 h | Long-term statistics of clamp 2 (hours above 500 W) |
| `cameras()` | `[{id, room, online, seen (s), fps, conf (0–1)}]` | People panel, system health, camera-2 pin, alerts; offline camera → auto-off paused for that room | Camera system (Cogniser) status through the Edge |
| `bookingsToday()` | `[{title, start:'HH:MM', end:'HH:MM', seats}]` | Booking vs people inside, no-show / walk-in alerts | Booking portal API |
| `edge()` | `{id, site, serverOk, lastSync (s), queue, latency (ms\|null), sw, model, acLink:{acA3,acA4}}` (`'ir'`, `'wifi'` or `null` = not confirmed) | System health: topology, Edge card, alert when the Edge cannot reach the server | Edge heartbeat stored by the central server (`config/edge_payload.example.json`) |

### 2 · Commands out: the `village:command` event

Every change made from the dashboard (device rows, the selected-device card, quick bar, leaving check, schedules, alert buttons, presets) fires one event:

```js
window.addEventListener('village:command', e => {
  const { key, on, source, setpoint, mode, fan, kind, retry, at } = e.detail;
  // key: lightA3 | lightMiddle | lightA4 | acA3 | acA4 | tv | cctv | plugA3SE … | (breakers) lightA3 … | mainA3 | mainA4
  // source: device | quick | leave | schedule | alert | auto
  // kind: 'breaker' | 'main' → simulated events only, real breakers are manual
});
```

Nested calls are reported once. Replay and `pushState` never fire it.

### 3 · State in: `VillageExtras.pushState(patch)`

```js
VillageExtras.pushState({ devices:{ lightA3:true, acA4:false }, ac:{ acA3:{ set:25, mode:'cool', room:26.8 } }, mains:{ A3:true } });
```

Only the keys you pass change, and the model, controls, meters and alerts refresh once. Use it from your polling or websocket handler, so the dashboard follows real switches and IR states.

## Smart Cowork (16 Dec, from the backend team's Miro board "IV2026")

### Auto-off by people count
Chip with a person icon in the quick bar → panel. Rules from the plan, run in the demo:

| Rule | Action |
|---|---|
| No one in a room for 5 min | That room's lights off (transition light when both rooms are empty) |
| No one for 30 min | That room's AC off |
| 17:00 / 17:15 | AC off / lights off (rooms not on bypass) |
| Bypass (per room) | Nothing is switched automatically — the room is used by hand |

Commands go out as `village:command` with `source:'auto'`. People counts come from `DataSource.occupancy(room)`; push them with `VillageExtras.pushState({occupancy:{A3:2, A4:0}})`. "Fast demo time" makes 1 min = 1 s for showing the flow. In the real system the Edge runs these rules; the dashboard only shows them.

### Room sensors: temperature + humidity
Thermometer button in the map toolbar → panel: both rooms now (temperature, humidity, comfort, AC, people, today min/max/avg), sensor battery / LQI / last seen, 24 h chart (temperature or humidity) with the comfort band 24–27 °C and the alert line.
Alerts in the bell: ≥ 28.5 °C while people are inside (button "AC on · 25°" if the AC is off) · humidity ≥ 70 % · sensor silent > 15 min. The two sensors also appear in System health. Simulate events: "Room A4 sensor goes offline", "Room A4 too hot".

### People-counting cameras + people per hour
Both cameras are counting cameras, one zone each (backend team, 16 Dec): camera 1 in the A3 NE corner counts A3; camera 2 in the A4 SW corner, diagonal to camera 1, counts A4 (orange pin; camera 1 uses the existing camera pin). In the top view each camera's field of view is drawn on the floor (stronger when people are inside); toggle "Show camera zones on the model" in the people panel.
The people panel (person chip) has a people-per-hour chart (A3 + A4 stacked, capacity line 8) with: busiest hour, hours in use, people-hours, and hours the AC ran with nobody inside.

### Counting cameras: status, steady counts, transition, bookings
- **Camera status:** online, fps, confidence, last seen for each camera. If a camera goes offline the room keeps its last steady count and auto-off for that room is paused (a lost camera must not look like an empty room); bell alert + red pin. Simulate event: "Counting camera 2 (A4) goes offline".
- **Steady counts:** the count used everywhere is the median of the last 3 samples (one per second), so a single bad frame does not flip a room.
- **Both cameras count the whole house (backend team, 16 Dec):** no counting limits per camera. Each sees about 80–90% of the house and covers the other's blind spots (together about 99%). People seen by both cameras at the same place and with the same movement are merged into one person (in the demo: detections closer than 0.5 m at the same moment). The room is decided by where the merged person stands (A4 / transition / A3 by x), not by which camera saw them.
- **Camera offline:** the other camera keeps counting (coverage about 85%, its blind spots are missed). Only when both are offline are counts frozen and auto-off paused everywhere.
- **On the model (top view):** both fields of view on the floor and a dot per merged person — green = seen by both, blue = camera 1 only, orange = camera 2 only. The people panel shows camera 1 / camera 2 / raw total / merged / people.
- `detections()` → `{at, cams:{1:[{x,z}],2:[{x,z}]}, people:[{x,z,room,cams:[1,2]}]}` in metres (web x, z = −Blender y). Optional: with only `occupancy(room)` the counts still work, without dots.
- **Booking vs people (capacity 8):** over capacity · booked but nobody inside for 15 min (release the room?) · more people than booked · people inside with no booking for 10 min (walk-in).

### UI clean-up (16 Dec, afternoon)
- People panel in 4 tabs: rooms (auto-off, rules, log) · cameras (status, merging) · booking · per hour. A yellow dot on a tab = something needs a look; the person chip opens the cameras tab when a camera is offline.
- Quick bar fits itself: when it is wider than the 3D view it drops button labels (icons + tooltips), then the device-count text.
- Data badge on each panel (energy, meter cards, room sensors, people, system health): **Demo data** / **Partly real (n/m)** / **Real data**, from which of that panel's `VillageDataSource` functions are overridden (tooltip lists them).
- Bell (redesigned): header with the open count and "Mark all as seen"; filter chips (all · urgent · people · climate · power · system); one card per alert with a category icon, a red (urgent) or yellow side bar, the time it started, the action button and "Got it"; an "All clear" state; the mock HA device list below as "Device status". "Got it" hides an alert for 1 hour; it comes back if it clears and happens again. Acknowledged alerts stay listed (collapsed) and do not count on the badge or pulse the pins.

### Lights confirmed by the meter · activity log · maintenance (16 Dec)
- **Lights:** like the AC, a light switched on must raise its board's clamp-1 power by about 36 W within 5 s; otherwise the row shows "⚠ meter sees no light load" and the bell gets "on but dark" with "Send again" (no-neutral switches can stick, lamps fail). Simulate: "Light A4 switched on but stays dark".
- **Activity log** (list button in the map toolbar): every switching today with time, device and source — wall switch / outside, dashboard, quick bar, leaving check, schedule, auto-off, alert, IR remote. Counts per source act as filters; device filter lights / AC / TV · other. State that changes through `pushState()` without a dashboard command is logged as the wall switch. Kept 7 days in this browser.
- **Maintenance** (System health → Maintenance tab, and the bell): AC filter cleaning every 400 compressor hours (from clamp 2) with "Done today" to restart the count, sensor batteries (≤ 20 %), Edge storage (eMMC on the IRIV SmartHub CM5) age (2 years) and fill (90 %), backup age (36 h), weak Zigbee links (LQI < 60).

### Edge A3-4 in System health
The "System OK" chip opens: devices → Edge A3-4 (IRIV SmartHub CM5, from `config/houses/a3-4.js` → `edge`) → central server → dashboard, with the link state; the Edge card (CPU, RAM, disk, last sent, queue, round trip); what the Edge sends to the server, with the values right now; Wi-Fi/LAN devices (cameras, AC: Wi-Fi or IR still to confirm); Zigbee devices. Simulate event: "Edge A3-4 loses the server" (red link, growing queue, bell alert).

Handoff for the backend team, in Thai: `docs/HANDOFF_BACKEND.md`.

### Signage page: `app/signage.html`
For the waterproof screen in front of the house: current booking (title, host, time, progress, generated artwork), free seats out of 8, people + temperature + humidity per room, later bookings, clock.
Data, first match wins: `window.VillageSignageSource` (`bookingsToday()`, `occupancy(room)`, `reading(room)`) → `?source=api` (reads the server itself; use this on the real screen) → the dashboard open in the same browser (BroadcastChannel `iv-twin`, sent every second) → demo values, marked on the screen. With real data, a missing value shows as "—" or "not connected yet", never as a demo value. Booking data will come from the booking portal API (not available yet).

### Security

Do not put a Home Assistant token or URL in the repo or the browser. Read and write through your own backend proxy; the example uses `GET /api/ha/states` and `POST /api/ha/service`.

## Today overview (16 Dec)
Toolbar ☀ button → one screen for "how is the house today?". No new data keys: it reads
`occupancy`, `occupancyHistory`, `meter`/`dayEnergy`, `roomReading`, `weatherNow`, `bookingsToday`,
`activity`, the open alerts and the maintenance list. When those keys come from `VillageDataSource`
the page becomes real data with no extra work. Refreshes every 5 s. Tiles open Energy, Climate,
the bell and the Activity log.
