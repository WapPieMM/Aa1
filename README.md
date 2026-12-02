# fourkub — Pink Angel Reviews & Contact

เว็บไซต์ fourkub เน้น 2 ส่วนหลักคือ **รีวิวจากลูกค้า** และ **ช่องทางการติดต่อ** ดีไซน์ Pink Angel โทนชมพู–ม่วงลาเวนเดอร์ พร้อมระบบหลังบ้านและ Supabase

## Features
- หน้าแรกพร้อมชื่อร้าน โลโก้ และภาพปก
- รีวิวพร้อมคะแนน 1–5 ดาว วันที่ และรูปภาพ
- ลูกค้าส่งรีวิวได้โดยไม่ต้องล็อกอิน และรีวิวรออนุมัติก่อนเผยแพร่
- เจ้าของร้านอนุมัติ / ซ่อน / ลบรีวิวจากหลังบ้าน
- จัดการ LINE, Instagram, Facebook หรือช่องทางอื่น
- เปลี่ยนชื่อร้าน ข้อความ โลโก้ และภาพปก
- Responsive สำหรับมือถือและคอมพิวเตอร์

## Stack
React + Vite, Supabase Auth, Supabase Database, Supabase Storage.

## Setup
1. สร้างโปรเจกต์ Supabase
2. เปิด SQL Editor แล้วรันไฟล์ `supabase/schema.sql`
3. สร้างผู้ใช้ผู้ดูแลใน Supabase Authentication → Users
4. กำหนด `app_metadata.role = admin` ให้ผู้ดูแล (ห้ามใช้ user_metadata เป็นสิทธิ์แอดมิน)
5. คัดลอก `.env.example` เป็น `.env` แล้วกำหนดค่า:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
VITE_ADMIN_USERNAME=fourkub
VITE_ADMIN_EMAIL=your-admin-email@example.com
```

6. ติดตั้งและรัน:

```bash
npm install
npm run dev
```

Build: `npm run build` · Output: `dist`

## Admin security
- หน้าเข้าสู่ระบบใช้ Username ที่กำหนดใน `VITE_ADMIN_USERNAME` และรหัสผ่านของ Supabase Auth
- สิทธิ์แก้ไขข้อมูลตรวจสอบจาก `app_metadata.role = admin` ใน JWT ผ่าน RLS
- ปิด public sign-up หลังสร้างบัญชีเจ้าของร้าน
- ห้ามใส่ service_role key หรือรหัสผ่านใน frontend / GitHub
- ลูกค้าส่งรีวิวและรูปได้ แต่แก้ไข/เผยแพร่/ลบไม่ได้
- รูปภาพเป็น public สำหรับแสดงผล; อย่าอัปโหลดข้อมูลส่วนตัวหรือเอกสารลับ

## Deploy
เชื่อม GitHub กับ Vercel หรือ Cloudflare Pages และเพิ่ม Environment Variables ชุดเดียวกับไฟล์ `.env`
- Build command: `npm run build`
- Output directory: `dist`

ระบบจริงจะใช้งานได้หลังตั้งค่า Supabase และ Environment Variables แล้วเท่านั้น
