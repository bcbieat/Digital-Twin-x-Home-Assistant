/* House config · Innovative Village · A3-4 (prototype house)
   One file per house. DATA ONLY: no functions, no tokens, no Home Assistant URLs.
   Loaded before the dashboard script; read as window.IV_HOUSE. Fields: docs/HOUSE_CONFIG.md
   Check after editing:  node scripts/check_house_config.js config/houses/a3-4.js
   cameras[].box = how the V1 camera box names each camera (equipmentName / equipmentId in its messages, sample 22 Dec) */
window.IV_HOUSE = {
  "schema": 1,
  "id": "a3-4",
  "site": "innovative-village",
  "name": { "en": "A3 - A4", "th": "A3 - A4" },
  "timezone": "Asia/Bangkok",

  "model": {
    "version": "v86",
    "glb": "../blender/exports/digital_twin_master/a3_a4_transition_visual_master_v86.glb",
    "embed": "../blender/exports/digital_twin_master/a3_a4_transition_visual_master_v86.embed.js"
  },

  "rooms": [
    { "id": "A4",         "name": { "en": "Room A4",    "th": "ห้อง A4" },   "bounds": [0.0, 2.4, 1.95] },
    { "id": "TRANSITION", "name": { "en": "Transition", "th": "ทางเชื่อม" }, "bounds": [2.4, 4.4, 1.90] },
    { "id": "A3",         "name": { "en": "Room A3",    "th": "ห้อง A3" },   "bounds": [4.4, 6.8, 1.95] }
  ],
  "capacity": 8,
  "tariff": { "type": "flat", "bahtPerKwh": 4.18, "confirmed": false },

  "breakers": [
    { "key": "mainA3",  "room": "A3", "label": "MAIN 63A · A3",  "detail": { "th": "ไฟหลักห้อง A3",        "en": "A3 main" } },
    { "key": "lightA3", "room": "A3", "label": "MCB 10A · A3",   "detail": { "th": "ไฟ A3 / ห้อง A3",      "en": "A3 lights" } },
    { "key": "acA3",    "room": "A3", "label": "MCB 16A · A3",   "detail": { "th": "แอร์ A3",              "en": "A3 air conditioner" } },
    { "key": "plugA3",  "room": "A3", "label": "RCBO 16A · A3",  "detail": { "th": "ปลั๊กไฟ 3 จุดของ A3",   "en": "A3 outlets (3)" } },
    { "key": "mainA4",  "room": "A4", "label": "MAIN 63A · A4",  "detail": { "th": "ไฟหลักห้อง A4",        "en": "A4 main" } },
    { "key": "lightA4", "room": "A4", "label": "MCB 10A · A4",   "detail": { "th": "ไฟ A4 + ทางเชื่อม",     "en": "A4 + transition lights" } },
    { "key": "acA4",    "room": "A4", "label": "MCB 16A · A4",   "detail": { "th": "แอร์ A4",              "en": "A4 air conditioner" } },
    { "key": "plugA4",  "room": "A4", "label": "RCBO 16A · A4",  "detail": { "th": "ปลั๊กไฟ 3 จุดของ A4",   "en": "A4 outlets (3)" } }
  ],

  "devices": [
    { "key": "plugA3SE",              "kind": "outlet", "panel": "A3", "room": "A3", "space": "A3",         "circuit": "plugA3",  "label": "Smart outlet · SE",               "detail": { "th": "ปลั๊กไฟด้านทิศ SE",                    "en": "SE wall outlet" },                              "entity": null },
    { "key": "plugA3NE",              "kind": "outlet", "panel": "A3", "room": "A3", "space": "A3",         "circuit": "plugA3",  "label": "Smart outlet · NE",               "detail": { "th": "ปลั๊กไฟด้านทิศ NE",                    "en": "NE wall outlet" },                              "entity": null },
    { "key": "plugA3TransitionSouth", "kind": "outlet", "panel": "A3", "room": "A3", "space": "TRANSITION", "circuit": "plugA3",  "label": "Smart outlet · Transition South", "detail": { "th": "ปลั๊กทางเชื่อมฝั่ง South ข้างประตู A3",  "en": "Transition south outlet, beside the A3 door" }, "entity": null },
    { "key": "acA3",                  "kind": "ac",     "panel": "A3", "room": "A3", "space": "A3",         "circuit": "acA3",    "label": "Air conditioner A3",              "detail": { "th": "แอร์ A3",                              "en": "A3 air conditioner" },                          "entity": null },
    { "key": "lightA3",               "kind": "light",  "panel": "A3", "room": "A3", "space": "A3",         "circuit": "lightA3", "label": "Light switch · A3",               "detail": { "th": "สวิตช์เปิด-ปิดหลอดไฟห้อง A3",           "en": "A3 ceiling light switch" },                     "entity": null },
    { "key": "plugA4TransitionNorth", "kind": "outlet", "panel": "A4", "room": "A4", "space": "TRANSITION", "circuit": "plugA4",  "label": "Smart outlet · Transition North", "detail": { "th": "ปลั๊กข้างทีวี / ทางเชื่อมฝั่ง North",      "en": "Outlet beside the TV / transition north" },     "entity": null },
    { "key": "plugA4SW",              "kind": "outlet", "panel": "A4", "room": "A4", "space": "A4",         "circuit": "plugA4",  "label": "Smart outlet · SW",               "detail": { "th": "ปลั๊กไฟด้านทิศ SW",                    "en": "SW wall outlet" },                              "entity": null },
    { "key": "plugA4NW",              "kind": "outlet", "panel": "A4", "room": "A4", "space": "A4",         "circuit": "plugA4",  "label": "Smart outlet · NW",               "detail": { "th": "ปลั๊กไฟด้านทิศ NW · นาฬิกาดิจิทัล",     "en": "NW wall outlet · digital clock" },              "entity": null },
    { "key": "acA4",                  "kind": "ac",     "panel": "A4", "room": "A4", "space": "A4",         "circuit": "acA4",    "label": "Air conditioner A4",              "detail": { "th": "แอร์ A4",                              "en": "A4 air conditioner" },                          "entity": null },
    { "key": "lightA4",               "kind": "light",  "panel": "A4", "room": "A4", "space": "A4",         "circuit": "lightA4", "label": "Light switch · A4",               "detail": { "th": "สวิตช์เปิด-ปิดหลอดไฟห้อง A4",           "en": "A4 ceiling light switch" },                     "entity": null },
    { "key": "lightMiddle",           "kind": "light",  "panel": "A4", "room": "A4", "space": "TRANSITION", "circuit": "lightA4", "label": "Light switch · Transition",       "detail": { "th": "สวิตช์เปิด-ปิดหลอดไฟทางเชื่อม",          "en": "Transition light switch" },                     "entity": null },
    { "key": "cctv",                  "kind": "cctv",   "panel": "A4", "room": "A3", "space": "A3",         "circuit": "plugA3",  "label": "Security camera",                 "detail": { "th": "กล้อง CCTV",                           "en": "CCTV camera" },                                 "entity": null },
    { "key": "tv",                    "kind": "tv",     "panel": "A4", "room": "A4", "space": "TRANSITION", "circuit": "plugA4",  "label": "Smart TV",                        "detail": { "th": "ทีวีทางเชื่อม",                          "en": "Transition TV" },                               "entity": null }
  ],

  "pins": [
    { "key": "lightA3",     "label": "Light A3" },
    { "key": "acA3",        "label": "AC A3" },
    { "key": "cctv",        "label": "CCTV A3" },
    { "key": "a3breaker",   "label": "Breaker A3" },
    { "key": "a4breaker",   "label": "Breaker A4" },
    { "key": "lightMiddle", "label": "Transition Light" },
    { "key": "tv",          "label": "Google TV" },
    { "key": "acA4",        "label": "AC A4" },
    { "key": "lightA4",     "label": "Light A4" }
  ],

  "cameras": [
    { "id": 1, "room": "A3", "pos": [6.655, 1.99, -3.3], "dir": [-1.05, 1.5], "x": [4.46, 6.74], "color": "#4fb3ff", "entity": null,
      "box": { "equipmentName": "A3-A4", "equipmentId": null, "confirmed": true } },
    { "id": 2, "room": "A4", "pos": [0.145, 1.99, -0.2], "dir": [1.05, -1.5], "x": [0.06, 2.34], "color": "#ff9f5a", "entity": null,
      "box": { "equipmentName": "A3-A4 2", "equipmentId": "0A442E08D77448FC9F6CF44622432204", "confirmed": true } }
  ],

  "checkin": { "connected": false },

  "occupancy": {
    "mode": "house",
    "combine": "max",
    "emptyAfterS": 60,
    "why": "V1 box (22 Dec): one count per camera, both cameras see the same space from two corners, no per-room split; sends only while people are seen"
  },

  "autoOff": {
    "lightsAfterEmptyMin": 5,
    "acAfterEmptyMin": 30,
    "acOffAt": "17:00",
    "lightsOffAt": "17:15",
    "house": { "lights": ["lightA3", "lightMiddle", "lightA4"], "acs": ["acA3", "acA4"] },
    "rooms": { "A3": { "lights": ["lightA3"], "ac": "acA3" }, "A4": { "lights": ["lightA4"], "ac": "acA4" } },
    "sharedLights": ["lightMiddle"]
  },

  "climate": { "comfort": [24, 27], "cold": 23, "warm": 27.5, "hot": 28.5, "humid": 70 },
  "power": { "lightW": 36, "acModeW": { "cool": 1200, "fan": 45, "eco": 800, "dry": 950 } },
  "maintenance": { "acFilterHours": 400, "batteryPct": 20, "storageCheckDays": 730 },

  "edge": {
    "model": "IRIV SmartHub CM5 Wireless",
    "vendor": "Cytron",
    "confirmed": "2026-12-22",
    "cpu": "BCM2712 Cortex-A76 4 cores 2.4 GHz",
    "arch": "arm64",
    "ramGB": 4,
    "storage": { "kind": "emmc", "label": "eMMC", "gb": 32 },
    "power": "DC 10–30 V",
    "cooling": "fanless",
    "zigbee": "SONOFF Dongle-E"
  }
};
