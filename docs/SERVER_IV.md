# Server IV: รับข้อมูลกล้อง + Digital Twin (ตามประชุม 22 ธ.ค.)

กล่อง V1 นับคนได้แล้ว → ส่งเข้า **REST API** บน Server IV → เก็บใน **PostgreSQL** → ระบบเช็คอิน (พี่มิ้นต์) และ Digital Twin ดึงไปใช้
ทั้งหมดอยู่ในโฟลเดอร์ `server/` รันด้วย Docker คำสั่งเดียว

```
กล่อง V1 ──POST /api/v1/ingest──▶ API (Node) ──▶ PostgreSQL
                                     │
       ระบบเช็คอิน ◀── GET /api/v1/occupancy, /history, /cameras
       Digital Twin (เว็บบน sub domain เดียวกัน) ◀──┘
```

## 1. ติดตั้งบน local server ของ IV (ทีมพี่อั๋นเตรียม server · อ.ดอน ผูก sub domain)

ระบบรันบน **local server ของ IV** (ตกลง 22 ธ.ค.) · ต้องมี Docker + Docker Compose และ sub domain ที่ชี้มาที่ server (HTTPS ทำที่ reverse proxy ของ IV)

```
git clone <repo> iv_3d_iot_project && cd iv_3d_iot_project/server
cp .env.example .env          # ตั้ง POSTGRES_PASSWORD (ยาว สุ่ม) · WEB_PORT = port ที่ sub domain ชี้มา
docker compose up -d --build
curl http://localhost:8080/api/health        # {"ok":true,"db":true,...}
docker compose exec api node src/add_device.js v1-a3-4 a3-4 "กล่อง V1 บ้าน A3-4"   # ได้ key ของกล่อง (แสดงครั้งเดียว)
```

- เว็บ Digital Twin: `https://<sub domain>/` · หน้า Signage: `/app/signage.html?source=api&kiosk` (ต้องมี `?source=api` ไม่งั้นจอแสดงข้อมูลจำลอง · ค่าที่ยังไม่ได้ต่อขึ้น "—" หรือ "ยังไม่ได้เชื่อมต่อ")
- อ่านข้อมูลจาก server นี้: `https://<sub domain>/app/room_3d_preview_v2.html?source=api`
- อัปเดต: `git pull && docker compose up -d --build && docker compose restart web` (บรรทัดท้ายให้เว็บอ่านค่าตั้งใหม่) · ข้อมูลอยู่ใน volume `pgdata` ไม่หายเมื่อ rebuild
- **สำรองอัตโนมัติทุกวัน** (service `backup`): 02:30 น. + ครั้งแรกตอนเริ่มระบบ → `server/backups/iv_twin_YYYY-MM-DD_HHMM.sql.gz` เก็บ 14 วัน (ตั้งใน `.env`: `BACKUP_AT`, `BACKUP_KEEP_DAYS`, `BACKUP_DIR` — แนะนำชี้ไปดิสก์อีกลูกหรือ network share เผื่อเครื่องเสีย)
- สำรองเดี๋ยวนี้: `docker compose exec backup sh /backup.sh now` · ดูผล: `docker compose logs backup`
- กู้คืน: `gunzip -c backups/<ไฟล์>.sql.gz | docker compose exec -T db psql -U iv -d iv_twin`
- กล่องหาย/key หลุด: `docker compose exec api node src/add_device.js --disable v1-a3-4` แล้วออก key ใหม่

## 2. กล่อง V1 ส่งข้อมูล (พี่อั๋น) — ตามรูปแบบจริงของกล่อง (ตอบ 22 ธ.ค.)

`POST https://<sub domain>/api/v1/ingest?key=<key ของกล่อง>` · body = JSON ของกล่องตามเดิม ไม่ต้องแก้

กล่องใส่ header เองไม่ได้ → ส่ง key ทาง URL (`?key=`) · nginx ไม่บันทึก query string ลง log · ข้อความใหญ่ได้ถึง 6 MB

