# Realism QA vs reference photos: 2026-12-07 (v27 -> v28)

Reference photos: `assets/pictures/A3 มุมถ่ายจากทิศ NE.jpg`, `A3 มุมถ่ายจากทิศ SE.jpg`
(plus A4 corners). Web screenshots were taken from matching corners with a
72 deg field of view.

## Fixed in v28

| Difference (v27) | Change |
|---|---|
| Roof read as flat dark brown planks; the real roof is OSB board. | Dashboard: roof meshes with the `OSB roof` material get `app/textures/osb_basecolor.jpg` (from `assets/pbr_auto/osb/osb_albedo.png`, frame cropped, made seamless). |
| Walls were a flat orange; real walls are honey tongue-and-groove boards. | `app/textures/wall_wood_basecolor.jpg` (from the wall albedo photo, lighting flattened). |
| Floor was flat orange-beige; real floor is warm oak boards. | `app/textures/floor_wood_basecolor.jpg` (from the floor albedo photo, glare removed, re-tinted warm oak). |
| Those three materials use procedural colour in Blender, so glTF exported them white and the box-unwrap UVs stretched any texture along 3.5 m strips. | The dashboard writes world-space box-projected UVs for those meshes at load (floor 1.0 m, wall 0.45 m, roof 0.8 m per tile), so all texture maps share real-world scale. |
| Folding chair canvas looked white. | Blender `PALETTE_Canvas` base colour 0.80/0.76/0.66 -> 0.64/0.55/0.39 (photo beige). |
| Light-on cones washed out the camera views (the photos show no beams). | Cone opacity unchanged in top/isometric views (status indicator), 30 % in room camera views. |
| Equipment pins stayed on screen at their top-view positions after switching to a room camera, so labels floated over the wrong objects. | `setCamera` now shows the pin layer only in top view (pins only track the camera in top view). |

Textures are skipped when the page is opened from `file://` (browsers block
WebGL textures from local files); the flat colours are used there.

## Added in v29

- Black steel cross frames under both arched roofs (`ARCH_A3/A4_ROOF_CROSS_FRAME_01-04`):
  two inside each room at y = 1.19 m and 2.37 m plus one at each end wall,
  following the arch through the existing longitudinal ribs, 45 x 40 mm,
  material `Weathered black steel`. They hide with the roof in top view.

## Still different from the photos

- Photo chairs are a slightly deeper khaki than the web render under the
  top-light; leave as is unless the team wants a darker canvas.
- People, laptops, bags and cables in the photos are not modelled (out of
  scope for the twin).

## Added in v30 (interior details)

- String lights: the A4 bulbs are now clear glass globes (`DECOR_String_Light_Clear_Glass`,
  alpha 0.22) with a warm emissive filament inside each (`DECOR_A4_STRING_LIGHTS_FILAMENTS`),
  as in the A4 photos.
- Steel framing: black posts in the four closed inner corners
  (`ARCH_A3_STEEL_POST_SE/NE`, `ARCH_A4_STEEL_POST_SW/NW`) and top beams along the
  A3 east and A4 west walls (`ARCH_A3_STEEL_TOP_BEAM_E`, `ARCH_A4_STEEL_TOP_BEAM_W`).
- Two small slat side tables beside the A3 glass door (`FURN_A3_SIDE_TABLE_01/02`,
  0.50 x 0.55 m, same build as the A3 work table), kept clear of the transition
  wall outlet.
- Table items: five open laptops with generic dark/light screen images
  (`PROP_*_LAPTOP_*`), mugs, two insulated water bottles and a tissue box on the
  A4, transition, A3 work and A3 round tables. The A4 lantern 02 moved 4 cm north
  to make room for a laptop.

## v31

- A4 string lights lowered to wall-top level: anchors under
  `ARCH_A4_STEEL_TOP_BEAM_W` (z 1.94 m) and the transition roof west beam
  (z 1.97 m), 15 cm sag (lowest point 1.80 m), 49 clear glass bulbs.

## v32

- Wall-hung trailing vine (pothos-style) on the transition south wall, just
  west of the BEST DAYS ARE SPENT banner, as in the A3 NE photo
  (`DECOR_TRANSITION_WALL_TRAILING_VINE_*`; named without POT/PLANT/LEAF so the
  dashboard keeps its own greens).
- Collapsible waste bin (black fabric, teal base) on the A4 floor east of the
  table (`PROP_A4_WASTE_BIN`), from the A4 SW photo.
- Three folded khaki camp chairs leaning on the A3 north wall between the
  plant and the crate stack (`PROP_A3_FOLDED_CHAIR_01-03_*`), from the A3 SE photo.

## v33

- Removed the two small A3 side tables (`FURN_A3_SIDE_TABLE_01/02`, 54 objects) at the user's request.

## v34

- Transition laptops no longer intersect: `PROP_TRANSITION_LAPTOP_01/02` now sit
  side by side on the south half of the long table, both facing the south chairs,
  4 cm apart. The two transition lanterns moved 7 cm north (and lantern 01
  4 cm east) to clear the open lids.

## Floor and wall detail (dashboard textures)

- Walls: `app/textures/wall_wood_basecolor.jpg` replaced with smooth honey
  veneer boards, 0.30 m wide with dark V-grooves, 1.2 m tile (the photo walls
  are smooth tongue-and-groove, not the busy grain of the old albedo photo).
- Floor: `app/textures/floor_wood_basecolor.jpg` replaced with smooth warm
  brown sheet flooring, 1.22 x 2.44 m sheets with fine seams, grain running
  north-south; web roughness 0.65 -> 0.42 for the satin sheen in the photos.
- `worldBoxUV` now takes separate U/V tile sizes. No GLB change.

## v35

- Removed `PROP_A4_WASTE_BIN` at the user's request.

## v36 (9 Dec 2026)

- Black backpack standing on the A4 floor east of the table (`PROP_A4_BACKPACK_*`).
- Small succulent in a white ceramic planter on the A4 table (`PROP_A4_DESK_SUCCULENT_*`;
  named without TABLE/POT/PLANT so the dashboard keeps its colours).
- Black hard case on top of the A3 crate stack (`PROP_A3_HARD_CASE_*`).
- Demo: the white strip at the transition/arch roof joints was
  `ARCH_TRANSITION_A3/A4_SEAL_STRIP` (procedural OSB material exports as white);
  hidden in the dashboard together with the roof upstands.

## v37 (9 Dec 2026): roof, windows

- Roof: cross frames now every ~0.6 m (`ARCH_A3/A4_ROOF_CROSS_FRAME_05-07` added,
  7 per room), so the OSB reads as small framed panels like the photos.
- OSB colour: texture 20 % brighter and tint 0xe0a070 -> 0xffd27a; measured roof
  colour in the A3 NE view went from (97, 61, 37) to (125, 91, 53), photo (150, 104, 43).
- Door and window glass (A3/A4 doors, A3 east and A4 west windows) now read as
  bright daylight (pale green-grey with a soft glow) instead of dark teal, as in
  the photos. Lantern glass unchanged.

## v38 (9 Dec 2026): suspended ceiling lights

