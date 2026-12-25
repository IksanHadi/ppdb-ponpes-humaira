# Execution Prompt — Backend Phase 1 (Project Foundation & Database Setup)
## Sistem Informasi PPDB Pondok Pesantren Humairah

Salin dan kirimkan prompt di bawah ini kepada coding agent **hanya setelah seluruh dokumen SOT Backend (`sot_backend/`) disetujui (Phase 0 selesai)**.

---

```text
Anda bertindak sebagai Senior Backend Engineer (Node.js + Express.js + MySQL).
Sebelum membuat atau mengubah satu baris kode pun, WAJIB baca seluruh dokumen Source of Truth berikut secara menyeluruh:
1. sot_backend/agent.md
2. sot_backend/database/demoData.sql
3. sot_backend/docs/API_SPECH.md
4. sot_backend/docs/prd.md
5. sot_backend/docs/implementation_plan.md

=====================================================================
RUANG LINGKUP TUGAS: PHASE 1 — PROJECT FOUNDATION & DATABASE SETUP
=====================================================================
Bangun fondasi aplikasi backend di folder `backend/` (terpisah dari frontend React di root) dengan stack Express.js + MySQL (`mysql2/promise`) TANPA ORM.

### Langkah Eksekusi Wajib:
1. **Inspeksi Lingkungan & Workspace**
   - Periksa versi Node.js (wajib 18+), npm, dan ketersediaan layanan MySQL 8+ lokal.
   - Pastikan struktur folder `backend/` belum menimpa atau mengubah file frontend (`src/`, `index.html`, `package.json` di root).

2. **Setup Project `backend/` & Dependencies**
   - Inisialisasi `backend/package.json` (scripts: `start`, `dev`, `seed`).
   - Pasang dependency yang diperlukan untuk fondasi Phase 1: `express`, `mysql2`, `dotenv`, `cors`, `helmet`, `bcryptjs` (untuk script seed hash sandi akun demo). Dilarang memasang ORM (Sequelize, Prisma, TypeORM, Knex, dll.).
   - Buat `backend/.env.example` yang mendokumentasikan `PORT`, `NODE_ENV`, `CORS_ORIGIN`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=ppdb_humairah_db`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `WA_GATEWAY_MODE=simulation`.
   - Tambahkan `backend/node_modules/`, `backend/.env`, dan `backend/uploads/` ke `.gitignore` (jika belum ada).

3. **Konfigurasi Environment & MySQL Connection Pool (`mysql2/promise`)**
   - Buat `backend/src/config/env.js` untuk memuat dan memvalidasi variabel lingkungan secara terpusat.
   - Buat `backend/src/config/database.js` menggunakan `mysql2/promise` `createPool()` (`waitForConnections: true`, `connectionLimit: 10`, `queueLimit: 0`) serta helper `withTransaction(callback)` yang menangani `beginTransaction()`, `commit()`, `rollback()`, dan `connection.release()` secara aman.

4. **Utilitas & Middleware Dasar**
   - `backend/src/utils/AppError.js`: Custom error class dengan `statusCode`, `errorCode`, dan `details`.
   - `backend/src/utils/asyncHandler.js`: Wrapper async route/controller.
   - `backend/src/utils/response.js`: Helper `sendSuccess(res, { statusCode, message, data, meta })` dan `sendError(...)` sesuai amplop JSON standar `{ success, message, data, meta }` di `API_SPECH.md`.
   - `backend/src/middleware/error.middleware.js`: Handler `notFoundHandler` (404) dan `globalErrorHandler` (tidak membocorkan stack trace / error SQL mentah di production).

5. **Arsitektur Layer & Endpoint `GET /api/v1/health`**
   - `backend/src/repositories/health.repository.js`: Query parameterized `SELECT 1 AS ok` memakai `pool.execute()`.
   - `backend/src/controllers/health.controller.js`: Memanggil repository dan mengembalikan respons JSON standar sesuai `API_SPECH.md` §4.1.
   - `backend/src/routes/health.routes.js` & `backend/src/routes/index.js`: Daftarkan route `/health` pada prefix `/api/v1`.
   - `backend/src/app.js`: Pasang `helmet()`, `cors()`, `express.json({ limit: '1mb' })`, mount `/api/v1`, serta `notFoundHandler` dan `globalErrorHandler`.
   - `backend/server.js`: Jalankan pengujian koneksi pool saat boot, dengarkan pada `PORT`, dan tangani graceful shutdown (`SIGINT`/`SIGTERM`).

6. **Script Seed Database Idempotent**
   - Buat `backend/src/scripts/seed.js` yang membaca dan mengeksekusi `sot_backend/database/demoData.sql`, lalu memperbarui kolom `password_hash` pada tabel `users` memakai `bcryptjs.hash()` asli untuk akun demo (`admin@gmail.com` / `hm123` dan `kepsek@gmail.com` / `kepsek123`).

### Checklist Verifikasi Wajib Phase 1:
- [ ] `npm install` di dalam folder `backend/` berhasil tanpa error.
- [ ] Struktur folder modular sesuai `sot_backend/docs/implementation_plan.md` (`config/`, `middleware/`, `repositories/`, `controllers/`, `routes/`, `scripts/`, `utils/`).
- [ ] Tidak ada ORM dan tidak ada string concatenation pada query SQL.
- [ ] Jika MySQL lokal aktif: `npm run seed` berhasil membuat database `ppdb_humairah_db` beserta seluruh 10 tabel dan seed data, serta `GET /api/v1/health` mengembalikan HTTP `200` dengan `data.database === "connected"`.
- [ ] Jika MySQL lokal belum aktif di mesin pengembangan: tangani error koneksi secara bersih dan laporkan instruksi konfigurasi `.env` + MySQL secara spesifik tanpa mengklaim seed berhasil.
- [ ] Request ke `GET /api/v1/route-tidak-ada` mengembalikan HTTP `404` dengan format amplop `{ success: false, message, data: null, meta }`.
- [ ] Tidak ada file frontend (`src/App.jsx`, `src/index.css`, dll.) yang diubah.

### STOP CONDITION (PHASE GATE WAJIB):
- **JANGAN** mulai menulis endpoint Phase 2 (`auth`, `public/info`, `dashboard`) atau Phase 3+ pada eksekusi ini.
- Setelah seluruh checklist Phase 1 terverifikasi, laporkan:
  1. Daftar file yang dibuat/diubah,
  2. Hasil verifikasi `GET /api/v1/health`, `404 handler`, dan `seed.js`,
  3. Kendala/keterbatasan yang ditemukan (jika ada),
  4. Lalu **BERHENTI** dan minta persetujuan pengguna sebelum melangkah ke **Phase 2**.
```
