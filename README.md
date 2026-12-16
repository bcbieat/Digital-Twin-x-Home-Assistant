# Innovative Village A3/A4 Digital Twin

โมเดล 3D ของห้อง A3, A4 และทางเชื่อม พร้อม dashboard บนเว็บสำหรับดูสถานะอุปกรณ์ (ไฟ, แอร์, ปลั๊ก, TV, CCTV, เบรกเกอร์) เตรียมไว้เชื่อมกับ Home Assistant แบบอ่านอย่างเดียว

> **สถานะ:** demo · ข้อมูลอุปกรณ์ทั้งหมดเป็น **mock ในเบราว์เซอร์** ยังไม่ได้เชื่อม Home Assistant หรืออุปกรณ์จริง และเบรกเกอร์เป็น visual-only

- **Demo:** https://iv3diotproject.vercel.app/app/room_3d_preview_v2
- **บันทึกงาน / แผนรายวัน:** [`app/project_management.html`](app/project_management.html)

## เปิดดูในเครื่อง

```
python -m http.server 8000
```

แล้วเปิด <http://localhost:8000/app/room_3d_preview_v2.html> · วิธีเปิดแบบไฟล์ตรง (`file://`) อยู่ใน [`docs/LOCAL_PREVIEW.md`](docs/LOCAL_PREVIEW.md)

## โครงสร้างโฟลเดอร์

| Path | มีอะไร |
|---|---|
| `app/room_3d_preview_v2.html` | Dashboard หลัก (Three.js r128, ไฟล์เดียว) |
| `app/textures/` | texture พื้น / ผนัง / หลังคาที่ dashboard ใส่ตอนโหลด |
| `blender/source/iv_a3_a4_uv_texture_workflow_v16_breakerA3_highend_SINGLE_FILE_v22.blend` | ไฟล์ Blender ต้นฉบับ (ไฟล์ `__pre_*_backup.blend` คือไฟล์สำรองก่อนแก้แต่ละรอบ) |
| `blender/exports/digital_twin_master/` | โมเดลที่เว็บใช้ `a3_a4_transition_visual_master_vNN.glb` (ล่าสุด v85) + `visual_master_web_manifest.json` (รายชื่อ object ที่ส่งขึ้นเว็บ) |
| `blender/scripts/export_visual_master_web.py` | สคริปต์ export จาก Blender |
| `tools/optimize_glb.py`, `tools/make_embed_js.py` | บีบอัด GLB (WebP + Draco) และสร้างไฟล์ fallback สำหรับ `file://` |
| `config/` | mapping อุปกรณ์ และ schema + ข้อมูล mock ของ state / activity / history |
| `docs/` | เอกสารสัญญา (contract), QA และผลวัด performance |
| `assets/` | รูปถ่ายอ้างอิงและ texture ต้นฉบับ (ไม่ขึ้น Vercel) |

## ใช้งาน Dashboard

