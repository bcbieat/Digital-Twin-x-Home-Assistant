# ส่งต่อทีมหลังบ้าน: เสียบข้อมูลจริงเข้า Digital Twin A3-4

อัปเดต 16 ธ.ค. 2569 · dashboard `app/room_3d_preview_v2.html` (+ `room_3d_extras.js`) · ป้ายหน้าบ้าน `app/signage.html`

ตอนนี้ทุกค่าบน dashboard เป็น **ข้อมูลจำลอง** แต่ทุกค่าผ่านจุดเดียว ทีมหลังบ้านเสียบค่าจริงทีละส่วนได้ โดยไม่ต้องแก้ UI
ส่วนที่เสียบแล้ว ป้ายแถบบนจะเปลี่ยนจาก "DEMO DATA" เป็น "LIVE · …" เอง

## 1 · ภาพรวมการไหลของข้อมูล (ตามแผน Miro 15–16 ธ.ค.)

```
อุปกรณ์ในห้อง ──Zigbee / Wi-Fi──▶ Edge A3-4 ──▶ Server กลาง IV ──API──▶ Dashboard + Signage
(สวิตช์ไฟ, มิเตอร์ 2 ตู้,           (IRIV SmartHub CM5,           (เก็บค่า, ประวัติ,           (เบราว์เซอร์:
 เซนเซอร์อุณหภูมิ/ความชื้น 2,         Home Assistant,            ระบบจองห้อง)                 ไม่มี token)
 กล้องนับคน 2, แอร์ 2)                Zigbee2MQTT, กฎปิดเอง)
```

- กฎปิดเองตามจำนวนคนควรรันบน **Edge** จะได้ทำงานต่อแม้ Server ล่ม ส่วน dashboard แค่แสดงผล
- dashboard ไม่ต่อ Home Assistant ตรงๆ ให้อ่าน/สั่งผ่าน API ของ Server (ดูข้อ 5)

## 2 · วิธีเสียบ (3 ขั้น)

1. คัดลอก `app/village_data_source.example.js` → `app/village_data_source.js` แล้วแก้ `ENTITY` ให้เป็น entity id จริง
2. โหลดก่อน extras ใน `room_3d_preview_v2.html`:
   ```html
   <script src="village_data_source.js"></script>
   <script src="room_3d_extras.js"></script>
   ```
3. เขียน override เฉพาะฟังก์ชันที่มีค่าจริง ส่วนที่เหลือจะใช้เดโมต่อ

ทดสอบ: เปิด dashboard แล้วดูป้าย "LIVE · …" กับหน้า "ระบบปกติ" (Edge A3-4)

## 3 · ค่าที่ dashboard ต้องการ (`window.VillageDataSource`)

