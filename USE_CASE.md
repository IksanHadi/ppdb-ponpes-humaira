# Spesifikasi Use Case — Sistem Informasi PPDB Ponpes Humairah

Dokumen ini menjabarkan pemodelan **Use Case** untuk prototype front-end **Sistem Informasi Penerimaan Santri Baru (PPDB) Pondok Pesantren Humairah** Tahun Ajaran 2026/2027 berdasarkan kontrak rancangan pada [`SOT.md`](SOT.md) (v0.1.0) dan implementasi komponen pada [`src/App.jsx`](src/App.jsx).

> **Catatan Batasan Prototype:** Seluruh alur pada dokumen ini menggambarkan **simulasi front-end lokal di browser** menggunakan data dummy. Proses penyimpanan permanen, autentikasi token/sesi server, upload file ke cloud storage, payment gateway bank nyata, dan pengiriman WhatsApp Cloud API berada di luar scope tahap ini (`SOT.md` §2 & §8).

---

## 1. Identifikasi Aktor

Berdasarkan peran pada [`SOT.md`](SOT.md) §3 serta kebutuhan pemantauan pimpinan pondok, sistem ini melibatkan empat aktor:

| Kode | Aktor | Peran & Hak Akses dalam Prototype |
|---|---|---|
| **A1** | **Pengunjung** | Mengakses Web Publik / Landing Page (`PublicLandingPage`) untuk melihat profil pondok, gelombang pendaftaran, program pendidikan, alur PPDB, rincian biaya, syarat berkas, dan keunggulan <!-- pondok -->. |
| **A2** | **Calon Santri / Orang Tua (Wali)** | Mengakses Portal Calon Santri (`HomeDashboard`) untuk mengikuti 4 langkah pendaftaran mandiri: mengisi formulir biodata, memilih berkas persyaratan, memilih metode & mengonfirmasi pembayaran, melihat/mencetak kartu pendaftaran, serta membuka panduan/kebijakan privasi. |
| **A3** | **Admin Panitia PPDB** | Melakukan login simulasi ke Panel Panitia (`ADMIN HUMAIRA`) untuk memantau metrik dashboard, mengelola/mencari data pendaftar, memvalidasi berkas dan pembayaran, menyimulasikan pengiriman pesan WhatsApp Gateway, serta melihat/mencetak laporan rekapitulasi. |
| **A4** | **Kepala Sekolah** | Pihak pimpinan pesantren yang melakukan login ke panel manajemen untuk memantau statistik KPI pada Dashboard Admin, meninjau daftar & detail pendaftar, serta melihat/mencetak Laporan Rekapitulasi PPDB (pada tahap prototype front-end ini menggunakan portal panel yang sama dengan Admin karena pemisahan *role-based access control*/RBAC belum dibuat sesuai `SOT.md` §8). |

---

## 2. Diagram Use Case

Diagram berikut memvisualisasikan batas sistem (**Sistem Informasi PPDB Ponpes Humairah**) serta interaksi antara keempat aktor (**Pengunjung**, **Calon Santri / Wali**, **Admin Panitia PPDB**, dan **Kepala Sekolah**) dengan 12 Use Case utama (`UC-01` s.d. `UC-12`):