- The three ceiling lights now hang on twin steel suspension wires with a black
  power cord (`POLISH_60_A3/A4/TRANSITION_LAMP_HANGER_WIRES`, `..._LAMP_POWER_CORD`).
- A3 and A4 fixtures lowered 0.40 m (bottom at 2.32 m); the transition fixture
  lowered 0.08 m (bottom at 1.80 m) because its flat ceiling is only 2.0 m.
- The ceiling canopies (`POLISH_06_*_MOUNT_*`) moved up to the roof underside
  (they were floating 11 cm below the A3/A4 roof).
- This moves the `DEV_*_LIGHT_CEILING_01` device objects; their names and
  dashboard keys are unchanged and the light cones follow the new height.

## v39 (9 Dec 2026): timber lamp hoods

- Honey timber hood around each suspended ceiling light
  (`POLISH_61_A3/A4/TRANSITION_LAMP_TIMBER_HOOD`): 18 mm side, end and top boards,
  open underneath with three thin battens, material `FURN_Lamp_Hood_Oak`.
  Named without WOOD/LIGHT so the dashboard keeps its own colour and the
  light device keys are unaffected.

## v40

- Removed `PROP_A4_BACKPACK_*` at the user's request.

## v41 (9 Dec 2026): roof framing and OSB

- Roof framing widened to match the photos: longitudinal ribs scaled x1.7
  (about 68 mm), cross frames 45 -> 72 mm.
- OSB texture: flake contrast x1.7, tile 0.8 -> 1.0 m (larger flakes), tint
  0xffd27a -> 0xffb45a (warmer orange as in the photos).

## v42

- Door hinges (`POLISH_57_A3/A4_DOOR_HINGE_*`, 24 parts) moved 21 mm back onto the wood frame face; they were floating in front of the door.

## v43 (9 ธ.ค. 2569) — คานเหล็กดำบนผนัง, กรอบเหล็กประตู, วิวสวนนอกกระจก

- เพิ่ม `ARCH_A3/A4_STEEL_TOP_BEAM_N/S`: คานเหล็กดำตามแนวผนังเหนือ/ใต้ที่ระดับ 1.90–2.00 m (ฝั่งใต้เว้นช่วงประตู) ให้ตรงกับแถบดำในรูปถ่าย
- เพิ่ม `ARCH_A3/A4_DOOR_STEEL_CASING`: วงกบเหล็กดำสองข้างประตูกระจก (A4 เว้นระยะสวิตช์ `DEV_A4_SWITCH_WALL_01`)
- Dashboard: กระจกประตูและหน้าต่าง A3/A4 แสดงวิวสวนจากรูปจริง (`app/textures/garden_view.jpg`, ครอปจากรูป A3 NE) แทนสีขาวเรียบ ใช้ MeshBasicMaterial ไม่มีผลต่อ performance
- GLB v43 ขนาด 5.2 MB (raw 27.0 MB)

## v44 (9 ธ.ค. 2569) — รูกุญแจประตูไม่ลอย

- `DECOR_A3/A4_DOOR_KEYHOLE` และ `_KEYHOLE_ROSE` เดิมลอยหน้าบานประตู 49 mm: เลื่อนเข้าไปแนบผิวกรอบบาน (y = 0.12) และขยับขวา 9 mm ไม่ให้ทับคิ้วไม้ (bead)

## v45 (9 ธ.ค. 2569) — สลักขาโต๊ะพับ A3/A4

- `POLISH_36_A3/A4_TABLE_HINGE_PIN_1-3` และ `_CAP_1-3` คือสลักและหัวน็อตตรงจุดไขว้ของขาโต๊ะพับ (X-leg) เดิมชุด A3 ลอยห่างขาโต๊ะ 32 cm และทั้งสองห้องหันผิดแกน หมุน 90° ให้ร้อยผ่านจุดหมุน `..._NARROW_X_HINGE_n` (z 0.21) ชุดโต๊ะยาวห้องเชื่อมถูกต้องอยู่แล้ว

## v46 (9 ธ.ค. 2569) — กวาดชิ้นส่วนที่ลอย

สแกนทุกชิ้นเล็ก (< 35 cm) ที่ bounding box ไม่แตะชิ้นอื่นในระยะ 4 mm พบ 51 ชิ้น แก้ดังนี้
- มือจับประตู A3/A4 (handle, backplate, escutcheon, fastener) ลอยหน้าบาน 29 mm: เลื่อนแนบกรอบบาน และขยับ 8 mm เข้าหาเสากลางไม่ให้ทับคิ้วไม้
- `POLISH_37_A3/A4_DIFFUSER_END_SEAM_L/R` ค้างอยู่ที่ความสูงโคมเดิม: ลดลง 40 cm ตามโคม (v38)
- ไฟ LED ใต้ Google TV (ลอย 3 cm), เครื่องหมายสถานะแอร์ A3/A4 (1–3.6 cm), สกรูกรอบหน้าต่าง A3/A4 (2.2 cm), ตะเข็บหลังเก้าอี้เขียว A3 (5 cm), สลักตงหลังคาห้องเชื่อม และสกรูชั้นวาง A4 (4 mm): แนบผิว
- ป้ายผ้าห้องเชื่อม: แนบผนัง (เดิมห่าง 2.2 cm) และย้ายหมุดแขวนจากเหนือผนังมาไว้หลังราวบน
- โปสเตอร์ A4: เดิมชนคานเหล็กใหม่ (v43) ลดลง 12 cm แนบผนัง ย้ายหมุดแขวนมาไว้หลังราวบน
- ร่องหัวสกรูฝาตู้เบรกเกอร์ ลอยหน้าตู้ 10 cm: snap กลับหัวสกรู
- `WIP_HERO_*__VECTOR__*` 16 ชิ้นเป็นเส้นช่วยแบบไม่มีพื้นที่ (ไม่เรนเดอร์) ลอยหน้าตู้ 10 cm: ตัดออกจาก manifest

## v47 (9 ธ.ค. 2569) — เสาเหล็กแนวรอยต่อห้อง

- รูปถ่ายมีเหล็กดำแนวตั้งตรงรอยต่อระหว่าง A3/A4 กับห้องเชื่อม แต่ `ARCH_FRAME_VERTICAL_2.40/4.40` อยู่ในเนื้อผนังจึงมองไม่เห็นจากด้านใน
- เพิ่ม `ARCH_TRANSITION_JOINT_STRIP_{S,N}_{2.40,4.40}` แผ่นเหล็กดำกว้าง 6 cm หนา 2 cm สูง 2.0 m แนบผนังเหนือ/ใต้ (หนาพอพ้นคิ้วไม้บน/ล่างของผนัง)
- มุมห้องมีเสา `ARCH_*_STEEL_POST_*` ขนาด 6×6 cm อยู่แล้ว ไม่ต้องเพิ่ม

## 9 ธ.ค. 2569 — พื้นไม้ลามิเนตแบบแผ่นแคบ (dashboard)