| ฟังก์ชัน | คืนค่า | แสดงที่ | มาจาก | ความถี่ที่แนะนำ |
|---|---|---|---|---|
| `occupancy(room)` (`A3`, `A4`, `TRANSITION`) | `{n}` | ชิป 👤, ป้ายห้อง, โซนกล้อง, ปิดเอง, Signage | กล้องนับคน 1 (A3), 2 (A4) | 5 วินาที |
| `detections()` (ไม่บังคับ) | ตำแหน่งคนบนพื้นจากกล้อง 1, 2 และหลังรวม `{at, cams, people}` (เมตร) | จุดคนบนโมเดล, สรุปการรวม | ผลรวมกล้องบน Edge | 1 วินาที |
| `lightStatus(k)` | `{st, w}` ไฟติดจริงไหม | แถวไฟ, แจ้งเตือนไฟไม่ติด | กำลังไฟสาย 1 ของตู้เพิ่ม ~36 W หลังสั่ง | ตอนสั่ง |
| `activity()` | `[{at, key, on, src}]` วันนี้ | บันทึกการสั่งงาน | HA logbook (แยกกดผนัง/แอป/ตั้งเวลา) | 1 นาที |
| `acRunHours(k, since)` | ชั่วโมงคอมเพรสเซอร์ | บำรุงรักษา: ล้างแอร์ทุก 400 ชม. | สถิติสาย 2 (เวลาที่ > 500 W) | 1 ชม. |
| `cameras()` | `[{id, room, online, seen, fps, conf}]` | สถานะกล้อง, หยุดปิดเองเมื่อกล้องหลุด | สถานะกล้องนับคน 2 ตัว | 30 วินาที |
| `bookingsToday()` | `[{title, start, end, seats}]` | การจองเทียบกับคนจริง, แจ้งเตือนไม่มีคนมา/walk-in | ระบบจองห้อง | 1 นาที |
| `occupancyHistory(room)` | `[{h, avg, max}]` รายชั่วโมงวันนี้ | กราฟคนต่อชั่วโมง | สถิติรายชั่วโมงของจำนวนคน | 5 นาที |
| `roomReading(room)` | `{t, hum, bat, lqi, seen, offline?}` · ทางเชื่อม `est:true` | ป้ายห้อง, หน้า 🌡, แจ้งเตือน, Signage | เซนเซอร์ Zigbee ห้องละ 1 ตัว | 60 วินาที |
| `roomHistory(room)` | `[{m, t, hum}]` ทุก 10 นาที (`m` = นาทีของวัน) | กราฟ 24 ชม. | ประวัติ/สถิติของเซนเซอร์ | 10 นาที |
| `meter(room)` | `{V, A, W, PF, acW, other, pct}` / `{offline}` / `{outage}` | การ์ดมิเตอร์, Building health, แจ้งเตือน | มิเตอร์แค้มป์ ตู้ละ 1 (สาย 1 รวม, สาย 2 แอร์) | 10 วินาที |
| `acStatus(k)` | `{st: off\|wait\|comp\|fan\|fail, w}` | การ์ดแอร์, แจ้งเตือนแอร์ไม่ติด | สถานะแอร์ + กำลังไฟสาย 2 | 10 วินาที |
| `dayEnergy(date, upToMin)` | kWh รวม/ห้อง/แอร์ + `hourly[24]` | หน้าพลังงาน, CSV | สถิติพลังงานของมิเตอร์ | 5 นาที |
| `simAt(date, min)` | สถานะอุปกรณ์ ณ เวลานั้น | ย้อนดูทั้งวัน | ประวัติ switch/AC + มิเตอร์ | เมื่อเปิดย้อนดู |
| `health()` · `zigbeeDevices()` | CPU, อุณหภูมิ CPU, RAM/ดิสก์ (ใช้/ทั้งหมด), เวลาบูต, สำรองข้อมูลล่าสุด, **`at` เวลาของค่า** · รายการ Zigbee + LQI | หน้า "ระบบปกติ" (ค่าเก่ากว่า 2 นาที → เหลือง "ค่าค้าง") | System Monitor · HA backup · Zigbee2MQTT | 30 วินาที |
| `edge()` | `{serverOk, lastSync, queue, latency, sw}` | หน้า "ระบบปกติ" (Edge A3-4) | heartbeat ของ Edge จาก Server | 30 วินาที |
| `weatherNow()` | `{t, hum, icon, label}` | ชิปอากาศ | `weather.*` | 10 นาที |

รูปแบบเต็มอยู่ใน `docs/DASHBOARD_EXTRAS.md` → "Data source"

**ส่งสถานะเข้า (push):** ถ้าใช้ websocket เรียก `VillageExtras.pushState({devices, ac, occupancy})` แทนการ poll ได้

## 4 · คำสั่งออกจาก dashboard (`village:command`)

ทุกครั้งที่ผู้ใช้กด (หรือระบบสั่งเอง) จะส่ง event 1 ครั้ง:

