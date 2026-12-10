# PickTogether

**Better choices. Together. — เลือกได้ลงตัว ไปด้วยกัน**

เว็บช่วยตัดสินใจร่วมกันสำหรับเพื่อน ครอบครัว คู่รัก และกลุ่มคนทั่วไป ใช้งานได้โดยไม่ต้องสมัครสมาชิก มี Frontend และ Backend พร้อมรันในเครื่อง

## สิ่งที่ต้องมี

- Node.js 22.12 ขึ้นไป
- เว็บเบราว์เซอร์รุ่นปัจจุบัน

ไม่ต้องมี API key หรือบัญชีบริการภายนอก

## วิธีรัน

```bash
npm install
npm run build
npm start
```

จากนั้นเปิด [http://localhost:3000](http://localhost:3000)

โหมดพัฒนา (เปิดที่ http://localhost:5173):

```bash
npm run dev
```

## ทดลองใช้งาน

1. เปิดหน้าแรก เลือกหมวดหรือกดสร้างห้อง
2. ตั้งคำถาม เลือกโหมดโหวต และใส่ตัวเลือกอย่างน้อย 2 รายการ (ยกเว้น Random / Wheel ที่เพิ่มทีหลังได้)
3. กดสร้างห้อง ระบบจะสร้างลิงก์เชิญและบันทึกสิทธิ์เจ้าของห้องไว้ในเบราว์เซอร์ของผู้สร้าง
4. คัดลอกลิงก์ ส่งให้เพื่อน หรือเปิดในเบราว์เซอร์อีกหน้าต่างเพื่อทดลองเป็น Guest
5. เข้าร่วมห้องด้วยชื่อ แล้วโหวต
6. เจ้าของห้องปิดโหวตเพื่อดูผล หรือใช้ Random / Spin the Wheel เพื่อสุ่มตัวเลือก

## ความสามารถที่มี

- 9 หมวดหลักและ Custom Activity
- 10 โหมด: Quick Poll, Multi-select, Swipe, Ranked Choice, Rating, Smart Match, Random Picker, Spin the Wheel, This or That และ Schedule Together
- Guest participation โดยไม่ต้อง Login
- เพิ่มตัวเลือกได้ตามสิทธิ์ของห้อง: ทุกคน / เจ้าของห้องเท่านั้น / ต้องอนุมัติ
- เปลี่ยนผลโหวตได้เมื่อเจ้าของห้องเปิดอนุญาต
- อัปเดตจำนวนผู้เข้าร่วมและคะแนนผ่านการดึงข้อมูลเป็นช่วง ๆ
- ปิดโหวตและดูผลลัพธ์
- ภาษา UI ไทยและอังกฤษ พร้อมแยกภาษาหน้าเว็บออกจากภาษาเนื้อหาในห้อง
- เก็บห้องและคะแนนในไฟล์ ทำให้ข้อมูลไม่หายเมื่อ restart server

## การรองรับหลายภาษา

ไฟล์คำแปลอยู่ใน `src/shared/constants/locales/` ได้แก่ `en.json` และ `th.json`

เมื่อต้องการเพิ่มภาษา:

1. คัดลอก `en.json` เป็นไฟล์ภาษาใหม่ แล้วแปลค่าแต่ละ key โดยรักษาชื่อ key เดิม
2. ลงทะเบียนใน `I18nProvider`, type `Language` และ `INTERFACE_LANGUAGES`
3. ภาษาเนื้อหาในห้อง: แก้ `CONTENT_LANGUAGES` และรายการที่อนุญาตใน `server.js`

## Backend และข้อมูล

Backend ใช้ Node.js built-in HTTP Server มี REST API อยู่ใต้ `/api` และจัดเก็บข้อมูลลง `data/db.json` โดยอัตโนมัติ

ปรับพอร์ตได้:

```bash
PORT=8080 npm start
```

เปลี่ยนตำแหน่งเก็บข้อมูลได้:

```bash
DATA_DIR=/absolute/path/to/picktogether-data npm start
```

## ทดสอบ

```bash
npm test
npm run lint
```

ชุดทดสอบจะสร้างห้อง เข้าร่วม โหวต ปิดโหวต อ่านผล และทดสอบโครงสร้างคำตอบของโหมดโหวตต่าง ๆ

## ข้อจำกัดก่อนใช้งานจริงบน Production

repository นี้รันได้จริงแบบ local/single-process และเหมาะกับการทดลอง flow ของผลิตภัณฑ์ แต่ยังไม่ใช่ระบบ production ที่รองรับผู้ใช้จำนวนมาก:

- เปลี่ยน JSON file storage เป็น PostgreSQL/Supabase ก่อน deploy หลาย instance
- เพิ่ม shared rate limiter, anti-spam, monitoring และ automated browser tests
- Deploy หลัง HTTPS และตรวจสอบการตั้งค่า trusted proxy
- วางแผน backup, data retention, privacy และ abuse reporting
- ระบบ Guest ID ใช้ local storage จึงไม่ใช่การยืนยันตัวตนที่แข็งแรง การล้างข้อมูลเบราว์เซอร์จะทำให้ได้ Guest ID ใหม่
- Smart Match เป็นการคำนวณคะแนนแบบ Rule-based เบื้องต้น ยังไม่ใช่ AI และยังไม่ใช่ระบบตรวจสอบข้อจำกัดทางสุขภาพ/อาหารจาก metadata
- รุ่นเริ่มต้นเน้นตัวเลือกแบบข้อความ ยังไม่มีบริการอัปโหลดรูปภาพ

อ่านรายละเอียดทางเทคนิคเพิ่มเติมได้ใน `README.md`