| ส่วน | ทำอะไร |
|---|---|
| เมนู **Spaces** (ซ้าย) | เลือกทั้งอาคาร / A3 / Transition / A4 — ห้องที่เลือกกระพริบไฮไลต์ในโมเดล 1.5 วินาที และแผงควบคุมด้านขวากรองเฉพาะห้องนั้น (กล้องอยู่มุมบนทุกห้อง) |
| ปุ่ม **Top view** | มุมมองจากด้านบน ซ่อนหลังคา แสดงหมุดอุปกรณ์ให้กด |
| ปุ่ม **Isometric** | เริ่มที่มุมกล้อง CCTV ของห้อง A3 (เลนส์กว้าง) แล้วหมุน ซูม และเลื่อน (คลิกขวาลาก) ได้อิสระ |
| คลิกอุปกรณ์ในโมเดล | เปิดการ์ด **Selected device** พร้อมปุ่มควบคุม (การ์ดนี้ซ่อนอยู่จนกว่าจะเลือกอุปกรณ์) |
| กระดิ่ง 🔔 (แถบบน) | **Alerts & incidents** — วงแดง = จำนวนอุปกรณ์ที่ต้องดู กดเพื่อเปิดรายการ กดรายการเพื่อพากล้องไปที่อุปกรณ์ · ปุ่ม FOCUS FIRST · ปิดด้วยการคลิกข้างนอกหรือ Esc |
| **Mock HA state** (แผงขวา) | พับไว้ตอนเปิดหน้า กดหัวข้อเพื่อเปิด ตัวเลข = จำนวนอุปกรณ์ |
| ปลั๊กอัจฉริยะ | ปิดปลั๊กแล้วอุปกรณ์ที่เสียบอยู่ดับตาม: TV ↔ Transition North, CCTV ↔ A3 NE, นาฬิกาดิจิทัล ↔ A4 NW |
| ปุ่มพระจันทร์ 🌙 (แถบเครื่องมือขวาของโมเดล) | สลับกลางวัน/กลางคืน: กลางคืนแสงในห้องมาจากโคมเพดาน (ปิดโคมแล้วห้องมืด), ไฟประดับเรืองสีอุ่น, วิวนอกหน้าต่างมืด |
| การ์ดห้อง (Spaces) | จำนวนอุปกรณ์และปัญหาคำนวณจาก mock HA จริง เช่น "4 devices · 1 offline" — จุดแดง = offline, จุดเหลือง = warning |
| หมุดอุปกรณ์ | ไอคอนตามชนิด (หลอดไฟ แอร์ กล้อง เบรกเกอร์ ทีวี) เขียว = เปิด เทา = ปิด ฟ้า = ที่เลือก · ชี้หรือแตะเพื่อดูชื่อ · หมุดซ่อนจนโมเดลโหลดเสร็จ |
| แผงขวา แท็บ **อุปกรณ์ / เบรกเกอร์** | เปิดหน้ามาเป็นแท็บอุปกรณ์ (ควบคุมด่วน) กดแท็บเบรกเกอร์เพื่อดูวงจรและปลั๊กที่เสียบอยู่ |
| **Building health** | วัตต์รวม + กราฟเส้น 2 นาทีล่าสุด (เก็บค่าทุก 2 วิ, demo) — ปิดแอร์แล้วกราฟจะดิ่งลง |
| ปุ่มเทอร์โมมิเตอร์ 🌡 | Heatmap อุณหภูมิบนพื้น: น้ำเงิน 24° → เขียว → เหลือง → แดง 28°+ จากเซนเซอร์ห้องของแอร์ A3/A4 พร้อมกล่องค่า |
| ตอนเปิดหน้า | การ์ด "Loading 3D model" แสดง % และ MB ที่โหลดแล้ว |
| หน้าต้อนรับ / ปุ่ม **?** | เปิดครั้งแรกจะมีหน้าอธิบายวิธีใช้ + ปุ่ม "ลองกดดู" 10 อย่าง กด ? บนแถบบนเพื่อเปิดอีกครั้ง (`?nowelcome` ข้ามหน้านี้) |
| ชิปกรอง | ทั้งหมด · ไฟ · อุปกรณ์ · เซนเซอร์ ใต้หัวข้อโมเดล |
| ป้ายห้อง | ชื่อห้อง + อุณหภูมิ + ความชื้นบนพื้นหน้าห้อง กดเพื่อซูมเข้าห้อง |
| ดับเบิลคลิกพื้นห้อง | ซูมเข้าห้อง ใช้ ‹ › ไปห้องข้าง ๆ, ✕ หรือ Esc กลับดูทั้งอาคาร · หมุดที่ซ้อนกันรวมเป็นวงตัวเลข |
| แถบปุ่มลัดด้านล่าง | จำนวนอุปกรณ์ที่เปิด · ก่อนออกจากห้อง (เช็กลิสต์) · ปิดทั้งหมด (เหลือ CCTV) · เปิด/ปิดไฟทั้งหมด · เปิด/ปิดแอร์ทั้งหมด |
| แถบเครื่องมือ ⟲ | **ย้อนดูทั้งวัน**: แถบเวลา 00–24 น. เลื่อน/กดเล่น ย้อนได้ 7 วัน บันทึกประจำวัน กด "กลับมาตอนนี้" เพื่อคืนสถานะจริง |
| แถบเครื่องมือ ⚡ หรือกด Building health | **พลังงานและค่าไฟ**: kWh วันนี้, ค่าไฟ (฿4.18/หน่วย), เทียบวันเดียวกันสัปดาห์ก่อน, รายชั่วโมง, แยกตามที่มิเตอร์วัดได้ (แอร์/อื่น ๆ ต่อตู้), แท็บ 7 วัน, ดาวน์โหลด CSV 30 วัน |
| แถบเครื่องมือ ⚙ | **ตั้งค่าการแสดงผล**: กลางวัน/กลางคืน/อัตโนมัติ, ชื่ออุปกรณ์, ป้ายห้อง, กลุ่มไอคอน, แถบปุ่มลัด — จำไว้ในเบราว์เซอร์ |
| แถบเครื่องมือ ⛶ + คีย์บอร์ด | เต็มจอ · WASD/ลูกศร เลื่อน · Q E หมุน · Shift+↑↓ เงย-ก้ม · + − ซูม · [ ] ห้องถัดไป · / ค้นหา · Esc ออก |
| ช่องค้นหา | ค้นหาอุปกรณ์ หรือพิมพ์คำถาม เช่น "แอร์ห้องไหนเปิดอยู่" "ค่าไฟวันนี้เท่าไร" แล้วกด Enter |
| สภาพอากาศ + นาฬิกา (แถบบน) | อุณหภูมิภายนอก (จำลอง) + เวลาจริง · โหมดอัตโนมัติเปลี่ยนกลางคืนตามเวลา 18:00–06:00 |
| แท็บ **เบรกเกอร์** → มิเตอร์แค้มป์ | ตู้ละการ์ด: V, A, W, PF, % ของเมน 63 A, สาย 1 ไฟรวม, สาย 2 แอร์ (คอมเพรสเซอร์ทำงาน/พัก), kWh และชั่วโมงคอมเพรสเซอร์วันนี้ |
| ป้าย ของจริง / บางส่วน / จำลอง | บอกว่าอุปกรณ์ไหนมีจริงตาม IoT list (`docs/IOT_HARDWARE.md`) · ตั้งค่า → "แสดงเฉพาะอุปกรณ์ที่มีจริง" |
| แอร์ยืนยันด้วยมิเตอร์ | สั่ง IR แล้วรอมิเตอร์ → "มิเตอร์ยืนยัน ✓" หรือ "⚠ ไม่ตอบสนอง" (แจ้งในกระดิ่ง + หมุดแดง) |
| ตั้งค่า → จำลองเหตุการณ์ | แอร์ A4 ไม่ติด · มิเตอร์ A4 ขาดการติดต่อ · ตู้ A3 โหลดสูง · หลังเลิกงาน — ใช้สาธิตการแจ้งเตือน |
| ชิป "ระบบปกติ" (แถบบน) | สถานะ Raspberry Pi 5 และอุปกรณ์ Zigbee 6 ตัว (LQI, เห็นล่าสุด) |
| ชิป "ถัดไป" ในแถบปุ่มลัด | หน้าตั้งเวลา: แอร์/ไฟ/ปิดทั้งหมด ตามเวลาและวัน ทำงานจริงในเดโม |
| ชิป 👤 "A3 · A4" ในแถบปุ่มลัด | ปิดเองตามจำนวนคน (แผน Smart Cowork): ไม่มีคน 5 นาที ปิดไฟ · 30 นาที ปิดแอร์ · 17:00 ปิดแอร์ · 17:15 ปิดไฟ · Bypass รายห้อง · ปรับจำนวนคน − / + และ "เร่งเวลาเดโม" (1 นาที = 1 วินาที) |
| `app/signage.html` | หน้าป้ายหน้าบ้าน (จอแนวนอน/ตั้ง): ชื่องานที่จอง + Artwork, ที่ว่าง / 8 ที่นั่ง, คนและอุณหภูมิรายห้อง, การจองถัดไป · เปิดคู่กับ dashboard ในเบราว์เซอร์เดียวกันจะใช้ค่าจาก dashboard · `?lang=en` `?capacity=8` `?kiosk` |
| `?perf=1` | แสดง HUD เวลาโหลด / FPS / draw calls พร้อมปุ่ม Copy · `?quality=high` หรือ `low` บังคับคุณภาพ |