```js
window.addEventListener('village:command', e => {
  const { house, key, on, source, setpoint, mode, kind, at } = e.detail;
  // house: 'a3-4' (รหัสบ้านจาก config/houses/<id>.js)
  // key: lightA3 | lightMiddle | lightA4 | acA3 | acA4 | tv …
  // source: device | quick | leave | schedule | alert | auto
  // kind: 'breaker' | 'main' = เหตุการณ์จำลอง เบรกเกอร์จริงสั่งจากระบบไม่ได้ → ข้ามได้
});
```

ตัวอย่างการแปลงเป็นคำสั่ง HA (`switch.turn_on`, `climate.set_hvac_mode`, `climate.set_temperature`) อยู่ใน `village_data_source.example.js`
ถ้ากฎปิดเองรันบน Edge แล้ว ให้ข้าม event ที่ `source:'auto'` เพื่อไม่ให้สั่งซ้ำ

## 5 · API ที่ dashboard คาดหวังจาก Server (ชื่อเป็นตัวอย่าง)

> รายละเอียดเต็ม + schema + server จำลอง + ตัวตรวจ: `docs/API_V1.md` · ลองเลย: `node tools/mock_server.js` แล้วเปิด `/app/room_3d_preview_v2.html?source=api`

**รหัสบ้าน (`house`) อยู่ในทุกการส่งข้อมูล** เพื่อให้ Server ตัวเดียวดูแลได้หลายบ้านในอนาคต (A3-4 = `a3-4`):

- ทุก request จาก dashboard มี `?house=a3-4` · Server ตอบเฉพาะ entity ของบ้านนั้น
- ทุกคำสั่ง (`village:command` และ body ของ `POST /api/ha/service`) มี `house`
- `VillageExtras.pushState({house, …})`: ถ้า `house` ไม่ตรงกับหน้าที่เปิดอยู่จะถูกข้าม (กันข้อมูลบ้านอื่นเข้ามาผิดหน้า)
- ข้อความ Edge → Server มี `house`, `site`, `edge` (`config/edge_payload.example.json`)
- ในเบราว์เซอร์: อ่านได้จาก `window.IV_HOUSE.id` หรือ `VillageExtras.house` · การตั้งค่า/บันทึกในเครื่องเก็บแยกตามบ้าน (`iv-extras:a3-4`, `iv-activity:a3-4`)


| Method · path | ใช้ทำอะไร |
|---|---|
| `GET /api/ha/states?house=a3-4` | ค่าล่าสุดของทุก entity ของบ้านนี้ (Server ใส่ token ฝั่ง Server) |
| `POST /api/ha/service?house=a3-4` | ส่งคำสั่ง `{house, domain, service, data}` ไป Edge / HA ของบ้านนี้ |
| `GET /api/history?house=a3-4&room=A3&kind=climate\|people` | ประวัติวันนี้สำหรับกราฟ |
| `GET /api/edge/status?house=a3-4` | heartbeat ของ Edge บ้านนี้ → `edge()` |
| `GET /api/bookings/today?house=a3-4` | การจองวันนี้สำหรับ Signage `[{title, host, start, end, seats}]` |
| `GET /api/cameras?house=a3-4` | สถานะกล้องนับคน `[{id, room, online, seen, fps, conf}]` |

ข้อความที่แนะนำให้ Edge ส่งขึ้น Server: `config/edge_payload.example.json` (คน, อุณหภูมิ, มิเตอร์, สถานะอุปกรณ์, สถานะกฎปิดเอง, heartbeat)

## 6 · กฎปิดเองตามจำนวนคน (ให้รันบน Edge)

| เงื่อนไข | สั่ง |
|---|---|
| ห้องไม่มีคน 5 นาที | ปิดไฟห้องนั้น (ไฟทางเชื่อมเมื่อว่างทั้ง 2 ห้อง) |
| ห้องไม่มีคน 30 นาที | ปิดแอร์ห้องนั้น |
| 17:00 / 17:15 | ปิดแอร์ / ปิดไฟ (ยกเว้นห้องที่ Bypass) |
| Bypass รายห้อง | ไม่สั่งอะไรในห้องนั้น |