```mermaid
flowchart LR
  %% Aktor
  Visitor(["👤 Pengunjung"])
  Santri(["👤 Calon Santri / Wali"])
  Admin(["👤 Admin Panitia PPDB"])
  Kepsek(["👤 Kepala Sekolah"])

  subgraph SYS["Sistem Informasi PPDB Ponpes Humairah (Prototype UI)"]
    direction TB

    subgraph PUB["Web Publik & Portal Calon Santri"]
      UC01(["UC-01: Melihat Web Publik & Info PPDB"])
      UC02(["UC-02: Navigasi Portal, Pencarian Menu & Panduan"])
      UC03(["UC-03: Mengisi Formulir Pendaftaran"])
      UC04(["UC-04: Mengunggah Berkas Persyaratan"])
      UC05(["UC-05: Mengonfirmasi Pembayaran Formulir"])
      UC06(["UC-06: Melihat & Mencetak Kartu Santri"])
    end

    subgraph ADM["Panel Panitia PPDB"]
      UC07(["UC-07: Login & Logout Panel"])
      UC08(["UC-08: Memantau Dashboard & Notifikasi"])
      UC09(["UC-09: Mengelola & Mencari Data Pendaftar"])
      UC10(["UC-10: Memvalidasi Berkas & Pembayaran"])
      UC11(["UC-11: Mengirim Notifikasi WhatsApp Gateway"])
      UC12(["UC-12: Melihat & Mencetak Laporan Rekapitulasi"])
    end
  end

  %% Relasi Pengunjung
  Visitor --> UC01

  %% Relasi Calon Santri / Wali
  Santri --> UC01
  Santri --> UC02
  Santri --> UC03
  Santri --> UC04
  Santri --> UC05
  Santri --> UC06

  %% Relasi Admin Panitia
  Admin --> UC02
  Admin --> UC07
  Admin --> UC08
  Admin --> UC09
  Admin --> UC10
  Admin --> UC11
  Admin --> UC12
  Admin -.->|Akses kartu santri| UC06

  %% Relasi Kepala Sekolah (Monitoring & Laporan)
  Kepsek --> UC07
  Kepsek --> UC08
  Kepsek --> UC09
  Kepsek --> UC12

  %% Relasi Include / Extend
  UC08 -.->|"&lt;&lt;include&gt;&gt;"| UC07
  UC09 -.->|"&lt;&lt;include&gt;&gt;"| UC07
  UC10 -.->|"&lt;&lt;include&gt;&gt;"| UC07
  UC11 -.->|"&lt;&lt;include&gt;&gt;"| UC07
  UC12 -.->|"&lt;&lt;include&gt;&gt;"| UC07
  UC09 -.->|"&lt;&lt;extend&gt;&gt; pintasan"| UC10
  UC09 -.->|"&lt;&lt;extend&gt;&gt; pintasan"| UC11
```

---

## 3. Matriks Keterlacakan Fitur SOT (`F01`–`F13`) terhadap Use Case

| ID SOT | Modul Wajib SOT | Kode Use Case | Komponen di `src/App.jsx` | Mode Tampilan |
|---|---|---|---|---|
| **F01** | Navbar (Sidebar, Topbar, Search, Drawer) | `UC-02` | `App` (header, aside, mobile drawer) | Portal Santri & Panel Admin |
| **F02** | Landing Page PPDB | `UC-01` | `PublicLandingPage` | Web Publik Terpisah |
| **F03** | Form Pendaftaran | `UC-03` | `Register` | Portal Calon Santri |
| **F04** | Upload Berkas | `UC-04` | `Documents` | Portal Calon Santri |
| **F05** | Form Pembayaran | `UC-05` | `Payment` | Portal Calon Santri |
| **F06** | Cetak Kartu | `UC-06` | `CardPage` | Portal Calon Santri |
| **F07** | Login Admin | `UC-07` | `Login` | Layar Login Terpisah |
| **F08** | Dashboard Admin | `UC-08` | `Dashboard` | Panel Panitia Admin |
| **F09** | Data Pendaftar | `UC-09` | `Applicants`, `ApplicantTable`, Detail Modal | Panel Panitia Admin |
| **F10** | Validasi Berkas & Pembayaran | `UC-10` | `Validation`, Preview Modal | Panel Panitia Admin |
| **F11** | WhatsApp Gateway | `UC-11` | `WhatsApp` | Panel Panitia Admin |
| **F12** | Laporan Rekapitulasi | `UC-12` | `Reports` | Panel Panitia Admin |
| **F13** | Footer & Modal Informasi | `UC-01`, `UC-02` | Footer Publik & Footer Portal + Modals | Semua Mode Utama |

---

## 4. Spesifikasi Detail Use Case (`UC-01` – `UC-12`)

