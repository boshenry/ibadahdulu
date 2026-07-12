# Codex Instructions - Ibadah Dulu

## 1. Tujuan

Dokumen ini menjadi instruksi kerja untuk Codex saat membangun Ibadah Dulu secara bertahap.

Saat implementasi dimulai, Codex harus membaca dokumen di folder `docs/` terlebih dahulu dan menjaga konsistensi antar file.

## 2. Aturan Utama

- Gunakan Bahasa Indonesia untuk UI dan konten aplikasi.
- Jangan membuat BRD.
- Jangan over-engineer.
- Cek konteks source code sebelum menambah method, service, atau abstraction.
- Jika fungsi sudah ada, gunakan atau perluas secara wajar.
- Source code harus bisa dikembangkan di Windows dan Linux.
- Jujur jika ada bug atau fitur belum selesai.
- Jangan menulis "selesai" jika acceptance criteria belum terpenuhi.
- Jangan menambahkan backend server.
- Jangan menambahkan login.
- Jangan menambahkan cloud sync.
- Jangan menambahkan iklan.

## 3. Urutan Implementasi

Ikuti roadmap:

1. v0.1: project skeleton + SQLite + EQuran + lokasi + dashboard
2. v0.2: alarm wajib + audio lokal + alarm log
3. v0.3: alarm sunnah + panduan ibadah
4. v0.4: Mode PAKSA + Quiet Mode
5. v0.5: tray + autostart + installer
6. v1.0: GitHub release pertama

Jangan lompat ke fitur v0.4 sebelum fondasi v0.1 dan v0.2 stabil.

## 4. Dokumen Source of Truth

Gunakan dokumen berikut:

- `docs/01-PRD.md`: tujuan produk dan acceptance criteria utama.
- `docs/02-FRD.md`: kebutuhan fungsional.
- `docs/03-TECHSTACK.md`: stack dan batas teknis.
- `docs/04-ARCHITECTURE.md`: arsitektur Electron.
- `docs/05-DATABASE.md`: schema SQLite.
- `docs/06-DESIGN-SYSTEM.md`: arah UI.
- `docs/07-WIREFRAMES.md`: layout halaman.
- `docs/08-ROADMAP.md`: urutan milestone.
- `docs/09-CONTENT-GUIDE-IBADAH.md`: konten ibadah.
- `docs/10-CODEX-INSTRUCTIONS.md`: aturan kerja Codex.

Jika ada konflik antar dokumen:

1. Ikuti instruksi user terbaru.
2. Ikuti PRD dan FRD.
3. Ikuti architecture dan database.
4. Update dokumen yang tidak sinkron.

## 5. Security Electron Wajib

Saat membuat Electron app:

- `contextIsolation` harus `true`.
- `nodeIntegration` harus `false`.
- Gunakan preload yang aman.
- Jangan expose `ipcRenderer` mentah ke renderer.
- Renderer tidak boleh akses SQLite langsung.
- SQLite hanya di main process.
- Semua payload IPC harus divalidasi.
- Jangan gunakan remote module.

## 6. Database

Gunakan SQLite dengan `better-sqlite3`.

Tabel minimal:

- `app_settings`
- `locations`
- `prayer_schedules`
- `alarm_settings`
- `alarm_logs`
- `force_mode_logs`

Aturan:

- Migration harus jelas.
- Seed alarm default harus idempotent.
- Jangan menghapus cache valid saat sync gagal.
- Simpan log lokal, bukan ke cloud.

## 7. EQuran API

Gunakan endpoint:

- `GET https://equran.id/api/v2/shalat/provinsi`
- `POST https://equran.id/api/v2/shalat/kabkota`
- `POST https://equran.id/api/v2/shalat`

Aturan:

- Handle network failure.
- Cache hasil jadwal.
- Offline mode harus jujur.
- Jangan pura-pura jadwal tersedia jika cache tidak ada.

## 8. Audio

Gunakan file lokal:

- `assets/audio/Adzan_Subuh.wav`
- `assets/audio/Adzan.wav`
- `assets/audio/Adzan.wav`

Mapping default:

- Subuh: `adzan-subuh`
- Dzuhur, Ashar, Maghrib, Isya: `adzan-umum`
- Ibadah sunnah: `adzan-umum`

Aturan repository:

- Jangan commit file audio berlisensi tidak jelas.
- `assets/audio` hanya berisi `.gitkeep`.
- README harus menjelaskan user perlu menambahkan file audio sendiri.

Aturan runtime:

- Aplikasi tidak crash jika audio hilang.
- Tampilkan status file audio di UI pengaturan atau Tentang.
- Jangan bergantung pada ringtone Windows.

## 9. Mode PAKSA

Mode PAKSA harus:

- Opt-in.
- Aman.
- Transparan.
- Punya emergency exit.
- Mewajibkan alasan saat emergency exit.
- Mencatat event ke log lokal.

Mode PAKSA tidak boleh:

- Menutup aplikasi lain.
- Mematikan komputer.
- Mengunci OS secara berbahaya.
- Mengubah volume master Windows.
- Menyembunyikan identitas aplikasi.
- Menghilangkan emergency exit.

## 10. Quiet Mode

Saat user klik "Saya akan sholat sekarang":

- Audio berhenti.
- Quiet Mode tampil.
- Countdown berjalan.
- Setelah selesai tampil pesan:

```text
Semoga Allah menerima ibadahmu. Lanjutkan kerja dengan hati yang lebih tenang.
```

## 11. Konten Ibadah

Gunakan `docs/09-CONTENT-GUIDE-IBADAH.md`.

Aturan:

- Jangan menjanjikan hasil dunia secara pasti.
- Jangan menulis "pasti kaya", "pasti sukses", atau "pasti lunas utang".
- Tulis sebagai ikhtiar memperbaiki hubungan dengan Allah, disiplin, hati, dan arah hidup.
- Jika ragu soal fiqih, tulis hati-hati dan ringkas.

## 12. Testing dan Verifikasi

Setiap milestone minimal memverifikasi:

- Aplikasi bisa dijalankan.
- Tidak ada error TypeScript.
- Fitur utama milestone bekerja.
- SQLite migration berjalan dari database kosong.
- Offline behavior sesuai.
- IPC tidak menerima payload invalid.

Untuk UI:

- Cek ukuran window minimal.
- Cek teks tidak overlap.
- Cek popup dan overlay terbaca.
- Cek keyboard focus untuk tombol penting.

Untuk Mode PAKSA:

- Manual QA wajib.
- Pastikan emergency exit selalu tersedia.
- Pastikan event masuk `force_mode_logs`.

## 13. Git dan Dokumentasi

Saat nanti project sudah menjadi Git repo:

- Jangan revert perubahan user tanpa izin.
- Commit harus scoped.
- Update docs jika behavior berubah.
- README harus menjelaskan:
  - tujuan aplikasi,
  - cara install,
  - cara development,
  - cara menambahkan audio lokal,
  - privacy,
  - batas Mode PAKSA.

## 14. Definition of Done

Sebuah task dianggap selesai jika:

- Kode sesuai dokumen yang relevan.
- Tidak ada source code yang hanya berjalan di Windows jika bisa dibuat lintas platform.
- Tidak ada akses SQLite dari renderer.
- Tidak ada klaim fitur palsu.
- Error penting ditangani dengan pesan jelas.
- Tes atau verifikasi manual dilaporkan jujur.
- Dokumentasi diperbarui jika ada perubahan keputusan.

