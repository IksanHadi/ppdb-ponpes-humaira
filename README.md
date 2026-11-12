# PPDB Ponpes Humairah — Front-end Prototype

Prototype UI/UX untuk **Sistem Informasi Penerimaan Santri Baru (PPDB)** Pondok Pesantren Humairah tahun ajaran 2026/2027. Dibangun menggunakan **React 18 + Vite 6 + Tailwind CSS 3** dengan icon dari **lucide-react**, data simulasi (dummy), serta interaksi lokal pada browser.

Dokumen sumber kebenaran: [`SOT.md`](file:///e:/FILE%20HADI/PPDB-Humairah-Frontend-SOT/ppdb-humairah-sot/SOT.md) dan aturan kontrak agen: [`AGENTS.md`](file:///e:/FILE%20HADI/PPDB-Humairah-Frontend-SOT/ppdb-humairah-sot/AGENTS.md).

---

## 13 Modul Wajib SOT (F01 – F13)

| ID | Modul | Deskripsi & Perilaku Prototipe |
|---|---|---|
| **F01** | **Navbar** | Sidebar desktop & drawer mobile responsif, breadcrumbs dinamis, pencarian modul/menu instan, notifikasi popover, profil admin demo, dan penutup tombol ESC. |
| **F02** | **Landing Page PPDB** | Hero gradasi biru dengan aksen kuning, informasi periode Gelombang 1, kartu 3 program pendidikan (Tahfidz, Reguler, Bahasa Arab) dengan kuota, ringkasan 4 langkah pendaftaran, dan CTA langsung. |
| **F03** | **Form Pendaftaran** | Formulir biodata calon santri (nama, NIK, tanggal lahir, jenis kelamin, program, kontak WhatsApp wali, email, alamat). Simpan formulir secara reaktif menambahkan calon santri ke state daftar pendaftar. |
| **F04** | **Upload Berkas** | Pemilih file lokal untuk 4 dokumen (Pas Foto, KK, Akta, Ijazah), tampilan nama & ukuran file terpilih, indikator persentase kelengkapan dinamis, tips unggah, dan tombol lanjut. |
| **F05** | **Form Pembayaran** | Rincian tagihan (formulir Rp100.000 + administrasi Rp50.000 = total Rp150.000), pilihan metode Transfer Bank (BSI, Mandiri, BRI dengan fitur salin rekening) & E-Wallet / QRIS demo, serta pemilih file bukti transfer. |
| **F06** | **Cetak Kartu** | Kartu tanda bukti registrasi calon santri beridentitas resmi, nomor registrasi, QR verifikasi dekoratif, dan tombol cetak browser dengan dukungan print stylesheet khusus (`@media print`). |
| **F07** | **Login Admin** | Tampilan split-screen dengan nilai pondok, form kredensial admin demo (`admin@humairah.sch.id`), info pemulihan sandi modal, dan tombol simulasi masuk ke dashboard. |
| **F08** | **Dashboard Admin** | Metrik ringkasan (Total pendaftar, Berkas menunggu, Pembayaran lunas, Perlu tindak lanjut), grafik batang tren harian 7 hari, grafik donat status pendaftar, dan tabel pendaftar terbaru. |
| **F09** | **Data Pendaftar** | Tabel seluruh calon santri, filter status pendaftaran, filter program studi, pencarian langsung (nama/ID/program), simulasi ekspor data, serta **Modal Aksi Detail Simulasi** yang menampilkan profil lengkap dan tombol aksi cepat. |
| **F10** | **Validasi** | Tab verifikasi berkas dan pembayaran, antrean santri tertunda, **Modal Pratinjau Dokumen/Bukti Transfer**, serta aksi tombol *Setujui* dan *Minta Revisi* yang langsung memperbarui status pendaftar di memori browser. |
| **F11** | **WhatsApp Gateway** | Formulir pesan WhatsApp, tombol pemilih cepat pendaftar dummy, generator template (Pendaftaran, Status Berkas, Pembayaran, Revisi), penghitung karakter pesan, simulasi tombol kirim, dan tabel log pengiriman. |
| **F12** | **Laporan** | Rekapitulasi analitik pendaftaran, progress bar sebaran kuota per program, tabel status verifikasi santri, serta tombol cetak/simpan PDF browser. |
| **F13** | **Footer** | Identitas Ponpes Humairah, tautan navigasi seluruh modul, badge prototype RAD SOT v0.1.0, modal Panduan Alur PPDB, dan modal Kebijakan Privasi simulasi. |

---

## Cara Menjalankan Secara Lokal

### Prasyarat
- Node.js versi 18 atau lebih baru.
- npm.

### Menjalankan Development Server
```bash
npm install
npm run dev
```

*Catatan untuk pengguna Windows PowerShell:* Jika PowerShell memblokir script execution policy (`npm.ps1 cannot be loaded`), gunakan perintah:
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

## Batasan Prototype (Scope Notes)

Sesuai dengan kontrak pada `SOT.md` Bagian 2 dan Bagian 8:
1. **Front-end Only:** Tidak ada server backend Node.js/Express, skema database, atau migrasi data persisten.
2. **Data Dummy:** Semua data pendaftar, statistik grafik, dan nomor registrasi adalah simulasi lokal di browser. Data tersimpan selama sesi browser aktif dan tidak tersimpan di server.
3. **Tanpa Integrasi Eksternal Riil:**
   - Tidak ada autentikasi token/sesi nyata pada modul Login.
   - Tidak ada upload file ke storage cloud/server pada modul Upload Berkas dan Pembayaran.
   - Tidak ada payment gateway bank/virtual account pada modul Pembayaran.
   - Tidak ada WhatsApp Business Cloud API pada modul WhatsApp Gateway.
4. **Cetak Dokumen:** Cetak kartu dan laporan menggunakan dialog cetak browser (`window.print()`), bukan PDF generator server-side.