- รูปถ่ายพื้นเป็นลามิเนตสีน้ำตาลส้ม แผ่นกว้างราว 20 cm มีลายเสี้ยนและรอยต่อหัวท้ายเหลื่อมกัน ผิวมันเงา ส่วนโมเดลเดิมเป็นแผ่นใหญ่ 1.22×2.44 m สีส้มเรียบ
- สร้าง `app/textures/floor_wood_basecolor.jpg` ใหม่: 6 แผ่นต่อ 1.22 m, ยาว 0.67–1.17 m เหลื่อมกัน, ลายเสี้ยนละเอียด, สีแต่ละแผ่นต่างกันเล็กน้อย, tile ต่อกันไร้รอยทั้งสองทิศ (ใช้ tile เดิม 1.22×2.44 m)
- ลด roughness พื้น 0.42 → 0.30 ให้มีเงาสะท้อนแบบในรูป
- ไม่ต้อง export GLB ใหม่ (พื้นผิวมาจาก dashboard)

## 9 ธ.ค. 2569 — ผนังไม้ลายนูน (dashboard)

- รูปใกล้ผนัง (มุม A3 NE) เป็นแผ่นไม้ฝาลายเสี้ยนนูนตามแนวตั้งถี่ ๆ จับแสง ส่วนเดิมเป็นลายเรียบ
- สร้าง `app/textures/wall_wood_basecolor.jpg` ใหม่ (แผ่น 0.30 m, ร่อง V, ลายเสี้ยนละเอียด, tile 1.2 m ต่อเนื่อง) โทนสีเท่าเดิม
- เพิ่ม `app/textures/wall_wood_bump.jpg` และรองรับ bump map ใน `WEB_TEX` (ช่องที่ 5–6: path, bumpScale) ผนังใช้ bumpScale 0.02 (0.0025 จางเกินไป)
- ไม่ต้อง export GLB ใหม่

## 9 ธ.ค. 2569 — ซ่อน object ใน demo (ตามคำขอ)

- ซ่อนใน dashboard (ไม่แก้ .blend): ฐานยึดโคมบนเพดาน `POLISH_06_DEV_{A3,A4,A3_A4_TRANSITION}_LIGHT_CEILING_01_MOUNT_1/_2` รวมสกรู `_MOUNT_SCREW_1/_2`, และ `ARCH_TRANSITION_{SOUTH,NORTH}_DRIP_EDGE`, `ARCH_TRANSITION_{SOUTH,NORTH}_FASCIA`
- หมายเหตุ: ในไฟล์ไม่มี `..._LIGHT_CEILING_02_MOUNT` ชื่อจริงคือ `..._01_MOUNT_1/_2`
- ซ่อนเพิ่ม: `FURN_A3_WORK_TABLE_01_NARROW_X_SET_3_A_END_COLLAR`, `..._SET_3_B_END_COLLAR`

## 9 ธ.ค. 2569 — หลังคา OSB โทนส้มอำพัน (dashboard)

- รูปถ่ายหลังคา OSB เป็นสีส้มอำพันอบอุ่น ชิ้นไม้กลมกลืน ส่วนเดิมในเว็บออกเหลืองเข้ม มืด และลายชิ้นไม้ตัดกันแรง (ไฟส่องจากด้านล่าง หลังคาจึงมืด)
- ปรับ `app/textures/osb_basecolor.jpg`: สีหลักส้มอำพัน (212,122,58), ลดความต่างของชิ้นไม้เหลือ 55%
- `WEB_TEX.roof`: tint เป็นขาว และเพิ่มช่องที่ 7 (emissive) ให้หลังคาเรืองแสงจากเท็กซ์เจอร์เล็กน้อย (0x50301c) แทนแสงกลางวันที่ส่องผ่านหน้าต่าง
- ไม่ต้อง export GLB ใหม่

## 9 ธ.ค. 2569 — สีเหล็กโครงสร้าง (dashboard)

- โครงเหล็กในรูปถ่ายเป็นดำอมน้ำตาล-เขียวมะกอก มีรอยสึก (ค่ากลางพิกเซล ~52,43,23) แต่ในเว็บเป็นดำสนิท (~11,14,16) เพราะวัสดุ `Weathered black steel` ใช้สีของตัวเองและ metalness 0.72
- ตั้งค่าเฉพาะวัสดุนี้ในเว็บ: สี 0x14110a, roughness 0.58, metalness 0.35 ได้ค่าพิกเซล ~49,45,31 ตรงกับรูป (ลอง 4 ค่า: 0x2e2616 และ 0x463a22 สว่างเกินจนเป็นน้ำตาล, 0x0c0a06 มืดไป)
- มีผลกับคาน, ซี่โครงหลังคา, เสา, วงกบเหล็ก และแถบรอยต่อทั้งหมด

## v48 (9 ธ.ค. 2569) — ไฟกระพริบแบบห้อยโค้งกลางห้อง A4

- รูป A4 NW/SW มีไฟหลอดกลมใส 2–3 เส้นห้อยโค้งพาดกลางเพดาน แต่โมเดลมีแค่เส้นรอบห้องตามขอบผนัง (`DECOR_A4_STRING_LIGHTS_*`, z 1.8–2.0)
- เพิ่ม `DECOR_A4_STRING_LIGHTS_SWAG_WIRE/BULBS/FILAMENTS`: 3 เส้น (ทแยงไขว้ 2 เส้น และขวางห้องที่ y 2.78 อีก 1 เส้น) ยึดใต้หลังคาที่ 2.34 m ด้วยหมุดเล็ก หย่อนกลางเหลือ ~2.09 m (ห่างโคมไม้ 19 cm) หลอด 36 ดวงทุก 26 cm ใช้วัสดุเดียวกับชุดเดิม
- GLB v48 ขนาด 5.3 MB
- ปรับเพิ่ม (ตามคำขอ): เหล็กในเดโมดูเป็นสีทอง เปลี่ยนเป็นดำล้วน สี 0x080808, roughness 0.6, metalness 0.3 (ค่าพิกเซล ~25,27,28 ไม่มีโทนเหลือง)

## 9 ธ.ค. 2569 — หลอดไฟกระพริบเรืองแสงขาว (dashboard)

- ในรูปหลอดกลมใสดูเป็นลูกแก้วสีขาวสว่าง แต่ในเว็บเป็นแก้วใสเกือบมองไม่เห็น (opacity 0.22) และไส้หลอดไม่เรืองแสง
- object ที่ชื่อมี `STRING_LIGHTS`: แก้ว `DECOR_String_Light_Clear_Glass` สีขาวอุ่น opacity 0.6 เรืองแสงอ่อน (0xfff0d0, 0.5); ไส้หลอด `DECOR_String_Light_Filament` เรืองแสงส้มอุ่น (0xffb860, 2.2)
- ซ่อนเพิ่มในเดโม (ตามคำขอ): `ARCH_A4_STEEL_TOP_BEAM_N`, `ARCH_A3_STEEL_TOP_BEAM_N`, `ARCH_A3_STEEL_TOP_BEAM_S` และ `ARCH_A4_STEEL_TOP_BEAM_S`

## v49 (9 ธ.ค. 2569) — ม่านม้วน A4 ฝั่งตะวันตกลงสุด