### UC-01 — Melihat Informasi PPDB & Program di Web Publik
- **Aktor Utama:** Pengunjung, Calon Santri / Orang Tua
- **Modul Terkait:** `F02` Landing Page PPDB, `F13` Footer (`PublicLandingPage`)
- **Prakondisi:** Aplikasi terbuka di browser dan pengguna mengakses Web Publik (via tombol *Lihat Web Publik* / *Lihat Profil Pondok* / *Kembali ke Web Publik*).
- **Alur Utama:**
  1. Sistem menampilkan halaman Web Publik penuh berisi top banner pengalih mode, navbar publik sticky, dan hero PPDB Ponpes Humairah 2026/2027.
  2. Pengguna menelusuri bagian **Program Pendidikan** (*Tahfidz Al-Qur'an*, *Program Reguler*, *Bahasa Arab Intensif*), **Alur PPDB 4 Langkah**, **Rincian Biaya (`Rp 150.000`) & Persyaratan Berkas**, serta **Keunggulan Pondok**.
  3. Pengguna mengklik tombol CTA seperti *Daftar Santri Baru*, *Pilih Program Ini*, *Buka Formulir*, atau *Login Admin* untuk berpindah ke portal terkait.
- **Alur Alternatif:**
  - *A1 — Layar Mobile:* Pengguna membuka menu dropdown melalui tombol hamburger navbar publik, lalu memilih section tujuan atau tombol CTA.
- **Pasca-kondisi:** Pengguna memperoleh informasi PPDB dan dapat langsung menuju Form Pendaftaran (`UC-03`), modul santri lainnya, atau halaman Login Admin (`UC-07`).

---

### UC-02 — Navigasi Portal, Pencarian Menu & Melihat Panduan Informasi
- **Aktor Utama:** Calon Santri / Orang Tua, Admin Panitia PPDB
- **Modul Terkait:** `F01` Navbar, `F13` Footer (`App`, `HomeDashboard`)
- **Prakondisi:** Pengguna berada pada mode **Portal Calon Santri** atau **Panel Panitia Admin**.
- **Alur Utama:**
  1. Sistem menampilkan sidebar khusus sesuai mode aktif (`ALUR PENDAFTARAN` untuk santri atau `PANEL PANITIA PPDB` untuk admin) beserta topbar breadcrumb dan footer.
  2. Pengguna memilih modul tujuan dari sidebar, kartu langkah di `Beranda Pendaftaran`, atau tautan cepat di footer.
  3. Pengguna mengetik kata kunci pada kolom pencarian menu di topbar, lalu mengklik hasil menu yang muncul untuk berpindah halaman.
  4. Pengguna mengklik **Panduan Alur** atau **Kebijakan Privasi** di footer untuk membaca modal informasi terkait alur 4 langkah maupun batasan data dummy prototype.
- **Alur Alternatif:**
  - *A1 — Kata Kunci Tidak Cocok:* Pencarian menu menampilkan pesan *"Menu tidak ditemukan"*.
  - *A2 — Menutup Popover/Modal dengan Keyboard:* Pengguna menekan tombol `Escape` pada keyboard untuk menutup drawer mobile, popover notifikasi, atau modal aktif.
- **Pasca-kondisi:** Halaman aktif berpindah sesuai pilihan navigasi dan modal/popover dapat dibuka serta ditutup dengan responsif.

---

### UC-03 — Mengisi Formulir Pendaftaran Calon Santri Baru
- **Aktor Utama:** Calon Santri / Orang Tua
- **Modul Terkait:** `F03` Form Pendaftaran (`Register`)
- **Prakondisi:** Pengguna membuka modul **Form Pendaftaran** (Langkah 1 dari 4).
- **Alur Utama:**
  1. Sistem menampilkan form biodata calon santri (Nama Lengkap, NIK, Tanggal Lahir, Jenis Kelamin, Pilihan Program, Asal Sekolah/Madrasah, Nomor WhatsApp Wali, Email Aktif Wali, dan Alamat Domisili).
  2. Pengguna mengisi seluruh field yang dibutuhkan (minimal **Nama Lengkap**, **Pilihan Program**, dan **Nomor WhatsApp Wali** yang bertanda wajib `*`).
  3. Pengguna mengklik tombol **Simpan & Lanjut Unggah Berkas**.
  4. Sistem membentuk nomor registrasi simulasi baru (`HM-2026-00xx`), menambahkan data ke daftar pendaftar pada memori state React lokal (`applicantsList`), dan menampilkan layar konfirmasi keberhasilan simulasi.
  5. Pengguna mengklik **Lanjut ke Upload Berkas** untuk berpindah ke `UC-04`.
- **Alur Alternatif:**
  - *A1 — Field Wajib Kosong:* Jika Nama Lengkap atau Nomor WhatsApp belum diisi saat disubmit, sistem menampilkan peringatan `alert` agar pengguna melengkapi data terlebih dahulu.
  - *A2 — Edit Kembali:* Pada layar sukses simulasi, pengguna mengklik **Edit Kembali** untuk mengubah isian form sebelum lanjut.
- **Pasca-kondisi:** Data pendaftar baru tercatat sementara di memori browser (`status: 'Menunggu'`, `payment: 'Menunggu'`) dan langsung muncul pada tabel panitia (`UC-09`) maupun kartu santri (`UC-06`) selama sesi browser berjalan.

---

### UC-04 — Mengunggah Berkas Persyaratan (Simulasi Lokal)
- **Aktor Utama:** Calon Santri / Orang Tua
- **Modul Terkait:** `F04` Upload Berkas (`Documents`)
- **Prakondisi:** Pengguna membuka modul **Upload Berkas** (Langkah 2 dari 4).
- **Alur Utama:**
  1. Sistem menampilkan 4 jenis dokumen (*Pas Foto Calon Santri*, *Kartu Keluarga*, *Akta Kelahiran* bertanda `*Wajib*, serta *Ijazah / SKL*) beserta indikator progres kelengkapan dinamis.
  2. Pengguna mengklik **Pilih Berkas** pada item dokumen yang belum terisi dan memilih file `.pdf`, `.jpg`, `.jpeg`, atau `.png` dari perangkat melalui file picker browser.
  3. Sistem membaca nama dan ukuran file (`KB`), mengubah status baris menjadi **Siap (lokal)**, serta memperbarui jumlah dokumen terpilih dan persentase progress bar secara otomatis.
  4. Pengguna mengklik **Simpan Sementara** untuk melihat konfirmasi penyimpanan lokal di memori browser, lalu mengklik **Lanjut ke Pembayaran**.
- **Alur Alternatif:**
  - *A1 — Menghapus File Terpilih:* Pengguna mengklik tombol hapus (`X`) di samping badge *Siap (lokal)* untuk mengganti berkas; indikator persentase kelengkapan berkurang kembali secara dinamis.
- **Pasca-kondisi:** Daftar nama file berkas tersimpan di state browser lokal (tanpa upload ke server nyata) dan pengguna diarahkan ke modul Pembayaran (`UC-05`).

---

### UC-05 — Memilih Metode & Mengonfirmasi Pembayaran Formulir (Simulasi Lokal)
- **Aktor Utama:** Calon Santri / Orang Tua
- **Modul Terkait:** `F05` Form Pembayaran (`Payment`)
- **Prakondisi:** Pengguna membuka modul **Form Pembayaran** (Langkah 3 dari 4).
- **Alur Utama:**
  1. Sistem menampilkan rincian tagihan pendaftaran: Biaya Formulir (`Rp 100.000`) + Administrasi & Tes Potensi Masuk (`Rp 50.000`) = Total **`Rp 150.000`**.
  2. Pengguna memilih metode pembayaran: **Transfer Bank** atau **E-Wallet / QRIS**.
  3. Jika memilih **Transfer Bank**, pengguna memilih bank tujuan (**BSI**, **Mandiri**, atau **BRI**) dan dapat mengklik **Salin No. Rek** untuk menyalin nomor rekening ke clipboard.
  4. Pengguna memilih file tangkapan layar/PDF bukti transfer melalui area upload, lalu mengklik **Simulasikan Upload** untuk menampilkan notifikasi konfirmasi simulasi lokal.
  5. Pengguna mengklik **Lanjut ke Cetak Kartu** untuk menuju `UC-06`.
- **Alur Alternatif:**
  - *A1 — Metode E-Wallet / QRIS:* Pengguna memilih tab **E-Wallet / QRIS**, sistem menampilkan kode QRIS simulasi beserta daftar e-wallet yang didukung.
- **Pasca-kondisi:** Bukti pembayaran dipilih secara lokal (tanpa integrasi payment gateway perbankan) dan pengguna lanjut ke modul Cetak Kartu (`UC-06`).//////////////////

---

### UC-06 — Melihat & Mencetak Kartu Tanda Pendaftaran Santri
- **Aktor Utama:** Calon Santri / Orang Tua, Admin Panitia PPDB (via pintasan detail)
- **Modul Terkait:** `F06` Cetak Kartu (`CardPage`)
- **Prakondisi:** Pengguna membuka modul **Cetak Kartu Santri** (Langkah 4 dari 4) atau membuka kartu dari modal detail pendaftar di Panel Admin.
- **Alur Utama:**
  1. Sistem menampilkan pratinjau kartu peserta resmi PPDB Ponpes Humairah Tahun Ajaran 2026/2027 berisi nama calon santri, nomor registrasi (`HM-2026-xxxx`), program pilihan, NIK, asal sekolah, tanggal terdaftar, nomor WA wali, status berkas, slot foto 3x4, dan QR verifikasi dekoratif.
  2. Pengguna mengklik tombol **Cetak Kartu Sekarang**.
  3. Sistem memicu dialog cetak browser (`window.print()`) dengan aturan `@media print` yang menyembunyikan sidebar, topbar, footer, dan tombol navigasi non-cetak agar kartu tercetak rapi atau dapat disimpan sebagai PDF dari browser.
- **Alur Alternatif:**
  - *A1 — Selesai & Berpindah Mode:* Pengguna mengklik **Selesai & Ke Web Publik** atau **Masuk ke Area Panitia** di bawah kartu.
- **Pasca-kondisi:** Kartu tanda peserta siap dicetak atau disimpan melalui print dialog browser.

---

### UC-07 — Login & Logout Panel Manajemen PPDB (Simulasi)
- **Aktor Utama:** Admin Panitia PPDB, Kepala Sekolah
- **Modul Terkait:** `F07` Login Admin (`Login`, topbar/sidebar logout pada `App`)
- **Prakondisi:** Pengguna berada di Web Publik atau Portal Calon Santri, lalu mengklik tombol **Login Admin** / **Login Panitia Admin PPDB**.
- **Alur Utama:**
  1. Sistem menampilkan layar login mandiri (**ADMIN HUMAIRA** / *Portal Panitia PPDB*) terpisah dari sidebar portal.
  2. Pengguna memeriksa atau mengisi **Email Panitia PPDB** (`admin@humairah.sch.id`) dan **Kata Sandi** (`admin123` sudah terisi sebagai akun demo).
  3. Pengguna mengklik **Masuk ke Dashboard Admin**.
  4. Sistem menampilkan notifikasi login simulasi berhasil dan mengarahkan pengguna masuk ke mode **Panel Panitia PPDB** (`Dashboard` Admin).
  5. Setelah selesai bertugas, Admin mengklik **Logout** di topbar atau **Keluar dari Panel Admin** di sidebar bawah untuk mengakhiri sesi simulasi dan kembali ke Portal Calon Santri.
- **Alur Alternatif:**
  - *A1 — Lupa Sandi:* Pengguna mengklik **Lupa sandi?**, sistem membuka modal yang menjelaskan bahwa pemulihan kata sandi dan autentikasi server berada di luar scope prototype (`SOT.md` §8).
  - *A2 — Kembali Sebelum Login:* Pengguna mengklik **Kembali ke Web Publik** atau **Buka Pendaftaran Calon Santri** pada bar atas layar login.
- **Pasca-kondisi:** Sidebar dan topbar beralih ke navigasi khusus Panel Panitia saat masuk, dan kembali ke Portal Calon Santri saat logout.

---

### UC-08 — Memantau Dashboard & Notifikasi Panitia PPDB
- **Aktor Utama:** Admin Panitia PPDB, Kepala Sekolah
- **Modul Terkait:** `F08` Dashboard Admin (`Dashboard`), Notifikasi Topbar (`App`)
- **Prakondisi:** Admin telah masuk ke Panel Panitia PPDB (`UC-07`).
- **Alur Utama:**
  1. Sistem menampilkan 4 kartu KPI (*Total Pendaftar*, *Berkas Menunggu*, *Pembayaran Lunas*, *Perlu Tindak Lanjut*), grafik batang aktivitas 7 hari terakhir, diagram donat distribusi status pendaftar, dan tabel pendaftar terbaru.
  2. Admin dapat mengklik tombol ikon lonceng **Notifikasi Masuk** di topbar untuk melihat ringkasan berkas dan bukti transfer yang menunggu verifikasi, lalu mengklik **Buka Halaman Validasi**.
  3. Admin mengklik **Lihat Semua Pendaftar** atau ikon detail/validasi pada tabel ringkas untuk menuju `UC-09` atau `UC-10`.
- **Alur Alternatif:**
  - *A1 — Data Baru Ditambahkan dari Form:* Ketika sebelumnya ada pendaftaran baru lewat `UC-03`, angka KPI *Berkas Menunggu* serta daftar pendaftar terbaru ikut terbarui di memori sesi.
- **Pasca-kondisi:** Admin memperoleh gambaran ringkas kondisi PPDB dan dapat menindaklanjuti antrean pendaftar.

---

### UC-09 — Mencari, Memfilter & Melihat Detail Data Pendaftar
- **Aktor Utama:** Admin Panitia PPDB, Kepala Sekolah (tinjauan data)
- **Modul Terkait:** `F09` Data Pendaftar (`Applicants`, `ApplicantTable`, Modal Detail di `App`)
- **Prakondisi:** Admin berada di menu **Data Pendaftar** pada Panel Panitia.
- **Alur Utama:**
  1. Sistem menampilkan tabel seluruh calon santri beserta kolom Nama/No. Registrasi, Program, Tanggal, Status Berkas, Pembayaran, dan Aksi.
  2. Admin mengetik kata kunci pada kolom pencarian untuk memfilter data berdasarkan nama, nomor registrasi, atau program.
  3. Admin memilih filter **Status Berkas** (*Semua status*, *Menunggu*, *Terverifikasi*, *Perlu revisi*) dan/atau **Program** (*Semua program*, *Tahfidz Al-Qur'an*, *Reguler*, *Bahasa Arab*).
  4. Admin mengklik tombol **Detail** pada salah satu baris untuk membuka **Modal Detail Pendaftar** (menampilkan program, tanggal daftar, status berkas/pembayaran, No. WA, email wali, serta tombol aksi cepat ke *Kartu Santri*, *WhatsApp*, atau *Validasi*).
  5. Admin mengklik **Ekspor Data** untuk menampilkan banner notifikasi simulasi jumlah baris siap ekspor.
- **Alur Alternatif:**
  - *A1 — Hasil Filter Kosong:* Jika tidak ada pendaftar yang cocok dengan kombinasi pencarian/filter, tabel menampilkan pesan *"Tidak ada data pendaftar yang cocok dengan pencarian / filter."*
  - *A2 — Tambah Pendaftar:* Admin mengklik **+ Tambah Pendaftar** untuk membuka modul Form Pendaftaran (`UC-03`).
- **Pasca-kondisi:** Admin menemukan data calon santri spesifik, meninjau detail profil, atau melompat ke modul validasi/WhatsApp/kartu.

---

### UC-10 — Memvalidasi Berkas & Bukti Pembayaran Santri
- **Aktor Utama:** Admin Panitia PPDB
- **Modul Terkait:** `F10` Validasi (`Validation`)
- **Prakondisi:** Admin membuka menu **Validasi Berkas & Bayar** (sidebar menampilkan badge jumlah antrean tertunda).
- **Alur Utama:**
  1. Admin memilih tab **Validasi Dokumen Berkas** atau **Validasi Bukti Pembayaran**.
  2. Sistem menampilkan daftar antrean pendaftar yang status berkasnya belum *Terverifikasi* atau pembayarannya belum *Lunas*.
  3. Admin mengklik **Pratinjau** pada kartu pendaftar untuk membuka modal pratinjau simulasi dokumen (`Scan_KK_dan_Akta_...pdf`) atau bukti transfer (`Bukti_Transfer_BSI_Rp150000.jpg`).
  4. Admin mengklik **Setujui Berkas / Setujui Pembayaran** (baik dari kartu maupun dari dalam modal pratinjau) atau **Minta Revisi**.
  5. Sistem memperbarui status pendaftar di state lokal (`Terverifikasi` / `Perlu revisi` untuk berkas, atau `Lunas` / `Menunggu` untuk pembayaran), menampilkan banner konfirmasi, menghapus item yang selesai dari daftar antrean, dan memperbarui angka badge sidebar secara langsung.
- **Alur Alternatif:**
  - *A1 — Seluruh Antrean Selesai:* Jika tidak ada item tersisa pada tab aktif, sistem menampilkan state kosong *"Semua Item Berkas/Pembayaran Sudah Divalidasi"* beserta tombol menuju Data Pendaftar (`UC-09`).
- **Pasca-kondisi:** Status validasi berkas atau pembayaran calon santri diperbarui pada state sesi lokal dan tercermin di Data Pendaftar (`UC-09`) maupun badge navigasi.

---

### UC-11 — Mengirim Notifikasi WhatsApp Gateway (Simulasi)
- **Aktor Utama:** Admin Panitia PPDB
- **Modul Terkait:** `F11` WhatsApp Gateway (`WhatsApp`)
- **Prakondisi:** Admin membuka menu **WhatsApp Gateway** pada Panel Panitia.
- **Alur Utama:**
  1. Admin memilih cepat pendaftar dummy dari daftar tombol pintasan atau mengisi manual **Nomor WhatsApp Penerima**.
  2. Admin memilih salah satu dari 4 template pesan (*Pendaftaran Diterima*, *Verifikasi Berkas*, *Konfirmasi Pembayaran*, *Permintaan Revisi*).
  3. Sistem mengisi editor teks pesan secara otomatis sesuai template dan data penerima terpilih, sambil menampilkan penghitung jumlah karakter. Admin dapat menyunting isi pesan bila perlu.
  4. Admin mengklik **Simulasikan Pengiriman Pesan**.
  5. Sistem menampilkan konfirmasi simulasi pengiriman, lalu menambahkan entri baru berstatus **Simulasi terkirim** ke panel **Log Aktivitas Pengiriman** lokal.
- **Alur Alternatif:**
  - *A1 — Nomor Tujuan Kosong:* Jika nomor penerima dikosongkan lalu tombol kirim diklik, sistem menampilkan pesan `alert` agar nomor WhatsApp diisi.
- **Pasca-kondisi:** Pesan tercatat pada log simulasi lokal di browser (tidak ada pesan WhatsApp nyata yang dikirim melalui API eksternal sesuai `SOT.md` §8).

---

### UC-12 — Melihat & Mencetak Laporan Rekapitulasi PPDB
- **Aktor Utama:** Admin Panitia PPDB, Kepala Sekolah
- **Modul Terkait:** `F12` Laporan (`Reports`)
- **Prakondisi:** Admin membuka menu **Laporan Rekapitulasi** pada Panel Panitia.
- **Alur Utama:**
  1. Sistem menampilkan ringkasan KPI laporan (*Total Calon Santri*, *Berkas Terverifikasi*, *Pembayaran Terkonfirmasi*, *Menunggu Tindakan*).
  2. Admin meninjau grafik progress bar **Distribusi Pendaftar Berdasarkan Program** dibandingkan kuota masing-masing program (*Tahfidz Al-Qur'an*, *Program Reguler*, *Bahasa Arab Intensif*) serta tabel **Rekapitulasi Status Validasi**.
  3. Admin mengklik **Cetak / Simpan PDF** untuk membuka dialog print browser (`window.print()`) guna mencetak atau menyimpan rekapitulasi laporan sebagai dokumen PDF lokal.
- **Alur Alternatif:**
  - *A1 — Evaluasi Tata Letak Data Dummy:* Admin meninjau catatan di bagian bawah laporan yang menegaskan bahwa angka agregat statistik merupakan data dummy RAD.
- **Pasca-kondisi:** Laporan rekapitulasi ditinjau dan siap dicetak atau disimpan melalui fitur print browser.

