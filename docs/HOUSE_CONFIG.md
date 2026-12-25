# House config (หนึ่งไฟล์ต่อหนึ่งบ้าน)

Innovative Village มีบ้านหน้าตาคล้ายกันหลายหลัง A3-4 เป็นบ้านต้นแบบ ข้อมูลเฉพาะของบ้านจึงแยกออกจากโค้ดมาไว้ที่
`config/houses/<id>.js` (ตอนนี้มี `a3-4.js`) dashboard (`app/room_3d_preview_v2.html` + `app/room_3d_extras.js`)
และหน้า Signage อ่านค่าจาก `window.IV_HOUSE` แทนค่าที่เคยฝังในโค้ด

- ไฟล์เป็น **ข้อมูลล้วน** (รูปแบบเดียวกับ JSON) ไม่มีฟังก์ชัน, token หรือ URL ของ Home Assistant
- ตรวจไฟล์ก่อน commit ทุกครั้ง: `node scripts/check_house_config.js config/houses/a3-4.js`

## ช่องข้อมูล

| ช่อง | ใช้ทำอะไร | A3-4 |
|---|---|---|
| `schema` | เวอร์ชันรูปแบบไฟล์ | `1` |
| `id` | รหัสบ้าน ตัวพิมพ์เล็ก/ตัวเลข/ขีด ต้องตรงชื่อไฟล์ | `a3-4` (เปลี่ยนได้ถ้าทีมหลังบ้านมีรหัสกลาง) |
| `site`, `name.en/th`, `timezone` | ชื่อพื้นที่และชื่อบ้าน | `innovative-village` |
| `model.glb`, `model.embed`, `model.version` | ไฟล์โมเดล 3D ของบ้าน | v86 |
| `rooms[]` | `id`, ชื่อ, `bounds` = `[xMin, xMax, ความสูง]` (พิกัดเว็บ เมตร) เรียงจาก x น้อยไปมาก | A4, TRANSITION, A3 |
| `capacity` | จำนวนที่นั่งทั้งบ้าน | 8 |
| `tariff` | ค่าไฟ `bahtPerKwh`, `type` (flat / tou), `confirmed` | 4.18 ยังไม่ยืนยัน |
| `breakers[]` | เบรกเกอร์: `key`, `room`, `label`, `detail.th/en` | 8 ตัว |
| `devices[]` | อุปกรณ์: `key`, `kind` (light / ac / outlet / tv / cctv / sensor / other), `panel` (กลุ่มในแผงขวา), `room` (ห้องที่ดูแล), `space` (ตำแหน่งจริง), `circuit` (เบรกเกอร์), `label`, `detail.th/en`, `entity` (entity id ใน HA, ใส่เมื่อได้) | 13 ตัว |
| `pins[]` | หมุดบนโมเดล 3D: `key`, `label` | 9 หมุด |
| `cameras[]` | กล้องนับคน: `id`, `room`, `pos` (x, y, z พิกัดเว็บ), `dir`, `x` (ช่วงที่ดูแล), `color`, `entity` | 2 ตัว |
| `occupancy` | `mode`: `room` (นับรายห้อง) หรือ `house` (นับทั้งบ้าน) · `combine: max` (รวมกล้องด้วยค่ามากสุด) · `emptyAfterS` | `house` · max · 60 วิ (กล่อง V1 แยกห้องไม่ได้ ส่งเฉพาะตอนเจอคน) |
| `autoOff` | ปิดเองตามจำนวนคน: นาทีที่ไม่มีคน, เวลาปิดแอร์/ไฟ, อุปกรณ์ทั้งบ้าน (`house`, โหมด house) หรือต่อห้อง (`rooms`), ไฟที่ใช้ร่วม | 5 / 30 นาที · 17:00 / 17:15 |
| `climate` | ช่วงสบาย, ร้อน, เย็น, ชื้น | 24–27 °C · ร้อน 28.5 · ชื้น 70% |
| `power` | วัตต์ไฟทั้งห้อง (ใช้ยืนยันไฟติดด้วยมิเตอร์), วัตต์แอร์แต่ละโหมด | 36 W |
| `maintenance` | รอบล้างแอร์ (ชั่วโมงคอมเพรสเซอร์), แบตต่ำ %, รอบตรวจหน่วยความจำ Edge (`storageCheckDays`) | 400 ชม. · 20% · 730 วัน |
| `checkin` | ระบบเช็คอินต่อกับ Server แล้วหรือยัง: `connected` (เปลี่ยนเป็น `true` เองเมื่อพี่มิ้นต์อ่านข้อมูลได้จริง) · ใช้ในแผนภาพหน้าสถานะระบบ | `false` |
| `edge` | เครื่อง Edge ของบ้าน: `model`, `vendor`, `arch`, `ramGB`, `storage` (`kind` emmc/sd, `label`, `gb`), `power`, `cooling`, `zigbee` | IRIV SmartHub CM5 · ARM64 · 4 GB · eMMC 32 GB (ยืนยัน 22 ธ.ค.) |

