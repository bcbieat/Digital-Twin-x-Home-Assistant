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

- เว็บ Digital Twin: `https://<sub domain>/` · หน้า Signage: `/app/signage.html`
- อ่านข้อมูลจาก server นี้: `https://<sub domain>/app/room_3d_preview_v2.html?source=api`
- อัปเดต: `git pull && docker compose up -d --build` · ข้อมูลอยู่ใน volume `pgdata` ไม่หายเมื่อ rebuild
- **สำรองอัตโนมัติทุกวัน** (service `backup`): 02:30 น. + ครั้งแรกตอนเริ่มระบบ → `server/backups/iv_twin_YYYY-MM-DD_HHMM.sql.gz` เก็บ 14 วัน (ตั้งใน `.env`: `BACKUP_AT`, `BACKUP_KEEP_DAYS`, `BACKUP_DIR` — แนะนำชี้ไปดิสก์อีกลูกหรือ network share เผื่อเครื่องเสีย)
- สำรองเดี๋ยวนี้: `docker compose exec backup sh /backup.sh now` · ดูผล: `docker compose logs backup`
- กู้คืน: `gunzip -c backups/<ไฟล์>.sql.gz | docker compose exec -T db psql -U iv -d iv_twin`
- กล่องหาย/key หลุด: `docker compose exec api node src/add_device.js --disable v1-a3-4` แล้วออก key ใหม่

## 2. กล่อง V1 ส่งข้อมูล (พี่อั๋น)

`POST https://<sub domain>/api/v1/ingest` · header `Authorization: Bearer <key ของกล่อง>` · body JSON

```json
{
  "house": "a3-4",
  "at": "2026-12-22T13:00:05+07:00",
  "counts": [ { "room": "A3", "n": 3, "camera": 1 }, { "room": "A4", "n": 1, "camera": 2 } ],
  "cameras": [ { "id": 1, "online": true, "fps": 12, "conf": 0.91 }, { "id": 2, "online": true, "fps": 12 } ]
}
```

- รูปแบบอื่นที่รับได้: `{"room":"A3","n":3}` · `{"camera":1,"count":3}` · `{"people":{"A3":3,"A4":1}}` · ส่งหลายข้อความเป็น array ได้
- `house` ไม่ใส่ก็ได้ (ใช้บ้านของ key) · `at` ไม่ใส่ = เวลาที่รับ · เวลาต้องตรง (NTP) ล้ำอนาคตเกิน 5 นาทีไม่รับ
- ห้อง A3-4: `A3`, `A4`, `TRANSITION` · กล้อง `1` = A3, `2` = A4 (`config/houses/a3-4.js`)
- แนะนำส่งทุก 5–10 วินาที หรือเมื่อจำนวนเปลี่ยน · ไม่มีข้อมูลเกิน 120 วิ = ถือว่ากล้อง/ห้องขาดการติดต่อ
- ตอบ `200 {"ok":true}` · `202 {"ok":false,"error":"…"}` = อ่านไม่ได้แต่**เก็บข้อความดิบไว้แล้ว** (ไม่ต้องส่งซ้ำ แจ้งเราแก้ตัวอ่าน) · `401` key ผิด
- **ถ้ากล่องส่งรูปแบบอื่นอยู่แล้ว** ส่งตัวอย่างมา 1 ข้อความ เราปรับตัวอ่านให้ (ข้อความที่ส่งมาก่อนหน้าอ่านย้อนหลังได้จากตาราง `ingest_raw`)
- ไม่ส่งภาพหรือข้อมูลระบุตัวคน (PDPA) ส่งแค่จำนวน

## 3. ระบบเช็คอินดึงข้อมูล (พี่มิ้นต์)

ทุก request มี `?house=a3-4` · ถ้าตั้ง `READ_API_KEY` ต้องส่ง `Authorization: Bearer <READ_API_KEY>`

| Method · path | ได้อะไร |
|---|---|
| `GET /api/v1/occupancy?house=a3-4` | คนตอนนี้ต่อห้อง `{total, rooms:[{room, n, at, stale}]}` · `stale:true` = ไม่มีข้อมูลใหม่เกิน 120 วิ |
| `GET /api/v1/occupancy/history?house=a3-4&room=A3&from=…&to=…&bucket=hour` | ประวัติ `{rows:[{t, avg, max, samples}]}` · bucket `10min` / `hour` / `day` · ไม่เกิน 93 วันต่อครั้ง |
| `GET /api/v1/cameras?house=a3-4` | สถานะกล้อง `[{id, room, online, seen, fps, conf}]` |
| `GET /api/houses` | รายชื่อบ้าน |
| `GET /api/health` | server + database ปกติไหม |

ต่อ database ตรงก็ได้ (เปิด port ใน `docker-compose.yml` เฉพาะในวง LAN): ตาราง `people_counts`, view `people_now` (ค่าล่าสุดต่อห้อง), `camera_status`, `ingest_raw`

## 4. ยังไม่มีใน server นี้

- ค่าจาก Home Assistant (มิเตอร์, แอร์, ไฟ, อุณหภูมิ) = `/api/ha/states`, `/api/ha/service` ใน `docs/API_V1.md` · หน้า Digital Twin แสดงส่วนนั้นเป็น "ขาดการติดต่อ" จนกว่าจะต่อ
- ระบบยืนยันตัวตนผู้ใช้เว็บ (ใครสั่งเปิด/ปิดได้) → ต้องมีก่อนเปิดให้สั่งอุปกรณ์จริง
- ทดสอบแล้ว (22 ธ.ค.): สำรอง/กู้คืน (ข้อมูลครบ), รอบเวลารายวัน, ลบไฟล์เกิน 14 วัน · API + PostgreSQL 16 จริง 15 กรณี (รูปแบบต่าง ๆ, key ผิด, บ้าน/ห้องผิด, เวลาล้ำอนาคต, ส่งเป็นชุด, ประวัติ, สถานะกล้อง) และ Digital Twin อ่านจำนวนคนจาก server นี้ได้ · `docker compose` ตรวจไฟล์ผ่าน แต่ยังไม่ได้รันจริงบน Docker (เครื่องทดสอบดึง image ไม่ได้) → รันครั้งแรกบน Server IV แล้วเช็ก `/api/health`
