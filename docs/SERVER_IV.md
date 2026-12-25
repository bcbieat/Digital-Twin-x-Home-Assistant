# Server IV: รับข้อมูลกล้อง + Digital Twin (ตามประชุม 22 ธ.ค.)

กล่อง V1 นับคนได้แล้ว → ส่งเข้า **REST API** บน Server IV → เก็บใน **PostgreSQL** → ระบบเช็คอิน (พี่มิ้นต์) และ Digital Twin ดึงไปใช้
ทั้งหมดอยู่ในโฟลเดอร์ `server/` รันด้วย Docker คำสั่งเดียว

```
กล่อง V1 ──▶ cndb (CAS) ──HTTPS, พอร์ต 8081──▶ API (Node) ──▶ PostgreSQL
                                                  │
       ระบบเช็คอิน (Hostinger) ◀─ HTTPS ─ พอร์ต 8081: จำนวนคนเท่านั้น + PARTNER_API_KEY
       Digital Twin / Signage (ใน IV) ◀── พอร์ต 8080
```

**เส้นทางใหม่ (พี่อั๋นแจ้ง 25 ธ.ค.):** กล่องส่งตรงมาที่เครื่องนี้ไม่ได้ ตาม policy ของ CAS ข้อมูลต้องเข้าระบบ cndb ก่อน แล้ว cndb ส่งต่อมาที่ลิงก์ HTTPS สาธารณะของเรา → ต้องมี sub domain + HTTPS ก่อน จึงจะมีข้อมูลเข้า

## 1. ติดตั้งบน local server ของ IV (ทีมพี่อั๋นเตรียม server · อ.ดอน ผูก sub domain)

ระบบรันบน **local server ของ IV** (ตกลง 22 ธ.ค.) · ต้องมี Docker + Docker Compose และ sub domain สำหรับระบบเช็คอินที่ชี้มาที่พอร์ต 8081 (HTTPS ทำที่ reverse proxy ของ IV)

