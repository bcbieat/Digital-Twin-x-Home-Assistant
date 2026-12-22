# IoT hardware list (from the backend team, Dec 2026)

A rough list of what will be installed. Prices are per unit in Thai baht.

## Edge (confirmed 22 Dec 2026): IRIV SmartHub CM5 Wireless 4GB/32GB

The team chose option D from Cytron. It replaces the Raspberry Pi 5, power supply, cooler and microSD in the list below.

| | |
|---|---|
| CPU | BCM2712 Cortex-A76, 4 cores, 2.4 GHz · **ARM64** |
| RAM / storage | 4 GB · **eMMC 32 GB** (built in, cannot be swapped) · M.2 NVMe slot |
| Ports | USB 2.0 ×2, GbE ×1, RTC |
| Power | DC 10–30 V, surge protection · fanless |
| Price | 9,680 baht incl. VAT (Cytron) · budget about 11,373–11,453 baht with extras |

- **Docker images must be ARM64.** The IV server stack (`server/`: node, postgres, nginx alpine images) has ARM64 builds; not yet run on this device.
- **32 GB eMMC:** keep Home Assistant recorder history short (or on the server), keep logs small, and back up off the device. Recordings go to the NVR, never to the Edge.
- Zigbee: the SONOFF Dongle-E (USB) stays.
- Dashboard: model, RAM, storage come from `config/houses/a3-4.js` → `edge`; the Maintenance tab checks eMMC fill and age.

### Original IoT list (before 22 Dec)

| Item | Price | Qty | Total |
|---|---:|---:|---:|
| Raspberry Pi 5, 4 GB RAM | 4,600 | 1 | 4,600 |
| Raspberry Pi USB-C PD power supply, 27 W | 480 | 1 | 480 |
| Raspberry Pi 5 heatsink and active cooler | 210 | 1 | 210 |
| Raspberry Pi 64 GB Class A2 microSD (Pi OS pre-loaded) | 1,400 | 1 | 1,400 |
| SONOFF Zigbee Dongle-E USB Dongle Plus (Zigbee2MQTT / ZHA) | 709 | 1 | 709 |
| Tuya Zigbee light switch, 2-gang, no neutral | 715 | 1 | 715 |
| Tuya Zigbee light switch, 1-gang, no neutral | 680 | 1 | 680 |
| Tuya Wi-Fi/Zigbee bidirectional energy meter, 2 clamps, 80 A | 790 | 2 | 1,580 |
| Tuya Zemismart Zigbee IR remote (AC / TV) | 729 | 1 | 729 |
| **Total** | | | **11,103** |

## How it maps to the rooms

- **Hub:** the Edge (IRIV SmartHub CM5 since 22 Dec, Raspberry Pi 5 in the original list) runs Home Assistant, and the SONOFF dongle connects the Zigbee devices.
- **Energy meters:** there are 2, one per breaker board (A3 and A4). Each meter has 2 clamps:
  - one clamp measures the room's total power;
  - the other measures that room's air conditioner.
- **Light switches:** one 2-gang and one 1-gang make 3 switches in total. The dashboard has 3 light switches (`lightA3`, `lightMiddle`, `lightA4`), so these probably match. Confirm the wiring with the backend team.
- **IR remote:** 1 unit, which controls an AC or the TV by infrared. There are 2 ACs (A3 and A4) and 1 TV, so ask the backend team which device or room it covers.

## What this means for the dashboard (later, when connected)

| Dashboard part | Sensor that can feed it |
|---|---|
| Building health watts, and the energy panel totals per room | Each meter's "total" clamp, A3 and A4 |
| Energy panel "AC A3 / AC A4" split | Each meter's "AC" clamp |
| Energy panel lights / outlets / TV | Room total minus AC (cannot be split further with this hardware) |
| Light toggles and the replay "lights" lane | The 3 Zigbee switch gangs |
| AC and TV controls | The IR remote. IR has no feedback, so on/off is the last command sent. The AC clamp can confirm whether an AC is really on. |
| Breaker board view | Each meter's voltage and current readings |

Not in this list: room temperature/humidity sensors, smart outlets and the CCTV. The dashboard still shows those from demo data, marked *Simulated*.