พิกัดเว็บ: จาก Blender (x, y, z) → เว็บ (x, z, −y)

## รหัสบ้านในการส่งข้อมูล (ขั้น 2)

- ทุก request ของ `village_data_source.example.js` มี `?house=<id>` และทุกคำสั่งมี `house`
- `village:command` → `detail.house` · `VillageExtras.pushState({house})` ข้ามข้อมูลของบ้านอื่น
- ข้อความถึงหน้า Signage (BroadcastChannel `iv-twin`) มี `house` · Signage รับเฉพาะบ้านของตัวเอง
- การตั้งค่า/บันทึกในเบราว์เซอร์เก็บแยกตามบ้าน: `iv-extras:<id>`, `iv-activity:<id>` (ค่าเก่าของ A3-4 ย้ายให้เอง)
- Edge: `id` = `edge-<id>` · ไฟล์ CSV ชื่อ `village-twin-<id>-energy-…csv`
- `entity` ที่ใส่ใน config ถูกใช้แทน entity ตัวอย่างใน `village_data_source.example.js`

## สิ่งที่ยังผูกกับ A3-4 (ทำในขั้นถัดไป)

- **โมเดล 3D:** ชื่อวัตถุใน GLB (`DEV_A3_…`, `BREAKER_A4_…`) และการจับคู่วัตถุกับอุปกรณ์ในโค้ดหน้าเว็บ บ้านใหม่ต้องตั้งชื่อตามแบบเดียวกัน (ดู `docs/ASSET_IDENTITY_COORDINATE_CONTRACT.md`)
- **ข้อมูลจำลอง (demo):** แบบจำลองไฟฟ้า/คน/การจองของวันในโหมดเดโมเขียนไว้สำหรับ A3-4 ใช้แสดงผลเท่านั้น หายไปเองเมื่อต่อข้อมูลจริงผ่าน `VillageDataSource`
- **ข้อความบางจุด** ในหน้าเว็บที่เขียนชื่อห้อง A3/A4 ตรง ๆ
- **การเลือกบ้านจาก URL** (`?house=`) และผังรวมหลายบ้าน: รอขั้นถัดไป ตอนนี้หน้าเว็บโหลด `a3-4.js` ตรง ๆ

## เพิ่มบ้านใหม่ (ภาพรวม)

1. ทำโมเดล Blender ตามแบบ A3-4 → export GLB
2. ก๊อป `config/houses/a3-4.js` เป็น `config/houses/<id>.js` แก้ทุกช่อง
3. `node scripts/check_house_config.js config/houses/<id>.js`
4. ทีมหลังบ้านใส่ `entity` และส่งข้อมูลตามรหัสบ้าน (`HANDOFF_BACKEND.md`)