- รูป A4 SW และรูปมุมกว้างจาก A3 NE เห็นม่านม้วนสีน้ำตาลเข้มที่หน้าต่างฝั่งตะวันตกของ A4 ดึงลงเต็มบาน แต่โมเดลเดิมม่านบานที่ 1 ลงแค่ 1.0 m และบานที่ 2 ม้วนขึ้นเกือบสุด (1.58 m)
- ยืดผ้า `DECOR_A4_WINDOW_01/02_BLIND_FABRIC` ลงถึงขอบหน้าต่าง (0.645 m) และเลื่อน `_HEM_BAR` ตาม (0.633–0.645 m) เหมือนม่าน A3 บานที่ 1

## v50 (9 ธ.ค. 2569) — คานดำเหนือช่องเปิดห้องเชื่อม

- รูป A3 SE / A4 NW เห็นแถบเหล็กดำลึกพาดเหนือช่องเปิดระหว่างห้องกับห้องเชื่อม แต่โมเดลมีแค่ `ARCH_TRANSITION_FLAT_ROOF_EAST/WEST_BEAM` สูง 5.6 cm
- เพิ่ม `ARCH_TRANSITION_HEADER_EAST` (x 4.34–4.46) และ `ARCH_TRANSITION_HEADER_WEST` (x 2.34–2.46): กว้าง 12 cm สูง 13 cm (z 1.84–1.97) ยาวตลอดช่อง (y 0.09–3.47) ชนแถบรอยต่อทั้งสองฝั่ง; ฝั่ง A4 เว้นระยะไฟกระพริบที่ x ≤ 2.336
- ซ่อนในเดโม (ตามคำขอ): `ARCH_TRANSITION_HEADER_EAST`, `ARCH_TRANSITION_HEADER_WEST` (ยังอยู่ใน .blend และ GLB)

## 9 ธ.ค. 2569 — แผ่น OSB หลังคาแต่ละแผ่นสีต่างกันเล็กน้อย (dashboard)

- ในรูปแผ่น OSB แต่ละแผ่นอ่อน/เข้มไม่เท่ากันแบบไม้จริง แต่ในเว็บทุกแผ่นโทนเดียวกันจนดูเหมือนแผ่นเดียวซ้ำ ๆ
- object `*_ROOF_PANEL_*` ได้ความสว่าง 0.84–1.10 และอมแดง/เหลืองเล็กน้อย ตาม hash ของชื่อ (คงที่ทุกครั้งที่โหลด) ใช้แค่ 6 ระดับเพื่อให้ mergeStaticMeshes รวม draw call ได้
- แก้บั๊กระหว่างทดสอบ: `h>>3` ติดลบเมื่อ hash ใหญ่ ทำให้บางแผ่นเป็นสีดำ ใช้ `h>>>3` แทน

## v51 (9 ธ.ค. 2569) — ลบกล่อง hard case A3

- ลบ `PROP_A3_HARD_CASE_BODY` และ `_HARDWARE` ออกจาก .blend และ manifest (ตามคำขอ)

## 9 ธ.ค. 2569 — หน้าจั่วเป็นผนังไม้ (dashboard)

- รูป `assets/pictures/รูปภาพรวมของห้อง/ผนัง A3 ทิศ north.jpg` เห็นหน้าจั่วเหนือผนัง (ใต้โค้งหลังคา) เป็นไม้ฝาแบบเดียวกับผนัง แบ่งช่องด้วยเหล็กดำ ส่วนโมเดลเป็นแผ่น OSB แบบหลังคา; แอร์ A3/A4 ติดบนหน้าจั่วด้านใต้ซึ่งในรูปก็เป็นไม้ฝา
- ในเว็บ `ARCH_A3/A4_ROOF_NORTH/SOUTH_END_CAP` ใช้บทบาท wall (เท็กซ์เจอร์ + bump ผนังไม้) ยังถูกซ่อนใน Top view เหมือนหลังคา (cutaway ใช้ชื่อ ROOF)
- ข้อสังเกตจากรูป: ช่องกลางของหน้าจั่วเป็นไม้แนวนอน ยังไม่ได้ทำ

## v52 (9 ธ.ค. 2569) — ช่องกลางหน้าจั่วเป็นไม้แนวนอน

- เพิ่ม `ARCH_A3/A4_ROOF_GABLE_N/S_CENTER_PANEL` แผ่นกว้าง 1.2 m กลางห้อง จากหัวผนัง 2.0 m ถึง 2.83 m (ใต้โค้งหลังคา) วางหน้าแผ่นหน้าจั่ว ชื่อมี ROOF จึงถูกซ่อนใน Top view
- ในเว็บใช้บทบาท `wallh` (`app/textures/wall_wood_basecolor_h.jpg` + `wall_wood_bump_h.jpg` คือเท็กซ์เจอร์ผนังหมุน 90°) ได้ไม้แนวนอนตามรูป ส่วนข้างยังเป็นไม้แนวตั้ง

## v53 (9 ธ.ค. 2569) — หน้าต่างสองบานไม้ และไม้แนวนอนใต้หน้าต่าง

- อ้างอิง `รูปภาพรวมของห้อง/ผนัง A3 ทิศ east.jpg` และ `รูปตัวอย่างไว้ทำพื้นผิว/หน้าต่าง.jpg`: หน้าต่างแต่ละช่องเป็นสองบาน กรอบบานเป็นไม้ ตรงกลางเป็นไม้สองเส้นติดกัน; ผนังใต้หน้าต่างเป็นแผ่นไม้แนวนอน
- `ARCH_A3/A4_WINDOW_01/02_REF_CENTER_MULLION`: เปลี่ยนจากเหล็กดำ 4.5 cm เป็นไม้ `PALETTE_Joinery_Warm_Wood` กว้าง 9 cm (ในเว็บกำหนดบทบาท wood)
- ในเว็บ `ARCH_A3_EAST_WALL_BELOW_WINDOWS` / `ARCH_A4_WEST_WALL_BELOW_WINDOWS` ใช้บทบาท `wallh` (ไม้แนวนอน)

## 9 ธ.ค. 2569 — ร่องผนังเป็นเส้นสว่างบาง (dashboard)

- รูป `รูปภาพรวมของห้อง/รูปจากประตู A3 มองเข้าไป.jpg`: ร่องระหว่างแผ่นไม้ฝาเป็นเส้นสีอ่อนบาง ๆ และมีร่องหลอกกลางแผ่น (ดูเป็นแผ่นแคบ ~15 cm) สีโดยรวมอิ่มตัวน้อยกว่า
- สร้าง `wall_wood_basecolor(_h).jpg` / `wall_wood_bump(_h).jpg` ใหม่: ร่องขอบแผ่นเป็นเส้นสว่างกับเงาบาง, ร่องกลางแผ่นจาง ๆ, ลดความอิ่มสีลงเล็กน้อย (R×0.92 G×0.93 B×1.06)

## 9 ธ.ค. 2569 — พื้นโทนน้ำตาลแดงเข้มขึ้น (dashboard)