**ติดตั้งครั้งแรก:** ทำตาม [ติดตั้งบน Ubuntu 24.04 ทีละขั้น](#ติดตั้งบน-ubuntu-2404-ทีละขั้น) ด้านล่าง · ฉบับย่อสำหรับเครื่องที่มี Docker แล้ว:

```
git clone <repo> iv_3d_iot_project && cd iv_3d_iot_project/server
cp .env.example .env          # ตั้ง POSTGRES_PASSWORD (ยาว สุ่ม) · WEB_PORT = port ที่ใช้ใน IV
docker compose up -d --build
curl http://localhost:8080/api/health        # {"ok":true,"db":true,...}
docker compose exec api node src/add_device.js v1-a3-4 a3-4 "กล่อง V1 บ้าน A3-4"   # ได้ key ของกล่อง (แสดงครั้งเดียว)
```

- เว็บ Digital Twin (ใน IV): `http://<IP ของเครื่อง>:8080/` · หน้า Signage: `/app/signage.html?source=api&kiosk` (ต้องมี `?source=api` ไม่งั้นจอแสดงข้อมูลจำลอง · ค่าที่ยังไม่ได้ต่อขึ้น "—" หรือ "ยังไม่ได้เชื่อมต่อ")
- อ่านข้อมูลจาก server นี้: `http://<IP ของเครื่อง>:8080/app/room_3d_preview_v2.html?source=api`
- อัปเดต: `git pull && docker compose up -d --build && docker compose restart web` (บรรทัดท้ายให้เว็บอ่านค่าตั้งใหม่) · ข้อมูลอยู่ใน volume `pgdata` ไม่หายเมื่อ rebuild
- **สำรองอัตโนมัติทุกวัน** (service `backup`): 02:30 น. + ครั้งแรกตอนเริ่มระบบ → `server/backups/iv_twin_YYYY-MM-DD_HHMM.sql.gz` เก็บ 14 วัน (ตั้งใน `.env`: `BACKUP_AT`, `BACKUP_KEEP_DAYS`, `BACKUP_DIR` — แนะนำชี้ไปดิสก์อีกลูกหรือ network share เผื่อเครื่องเสีย)
- สำรองเดี๋ยวนี้: `docker compose exec backup sh /backup.sh now` · ดูผล: `docker compose logs backup`
- กู้คืน: ทำตาม [กู้คืนข้อมูลจากไฟล์สำรอง](#กู้คืนข้อมูลจากไฟล์สำรอง) (ซ้อมแล้ว 24 ธ.ค.)
- กล่องหาย/key หลุด: `docker compose exec api node src/add_device.js --disable v1-a3-4` แล้วออก key ใหม่

### ติดตั้งบน Ubuntu 24.04 ทีละขั้น

> **ติดตั้งบน IV-SERVER แล้ว 25 ธ.ค. 2569** (ขั้น 0–9 ผ่านครบ) · เครื่องใช้ได้ถึง **31 ม.ค. 2570** ต้องขอต่ออายุก่อนวันนั้น · IP และทางเข้าเครื่องอยู่ในข้อความอนุมัติคำขอ #5 ไม่ใส่ในเอกสารนี้เพราะ repo เป็นสาธารณะ

ทำตามลำดับ คัดลอกทีละกล่อง · เครื่องที่ขอ: 2 vCPU · RAM 4 GB · ดิสก์ 60 GB · ต้องออกอินเทอร์เน็ตได้ และผู้ใช้ต้องใช้ `sudo` ได้

**ขั้น 0. เข้าเครื่อง** (จากเครื่องเรา · ใช้ชื่อผู้ใช้และ IP ที่ได้ตอนอนุมัติ)

```
ssh <ชื่อผู้ใช้>@<IP ของเครื่อง>
```

**IV-SERVER:** `ssh` ตรงไปที่ IP จากวงแลนไม่ได้ (พอร์ต 22 ไม่ตอบ) ให้เข้าผ่านหน้าเว็บที่พี่อั๋นส่งให้ ด้วยอีเมล รหัสทางอีเมล และเลข 6 หลักจากแอป Authenticator · ถ้าวางคำสั่งแล้วมี `^[[200~` นำหน้าหรือ `~` ต่อท้าย (`command not found`) ให้วางใหม่ หรือใส่ `true;` หน้าคำสั่งและ `; true` ท้ายคำสั่ง · ไม่ต้องสั่ง `do-release-upgrade` ที่ขึ้นตอนเข้าเครื่อง เราทดสอบกับ 24.04 เท่านั้น

**ขั้น 1. ตรวจเครื่อง** · ต้องเห็น Ubuntu 24.04 และดิสก์ว่างอย่างน้อย 20 GB

```bash
. /etc/os-release && echo "$PRETTY_NAME"
nproc && free -h && df -h /
```

ตั้งเวลาเป็นเวลาไทย แล้วดูว่า `System clock synchronized: yes` (เวลาผิดทำให้ข้อมูลจากกล่องคลาดเคลื่อน)

```
sudo timedatectl set-timezone Asia/Bangkok && timedatectl
```

**ขั้น 2. ลง Docker**

ถ้าเครื่องมี Docker มาแล้ว (IV-SERVER มี) **อย่าลงซ้ำ** จะชนกับตัวเดิม ให้เช็กว่ามี `buildx` ด้วย:

```bash
docker version --format 'Docker {{.Server.Version}}'; docker compose version; docker buildx version
```

ถ้าขึ้น `unknown command: docker buildx` ให้ลงเพิ่มตัวเดียว (กรณี Docker มาจาก Ubuntu) แล้วไปขั้น 3 · ถ้ารายการบอกว่าจะลบหรือเปลี่ยน `docker.io` ให้ตอบ `n`

```bash
sudo apt-get update && sudo apt-get install docker-buildx
```

ถ้ายังไม่มี Docker ลงจากแหล่งของ Docker เอง ([คู่มือทางการ](https://docs.docker.com/engine/install/ubuntu/))

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git openssl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "$VERSION_CODENAME")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker "$USER"
```

พิมพ์ `exit` แล้ว `ssh` เข้ามาใหม่ 1 ครั้ง สิทธิ์ใช้ Docker จึงมีผล (คนในกลุ่ม `docker` มีสิทธิ์เท่าผู้ดูแลเครื่อง ใส่เฉพาะคนที่ดูแลระบบ) จากนั้นตรวจ:

```bash
docker version --format 'Docker {{.Server.Version}}' && docker compose version
```

**ขั้น 3. ดึงระบบลงเครื่อง** · `--depth 1` = เอาเฉพาะเวอร์ชันล่าสุด (ประวัติทั้งหมดใหญ่กว่า 1 GB)

```bash
git clone --depth 1 https://github.com/bcbieat/Digital-Twin-x-Home-Assistant.git ~/iv_3d_iot_project
cd ~/iv_3d_iot_project/server
```

**ขั้น 4. ตั้งรหัส** · สร้างรหัสฐานข้อมูลและรหัสอ่านข้อมูลแบบสุ่ม เก็บใน `.env` บนเครื่องนี้เท่านั้น

```bash
cd ~/iv_3d_iot_project/server
cp .env.example .env && chmod 600 .env
sed -i "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(openssl rand -hex 24)|; s|^READ_API_KEY=.*|READ_API_KEY=$(openssl rand -hex 24)|" .env
grep -c -E '^(POSTGRES_PASSWORD|READ_API_KEY)=[0-9a-f]{48}$' .env
```

ต้องได้ `2` · ทำครั้งเดียวก่อนเปิดระบบครั้งแรก: ถ้าแก้ `POSTGRES_PASSWORD` ทีหลัง ฐานข้อมูลเดิมยังใช้รหัสเก่า ระบบจะต่อไม่ได้ · เก็บสำเนา `.env` ไว้ในที่เก็บรหัสของทีม ห้ามส่งในแชทหรือขึ้น git

**ขั้น 5. เปิดระบบ** · ครั้งแรกใช้เวลาหลายนาที (ดาวน์โหลดและ build)

```bash
cd ~/iv_3d_iot_project/server
docker compose up -d --build --wait
docker compose ps
curl -s http://localhost:8080/api/health
```

ต้องเห็น 4 บริการ (`db`, `api`, `backup`, `web`) และ `{"ok":true,"db":true,…}` · เปิดจากเครื่องอื่นในวงแลน: `http://<IP ของเครื่อง>:8080/app/room_3d_preview_v2.html?source=api` (หน้าเว็บถามรหัส = `READ_API_KEY`)

**ขั้น 6. ทดสอบด้วยกล่องจำลอง** · ทำก่อนต่อกล่องจริงเท่านั้น

```bash
cd ~/iv_3d_iot_project/server
BOX_KEY=$(docker compose exec -T api node src/add_device.js test-box a3-4 "ทดสอบ" | grep '^ivk_')
READ_KEY=$(grep '^READ_API_KEY=' .env | cut -d= -f2)
curl -s -X POST "http://localhost:8080/api/v1/ingest?key=$BOX_KEY" -H 'Content-Type: application/json' \
  -d "{\"equipmentName\":\"A3-A4\",\"strRes\":\"3\",\"sendTime\":$(date +%s%3N)}"; echo
curl -s -H "Authorization: Bearer $READ_KEY" "http://localhost:8080/api/v1/occupancy?house=a3-4"; echo
```

บรรทัดแรกต้องมี `"ok":true` บรรทัดที่สองต้องมี `"estimate":{"total":3` · รอเกิน 60 วินาทีแล้วสั่งบรรทัดสุดท้ายซ้ำ ต้องเป็น `0`

**ขั้น 7. ทดสอบไฟล์สำรอง**

```bash
cd ~/iv_3d_iot_project/server
docker compose exec -T backup sh /backup.sh now
ls -lh backups/
```

ต้องเห็น `backup ok` และไฟล์ `.sql.gz`

**ขั้น 8. ล้างข้อมูลทดสอบ** · ⚠️ `down -v` **ลบฐานข้อมูลทั้งหมด กู้คืนได้จากไฟล์สำรองเท่านั้น** ใช้ได้เฉพาะตอนนี้ที่ยังไม่มีข้อมูลจริง ห้ามใช้หลังต่อกล่องจริง

```bash
cd ~/iv_3d_iot_project/server
docker compose down -v
docker compose up -d --wait
```

**ขั้น 9. ทดสอบปิด–เปิดเครื่อง** · รอประมาณ 1–2 นาที `ssh` เข้ามาใหม่ แล้วเช็กว่าระบบกลับมาเอง

```
sudo reboot
```

```bash
cd ~/iv_3d_iot_project/server
docker compose ps
curl -s http://localhost:8080/api/health
```

**ขั้น 10. สร้าง key ให้กล่องจริง** · key แสดงครั้งเดียว ส่งให้พี่อั๋นทางช่องทางส่วนตัว

```
cd ~/iv_3d_iot_project/server
docker compose exec api node src/add_device.js v1-a3-4 a3-4 "กล่อง V1 บ้าน A3-4"
```

key นี้ใส่ที่ cndb (ไม่ใช่ที่กล่อง) พร้อมที่อยู่ `https://<sub domain>/api/v1/ingest` · ต้อง[เปิดช่องรับข้อมูล](#เปิดช่องรับข้อมูลจาก-cndb)ก่อน · ตรวจว่าข้อมูลเข้ามา: `docker compose exec api node src/add_device.js --list` ช่อง `last_seen` ต้องเป็นเวลาล่าสุด

**เก็บไฟล์สำรองบนอีกเครื่อง:** เมื่อได้ที่เก็บจากพี่อั๋น ให้ mount ไว้บนเครื่องนี้ก่อน แล้วใส่ path ใน `BACKUP_DIR` ของ `.env` และสั่ง `docker compose up -d backup` · สั่งสำรองตามขั้น 7 แล้วดูว่าไฟล์ไปอยู่ที่อีกเครื่องจริง (ถ้า mount หลุด ไฟล์จะลงดิสก์เครื่องนี้แทนโดยไม่แจ้ง)

**ข้อควรรู้เรื่อง firewall:** พอร์ตที่ Docker เปิดจะข้ามกฎของ `ufw` → คนในวงแลนที่มาถึงเครื่องนี้ได้จะเปิดพอร์ต 8080 ได้ ให้จำกัดที่ firewall ของ IV · ห้ามเปิด 8080 ออกอินเทอร์เน็ต ระบบข้างนอกใช้พอร์ต 8081 ผ่าน HTTPS เท่านั้น

| อาการ | ตรวจ / แก้ |
|---|---|
| `permission denied … docker.sock` | ยังไม่ได้ออกแล้ว `ssh` เข้าใหม่ (ท้ายขั้น 2) |
| `/api/health` ไม่ตอบ หรือ 502 | `docker compose ps` แล้ว `docker compose logs --tail 50 api db` |
| `password authentication failed` | รหัสใน `.env` ถูกแก้หลังเปิดระบบครั้งแรก → ใส่รหัสเดิมกลับ |
| `port is already allocated` | พอร์ต 8080 มีคนใช้ → เปลี่ยน `WEB_PORT` ใน `.env` แล้ว `docker compose up -d` |
| อ่านข้อมูลได้ 401 | ใส่ `READ_API_KEY` ไม่ตรงกับใน `.env` |
| กล่องส่งได้ 401 | key ผิดหรือถูกปิด → ออก key ใหม่ (ขั้น 10) |

### กู้คืนข้อมูลจากไฟล์สำรอง

ใช้เมื่อข้อมูลหายหรือเสีย หรือย้ายไปเครื่องใหม่ · ข้อมูลทั้งหมดจะ**กลับไปเป็นเวลาของไฟล์สำรอง** ข้อมูลที่เข้ามาหลังจากนั้นจะหาย · เครื่องใหม่: ทำขั้น 0–5 ก่อน แล้ววางไฟล์สำรองไว้ใน `server/backups/`

1. เลือกไฟล์ (แก้ชื่อไฟล์ให้ตรงกับที่มี)

```
cd ~/iv_3d_iot_project/server && ls -lh backups/
F=backups/iv_twin_2026-12-24_0230.sql.gz
```

2. สำรองของปัจจุบันเก็บไว้ก่อน เผื่อเลือกไฟล์ผิด (เครื่องใหม่ข้ามได้)

```bash
docker compose exec -T backup sh /backup.sh now
```

3. กู้คืน · ต้องเห็น `restore ok` ถ้าไม่เห็น ข้อมูลเดิมยังอยู่ครบ ให้ลองไฟล์วันก่อนหน้า

```bash
docker compose stop api
gzip -t "$F" && gunzip -c "$F" | docker compose exec -T db psql -U iv -d iv_twin -q -v ON_ERROR_STOP=1 --single-transaction > /dev/null && echo "restore ok"
docker compose up -d --wait
```

4. ตรวจจำนวนข้อมูลและเวลาล่าสุด

```bash
docker compose exec -T db psql -U iv -d iv_twin -c "SELECT count(*), max(measured_at) FROM camera_counts"
curl -s http://localhost:8080/api/health
```

key ของกล่องอยู่ในไฟล์สำรองด้วย กล่องจึงส่งต่อได้โดยไม่ต้องออก key ใหม่ · `.env` **ไม่ได้อยู่ในไฟล์สำรอง** เครื่องใหม่ใช้รหัสชุดใหม่ได้ แต่ถ้า `READ_API_KEY` เปลี่ยน ต้องใส่ใหม่ที่ทุกจอ และถ้า `PARTNER_API_KEY` เปลี่ยน ต้องส่งรหัสใหม่ให้พี่มิ้นต์

### เปิดช่องทางให้ระบบข้างนอก (ระบบเช็คอินบน Hostinger)

ระบบเช็คอินอยู่นอก IV (อ.ดอน ยืนยัน 24 ธ.ค.) จึงมีช่องทางแยกให้ **พอร์ต 8081** อ่านได้แค่จำนวนคนและประวัติจำนวนคน ส่วนอื่นตอบ 404 ทั้งหมด (หน้าเว็บ, สถานะกล้อง) · ปิดอยู่จนกว่าจะตั้ง `PARTNER_API_KEY`

| | พอร์ต 8080 (`WEB_PORT`) | พอร์ต 8081 (`PARTNER_WEB_PORT`) |
|---|---|---|
| ใครใช้ | คนและอุปกรณ์ใน IV | ระบบข้างนอก |
| ได้อะไร | หน้าเว็บ, API ทั้งหมด, รับข้อมูล | อ่าน `/api/v1/occupancy` และ `/api/v1/occupancy/history` · รับข้อมูลที่ `/api/v1/ingest` เมื่อตั้ง `PARTNER_INGEST=on` |
| รหัส | `READ_API_KEY` | อ่าน = `PARTNER_API_KEY` · ส่งข้อมูล = key ของกล่อง (`ivk_…`) (คนละตัว ใช้แทนกันไม่ได้) |
| เปิดออกอินเทอร์เน็ต | **ห้าม** | ได้ ผ่าน sub domain + HTTPS เท่านั้น |

1. สร้างรหัสและเปิดใช้ (สั่งซ้ำ = เปลี่ยนรหัสใหม่ รหัสเก่าใช้ไม่ได้ทันที)

```bash
cd ~/iv_3d_iot_project/server
grep -q '^PARTNER_API_KEY=' .env || echo 'PARTNER_API_KEY=' >> .env
sed -i "s|^PARTNER_API_KEY=.*|PARTNER_API_KEY=$(openssl rand -hex 24)|" .env
docker compose up -d --build --wait
docker compose logs api | grep 'outside channel' | tail -1
```

ต้องเห็น `open` · ถ้าเห็น `closed` แปลว่ารหัสว่าง สั้นกว่า 32 ตัว หรือซ้ำกับ `READ_API_KEY`

2. ทดสอบในเครื่อง · บรรทัดแรกต้องได้ข้อมูล บรรทัดที่สอง (ไม่มีรหัส) ต้องได้ `401` บรรทัดที่สาม (หน้าเว็บ) ต้องได้ `404`

```bash
PARTNER_KEY=$(grep '^PARTNER_API_KEY=' .env | cut -d= -f2)
curl -s -H "Authorization: Bearer $PARTNER_KEY" "http://localhost:8081/api/v1/occupancy?house=a3-4"; echo
curl -s -o /dev/null -w '%{http_code}\n' "http://localhost:8081/api/v1/occupancy?house=a3-4"
curl -s -o /dev/null -w '%{http_code}\n' "http://localhost:8081/app/room_3d_preview_v2.html"
```

3. ให้พี่อั๋นชี้ sub domain + HTTPS มาที่ `http://<IP ของเครื่อง>:8081` (ไม่ใช่ 8080) · ถ้าทำได้ ให้รับเฉพาะ IP ของ Hostinger และ cndb · ต้องไม่มีหน้าล็อกอินคั่น เพราะเป็นระบบเรียกหากัน
4. ส่งที่อยู่ `https://<sub domain>` และรหัสให้พี่มิ้นต์ทางช่องทางส่วนตัว · ให้ **server ของระบบเช็คอิน** เป็นคนเรียก ห้ามเรียกจากหน้าเว็บ (คนเปิดเว็บจะเห็นรหัส) · รหัสส่งทาง header เท่านั้น ใส่ใน URL ไม่ได้

ปิดช่องทาง: ลบค่าหลัง `PARTNER_API_KEY=` ใน `.env` แล้วสั่ง `docker compose up -d` · จอใน IV และช่องรับข้อมูลจาก cndb ไม่กระทบ

### เปิดช่องรับข้อมูลจาก cndb

ใช้พอร์ต 8081 และ sub domain เดียวกับระบบเช็คอิน · ปิดอยู่จนกว่าจะตั้ง `PARTNER_INGEST=on` · **ห้ามแก้ด้วยการเปิดพอร์ต 8080 ออกอินเทอร์เน็ต**

1. อัปเดตระบบและเปิดช่อง

```bash
cd ~/iv_3d_iot_project/server
git pull
grep -q '^PARTNER_INGEST=' .env || echo 'PARTNER_INGEST=' >> .env
sed -i 's|^PARTNER_INGEST=.*|PARTNER_INGEST=on|' .env
docker compose up -d --build --wait && docker compose restart web
docker compose logs api | grep 'outside channel' | tail -1
```

ต้องเห็น `ingest open`

2. ทดสอบในเครื่อง · ไม่มี key ต้องได้ `401` (ได้ `404` = ยังไม่เปิด)

```bash
curl -s -o /dev/null -w '%{http_code}\n' -X POST -d '{}' http://localhost:8081/api/v1/ingest
```

3. เมื่อ sub domain พร้อม สั่งแบบเดียวกันจากเครื่องข้างนอกที่ `https://<sub domain>/api/v1/ingest` ต้องได้ `401` เช่นกัน · ถ้าได้หน้าล็อกอินหรือ `302` แจ้งพี่อั๋น
4. แจ้งพี่อั๋นให้ตั้งใน cndb: `POST https://<sub domain>/api/v1/ingest` + header `Authorization: Bearer <key>` · ถ้า cndb ใส่ header ไม่ได้ ใช้ `?key=<key>` ท้ายลิงก์แทน (ปลอดภัยน้อยกว่า เพราะลิงก์อาจถูกบันทึกระหว่างทาง)

ปิดช่อง: ลบคำว่า `on` หลัง `PARTNER_INGEST=` แล้วสั่ง `docker compose up -d` · key หลุด: ปิด key เก่าแล้วออกใหม่ (ขั้น 10)

## 2. กล่อง V1 ส่งข้อมูล (พี่อั๋น) — ตามรูปแบบจริงของกล่อง (ตอบ 22 ธ.ค.)

`POST https://<sub domain>/api/v1/ingest` ส่งโดย cndb (กล่องส่งเข้า cndb ก่อน) · key ใน header `Authorization: Bearer <key>` หรือ `?key=` · body = JSON ของกล่องตามเดิม (**รอยืนยันว่า cndb ส่งต่อรูปแบบเดิม**)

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
- ปรับเวลานี้ใน `server/.env`: ตั้งประมาณ 3 เท่าของช่วงเวลาที่กล่องส่ง (เช่น ส่งทุก 30 วิ → `EMPTY_AFTER_S=90`) · เกิน 120 ให้ตั้ง `STALE_S` เท่ากันด้วย · แล้วสั่ง `docker compose up -d` · ตรวจที่ช่อง `emptyAfterS` ใน `/api/v1/occupancy` · ตั้งนานขึ้น = ระบบรู้ว่าบ้านว่างช้าลงเท่านั้น
- จำนวนคนเป็นของ**แต่ละกล้อง** ตามความถี่ที่ตั้งในกล่อง · กล้อง 2 ตัวเห็นพื้นที่เดียวกันจากคนละมุม → จำนวนคนทั้งบ้าน = ค่ามากสุดของ 2 กล้อง (ไม่บวกกัน กันนับซ้ำ) · **แยกห้อง A3 / A4 ไม่ได้** (ยืนยัน 22 ธ.ค.) → นับเป็นระดับบ้าน
- ตอบ `200 {"ok":true}` · `202 {"ok":false,"error":"…"}` = อ่านไม่ได้แต่เก็บข้อความ (ไม่มีภาพ) ไว้แล้ว · `401` key ผิด
- รูปแบบเดิมที่เราเสนอ (`counts` / `room` / `n`) ยังรับได้เหมือนเดิม

**ข้อจำกัด (ยืนยัน 22 ธ.ค.):** กล่องตรวจแบบ Density ส่งเฉพาะตอนเจอคน (ค่าเริ่มที่ 1) ส่ง `0` หรือ heartbeat ไม่ได้ → ตอนเงียบ ระบบแยกไม่ออกว่า "ห้องว่าง" หรือ "กล้อง/กล่องเสีย" · ระบบถือว่าเงียบ = ว่าง และสถานะกล้องเป็น "ไม่ทราบ" (`online: null`) · Digital Twin แสดงเป็น "เงียบ · ไม่เจอคน" และกฎปิดเองทำงานต่อ (กล้องที่ยังไม่เคยส่งเลยขึ้นขาดการติดต่อ) · ถ้าต้องการรู้ว่ากล้องเสีย ต้องใช้แหล่งอื่น เช่นสถานะช่องของ NVR หรือ ping กล้อง

## 3. ระบบเช็คอินดึงข้อมูล (พี่มิ้นต์)

ทุก request มี `?house=a3-4`

- **ระบบเช็คอิน (นอก IV):** `https://<sub domain>` + `Authorization: Bearer <PARTNER_API_KEY>` · ใช้ได้ 2 รายการแรกในตารางเท่านั้น ([วิธีเปิด](#เปิดช่องทางให้ระบบข้างนอก-ระบบเช็คอินบน-hostinger))
- **ใน IV (พอร์ต 8080):** ใช้ได้ทุกรายการ · ถ้าตั้ง `READ_API_KEY` ต้องส่ง `Authorization: Bearer <READ_API_KEY>`
- **เอกสารสำหรับส่งให้พี่มิ้นต์: [CHECKIN_API.md](CHECKIN_API.md)** · จำนวนคนทั้งบ้านตอนนี้ = `total` · ประวัติทั้งบ้าน = ไม่ใส่ `camera` และ `room`

**หน้าเว็บกับ `READ_API_KEY`:** เปิดหน้า Digital Twin / Signage ด้วย `?source=api` ครั้งแรก หน้าเว็บจะถามรหัส ใส่ครั้งเดียวต่อเครื่อง (จำในเบราว์เซอร์นั้น) · จอที่ไม่มีคีย์บอร์ด เปิดครั้งแรกด้วย `…/app/signage.html?source=api&kiosk#key=<READ_API_KEY>` (ส่วนหลัง `#` ไม่ถูกส่งเข้า server และถูกลบออกจาก address) · ลบรหัสออกจากเครื่อง: เปิดด้วย `#key=` เปล่า · รหัสนี้อ่านได้อย่างเดียว ห้ามใช้ key ของกล่องแทน · ตรวจ API: ใส่ `READ_API_KEY` ใน environment ก่อนรัน `tools/check_api.js`

พารามิเตอร์ผิด (เช่น `camera=abc`, `from` ไม่ใช่เวลา, `bucket` ที่ไม่มี) ตอบ `400 {"error":"…"}` บอกเหตุผล

| Method · path | ได้อะไร |
|---|---|
| `GET /api/v1/occupancy?house=a3-4` | คนตอนนี้: `total`, `estimate` (ทั้งบ้าน = ค่ามากสุดของกล้อง), `cameras:[{id, n, lastSeenAt, inferredEmpty}]`, `rooms` (มีเมื่อแหล่งข้อมูลแยกรายห้อง) |
| `GET /api/v1/occupancy/history?house=a3-4&from=…&to=…&bucket=hour` | ประวัติทั้งบ้าน `{rows:[{t, avg, max}]}` (ค่ามากสุดของกล้องในแต่ละช่วง) · ใส่ `&camera=2` หรือ `&room=A3` = แยกตามกล้อง/ห้อง มี `samples` เพิ่ม · `day` ตัดวันตอนเที่ยงคืนเวลาไทย · bucket `10min` / `hour` / `day` · ไม่เกิน 93 วันต่อครั้ง |
| `GET /api/v1/cameras?house=a3-4` | สถานะกล้อง `[{id, room, online, seen, fps, conf}]` |
| `GET /api/history?house=a3-4&room=HOUSE&kind=people` | คนทั้งบ้านรายชั่วโมงวันนี้ `[{h, avg, max}]` (ค่ามากสุดของกล้องต่อชั่วโมง, ชั่วโมงที่ไม่มีข้อความ = 0) · ที่ Digital Twin ใช้ |
| `GET /api/houses` | รายชื่อบ้าน |
| `GET /api/health` | server + database ปกติไหม |

ต่อ database ตรงก็ได้ (เปิด port ใน `docker-compose.yml` เฉพาะในวง LAN): ตาราง `people_counts`, view `people_now` (ค่าล่าสุดต่อห้อง), `camera_status`, `ingest_raw`

## 4. ยังไม่มีใน server นี้

- ค่าจาก Home Assistant (มิเตอร์, แอร์, ไฟ, อุณหภูมิ) = `/api/ha/states`, `/api/ha/service` ใน `docs/API_V1.md` · หน้า Digital Twin แสดงส่วนนั้นเป็น "ขาดการติดต่อ" จนกว่าจะต่อ
- ระบบยืนยันตัวตนผู้ใช้เว็บ (ใครสั่งเปิด/ปิดได้) → ต้องมีก่อนเปิดให้สั่งอุปกรณ์จริง
- ทดสอบแล้ว (22 ธ.ค.): สำรอง/กู้คืน (ข้อมูลครบ), รอบเวลารายวัน, ลบไฟล์เกิน 14 วัน · API + PostgreSQL 16 จริง 15 กรณี (รูปแบบต่าง ๆ, key ผิด, บ้าน/ห้องผิด, เวลาล้ำอนาคต, ส่งเป็นชุด, ประวัติ, สถานะกล้อง) และ Digital Twin อ่านจำนวนคนจาก server นี้ได้ · `docker compose` รันจริงแล้วบน Windows (23 ธ.ค.)
- ทดสอบแล้ว (24 ธ.ค.): คำสั่งขั้น 1–8 และการตรวจหลังเปิดใหม่ในขั้น 9 บน Ubuntu 24.04 จำลอง (container ของ Docker) · การเปิดเครื่องใหม่จำลองด้วยการหยุด/เริ่ม Docker · ยังไม่ได้ทดสอบบนเครื่องจริงของ IV: SSH, ตั้งเวลา, `sudo reboot`, firewall, ที่เก็บไฟล์สำรองบนอีกเครื่อง
- ซ้อมกู้คืนแล้ว (24 ธ.ค.) จากไฟล์สำรองของเครื่องทดลอง (ข้อมูลจากกล่องจำลอง 362 รายการ) ในชุดทดลองแยก: เครื่องใหม่ · ข้อมูลถูกลบ → ข้อมูลตรงกับต้นทางทุกตาราง และรับข้อมูลใหม่ต่อได้ · ไฟล์สำรองเสีย → ไม่กู้คืน และข้อมูลเดิมไม่หาย
- ทดสอบช่องทางข้างนอกแล้ว (24 ธ.ค.) ในชุดทดลองแยก: อ่านจำนวนคนและประวัติได้ · ไม่มีรหัส รหัสผิด หรือใช้รหัสของจอ → 401 · ทางอื่นทั้งหมด → 404 · ไม่ตั้งรหัส → ปิด · ยังไม่ได้ทดสอบผ่าน sub domain + HTTPS จริง
