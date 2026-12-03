# Aaron — Reviews & Contact Hub

เว็บไซต์ Aaron เน้น 2 ส่วนหลักคือ **รีวิวจากลูกค้า** และ **ช่องทางการติดต่อ** ดีไซน์ Creamy Kawaii โทนขาวคลีน–ชมพูนมครีม พร้อมระบบหลังบ้านและ Supabase

## Features
- หน้าแรกสไตล์ Creamy Kawaii พร้อมโลโก้, ป้าย Verified Store, สถิติเครดิตแบบไดนามิก และปุ่มเช็กช่องทางแท้/เรทค่ากลาง
- แกลเลอรีรีวิวแบบ Masonry พร้อมช่องค้นหา, แท็กชื่อเกม (`game_name`), ปักหมุดรีวิวเด็ด และ Lightbox ปัดซ้าย-ขวาได้
- บีบอัดรูปสลิปเป็น WebP ฝั่ง Browser อัตโนมัติ + ระบบ **Auto-Watermark** ที่ตั้งค่าข้อความ/ตำแหน่ง/สี/ความทึบพร้อมดูตัวอย่างสดได้จาก `/admin`
- รองรับ **Bulk Upload** อัปโหลดสลิปเครดิตทีละหลายรูปพร้อมกัน, สลับลำดับช่องทางติดต่อ, และสร้างการ์ด **QR Code หน้าร้าน** พร้อมดาวน์โหลด PNG
- แจ้งเตือนรีวิวใหม่เข้า **Discord / Telegram** ฝั่ง Server ผ่าน Vercel Serverless Function (`/api/notify-review`)
- Open Graph / Twitter Social Preview Card (`og:image`) และ Skeleton Loading

## Stack
React + Vite, Framer Motion, Supabase Auth/Database/Storage, Vercel Serverless Functions.

## Setup
1. สร้างโปรเจกต์ Supabase
2. เปิด SQL Editor แล้วรันไฟล์ `supabase/schema.sql` (และ `supabase/migrations/20261203_review_enhancements.sql` หากเป็นฐานข้อมูลเดิม)
3. สร้างผู้ใช้ผู้ดูแลใน Supabase Authentication → Users
4. กำหนด `app_metadata.role = admin` ให้ผู้ดูแล (ห้ามใช้ user_metadata เป็นสิทธิ์แอดมิน)
5. คัดลอก `.env.example` เป็น `.env` แล้วกำหนดค่า:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
VITE_ADMIN_USERNAME=aaron
VITE_ADMIN_EMAIL=your-admin-email@example.com

# Optional: ตั้งค่าใน Vercel Environment Variables เพื่อรับแจ้งเตือนเมื่อลูกค้าฝากรีวิวใหม่
DISCORD_WEBHOOK_URL=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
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