- รูป `รูปภาพรวมของห้อง/มุมห้องทิศ SW.jpg` เห็นพื้นชัด: ไม้แผ่นกว้าง ~20 cm (ตรงกับที่ทำไว้) แต่สีน้ำตาลแดงเข้มกว่า ลายเสี้ยนจางกว่า; ในเว็บสว่างกว่า ~20% และออกส้ม
- ปรับ `app/textures/floor_wood_basecolor.jpg`: ลดความต่างของลาย/ความอิ่มสีเหลือ 85% และคูณสี (0.84, 0.78, 0.84) ค่ากลางเท็กซ์เจอร์ ~128,81,59

## v54 (9 ธ.ค. 2569) — โครงหลังคาเรียวลงตามรูป

- รูป A3 SE: โครงเหล็กใต้หลังคาเส้นบาง (~4 cm) แผ่น OSB เด่น ส่วนโมเดลหนาเกิน (เคยขยายใน v41): ซี่ตามยาว 7.6 cm, โครงโค้งขวาง 7.2 cm
- `ARCH_A3/A4_ROOF_RIB_*` (24 ชิ้น): ลดหน้าตัดเหลือ 4.5×4.5 cm โดยคงผิวล่างไว้ที่เดิม (ขอบบนฝังแผ่น OSB ไม่ลอย) — ตรวจด้วย raycast ใต้หลังคาว่ายังเห็นซี่ก่อนแผ่น
- `ARCH_A3/A4_ROOF_CROSS_FRAME_*` (14 ชิ้น): ลดความหนาตามแนวห้องเหลือ 4.5 cm

## 9 ธ.ค. 2569 — ซี่หลังคาตามยาวน้อยลง แผ่น OSB ใหญ่ขึ้น (dashboard)

- รูปเห็นแผ่น OSB ราว 3 แถวต่อซีก (~6 แถวทั้งโค้ง) แต่โมเดลมีซี่ตามยาว 11 ซี่ (12 แถว) ทำให้แผ่นเล็กและโครงถี่
- ในเว็บซ่อน `ARCH_A3/A4_ROOF_RIB_01/03/05/07/09/11` คงไว้ 02, 04, 06 (สันหลังคา), 08, 10, 12 ได้ 6 แถวเท่า ๆ กัน (ยังอยู่ใน .blend/GLB)
- โทนสีแผ่น OSB จับคู่ตามช่องใหม่ (แผ่น 1–2, 3–4, …) ให้สองแผ่นที่ไม่มีซี่คั่นดูเป็นแผ่นเดียวกัน

## 9 ธ.ค. 2569 — เพดานห้องเชื่อมสีเข้ม (dashboard)

- รูป A3 SE และ `มุมห้องทิศ NE.jpg`: เพดานเรียบของห้องเชื่อมมืดเกือบดำอมน้ำตาล (มีแค่หลอดฟลูออเรสเซนต์) ต่างจากหลังคาโค้ง OSB ส้มสว่างของ A3/A4 แต่ในเว็บเป็น OSB ส้มสว่างเหมือนกัน
- `ARCH_TRANSITION_FLAT_ROOF`: คูณสีเท็กซ์เจอร์ (0.20, 0.17, 0.15) และไม่เรืองแสง

## 9 ธ.ค. 2569 — วิวนอกหน้าต่างเป็นลานจอดรถ (dashboard)

- รูป `รูปตัวอย่างไว้ทำพื้นผิว/หน้าต่าง.jpg`: นอกหน้าต่างเป็นถนน ลานจอดรถหลังคาโซลาร์เซลล์ และอาคารไม้หลังคาเขียวกับสนามหญ้า ไม่ใช่สวนแบบหน้าประตู
- เพิ่ม `app/textures/window_view.jpg` (ครอปสองบานจากรูป ตัดเสากลางออก) หน้าต่าง `ARCH_A3/A4_*_WINDOW_0n` ใช้วิวนี้ ส่วนกระจกประตูยังใช้ `garden_view.jpg`
- หมายเหตุ: หน้าต่าง A4 ฝั่งตะวันตกใช้รูปเดียวกัน (กลับด้านเพราะทิศ UV) ยังไม่มีรูปวิวจริงฝั่งนั้น

## 9 ธ.ค. 2569 — วิวนอกประตูแยกตามห้อง (dashboard)

- ครอปวิวจริงผ่านกระจกประตูจาก `รูปภาพรวมของห้อง/รูปจากด้านในมองกลับไปทางประตู A3.jpg` และ `...A4.jpg` (สองบาน ตัดกรอบไม้/มือจับ) เป็น `app/textures/door_view_a3.jpg` / `door_view_a4.jpg` กลับซ้าย-ขวาให้ตรงกับทิศ UV
- `ARCH_A3_DOOR_GLASS` ใช้ door_view_a3 (บ้านไม้ ทางเดินไม้), `ARCH_A4_DOOR_GLASS` ใช้ door_view_a4 (ต้นไม้ใหญ่ โต๊ะปูน); `garden_view.jpg` เหลือเป็นค่าเริ่มต้น

## v55 (9 ธ.ค. 2569) — ท่อร้อยสายไฟจากตู้เบรกเกอร์ A3

- รูป `รูปจากด้านในมองกลับไปทางประตู A3.jpg`: มีท่อร้อยสายสีดำ 2 เส้นวิ่งลงจากตู้เบรกเกอร์ข้างประตูไปยังปลั๊กด้านล่าง
- เพิ่ม `DECOR_A3_WALL_CONDUIT_01`: ท่อ ⌀22 mm สองเส้น (x 4.605 / 4.652) จากใต้ตู้ (1.535 m) ถึงหัวปลั๊ก `DEV_A3_A4_TRANSITION_OUTLET_WALL_01` (0.413 m) พร้อมแคลมป์ 3 ตัว วัสดุพลาสติกดำ; ตั้งชื่อเลี่ยงคำว่า BREAKER เพื่อไม่ให้แดชบอร์ดผูกเป็นอุปกรณ์เบรกเกอร์

## v56 (9 ธ.ค. 2569) — สร้างเส้นเหล็กดำใหม่แบบบาง (ยังซ่อนในเดโม รอเลือก)

- `ARCH_A3/A4_STEEL_TOP_BEAM_N/S`: สร้างใหม่ สูง 6 cm ยื่นจากผนังแค่ 1.5 cm แนบผนัง (z 1.94–2.0) เดิม 10×2.8 cm
- `ARCH_TRANSITION_HEADER_EAST/WEST`: ลดเหลือ 6×8 cm (z 1.892–1.972) เดิม 12×13 cm
- เพิ่ม `ARCH_A3/A4_ROOF_GABLE_N/S_FRAME`: เหล็กดำกว้าง 3 cm กรอบช่องกลางหน้าจั่ว (สองเสาข้าง + คานบน) ตามรูป
- ทั้งหมดยังอยู่ในรายการซ่อนของเดโม ทดสอบแบบแสดงผลเทียบรูปแล้ว รอผู้ใช้เลือกว่าจะแสดงชุดไหน
- ผู้ใช้เลือกแสดงทั้งสามชุดในเดโม: เอา `STEEL_TOP_BEAM_[NS]`, `TRANSITION_HEADER_*` และ `ROOF_GABLE_*_FRAME` ออกจากรายการซ่อน

## v57 (9 ธ.ค. 2569) — รายละเอียดปลั๊กไฟทุกจุด (ตามคำขอ)