Since 14 Dec the dashboard already behaves this way on demo data (meter cards, on/off-only lights, AC confirmed by its clamp, meter alerts, system health, schedules). See [`DASHBOARD_EXTRAS.md`](DASHBOARD_EXTRAS.md#round-2-14-dec-afternoon-matching-the-real-iot-list).

## Suggested additions to the list

- One Zigbee temperature/humidity sensor per room, so the room tags and heatmap use real readings.
- A second IR remote for the other AC, since there are 2 ACs and 1 remote.
- An occupancy/motion sensor per room, so "still on after hours" can become "still on with nobody in the room".

## People counting (next backend work, noted 15 Dec 2026)

> **Update 16 Dec:** both cameras are counting cameras (count via Cogniser). Camera 1: A3 NE corner, counts A3. Camera 2: A4 SW corner, diagonal to camera 1, counts A4. One zone per camera.
>
> **Update 16 Dec (afternoon):** agreed with the backend team that each camera counts everything it sees (no zone limits). Each covers about 80–90% of the house and fills the other's blind spots, so detections must be merged across cameras (same floor position + same movement = one person; needs NTP time sync and a floor calibration per camera).

**Goal:** count people in A3 / A4 and match the count with the co-working booking portal, where customers book the rooms. The device list above has **no people-counting sensor yet**. The backend team plans to use **2 cameras**, one of them the existing CCTV in A3.

### Existing camera

- An EZVIZ cube camera with a fixed lens (no pan/tilt), in the A3 NE corner at about (6.66, 3.3, 1.99 m), plugged into the A3 NE outlet. Photo: `assets/pictures/Camera(อยู่มุมห้อง A3 ทิศ NE).jpg`.
- **Coverage, simulated with the 3D model:** sight lines from the camera to a 20 × 25 cm grid, with a 105° horizontal field of view assumed and walls and furniture from the model. People blocking each other are not modelled.

| Head height | A3 | Transition | A4 |
|---|---|---|---|
| Seated, 1.1 m | 92 % | 88 % | 84 % |
| Standing, 1.6 m | 92 % | 88 % | 54 % |

The three areas are one open space, so one corner camera sees most of the building. The A4 end is 6–7 m away, and people sitting in line with the camera hide each other.

### Recommended 2-camera setup (15 Dec — since 22 Dec the V1 camera box counts and sends to the IV server, see `docs/SERVER_IV.md`)

1. **Camera 2 in the opposite corner (A4 SW).** Give each camera one counting zone so nobody is counted twice: camera 1 counts A3 + transition, camera 2 counts A4.
2. **Frigate on the Raspberry Pi 5.** Its person detection per zone exposes a count sensor in Home Assistant.
3. **Add a Raspberry Pi AI HAT (Hailo-8L, about US$70).** Frigate on the Pi 5 CPU alone gives only about 2–5 FPS. Frigate supports Hailo-8/8L through the Home Assistant add-on (HA 2025.5.3 or later).
4. **RAM:** a guide for 2–4 cameras says 4 GB works but recommends 8 GB. If the Pi is not bought yet, choose 8 GB.

### NVR chosen (22 Dec 2026): Dahua NVR5864-EI2 (WizSense, 64 channels)

| | |
|---|---|
| Price | 29,600 baht (shop SKU DH-0563) · warranty 3 years |
| Channels / bandwidth | 64 IP channels · 448 Mbps in/recording (200 Mbps with AI on) · cameras up to 32 MP |
| Storage | 8 HDD bays, up to 20 TB each, 160 TB total · RAID 0/1/5/6/10 |
| Decoding | 40 × 1080p@30 (32 with AI on) · playback 16 channels at once |
| AI on the recorder | perimeter protection 8 ch · face 4 ch · people counting listed by Dahua for this series (by recorder or by camera, to check per channel) |
| Outputs / network | HDMI ×2 (8K), VGA ×2 · 2 × 1 Gbps LAN |
| Interop | ONVIF (third-party cameras), RTSP |
| Size | 440 × 458 × 95 mm (2U rack) |

- One NVR for the whole Innovative Village (64 channels), not per house; the A3-4 cameras are 2 of them.
- People counts for the dashboard still come from the V1 box → IV server (`docs/SERVER_IV.md`). The NVR records; if its own people counting is used later, the count goes through the same `POST /api/v1/ingest`.
- **Recording (decided 22 Dec):** on each camera's own memory, no disks in the NVR (no RAID). Retention = each camera's card size and bitrate; a broken or stolen camera loses its footage. The NVR is used for live view, AI and access.
- **Who may watch recordings (PDPA, decided 22 Dec):** Innovative Village staff, and the teams that receive the assets in future. Give them view-only accounts; NTP so all cameras share one clock.

### Recording with an NVR (backend team's plan, 15 Dec)

The backend team plans to add an **NVR** (network video recorder) for the cameras:

- **What the NVR does:** it records both cameras to its own hard disk, with playback, export of clips as evidence, and live view of all cameras in one place. The video stays safe even if a camera breaks.
- **What counts the people:** one of two options.
  1. **The NVR's built-in people counting.** Only some brands and models have it, it usually needs AI cameras of the same brand, and the count must be readable by other systems.
  2. **Frigate on the Pi reads the NVR's per-channel RTSP stream.** This works with any brand, and the Pi only counts while the NVR records. This is the recommended option.
- **Benefit:** recordings go to the NVR's disk instead of the Pi's microSD, which wears out under constant writes.
- **Ask the backend team:** the NVR brand and model; whether it counts people; whether it outputs RTSP per channel; whether the existing EZVIZ camera can join it (RTSP/ONVIF on the camera); and the retention period and who may view recordings (PDPA).
- **Dashboard:** no change is needed. The count plugs into the data source like any other reading. The System health panel could later show camera, recording and disk status.

**Status (meeting, 15 Dec):** the team will first look for a suitable NVR, probably a **64-channel** one. The brand and model are not decided yet.
A 64-channel NVR is far more than 2 cameras need, so it is likely meant as a shared NVR for the building or organization, with our 2 cameras as 2 of its channels. That raises 3 questions: where it is installed, whether the Pi in the room can reach it on the network (VLAN/firewall), and who owns access and retention.

**Checklist for choosing the NVR (for people counting):**
- [ ] RTSP stream per channel that the Pi/Frigate can read (sub-stream too, to save bandwidth)
- [ ] ONVIF support for third-party cameras, so the existing EZVIZ camera can be added
- [ ] H.264/H.265 recording, enough disk bays for the planned retention period
- [ ] User accounts with view-only rights, so the counting service gets read access only
- [ ] Optional: built-in people counting, only if it works with our cameras and the count can be read by other systems (API/event)

### Risks

- **EZVIZ RTSP:** RTSP must be enabled in the EZVIZ app (Local Server Settings). Users report that firmware updates have switched RTSP off on EZVIZ cameras. Turn off auto-update, and choose camera 2 with clear RTSP/ONVIF support.
- **Privacy (PDPA):** outside customers use the rooms. Process video on the Pi only, send nothing to the cloud, record nothing unless needed, and put up a sign saying people are counted by camera.
- **Flicker:** per-frame counts jump. Report a 30–60 s median or average to the portal, not the raw value.

### Using the count with the booking portal

- **Automatic check-in:** people present during a booking = the booking was used.
- **No-show:** nobody 15 min after the start → release the room.
- **Over capacity:** more people than booked → alert staff.
- **Energy:** AC on 15 min before a booking, off when the booking ends and the room is empty (IR + AC clamp).
- **Reports:** real use versus bookings, per day and month.

### Camera-free alternatives (if cameras are not allowed)

- **Door counter:** a VL53L1X time-of-flight sensor + ESP32 on each door frame, with ESPHome/Home Assistant (e.g. the Roode project). It is cheap, but sunlight on glass doors causes false counts, and the A3/A4 doors are south-facing glass.
- **mmWave presence:** Aqara FP2 works best with up to 3 people. Aqara claims the FP400 counts up to 10 people, but that is not verified.

### Questions for the backend team

1. How many doors does each room have, including the transition?
2. What is the maximum number of people per room?
3. Does the portal have an API for bookings (room, time, number of people)?
4. Which model will camera 2 be?