- กล้อง 2 ตัวนับทั้งอาคาร ไม่จำกัดเขต (ตกลง 16 ธ.ค.) · แต่ละตัวเห็นราว 80–90% ช่วยกันปิดมุมอับ
- **ต้องรวมคนซ้ำข้ามกล้อง:** คนที่อยู่ตำแหน่งเดียวกันบนพื้น (ห่าง < 0.5 ม.) และเคลื่อนไหวพร้อมกัน 1–2 วินาที = คนเดียว · ห้องดูจากตำแหน่งคน ไม่ใช่ดูว่ากล้องไหนเห็น
- ต้องมี: เวลา 2 กล้องตรงกัน (NTP, คลาด < 0.1 วินาที) · ปรับเทียบตำแหน่งกล้องกับพื้น (จุดอ้างอิง ≥ 4 จุด) · กล้องส่งตำแหน่งคนรายเฟรมได้ (ถาม Cogniser; ถ้าไม่ได้ใช้ Frigate อ่านจาก NVR)
- กล้องหลุด 1 ตัว: อีกตัวนับต่อ (ครอบคลุมราว 85%) · หลุดทั้ง 2 ตัว: ค่าค้าง + หยุดกฎปิดเองทุกห้อง

dashboard มีเดโมของกฎนี้ (ชิป 👤 → "เร่งเวลาเดโม") ไว้ให้ดูว่าควรทำงานอย่างไร

## 7 · Signage หน้าบ้าน (`app/signage.html`)

จอจริงใช้ `app/signage.html?source=api` (อ่านจาก server เองตาม `docs/API_V1.md`) · หรือใส่ `window.VillageSignageSource = { bookingsToday(), occupancy(room), reading(room) }` ก่อน script ของหน้า หรือเปิดคู่กับ dashboard ในเบราว์เซอร์เดียวกัน (รับค่าผ่าน BroadcastChannel `iv-twin`)
ตัวเลือก URL: `?source=api` `?capacity=8` `?lang=en` `?kiosk`

> ข้อมูลเฉพาะของบ้าน (ห้อง, อุปกรณ์, กล้อง, ความจุ, ค่าไฟ, เกณฑ์ปิดเอง/อุณหภูมิ, ช่อง `entity`) อยู่ใน `config/houses/a3-4.js` ดู `docs/HOUSE_CONFIG.md`

## 8 · คำถามที่ยังค้าง

รวมคำถามวันที่ 15–16 ธ.ค. 2569 · ข้อที่ทำให้งานติดมากที่สุด: **2, 7, 14**

**กล้องนับคน**

1. Cogniser ส่งจำนวนคนออกทางไหน: API, MQTT หรือผ่าน Frigate
2. **ส่งตำแหน่งคนในแต่ละเฟรมได้ไหม (กรอบหรือจุดเท้า)** ต้องใช้สำหรับรวมคนที่กล้อง 2 ตัวเห็นซ้ำกัน · กล้อง A3 มุม NE, A4 มุม SW (ทะแยงกัน) นับทั้งอาคาร
3. Cogniser รวมผลข้ามกล้องเองได้ไหม ถ้าได้ dashboard จะง่ายขึ้นมาก
4. ตั้งเวลา 2 กล้องให้ตรงกันด้วย NTP ได้ไหม (คลาดกันไม่เกิน 0.1 วินาที)
5. ขอวัดจุดอ้างอิงบนพื้นอย่างน้อย 4 จุดต่อกล้อง เพื่อเทียบตำแหน่งในภาพกับตำแหน่งบนพื้น
6. ~~NVR ยี่ห้อ/รุ่นอะไร~~ → **ได้แล้ว 22 ธ.ค.: Dahua NVR5864-EI2** (`docs/IOT_HARDWARE.md`) · บันทึกภาพลง memory ของกล้อง ไม่มีดิสก์ใน NVR · ผู้มีสิทธิ์ดูภาพย้อนหลัง: เจ้าหน้าที่ IV และทีมที่จะรับ asset ในอนาคต (บัญชีดูอย่างเดียว)