- ทั้ง 6 จุด (`DEV_A3_OUTLET_WALL_01/02`, `DEV_A4_OUTLET_WALL_01/02`, `DEV_A3_A4_TRANSITION_OUTLET_WALL_01/02`):
  - `_DETAIL_CONDUIT`: ท่อร้อยสายดำ ⌀18 mm จากใต้กล่องลงพื้น มีปลอกรัดใต้กล่องและข้อต่อมุมที่พื้น (ตามรูป `รูปจากด้านในมองกลับไปทางประตู A3.jpg`)
  - `_DETAIL_POWER_LED`: ไฟสถานะสีแดงเรืองแสงกลางหน้ากาก (วัสดุใหม่ `ELEC_Power_LED_Red`)
  - ตั้งชื่อนำหน้าด้วยชื่อปลั๊ก จึงไฮไลต์พร้อมปลั๊กเมื่อคลิกในแดชบอร์ด
- แก้ของเดิมที่ผิดตำแหน่ง: `DEV_A3_OUTLET_WALL_02` ทั้งชุดจมผนัง 1.5 cm และเพลท/เต้ารับทะลุออกนอกผนัง; `DEV_A3_A4_TRANSITION_OUTLET_WALL_02` เพลท/เต้ารับค้างอยู่ใกล้จุดกำเนิด (x −0.25, z 0) ย้ายกลับเข้ากล่องแล้ว

## v58 (9 ธ.ค. 2569) — ปลั๊กห้องเชื่อมมีรูเต้ารับเหมือน A3/A4

- สาเหตุ: ชิ้น `QA_ELECTRICAL_DETAIL__*` ทุกจุดตั้งไม่เรนเดอร์ (ไม่ถูก export) หน้าปลั๊กที่เห็นจริงคือ `*_BRASS_PLATE`, `*_SOCKET_*`, `*_RECEPTACLE_*`; ปลั๊กห้องเชื่อมมี `*_DETAIL_PLATE_SEAM`/`_DETAIL_SCREW_*` บังหน้าเต้ารับทั้งหมด (ของ A3 อยู่หลังกล่อง) ไม่มีชิ้นรู `RECEPTACLE_*` และเต้ารับของจุด 02 บิดเบี้ยว
- แก้: ลบเพลทบัง/สกรู/เต้ารับเดิมของ `DEV_A3_A4_TRANSITION_OUTLET_WALL_01/02` แล้วคัดลอกเพลททองเหลือง เต้ารับ และรู (9 ชิ้น) จาก `DEV_A3_OUTLET_WALL_01` หมุนให้หันเข้าห้อง
- ย้ายไฟ LED (v57) ของทุกจุดมาติดบนเพลททองเหลือง (เดิมลอยหน้าเพลท ~1 cm เพราะอ้างอิงหน้ากาก QA ที่ไม่เรนเดอร์)
- ซ่อนในเดโม (ตามคำขอ): `ARCH_TRANSITION_HEADER_EAST/WEST` และ `POLISH_30_TRANSITION_JOIST_1/2_FASTENER_1–5`

## v59 (9 ธ.ค. 2569) — ท่อร้อยสายเหนือสวิตช์ไฟ

- รูป `รูปจากด้านในมองกลับไปทางประตู A4.jpg`: สวิตช์ข้างประตูมีท่อร้อยสายสีเทาวิ่งขึ้นไปหัวผนังข้างวงกบ
- เพิ่ม `DEV_A4_SWITCH_WALL_01_DETAIL_CONDUIT` (x 1.875 ข้างวงกบประตู) และ `DEV_A3_SWITCH_WALL_01_DETAIL_CONDUIT` (ผนังตะวันออก ข้างหน้าต่างบาน 2): ท่อเทา ⌀16 mm จากบนกล่องสวิตช์ถึง 1.94 m (ใต้คานหัวผนัง) พร้อมแคลมป์กลางท่อ ชื่อขึ้นต้นด้วยชื่อสวิตช์จึงไฮไลต์พร้อมสวิตช์

## v60 (9 ธ.ค. 2569) — สายกล้อง CCTV ลงมุมห้องถึงปลั๊ก

- รูป `Camera(อยู่มุมห้อง A3 ทิศ NE).jpg`: สายขาวจากกล้องวิ่งลงตามมุมเสาเหล็ก ส่วนโมเดลเดิม `DEV_A3_CAMERA_01_CABLE_02` ห่างมุม ~4 cm และขาดกลางอากาศที่ 0.82 m
- เดินสายใหม่ (⌀9 mm วัสดุ `CCTV_Mount_White`): จากแคลมป์ใต้กล้องโค้งเข้ามุมระหว่างผนังตะวันออกกับเสา ลงตรงถึง 0.46 m แล้วเลี้ยวตามผนังเข้าข้างกล่องปลั๊ก `DEV_A3_OUTLET_WALL_02`

## v61 (9 ธ.ค. 2569) — ลบฐานยึดโคม และซ่อนสายโคม (ตามคำขอ)

- ลบ `POLISH_37_A3/A4_DIFFUSER_MOUNT_1/2` ออกจาก .blend และ manifest (ของห้องเชื่อม `POLISH_37_TRANS_*` ยังอยู่)
- ซ่อนในเดโม: `POLISH_60_A3/A4_LAMP_POWER_CORD` และ `POLISH_60_A3/A4_LAMP_HANGER_WIRES`

## v62 (9 ธ.ค. 2569) — ลบเชือกม่าน A3 บาน 2 และซ่อนสายไฟโคมห้องเชื่อม (ตามคำขอ)

- ลบ `DECOR_A3_WINDOW_02_BLIND_CORD` ออกจาก .blend และ manifest
- ซ่อนในเดโม: `POLISH_60_TRANSITION_LAMP_POWER_CORD`

## v63 (9 ธ.ค. 2569) — สายกล้อง CCTV เสียบปลั๊กจริง (ตามคำขอ)

- เพิ่ม `DEV_A3_CAMERA_01_POWER_PLUG`: หัวอะแดปเตอร์สีขาว 3.6×4×2.4 cm ขอบมน เสียบที่เต้ารับ `DEV_A3_OUTLET_WALL_02_SOCKET_02` มีปลอกกันสายหักด้านข้าง
- เดินสาย `DEV_A3_CAMERA_01_CABLE_02` ใหม่: ลงมุมห้อง → ตามผนังที่ระดับเต้ารับ → โค้งออกจากผนังเข้าปลอกข้างหัวปลั๊ก (เดิมสายชนข้างกล่องปลั๊ก)
- ชื่อขึ้นต้นด้วย `DEV_A3_CAMERA_01` จึงไฮไลต์พร้อมกล้องเมื่อคลิก

## 9 ธ.ค. 2569 — ปลั๊กอัจฉริยะไม่มืดเมื่อปิด และอุปกรณ์ที่เสียบอยู่เปิด-ปิดตาม (dashboard)

