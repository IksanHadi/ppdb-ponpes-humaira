# PPDB Ponpes Humairah — Front-end Web Application

Antarmuka web untuk **Sistem Informasi Penerimaan Santri Baru (PPDB)** Pondok Pesantren Humairah tahun ajaran 2026/2027. Dibangun menggunakan **React 18 + Vite 6 + Tailwind CSS 3** dengan ikon dari **lucide-react**, dan terhubung ke **Backend REST API (`/api/v1`)** sesuai koleksi Postman [`PPDB_Humairah_Backend.postman_collection.json`](file:///e:/FILE%20HADI/PPDB-Humairah-Frontend-SOT/ppdb-humairah-sot/PPDB_Humairah_Backend.postman_collection.json).

Dokumen referensi: [`SOT.md`](file:///e:/FILE%20HADI/PPDB-Humairah-Frontend-SOT/ppdb-humairah-sot/SOT.md), [`AGENTS.md`](file:///e:/FILE%20HADI/PPDB-Humairah-Frontend-SOT/ppdb-humairah-sot/AGENTS.md), dan spesifikasi backend di [`sot_backend/docs/API_SPECH.md`](file:///e:/FILE%20HADI/PPDB-Humairah-Frontend-SOT/ppdb-humairah-sot/sot_backend/docs/API_SPECH.md).

---

## 13 Modul Wajib (F01 – F13) & Integrasi API

| ID | Modul | Endpoint API Terhubung |
|---|---|---|
| **F01** | **Navbar & Topbar** | `GET /dashboard/notifications` (antrean berkas & pembayaran), navigasi responsif & RBAC (`admin_panitia` vs `kepala_sekolah`). |
| **F02** | **Landing Page PPDB** | `GET /public/info` (gelombang aktif, rincian biaya, alamat Bojonggede, nomor kontak, media sosial). |
| **F03** | **Form Pendaftaran** | `POST /applicants` (simpan data santri & terima nomor registrasi `HM-2026-xxxx`), `GET /applicants/status/:registrationNo` (cek status di beranda). |
| **F04** | **Upload Berkas** | `GET /applicants/:registrationNo/documents`, `POST /applicants/:registrationNo/documents` (multipart), `DELETE /applicants/:registrationNo/documents/:docCategory`. |
| **F05** | **Form Pembayaran & Midtrans** | `GET /public/midtrans-config`, `POST /applicants/:registrationNo/payment/midtrans/snap` (Midtrans Snap popup), `GET /applicants/:registrationNo/payment/midtrans/sync`, `GET /bank-accounts`, `GET /applicants/:registrationNo/payment`, `POST /applicants/:registrationNo/payment` (upload bukti manual). Webhook `POST /webhooks/midtrans` ditangani langsung server-to-server oleh Midtrans → Backend. |
| **F06** | **Cetak Kartu (Admin)** | `GET /applicants`, `GET /applicants/:id/card` (foto santri, QR payload, cetak via `window.print()`). |
| **F07** | **Login Admin** | `POST /auth/login` (JWT Bearer token, penanganan `401` sisa percobaan & `423` lockout), `GET /auth/me`, `POST /auth/logout`. |
| **F08** | **Dashboard Admin** | `GET /dashboard/summary` (KPI real-time, tren harian 7 hari, distribusi status, pendaftar terbaru). |
| **F09** | **Data Pendaftar** | `GET /applicants` (pencarian, filter status/program, pagination), `GET /applicants/:id`, `DELETE /applicants/:id`, `GET /applicants/export` (unduh CSV), `GET /validations/:id/histories`. |
| **F10** | **Validasi** | `GET /validations?scope=Berkas\|Pembayaran`, pratinjau lampiran via `GET /applicants/:id`, `PATCH /validations/:applicantId`. |
| **F11** | **WhatsApp Gateway** | `GET /whatsapp/templates`, `POST /whatsapp/send` (via backend Fonnte), `GET /whatsapp/logs`. |
| **F12** | **Laporan** | `GET /reports/summary` (KPI rekapitulasi, capaian kuota per program, breakdown validasi, cetak PDF browser). |
| **F13** | **Footer** | Identitas Ponpes Humairah, alamat resmi Bojonggede, informasi kontak panitia, dan tautan Instagram/YouTube dari `GET /public/info`. |

---

## Konfigurasi Environment

Salin [`.env.example`](file:///e:/FILE%20HADI/PPDB-Humairah-Frontend-SOT/ppdb-humairah-sot/.env.example) menjadi `.env` jika ingin mengubah alamat backend API:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Jika `.env` tidak dibuat, aplikasi secara otomatis menggunakan default `http://localhost:5000/api/v1`.

---

## Cara Menjalankan Secara Lokal

### Prasyarat
- Node.js versi 18 atau lebih baru.
- Server backend Express + MySQL aktif pada `http://localhost:5000` (atau sesuai `VITE_API_BASE_URL`) dengan CORS mengizinkan origin frontend (mis. `http://localhost:5173`).

### Menjalankan Development Server
```bash
npm install
npm run dev
```

*Catatan untuk pengguna Windows PowerShell:* Jika PowerShell memblokir script execution policy (`npm.ps1 cannot be loaded`), gunakan:
```powershell
npm.cmd run dev
```

Buka URL lokal yang ditampilkan Vite di browser (umumnya `http://localhost:5173`).

### Memeriksa Build Produksi
```bash
npm run build
npm run preview
```
*(atau `npm.cmd run build` pada Windows PowerShell)*

---

## Catatan Operasional & Akun Demo Backend
- **Admin Panitia (Akses Penuh):** `admin@gmail.com` / `hm123`
- **Kepala Sekolah (Monitoring Read-Only):** `kepsek@gmail.com` / `kepsek123`
- Pastikan backend server sudah berjalan sebelum menguji login, pendaftaran, unggah berkas/pembayaran, validasi, atau pengiriman WhatsApp. Apabila server backend belum aktif, halaman publik tetap tampil dengan informasi fallback sementara dan formulir/panel admin akan menampilkan notifikasi gagal terhubung ke server.
