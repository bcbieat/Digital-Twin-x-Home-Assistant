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
| 12 | **Full screen + keyboard** | Toolbar ⛶ | **Move:** W A S D or arrows to pan, Q E or Shift+←→ to rotate, R F or Shift+↑↓ to tilt, + − to zoom. **Other keys:** [ ] for the next room, / to search, Esc to close or leave. The keys work while the mouse is over the model, the page has focus, or it is full screen. |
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
  - **Pi 5:** CPU temperature and load, RAM, microSD, uptime and last backup.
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