- เดิม `applyVisuals()` คูณสีอุปกรณ์ที่ปิดด้วย 0.28 ทุกชนิด (ยกเว้นแอร์/ทีวี) ทำให้ปลั๊กทั้งกล่องมืด แก้ให้ปลั๊กและกล้องคงสีเดิม เปลี่ยนแค่ไฟสถานะ (`*_POWER_LED`, `*_STATUS_LED`) ที่ดับ/หรี่เมื่อปิด; หลอดไฟยังหรี่เหมือนเดิม, จอทีวียังดำเมื่อปิด
- เพิ่ม `plugLoads` / `pluggedInto`: ทีวี เสียบที่ Smart outlet · Transition North (`plugA4TransitionNorth`), กล้อง CCTV เสียบที่ Smart outlet · NE (`plugA3NE`, v63)
  - ปิด/เปิดปลั๊ก → อุปกรณ์ที่เสียบอยู่ปิด/เปิดตาม (toast บอกทั้งสองอย่าง)
  - `active(tv/cctv)` ต้องให้ปลั๊กเปิดด้วย; กดเปิดทีวี/กล้องขณะปลั๊กปิดจะแจ้งให้เปิดปลั๊กก่อน
- ทดสอบในเบราว์เซอร์: ปิดสองปลั๊ก → tv/cctv = OFF, กำลังไฟลด 3,060 → 2,768 W; กดเปิดทีวีขณะปลั๊กปิด → ถูกปฏิเสธ; เปิดปลั๊กกลับ → tv/cctv = ON; ไม่มี error

## v64 (9 ธ.ค. 2569) — ปลั๊กพ่วง A4 เสียบปลั๊กผนังจริง + สายชาร์จโน้ตบุ๊ก

- เดิม `PROP_A4_POWER_STRIP_CABLE` ไปจบตรงไฟ LED ระหว่างเต้ารับสองช่อง และวิ่งใต้พรม
- `PROP_A4_POWER_STRIP_WALL_PLUG`: หัวปลั๊กขาวเสียบเต้ารับ `DEV_A4_OUTLET_WALL_02_SOCKET_02`; เดินสายปลั๊กพ่วงใหม่บนพรม → ขึ้นผนัง → โค้งเข้าข้างหัวปลั๊ก
- `PROP_A4_LAPTOP_CHARGER_PLUGS` (2 หัวบนรางปลั๊ก) และ `PROP_A4_LAPTOP_01/02_CHARGER_CABLE`: สายชาร์จขาว ⌀5 mm บนพรม ขึ้นขอบโต๊ะ A4 ไปเข้าข้างโน้ตบุ๊กทั้งสองเครื่อง
- `DEV_A4_OUTLET_WALL_02_DETAIL_STRIP_POWER_LED`: ไฟแดงบนรางปลั๊ก ผูกกับ Smart outlet · NW (A4) ในแดชบอร์ด ดับเมื่อปิดปลั๊ก
- ยกส่วนที่วางพื้นของสายทุกเส้นให้อยู่บนผิวพรม (พรม A4 สูง 2.4 cm)

## v65 (10 ธ.ค. 2569) — Video Tour QA: รางเหล็กใต้หน้าต่าง

- ดึงเฟรมจาก `assets/A3-4's video tour.mp4` ทุก 2 วินาที (31 เฟรม) เทียบกับ Demo
- ผนังที่มีหน้าต่าง (A3 ตะวันออก, A4 ตะวันตก) มีรางเหล็กดำวิ่งต่อเนื่องใต้แนวหน้าต่างตลอดผนัง ส่วนโมเดลมีแค่กรอบไม้ใต้หน้าต่างแต่ละบาน
- เพิ่ม `ARCH_A3_EAST_SILL_RAIL` และ `ARCH_A4_WEST_SILL_RAIL`: สูง 5.5 cm ยื่น 1.5 cm (z 0.52–0.575 ต่อกับขอบล่างกรอบไม้หน้าต่าง) ระหว่างเสามุมห้อง; ฝั่ง A3 เว้นช่องตรงสาย CCTV ที่มุม NE
- ตรวจแล้วตรงกับวิดีโอ: ม่าน A3 บานใต้ลง/บานเหนือขึ้น, ม่าน A4 ตะวันตกลง, สาย CCTV ลงมุมห้อง
- วิวนอกหน้าต่าง A4 ฝั่งตะวันตก: ในวิดีโอม่านปิดทั้งสองบาน จึงยังไม่มีรูปวิวจริง

## v66 — Lamp pendant rods + floating scan round 2 (10 Dec)
- A3/A4 lamps were floating after the hanger wires were hidden. Added `POLISH_62_A3/A4_PENDANT_RODS`: two ⌀9 mm weathered black steel rods per lamp at y 1.12 / 2.44, running from the timber hood top (z 2.488) to the roof rib (z 2.997), with a ceiling canopy and a hood nut. Checked by raycast at both ends.
- The 3 empty outlets (A3 SE, A4 SW, Transition South) stay empty by choice.
- Floating scan (bbox touch, 1824 visible meshes): 12 hits. 8 were `WIP_HERO_*__VECTOR_*` (not exported). 4 were `POLISH_10_A3/A4_WINDOW_*_INNER_JAMB` with an 8 mm gap in the reveal; widened to 28 mm so they touch the reference wood and the frame.
- QA views: ROD_A3, ROD_A4, LAMP_A3, JAMB3. No console errors.

## v67 — Floating scan round 3, by surface distance (10 Dec)
- A stricter scan of the 1811 exported meshes: BVH surface distance, BVH overlap, and a check for parts buried inside other parts. 74 parts sat more than 3 mm off any surface.
- 73 parts were snapped onto the nearest surface of their parent part (0.6 mm embed):
  - 33 `POLISH_02_BACK_STITCH_*` on the chair and recliner backs (up to 7.6 cm off)
  - 20 `POLISH_35_SHELF_TRAY_*_SCREW_*` (up to 5.6 cm off)
  - 16 `POLISH_34_LANTERN_HANDLE_RIVET_*`
  - the poster anchor, the A3 blind cord, and the CCTV and TV LEDs
- Left as is: the window glass with a 5 mm gap (it sits behind its frame) and the AC lower vanes with a 3 mm gap (a real vent gap).

## v68 — Transition TV matched to the photo (10 Dec)
- From `assets/pictures/TV(A3,_A4).jpg`, added:
  - `POLISH_63_TV_BOTTOM_CHIN` (gunmetal bottom bezel) with `POLISH_63_TV_CHIN_LOGO`
  - `POLISH_63_TV_STAND_ADJUST_HOLES` (6 height-adjust holes on the pole front)
  - `POLISH_63_TV_STAND_JOINT_RING`
- `REF_REALUSE_TV_CABLE` was a stray cable stub ending in mid-air at z 0.2. It is now hidden; the TV's real power cord to the outlet stays.
- QA views: TV_FRONT, TV_POLE. No console errors.

## v69 — Colour-ramp materials exported as white (10 Dec)
- Found 10 materials whose Base Color is driven by a ColorRamp. glTF can't carry that, so they exported as plain white. The A3 "green" director chairs showed white in the web demo (the photo shows sage green).
- Baked the ramp's 0.3/0.5/0.7 average into a flat Base Color, unlinked the ramp, and kept its name in the custom property `baked_from_ramp`:
  - PALETTE_Sage_Green, tuned to the photo at (0.14, 0.17, 0.10)
  - PALETTE_Foliage_Deep/Mid/Light
  - PALETTE_Woven_Rug, PALETTE_Woven_Terracotta
  - "Table edge detail - dark wood"