## สำหรับทีม Backend / Home Assistant

1. **รายการอุปกรณ์และชื่อ object:** [`docs/DEVICE_MAPPING.md`](docs/DEVICE_MAPPING.md) และ [`config/device-mapping.dashboard.json`](config/device-mapping.dashboard.json) — dashboard key, domain ที่เสนอ, ชื่อ node ใน GLB, ตำแหน่ง และวงจรเบรกเกอร์ (`entityId` ยังว่าง รอ inventory จากผู้ดูแล HA)
2. **รูปแบบข้อมูล mock:** [`docs/MOCK_INTEGRATION_SCHEMA.md`](docs/MOCK_INTEGRATION_SCHEMA.md) และ `config/*.schema.json`
3. **ขอบเขตการเชื่อมต่อ:** [`docs/HOME_ASSISTANT_READ_ONLY_DECISION_2026-11-16.md`](docs/HOME_ASSISTANT_READ_ONLY_DECISION_2026-11-16.md), [`docs/HOME_ASSISTANT_INTEGRATION_GATE_2026-11-16.md`](docs/HOME_ASSISTANT_INTEGRATION_GATE_2026-11-16.md)
4. **พิกัดและชื่อ asset:** [`docs/ASSET_IDENTITY_COORDINATE_CONTRACT.md`](docs/ASSET_IDENTITY_COORDINATE_CONTRACT.md)