```json
{ "id": "e1a27…", "boxCode": "BOX-001", "equipmentId": "0A442E08D77448FC9F6CF44622432204", "equipmentName": "A3-A4 2",
  "taskName": "Density detection", "installationLocation": "A3-A4", "sendTime": 1797846604000, "strRes": "1", "imageUrl": "<base64 JPEG>" }
```

| ช่อง | ใช้ทำอะไร |
|---|---|
| `strRes` | จำนวนคน (ข้อความ → แปลงเป็นตัวเลข) |
| `equipmentName` / `equipmentId` | กล้องตัวไหน → จับคู่กับ `config/houses/a3-4.js` → `cameras[].box` (ยืนยัน 22 ธ.ค.: `A3-A4` = กล้อง 1 · `A3-A4 2` = กล้อง 2) |
| `sendTime` | เวลา (epoch มิลลิวินาที) · ต่างจากนาฬิกา server ไม่เกิน 10 นาที หรือเร็วกว่า server → ใช้เวลาที่ server ได้รับแทน · ช้ากว่า 10 นาที → เก็บเป็นประวัติอย่างเดียว และกล้องขึ้นขาดการติดต่อ · คำตอบมี `warning` ให้ตรวจนาฬิกากล่อง (NTP) |
| `imageUrl` | **ไม่เก็บ** (PDPA) — ระบบตัดภาพทิ้งก่อนบันทึก เหลือแค่ขนาด |

- กล่องส่งเฉพาะตอนเจอคน → **ไม่มีข้อความเกิน 60 วิ (`EMPTY_AFTER_S`) = 0 คน**
- จำนวนคนเป็นของ**แต่ละกล้อง** ตามความถี่ที่ตั้งในกล่อง · กล้อง 2 ตัวเห็นพื้นที่เดียวกันจากคนละมุม → จำนวนคนทั้งบ้าน = ค่ามากสุดของ 2 กล้อง (ไม่บวกกัน กันนับซ้ำ) · **แยกห้อง A3 / A4 ไม่ได้** (ยืนยัน 22 ธ.ค.) → นับเป็นระดับบ้าน
- ตอบ `200 {"ok":true}` · `202 {"ok":false,"error":"…"}` = อ่านไม่ได้แต่เก็บข้อความ (ไม่มีภาพ) ไว้แล้ว · `401` key ผิด
- รูปแบบเดิมที่เราเสนอ (`counts` / `room` / `n`) ยังรับได้เหมือนเดิม

**ข้อจำกัด (ยืนยัน 22 ธ.ค.):** กล่องตรวจแบบ Density ส่งเฉพาะตอนเจอคน (ค่าเริ่มที่ 1) ส่ง `0` หรือ heartbeat ไม่ได้ → ตอนเงียบ ระบบแยกไม่ออกว่า "ห้องว่าง" หรือ "กล้อง/กล่องเสีย" · ระบบถือว่าเงียบ = ว่าง และสถานะกล้องเป็น "ไม่ทราบ" (`online: null`) · Digital Twin แสดงเป็น "เงียบ · ไม่เจอคน" และกฎปิดเองทำงานต่อ (กล้องที่ยังไม่เคยส่งเลยขึ้นขาดการติดต่อ) · ถ้าต้องการรู้ว่ากล้องเสีย ต้องใช้แหล่งอื่น เช่นสถานะช่องของ NVR หรือ ping กล้อง

## 3. ระบบเช็คอินดึงข้อมูล (พี่มิ้นต์)

ทุก request มี `?house=a3-4` · ถ้าตั้ง `READ_API_KEY` ต้องส่ง `Authorization: Bearer <READ_API_KEY>`