- OSB roof, Light_Plywood_Wall and Warm_Oak_Floor were left as is: the web dashboard applies its own textures to those.
- QA views: GREENCH, A3_DOOR, A4_NW. No console errors.

## v70 — Chair logo tags from the photos (10 Dec)
- Director chairs (A3 green ×2, A4 ×2, Transition ×5): `POLISH_64_FURN_*_LOGO_TAG`. Each is a 55×32 mm tan leather tag with a printed mountain mark, raycast onto the top of the backrest front (12 cm below the top).
- Moon chairs (A3 recliner ×2): `POLISH_64_FURN_A3_RECLINER_0x_LOGO_EMBROIDERY`. The first try was a patch with a background; it was replaced with a charcoal mountain mark and a text line with no background, as in the photo.
- New materials: PROP_Logo_Tag_Leather, PROP_Logo_Print_Dark, PROP_Logo_Embroidery_Charcoal.
- QA views: TAG_G, TAG_T, TAG_R. No console errors.

## v71 — Folded chairs + wagon logo (10 Dec)
- `PROP_Folded_Chair_Khaki_Canvas` changed from (0.52, 0.42, 0.22) to mustard (0.46, 0.30, 0.06). The pale khaki washed out to cream under the scene lighting; the photo shows mustard yellow.
- `POLISH_65_A3_CAMP_WAGON_LOGO`: a white mountain mark and text line on the wagon tub's south side, following the tub face's 3° tilt. Material: PROP_Logo_Print_White.
- QA views: WAGON2, FOLDED. No console errors.

## v72 — A4 tripod lantern stand + LED clock (10 Dec)
- From `assets/pictures/มุมถ่ายกลางห้องหันไปหา A4.jpg`:
  - `POLISH_66_A4_LANTERN_TRIPOD`: a black steel tripod stand at (0.85, 3.2) beside the ficus. Three legs plus braces, a 1.86 m mast, and a top arm with a hook.
  - A copy of the shelf lantern (15 parts, suffix `__A4_TRIPOD`) hangs from the hook.
  - `POLISH_66_A4_DIGITAL_CLOCK`: a black LED clock on the west sill rail, north of the window. 7-segment "10:54" in cyan plus a small "19" in green, as in the photo. The first export had mirrored digits; fixed by mirroring the LED faces around the screen centre.
- QA views: TRIPOD, CLOCK. No console errors.

## v73 — A4 sofa throw: herringbone chenille texture (10 Dec)
- `STAGE9_4_Unified_Olive_Cover` used only procedural noise/bump nodes, and the cover meshes had no UVs, so the web showed a flat dark olive. The photo (`เก้าอี้โซฟา A4(มุมเฉียง).jpg`) shows a moss-green herringbone chenille throw.
- Added box-projected UVs (1 UV = 0.24 m) to both `STAGE18_A4_CHAIR_0x_UNIFIED_CLOTH_COVER` meshes.
- Generated packed 512² textures:
  - `TEX_A4_Throw_Herringbone_Color`: 16 herringbone columns per tile, chenille speckle and tonal noise
  - `TEX_A4_Throw_Herringbone_Normal`
- Linked both into the material (roughness 0.92). The old bump chain name is saved in the custom property `prev_normal_link`. The GLB is now 5.5 MB (+0.2).
- QA views: THROW, SOFA4. No console errors.

## v74 — A4 Persian rug texture (10 Dec)
- `RUG_A4_CO_WORK_01` (material FURN_Rug_Persian_Red) now uses a generated, packed 1024×2048 image, `rug_persian_v2_basecolor`, matched to the A4 photos:
  - cream field with staggered orange, brick and rust rosettes and teal/brick leaf accents
  - an 8-lobe centre medallion and 4 corner quarter-medallions
  - a rosette main border between brick, teal and sand bands, with light wear noise
- The old image name is saved in the custom property `prev_image` (rug_persian_basecolor.png). The GLB is now 5.6 MB.
- QA view: RUG4. No console errors.

## v75 — A4 sofa throw reverted (10 Dec)
- The user preferred the pre-v73 sofa look. `STAGE9_4_Unified_Olive_Cover` was reloaded from `__pre_a4_throw_texture_backup.blend` (procedural nodes, flat olive in the web) and reassigned to every user. The v73 cover UVs and herringbone images were removed. The v74 rug stays.
- QA view: SOFA4. No console errors.

## v76 — A4 sofa covers symmetric + v74 throw material (10 Dec)
- The user asked for a symmetric backrest and the v74 sofa colour.
- `STAGE18_A4_CHAIR_01/02_UNIFIED_CLOTH_COVER`: each was bisected at its centre plane (y 1.38 / 2.23). The −y half was kept, mirrored and merged on the seam (5340 → 5426 verts). Outer extents are unchanged.
- `STAGE9_4_Unified_Olive_Cover` was reloaded from the v74 commit (herringbone colour + normal, packed), and the box UVs were rebuilt on the mirrored meshes.
- QA views: SOFAFRONT, THROW. No console errors.

## v77 — A4 sofa inner U-shells symmetric (10 Dec)
- After v76 the cover was an exact mirror, but the back curve still looked uneven. The cause was `FURN_A4_CHAIR_0x_CONTINUOUS_U_SHELL` (material STAGE9_5_Olive_Tailored_Seam, with solidify/bevel/subsurf modifiers). This inner shell shows through the cover and was not symmetric.
- Both shells were bisected at y 1.38 / 2.23, the −y half mirrored and merged (56 → 60 base verts). Symmetry error is now 0.
- QA view: SOFA1TOP, compared v76 vs v77. No console errors.

## v78 — A4 sofa inner bowl in matching fabric (10 Dec)
- Close-up (SEAMTOP): the inner bowl was the plain dark `STAGE9_5_Olive_Tailored_Seam` U-shell, and it showed a jagged edge where it met the cover rim at the top centre.
- Both `FURN_A4_CHAIR_0x_CONTINUOUS_U_SHELL` now have box UVs and use the new `STAGE9_4_Unified_Olive_Cover_Inner`: the same herringbone texture multiplied by (0.6, 0.62, 0.58), which exports as baseColorFactor. The inside is the same fabric, slightly shaded, so the curve still reads. The old material name is saved in the custom property `prev_material`.
- QA views: SEAMTOP, SOFA4. No console errors.

## v79 — A4 wall-hook lantern (10 Dec)
- `POLISH_67_A4_WALL_LANTERN_HOOK`: a black wall plate with 2 screws and a 12 cm arm ending in an upturned tip, on the north wall at x 0.78, z 1.47 (west edge of the poster).
- A copy of the shelf lantern (suffix `__A4_WALL_HOOK`) hangs from the tip. It was moved 3.2 cm off the wall because the first placement cut into the poster backing.
- QA view: WALLLANT (the tripod lantern hangs higher in front, the wall lantern lower behind, as in the photo). No console errors.