ห้ามใส่ token, URL ของ Home Assistant หรือรหัสผ่านใดๆ ลงใน repo นี้

## แก้โมเดลแล้ว export ขึ้นเว็บ

1. สำรองไฟล์ `.blend` ก่อนแก้ (`cp` เป็น `..._v22__pre_<งาน>_backup.blend`)
2. แก้ใน Blender แล้วเพิ่มชื่อ object ใหม่ลงใน `visual_master_web_manifest.json`
3. เพิ่มเลข `VERSION` ใน `blender/scripts/export_visual_master_web.py` แล้วรันสคริปต์ใน Blender (Scripting → Run Script) — จะ export, บีบอัดด้วย `tools/optimize_glb.py` (ต้องมี Node.js) และเขียน `.embed.js` ให้
4. เปลี่ยนชื่อไฟล์ `visual_master_vNN` ใน `app/room_3d_preview_v2.html` (2 จุด), `docs/DEVICE_MAPPING.md` และ `config/device-mapping.dashboard.json`
5. ลบ GLB เวอร์ชันก่อนออก (`git rm`) แล้ว commit เฉพาะ `.glb` ใหม่ (`*.raw.glb` และ `*.embed.js` ไม่ขึ้น git)

รายละเอียด workflow: [`docs/BLENDER_WORKFLOW.md`](docs/BLENDER_WORKFLOW.md) · ตั้งชื่อ object อย่าใช้คำ `GLASS`, `FRAME`, `LEAF`, `PLANT`, `POT`, `WOOD` กับของที่ไม่ใช่สิ่งนั้น เพราะ dashboard ใช้ชื่อในการกำหนดสีวัสดุ · ชื่อที่มี `LIGHT_CEILING`, `OUTLET`, `CAMERA`, `TV`, `BREAKER` จะถูกผูกเป็นอุปกรณ์ · วัสดุที่ Base Color ต่อผ่าน ColorRamp จะ export เป็นสีขาว ให้ใส่สีตรงที่ Base Color หรือใช้ภาพ texture

## Deploy

```
git push origin main
npx vercel --prod
```

(รันในโฟลเดอร์โปรเจกต์)

## ผลวัดและ QA ล่าสุด

- [`docs/PERFORMANCE_2026-12-07.md`](docs/PERFORMANCE_2026-12-07.md) — GLB v83 5.5 MB บนดิสก์ / ส่งจริง ~2.2 MB (Vercel บีบอัด brotli) · iPhone จริง: เปิดครั้งแรกบน 4G พร้อมใช้ 2.5 วินาที, 44 FPS
- [`docs/REALISM_QA_2026-12-07.md`](docs/REALISM_QA_2026-12-07.md) — เทียบภาพถ่ายจริง v35–v79
- [`docs/IOT_HARDWARE.md`](docs/IOT_HARDWARE.md) — รายการอุปกรณ์ IoT จากทีมหลังบ้าน และจับคู่กับ dashboard
- [`docs/DASHBOARD_EXTRAS.md`](docs/DASHBOARD_EXTRAS.md) — ฟีเจอร์ dashboard ชุด 14 ธ.ค. (ไอเดียจาก Homely Nest) + ไอเดียต่อ Home Assistant
- [`docs/REALISM_QA_2026-12-11.md`](docs/REALISM_QA_2026-12-11.md) — v80–v85: เทียบอุปกรณ์/วิดีโอครบทุกมุม, ตรวจชิ้นลอยทั้งโมเดล, กระจกเงาสะท้อนจริง, กลางวัน/กลางคืน, ภายนอกด้านใต้
