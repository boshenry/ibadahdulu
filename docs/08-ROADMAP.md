# Roadmap - Ibadah Dulu

## 1. Prinsip Roadmap

Roadmap dibuat bertahap agar aplikasi bisa dibangun, dites, dan dirilis tanpa over-engineering.

Aturan:

- Jangan membangun fitur lanjutan sebelum fitur dasar stabil.
- Setiap versi harus bisa dijalankan.
- Setiap versi harus menjaga keamanan Electron.
- Setiap versi harus memperbarui dokumentasi bila ada perubahan desain.

## 2. v0.1 - Project Skeleton, SQLite, EQuran, Lokasi, Dashboard

Tujuan:

Membuat fondasi aplikasi yang bisa berjalan, memilih lokasi, mengambil jadwal, menyimpan cache, dan menampilkan dashboard.

Scope:

- Setup Electron + React + Vite + TypeScript.
- Setup struktur folder awal.
- Setup SQLite dengan migration sederhana.
- Buat tabel minimal:
  - `app_settings`
  - `locations`
  - `prayer_schedules`
- Integrasi EQuran:
  - provinsi
  - kabupaten/kota
  - jadwal sholat
- Pilih provinsi dan kabupaten/kota.
- Optional deteksi lokasi sebagai saran.
- Konfirmasi lokasi manual.
- Dashboard jadwal hari ini.
- Offline cache untuk jadwal yang sudah tersimpan.

Acceptance:

- Aplikasi bisa dibuka di development mode.
- User bisa memilih lokasi.
- User bisa melihat jadwal hari ini.
- Jadwal tersimpan ke SQLite.
- Saat internet mati, jadwal cache tetap tampil.

## 3. v0.2 - Alarm Wajib, Audio Lokal, Alarm Log

Tujuan:

Membuat alarm sholat wajib berjalan dengan audio lokal dan log.

Scope:

- Tabel:
  - `alarm_settings`
  - `alarm_logs`
- Seed alarm wajib:
  - Subuh
  - Dzuhur
  - Ashar
  - Maghrib
  - Isya
- Scheduler alarm dari jadwal SQLite.
- Popup alarm Mode Normal.
- Popup alarm Mode Tegas.
- Audio lokal:
  - `assets/audio/Adzan_Subuh.wav`
  - `assets/audio/Adzan.wav`
  - `assets/audio/Adzan.wav`
- Mapping audio:
  - Subuh memakai `adzan-subuh`
  - Dzuhur, Ashar, Maghrib, Isya memakai `adzan-umum`
  - Sunnah memakai `adzan-umum`
- Validasi file audio hilang.
- Log aksi alarm.

Acceptance:

- Alarm wajib muncul sesuai jadwal.
- Audio lokal diputar jika file tersedia.
- Alarm Subuh memakai audio yang berbeda dari sholat wajib lain secara default.
- Aplikasi tidak crash jika file audio tidak tersedia.
- Stop, snooze, dan mulai ibadah tercatat di log.

## 4. v0.3 - Alarm Sunnah dan Panduan Ibadah

Tujuan:

Menambahkan ibadah sunnah wajib awal dan konten panduan ringkas.

Scope:

- Dhuha.
- Tahajud.
- Rawatib mode 10 dan 12 rakaat.
- Hajat.
- Taubat.
- Pengaturan jumlah rakaat.
- Pengaturan custom time.
- Reminder relatif untuk Tahajud. Rawatib aktif ikut tampil sebagai konteks pada popup sholat fardhu.
- Halaman Panduan Ibadah.
- Konten mengikuti `docs/09-CONTENT-GUIDE-IBADAH.md`.

Acceptance:

- Semua ibadah sunnah wajib tersedia.
- User bisa mengaktifkan atau menonaktifkan tiap reminder.
- Reminder relatif terhadap jadwal sholat berjalan.
- Konten tidak menjanjikan hasil dunia secara pasti.

## 5. v0.4 - Mode PAKSA dan Quiet Mode

Tujuan:

Menambahkan mode pengingat paling tegas dengan batas keamanan yang jelas, serta Quiet Mode setelah user mulai ibadah.

Scope:

- Tabel `force_mode_logs`.
- Setting opt-in Mode PAKSA.
- Fullscreen overlay Mode PAKSA.
- Audio berulang.
- Snooze terbatas.
- Stop dibatasi.
- Emergency exit dengan alasan wajib.
- Log Mode PAKSA.
- Quiet Mode:
  - audio berhenti,
  - countdown,
  - pesan selesai.

Acceptance:

- Mode PAKSA tidak aktif sebelum opt-in.
- Emergency exit selalu tersedia.
- Alasan emergency exit wajib diisi.
- Event Mode PAKSA tercatat lokal.
- Quiet Mode tampil setelah user memilih mulai ibadah.

## 6. v0.5 - Tray, Autostart, Installer

Tujuan:

Membuat aplikasi siap dipakai sebagai desktop app harian.

Scope:

- Minimize to tray.
- Tray menu:
  - Buka Ibadah Dulu
  - Keluar
- Launch on startup.
- Pengaturan autostart.
- Konfigurasi `electron-builder`.
- Build installer Windows.
- README awal:
  - cara install,
  - cara development,
  - cara menambahkan file audio lokal,
  - privacy statement,
  - batas Mode PAKSA.

Acceptance:

- Aplikasi bisa berjalan di tray.
- Aplikasi bisa launch on startup jika user aktifkan.
- Installer Windows berhasil dibuat.
- README menjelaskan kebutuhan audio lokal.

## 7. v1.0 - GitHub Release Pertama

Tujuan:

Rilis open-source pertama yang layak dipakai dan diaudit.

Scope:

- Bugfix dari v0.1 sampai v0.5.
- Review keamanan Electron.
- Review konten ibadah.
- Review offline behavior.
- Review installer.
- Tambah LICENSE.
- Tambah CONTRIBUTING jika diperlukan.
- Buat GitHub release.

Acceptance:

- Semua acceptance criteria PRD dan FRD terpenuhi.
- Tidak ada bug blocker yang diketahui.
- Installer tersedia.
- Source code dan dokumentasi sinkron.
- README jelas untuk user dan contributor.

## 8. Backlog Setelah v1.0

Ide setelah rilis pertama:

- Import jadwal bulanan jika endpoint mendukung.
- Export log lokal.
- Theme terang/gelap.
- Pengingat puasa sunnah.
- Notifikasi sebelum waktu sholat.
- Multi-profile lokasi untuk user yang sering bepergian.
- Bahasa Inggris, jika benar-benar dibutuhkan.

Backlog ini tidak boleh mengganggu scope v1.0.