**แอร์และรีโมต**

7. **แอร์ A3/A4 คุมผ่าน Wi-Fi หรือ IR** (IoT list เดิมเขียน IR แผนใหม่เขียน Wi-Fi)
8. IR remote มีตัวเดียว แต่ต้องคุมแอร์ 2 เครื่องและทีวี จะซื้อเพิ่มอีกตัวไหม
9. ล้างแผ่นกรองแอร์ครั้งล่าสุดเมื่อไร เพื่อตั้งค่าเริ่มต้นของรอบบำรุงรักษา (ตอนนี้เตือนทุก 400 ชั่วโมงคอมเพรสเซอร์)

**ไฟและมิเตอร์**

10. สวิตช์ 3 ช่องตรงกับไฟ A3, ทางเชื่อม, A4 จริงไหม
11. มิเตอร์เป็นรุ่น Zigbee หรือ Wi-Fi
12. หลอดไฟแต่ละห้องรวมกี่วัตต์ ตอนนี้ตั้งไว้ 36 W เพื่อใช้มิเตอร์ยืนยันว่าไฟติดจริง
13. ค่าไฟคิดแบบอัตราปกติหรือ TOU และกี่บาทต่อหน่วย (ตอนนี้ใช้ค่าสมมติ 4.18 ฿/kWh)

**เซนเซอร์และ Edge**

14. **entity id จริงใน Home Assistant** ของเซนเซอร์อุณหภูมิ/ความชื้น กล้อง และอุปกรณ์อื่น
15. จะติดเซนเซอร์อุณหภูมิ/ความชื้นห้องละตัวไหม
16. Edge จะเปิด System Monitor (CPU, RAM, SD, อุณหภูมิ) และส่งสถานะทุก 60 วินาทีได้ไหม
17. backup ของ Edge ทำเมื่อไร และบ่อยแค่ไหน (dashboard แจ้งเตือนถ้าเกิน 36 ชั่วโมง)

**การจองห้อง**

18. ห้อง A3-4 จุได้ 8 ที่นั่งจริงไหม และมีกี่ประตู
19. ระบบจองห้องมี API ไหม และส่งข้อมูลอะไรได้บ้าง (ที่ใช้ตอนนี้คือ ชื่อ, ผู้จอง, เวลาเริ่ม-จบ, จำนวนที่นั่ง)

**อื่น ๆ**

20. บ้าน Smart Cowork คือหลังไหน (หลังที่มีแอร์ 2 เครื่องและไฟ 3 จุด)

## 9 · ความปลอดภัย

- ห้ามใส่ token, URL หรือรหัสผ่านของ Home Assistant ใน repo หรือในเบราว์เซอร์ ให้ Server เป็นคนถือ token
- โฟลเดอร์ `assets/home assistant/` ถูก git ignore ไว้ ห้ามแชร์
- ภาพจากกล้องไม่ต้องส่งมา dashboard ให้ส่งแค่ตัวเลขจำนวนคน (PDPA)

## ไฟล์ที่เกี่ยวข้อง

- `app/village_data_source.example.js` ตัวอย่างเสียบค่าจริงครบทุกฟังก์ชัน (ยังไม่โหลด)
- `config/edge_payload.example.json` ข้อความ Edge → Server ที่แนะนำ
- `docs/DASHBOARD_EXTRAS.md` รายละเอียดฟีเจอร์และรูปแบบข้อมูล
- `docs/IOT_HARDWARE.md` ฮาร์ดแวร์, กล้อง, NVR