**หน้าเว็บกับ `READ_API_KEY`:** เปิดหน้า Digital Twin / Signage ด้วย `?source=api` ครั้งแรก หน้าเว็บจะถามรหัส ใส่ครั้งเดียวต่อเครื่อง (จำในเบราว์เซอร์นั้น) · จอที่ไม่มีคีย์บอร์ด เปิดครั้งแรกด้วย `…/app/signage.html?source=api&kiosk#key=<READ_API_KEY>` (ส่วนหลัง `#` ไม่ถูกส่งเข้า server และถูกลบออกจาก address) · ลบรหัสออกจากเครื่อง: เปิดด้วย `#key=` เปล่า · รหัสนี้อ่านได้อย่างเดียว ห้ามใช้ key ของกล่องแทน · ตรวจ API: ใส่ `READ_API_KEY` ใน environment ก่อนรัน `tools/check_api.js`

พารามิเตอร์ผิด (เช่น `camera=abc`, `from` ไม่ใช่เวลา, `bucket` ที่ไม่มี) ตอบ `400 {"error":"…"}` บอกเหตุผล

| Method · path | ได้อะไร |
|---|---|
| `GET /api/v1/occupancy?house=a3-4` | คนตอนนี้: `total`, `estimate` (ทั้งบ้าน = ค่ามากสุดของกล้อง), `cameras:[{id, n, lastSeenAt, inferredEmpty}]`, `rooms` (มีเมื่อแหล่งข้อมูลแยกรายห้อง) |
| `GET /api/v1/occupancy/history?house=a3-4&camera=2` (หรือ `&room=A3`) `&from=…&to=…&bucket=hour` | ประวัติ `{rows:[{t, avg, max, samples}]}` · bucket `10min` / `hour` / `day` · ไม่เกิน 93 วันต่อครั้ง |
| `GET /api/v1/cameras?house=a3-4` | สถานะกล้อง `[{id, room, online, seen, fps, conf}]` |
| `GET /api/history?house=a3-4&room=HOUSE&kind=people` | คนทั้งบ้านรายชั่วโมงวันนี้ `[{h, avg, max}]` (ค่ามากสุดของกล้องต่อชั่วโมง, ชั่วโมงที่ไม่มีข้อความ = 0) · ที่ Digital Twin ใช้ |
| `GET /api/houses` | รายชื่อบ้าน |
| `GET /api/health` | server + database ปกติไหม |

ต่อ database ตรงก็ได้ (เปิด port ใน `docker-compose.yml` เฉพาะในวง LAN): ตาราง `people_counts`, view `people_now` (ค่าล่าสุดต่อห้อง), `camera_status`, `ingest_raw`

## 4. ยังไม่มีใน server นี้

- ค่าจาก Home Assistant (มิเตอร์, แอร์, ไฟ, อุณหภูมิ) = `/api/ha/states`, `/api/ha/service` ใน `docs/API_V1.md` · หน้า Digital Twin แสดงส่วนนั้นเป็น "ขาดการติดต่อ" จนกว่าจะต่อ
- ระบบยืนยันตัวตนผู้ใช้เว็บ (ใครสั่งเปิด/ปิดได้) → ต้องมีก่อนเปิดให้สั่งอุปกรณ์จริง
- ทดสอบแล้ว (22 ธ.ค.): สำรอง/กู้คืน (ข้อมูลครบ), รอบเวลารายวัน, ลบไฟล์เกิน 14 วัน · API + PostgreSQL 16 จริง 15 กรณี (รูปแบบต่าง ๆ, key ผิด, บ้าน/ห้องผิด, เวลาล้ำอนาคต, ส่งเป็นชุด, ประวัติ, สถานะกล้อง) และ Digital Twin อ่านจำนวนคนจาก server นี้ได้ · `docker compose` ตรวจไฟล์ผ่าน แต่ยังไม่ได้รันจริงบน Docker (เครื่องทดสอบดึง image ไม่ได้) → รันครั้งแรกบน Server IV แล้วเช็ก `/api/health`
