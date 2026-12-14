# IoT hardware list (from the backend team, Dec 2026)

A rough list of what will be installed. Prices are per unit in Thai baht.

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

- **Hub:** the Raspberry Pi 5 runs Home Assistant, and the SONOFF dongle connects the Zigbee devices.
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

Not in this list: room temperature/humidity sensors, smart outlets and the CCTV. The dashboard still shows those from demo data.
