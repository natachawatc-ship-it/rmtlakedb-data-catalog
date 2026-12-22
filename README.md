# RMTLakeDB Data Catalog (`bi_pm*` / `bi.pm*` + `dbo.KPI*`)

เว็บ Data Catalog สำหรับฐานข้อมูล **RMTLAKEDB (DB3)** ครอบคลุม schema ที่ขึ้นต้นด้วย `bi_pm` / `bi.pm` และตารางใน schema `dbo` ที่ขึ้นต้นด้วย `KPI` (`dbo.KPI*` / `dbo.MS_KPI_*`) จัดกลุ่มใหม่ตามสายงาน และปรับการแสดงตัวอย่างข้อมูลให้เปลี่ยนแปลงตามการฟิลเตอร์ **by Company** แบบไดนามิกครบทั้ง 9 กลุ่มบริษัท

## โครงสร้างไฟล์
- `index.html` — หน้าเว็บ Data Catalog แบบ Static SPA (เปิดใช้งานได้ทันทีผ่านเว็บเซิร์ฟเวอร์หรือเบราว์เซอร์)
- `data.js` — Metadata ที่จัดกลุ่มใหม่สำหรับ `bi_pm` + ตัวอย่างข้อมูลครบทั้ง 9 กลุ่มบริษัท (`ROC`, `MOC`, `TPE`, `MMA`, `MRR`, `CPD`, `RIL`, `TPC`, `TPR`)
- `scripts/harvest_rmtlakedb.py` — สคริปต์ Python สำหรับดึงรายชื่อตาราง คอลัมน์ และตัวอย่างข้อมูลจริงแยกตามบริษัทจาก `RMTLAKEDB` มาสร้างไฟล์ `harvest.json`
- `scripts/export_schema.sql` — คำสั่ง SQL สำหรับ export schema `bi_pm%` / `bi.pm%` เป็น CSV แล้วนำเข้าผ่านปุ่มในหน้า **สำรวจโมเดลข้อมูล (`#model`)**

## การเปิดใช้งานบนเครื่อง (Local)
```powershell
python -m http.server 8080
```
จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:8080/#model`

## การดึงข้อมูลสดจาก RMTLakeDB (Phase 2)
### วิธีที่ 1: ดึงตรงจาก Microsoft Fabric SQL Endpoint (แนะนำ)
```powershell
pip install pyodbc
python scripts/harvest_rmtlakedb.py --server <your-endpoint>.datawarehouse.fabric.microsoft.com --database RMTLAKEDB --schema-prefix bi_pm,bi.pm --dbo-table-prefix KPI,MS_KPI --mask
```
สคริปต์จะสร้างไฟล์ `harvest.json` ไว้ที่โฟลเดอร์หลักพร้อมตัวอย่างข้อมูลแยกตามบริษัท (`byCompany`) เมื่อรีเฟรชหน้าเว็บ ข้อมูลจริงจะถูกผสานและจัดกลุ่มอัตโนมัติทันที

### วิธีที่ 2: Export CSV จาก Fabric / SSMS แล้วนำเข้าหน้าเว็บ
1. รันคำสั่งใน `scripts/export_schema.sql` บน `RMTLAKEDB` และ Save Result เป็น `.csv`
2. เปิดหน้า **สำรวจโมเดลข้อมูล (`#model`)** แล้วกดปุ่ม **นำเข้า harvest.json / CSV Schema**
