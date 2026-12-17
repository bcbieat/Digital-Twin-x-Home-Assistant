# Village Twin API v1

API ที่ dashboard ใช้คุยกับ Server กลาง (Server อ่าน/สั่ง Home Assistant ของแต่ละบ้านผ่าน Edge)
รูปแบบข้อมูลทุกตัวอยู่ใน `docs/api/v1/*.schema.json` (JSON Schema)

## กติกา

- **ทุก request ต้องมี `?house=<id>`** (A3-4 = `a3-4`, ดู `docs/HOUSE_CONFIG.md`) · ไม่มี → `400` · ไม่รู้จักบ้าน → `404` · ตอบเฉพาะข้อมูลของบ้านนั้น
- คำสั่ง (`POST`) มี `house` ใน body ด้วย · ถ้าไม่ตรงกับ `?house=` → ปฏิเสธ (`409`)
- error ทุกตัวตอบ `{"error": "ข้อความ"}`
- แนะนำ header `X-IV-API: 1`
- token ของ Home Assistant อยู่ที่ Server เท่านั้น ห้ามส่งให้เบราว์เซอร์

## Endpoints

| Method · path | ตอบ (schema) | dashboard ใช้ที่ |
|---|---|---|
| `GET /api/houses` | `houses` · รายชื่อบ้าน (ไม่บังคับ เตรียมไว้สำหรับผังรวม) | — |
| `GET /api/ha/states?house=` | `states` · state ของทุก entity ในบ้าน | มิเตอร์, แอร์, ไฟ, อุณหภูมิ, คน, ระบบ |
| `POST /api/ha/service?house=` | รับ `service_request` · ตอบ `service_response` | ปุ่มเปิด/ปิด, ตั้งอุณหภูมิ |
| `GET /api/edge/status?house=` | `edge_status` (= ข้อความ Edge → Server, `config/edge_payload.example.json`) | หน้าระบบ · Edge เงียบเกิน 90 วิ = offline |
| `GET /api/history?house=&room=&kind=climate` | `history_climate` · วันนี้ ทุก 10 นาที | กราฟอุณหภูมิ |
| `GET /api/history?house=&room=&kind=people` | `history_people` · วันนี้ รายชั่วโมง | กราฟคน, Today overview |
| `GET /api/bookings/today?house=` | `bookings` | การจอง, Signage, แจ้งเตือนจอง/ไม่มา |
| `GET /api/cameras?house=` | `cameras` | สถานะกล้องนับคน |

entity id ที่ dashboard อ่าน: ใส่ใน `config/houses/<id>.js` (ช่อง `entity`) หรือใน `ENTITY` ของ `app/village_data_source.example.js`

## สัญญาระหว่าง data source กับ dashboard (ฝั่งเบราว์เซอร์)

- `VillageDataSource.status()` → `{ok, lastOk, error}` · `ok:false` = dashboard ขึ้น "ขาดการติดต่อ"
- หลังส่งคำสั่ง: `window.dispatchEvent(new CustomEvent('village:command-ok'|'village:command-failed', {detail:{house, key, on, error}}))`
- ค่าที่ไม่มี: คืน `{offline:true}` (มิเตอร์/อุณหภูมิ), `{st:'nodata'}` (แอร์), `[]` (ประวัติ/การจอง), กล้อง `online:false` — **ห้ามคืนค่าเดโม**
- ดูพฤติกรรมทั้งหมดใน `docs/GO_LIVE_CHECKLIST.md`

## ลองต่อกับ server จำลอง (ไม่ต้องติดตั้งอะไร, Node 18+)

```
node tools/mock_server.js
```
แล้วเปิด `http://localhost:8787/app/room_3d_preview_v2.html?source=api`

- `?source=api` = หน้าเว็บอ่านข้อมูลผ่าน `village_data_source.example.js` แทนข้อมูลจำลองในหน้า (แถบบนขึ้น `LIVE · …`)
- กดเปิด/ปิดไฟหรือแอร์ใน dashboard → server จำลองเปลี่ยนสถานะ → มิเตอร์และอุณหภูมิห้องเปลี่ยนตาม
- จำลองปัญหา: `POST /api/mock/fault?house=a3-4` body `{"fault":"edge-offline"}` · `"meter-offline:A3"` · `"sensor-offline:A4"` · `"camera-offline:2"` · `"ac-fail:acA4"` · `"api-down"` (ทุก endpoint ตอบ 503) · `"clear"`
- หน้าเว็บบน Vercel ชี้มาที่ server ในเครื่องได้: `…/room_3d_preview_v2.html?source=api&api=http://localhost:8787`

server จำลองไม่มีระบบยืนยันตัวตน ค่าทั้งหมดเป็นค่าสมมติ ใช้ในเครื่องเท่านั้น (ฟังที่ 127.0.0.1)

## ตรวจ Server จริงด้วยชุดเดียวกัน

```
node tools/check_api.js https://<server> a3-4            # อ่านอย่างเดียว
node tools/check_api.js https://<server> a3-4 --write    # + ลองเปิด/ปิดไฟดวงแรกแล้วคืนค่าเดิม (ไฟจริงจะติด/ดับ)
```
ตรวจ: รหัสบ้าน (400/404/409), รูปแบบข้อมูลทุก endpoint ตาม schema, entity ใน config ครบไหม, ค่าเก่าเกิน 15 นาที, Edge ส่งข้อความล่าสุดเมื่อไร, id กล้องตรง config
