# FRD - Ibadah Dulu

## 1. Tujuan Dokumen

Dokumen ini menjelaskan kebutuhan fungsional Ibadah Dulu. FRD menjadi acuan implementasi fitur dan acceptance criteria teknis untuk Codex.

## 2. Modul Fungsional

Modul utama:

- Onboarding lokasi
- Dashboard jadwal
- Sinkronisasi EQuran
- Cache SQLite
- Alarm wajib
- Alarm sunnah
- Popup alarm
- Mode PAKSA
- Quiet Mode
- Tray dan autostart
- Log lokal
- Pengaturan
- Panduan ibadah
- Tentang aplikasi

## 3. Onboarding Lokasi

### FR-LOC-001 - Ambil Daftar Provinsi

Aplikasi harus mengambil daftar provinsi dari:

`GET https://equran.id/api/v2/shalat/provinsi`

Acceptance criteria:

- Daftar provinsi tampil dalam Bahasa Indonesia sesuai data API.
- Jika API gagal, tampilkan pesan error yang bisa dipahami.
- User bisa mencoba ulang.

### FR-LOC-002 - Ambil Daftar Kabupaten/Kota

Aplikasi harus mengambil daftar kabupaten/kota berdasarkan provinsi dari:

`POST https://equran.id/api/v2/shalat/kabkota`

Acceptance criteria:

- User memilih provinsi terlebih dahulu.
- Kabupaten/kota berubah sesuai provinsi.
- Pilihan terakhir bisa disimpan ke SQLite.

### FR-LOC-003 - Deteksi Lokasi Optional

Aplikasi boleh meminta geolocation dari Electron/Windows.

Acceptance criteria:

- Deteksi lokasi hanya berjalan setelah user menekan tombol deteksi.
- Hasil deteksi tampil sebagai saran.
- User wajib mengonfirmasi lokasi.
- Jika user menolak permission, aplikasi tetap bisa lanjut manual.
- Hasil deteksi tidak dikirim ke backend aplikasi sendiri.

### FR-LOC-004 - Simpan Lokasi

Lokasi terpilih disimpan ke tabel `locations` dan direferensikan oleh `app_settings`.

Acceptance criteria:

- Lokasi aktif bisa dipakai ulang saat aplikasi dibuka kembali.
- User bisa mengganti lokasi kapan saja.

## 4. Jadwal Sholat

### FR-SCH-001 - Ambil Jadwal Harian

Aplikasi harus mengambil jadwal sholat dari:

`POST https://equran.id/api/v2/shalat`

Input minimal:

- ID kabupaten/kota
- Tanggal, bulan, atau tahun sesuai kebutuhan API EQuran

Acceptance criteria:

- Jadwal Subuh, Dzuhur, Ashar, Maghrib, dan Isya tersimpan.
- Data jadwal memiliki tanggal lokal.
- Jika jadwal hari ini sudah ada di SQLite dan belum expired, aplikasi boleh memakai cache.

### FR-SCH-002 - Cache Offline

Jadwal yang sudah berhasil diambil harus disimpan di SQLite.

Acceptance criteria:

- Saat offline, dashboard tetap menampilkan jadwal tersimpan.
- Saat offline dan data belum ada, tampilkan empty state yang jelas.
- Data cache harus terkait lokasi agar tidak tercampur antar kota.

### FR-SCH-003 - Refresh Jadwal

User bisa melakukan refresh manual.

Acceptance criteria:

- Refresh tidak menghapus jadwal lama sebelum data baru valid.
- Jika refresh gagal, jadwal cache tetap digunakan.

## 5. Dashboard

### FR-DASH-001 - Tampilkan Jadwal Hari Ini

Dashboard harus menampilkan:

- Lokasi aktif
- Tanggal hari ini
- Jadwal Subuh, Dzuhur, Ashar, Maghrib, Isya
- Ibadah berikutnya
- Status online/offline cache

Acceptance criteria:

- Jadwal yang sudah lewat ditandai berbeda.
- Jadwal berikutnya terlihat jelas.
- Waktu menggunakan format Indonesia, misalnya `04:32`.

### FR-DASH-002 - Akses Cepat

Dashboard menyediakan akses ke:

- Lokasi
- Alarm
- Mode PAKSA
- Panduan Ibadah
- Tentang

## 6. Alarm Sholat Wajib

### FR-ALM-001 - Alarm Wajib Default

Alarm wajib tersedia untuk:

| Ibadah | Rakaat | Audio default |
|---|---:|---|
| Subuh | 2 | `adzan-subuh` |
| Dzuhur | 4 | `adzan-umum` |
| Ashar | 4 | `adzan-umum` |
| Maghrib | 3 | `adzan-umum` |
| Isya | 4 | `adzan-umum` |

Acceptance criteria:

- Alarm bisa diaktifkan atau dinonaktifkan per ibadah.
- Alarm memakai jadwal dari cache.
- Alarm tidak dobel untuk waktu yang sama.
- Alarm yang terlewat saat aplikasi mati dicatat sebagai missed jika relevan.

### FR-ALM-002 - Popup Alarm Wajib

Popup wajib menampilkan:

- Nama ibadah
- Waktu
- Jumlah rakaat
- Cara singkat
- Kenapa ibadah ini penting
- Tombol aksi

Acceptance criteria:

- Tombol aksi sesuai mode alarm.
- Audio berhenti saat user memilih mulai ibadah atau stop.
- Event tersimpan di `alarm_logs`.

## 7. Alarm Sunnah

### FR-SUN-001 - Dhuha

Default:

- 2 rakaat
- Opsi 2/4/6/8/12
- Dua rakaat sekali salam

Acceptance criteria:

- User bisa mengatur waktu reminder Dhuha.
- User bisa memilih jumlah rakaat dari opsi yang tersedia.

### FR-SUN-002 - Tahajud

Default:

- 2 rakaat
- Opsi 2/4/6/8/10
- Setelah tidur sampai sebelum Subuh
- Default reminder 60 menit sebelum Subuh

Acceptance criteria:

- Reminder Tahajud dihitung relatif terhadap jadwal Subuh lokasi aktif.
- User bisa mengubah offset reminder.

### FR-SUN-003 - Rawatib

Default:

- Mode 12 rakaat
- Pilihan mode 10 atau 12 rakaat

Rawatib 12 rakaat:

- Qobliyah Subuh: 2 rakaat setelah adzan Subuh sebelum iqomah
- Qobliyah Dzuhur: 4 rakaat setelah adzan Dzuhur sebelum iqomah, tampil sebagai 2 + 2
- Ba'diyah Dzuhur: 2 rakaat setelah Dzuhur
- Ba'diyah Maghrib: 2 rakaat setelah Maghrib
- Ba'diyah Isya: 2 rakaat setelah Isya

Rawatib 10 rakaat:

- Qobliyah Subuh: 2 rakaat setelah adzan Subuh sebelum iqomah
- Qobliyah Dzuhur: 2 rakaat setelah adzan Dzuhur sebelum iqomah
- Ba'diyah Dzuhur: 2 rakaat setelah Dzuhur
- Ba'diyah Maghrib: 2 rakaat setelah Maghrib
- Ba'diyah Isya: 2 rakaat setelah Isya

Acceptance criteria:

- User bisa memilih mode 10 atau 12 rakaat.
- Rawatib aktif tidak membuka popup alarm terpisah.
- Popup sholat fardhu menampilkan pengingat rawatib qobliyah dan/atau ba'diyah yang aktif untuk sholat tersebut.
- UI harus menampilkan posisi rawatib, misalnya sebelum fardhu untuk Qobliyah Subuh atau setelah fardhu untuk Ba'diyah Maghrib, beserta alasan kenapa rawatib penting.

### FR-SUN-004 - Hajat

Default:

- 2 rakaat
- Opsi 2 sampai 12 rakaat
- Custom time

Acceptance criteria:

- User bisa memilih waktu reminder sendiri.
- User bisa memilih jumlah rakaat.

### FR-SUN-005 - Taubat

Default:

- 2 rakaat
- Custom time

Acceptance criteria:

- User bisa memilih waktu reminder sendiri.
- Konten tidak menghakimi user.

## 8. Mode Ketegasan

### FR-MODE-001 - Normal

Saat alarm muncul:

- Popup biasa.
- Audio berbunyi.
- Tombol stop dan snooze tersedia.

Acceptance criteria:

- Popup tidak fullscreen.
- User bisa menutup alarm tanpa emergency reason.

### FR-MODE-002 - Tegas

Saat alarm muncul:

- Popup always-on-top.
- Audio berulang.
- Snooze terbatas.

Acceptance criteria:

- Jumlah snooze mengikuti setting.
- Setelah batas snooze tercapai, tombol snooze dinonaktifkan.
- User masih bisa memilih mulai ibadah.

### FR-MODE-003 - PAKSA

Mode PAKSA harus opt-in.

Saat alarm muncul:

- Fullscreen overlay.
- Audio berulang.
- Tombol stop dibatasi.
- Emergency exit tersedia.
- Emergency exit wajib isi alasan.

Acceptance criteria:

- User harus mengaktifkan Mode PAKSA sendiri di pengaturan.
- UI menjelaskan batas dan risiko Mode PAKSA sebelum aktif.
- Emergency exit selalu tersedia.
- Alasan emergency exit tidak boleh kosong.
- Event tersimpan ke `force_mode_logs`.
- Aplikasi tidak menutup aplikasi lain.
- Aplikasi tidak mematikan komputer.
- Aplikasi tidak mengubah volume master Windows.
- Aplikasi tidak mengunci OS secara berbahaya.

## 9. Quiet Mode

### FR-QTM-001 - Mulai Ibadah

Saat user klik **Saya akan sholat sekarang**:

- Audio berhenti.
- Alarm dianggap acknowledged.
- Quiet Mode tampil.
- Countdown dimulai.

Acceptance criteria:

- Durasi countdown bisa memakai default per ibadah.
- User bisa melihat sisa waktu.
- Setelah selesai muncul pesan:

> Semoga Allah menerima ibadahmu. Lanjutkan kerja dengan hati yang lebih tenang.

### FR-QTM-002 - Selesai Quiet Mode

Acceptance criteria:

- User bisa kembali ke dashboard.
- Event selesai dicatat ke log.

## 10. Audio Lokal

### FR-AUD-001 - File Audio

Aplikasi menggunakan file lokal:

- `assets/audio/Adzan_Subuh.wav`
- `assets/audio/Adzan.wav`
- `assets/audio/Adzan.wav`

Acceptance criteria:

- Jika file belum ada, aplikasi memberi peringatan jelas.
- Aplikasi tidak crash jika file audio hilang.
- Aplikasi tidak memakai file audio berlisensi tidak jelas dari repository.

### FR-AUD-002 - Mapping Audio Per Ibadah

Aplikasi harus membedakan audio Subuh dan audio sholat wajib lain.

Mapping default:

| Ibadah | audio_key | File |
|---|---|---|
| Subuh | `adzan-subuh` | `assets/audio/Adzan_Subuh.wav` |
| Dzuhur | `adzan-umum` | `assets/audio/Adzan.wav` |
| Ashar | `adzan-umum` | `assets/audio/Adzan.wav` |
| Maghrib | `adzan-umum` | `assets/audio/Adzan.wav` |
| Isya | `adzan-umum` | `assets/audio/Adzan.wav` |
| Dhuha | `adzan-umum` | `assets/audio/Adzan.wav` |
| Tahajud | `adzan-umum` | `assets/audio/Adzan.wav` |
| Rawatib | `adzan-umum` | `assets/audio/Adzan.wav` |
| Hajat | `adzan-umum` | `assets/audio/Adzan.wav` |
| Taubat | `adzan-umum` | `assets/audio/Adzan.wav` |

Acceptance criteria:

- Alarm Subuh tidak memakai file audio yang sama dengan Dzuhur/Ashar/Maghrib/Isya secara default.
- User bisa melihat status file audio yang belum tersedia.
- Jika audio untuk satu ibadah hilang, alarm tetap tampil dan mencatat log.

## 11. Tray dan Startup

### FR-TRAY-001 - Minimize to Tray

Acceptance criteria:

- Menutup jendela utama bisa minimize to tray sesuai setting.
- Tray menu minimal berisi buka aplikasi dan keluar.

### FR-TRAY-002 - Launch on Startup

Acceptance criteria:

- User bisa mengaktifkan atau menonaktifkan launch on startup.
- Setting disimpan lokal.

## 12. Log

### FR-LOG-001 - Alarm Logs

Log alarm menyimpan:

- ID ibadah
- Nama ibadah
- Jadwal
- Waktu trigger
- Mode
- Aksi user
- Snooze count

### FR-LOG-002 - Force Mode Logs

Log Mode PAKSA menyimpan:

- Alarm ID
- Event type
- Waktu event
- Alasan emergency exit jika ada

Acceptance criteria:

- Log lokal bisa ditampilkan di UI pengaturan atau layar riwayat.
- Log tidak dikirim ke server.

## 13. Acceptance Criteria FRD Versi Awal

Versi awal dianggap selesai secara fungsional jika:

- Semua FR wajib di atas berjalan tanpa crash pada Windows 11.
- Aplikasi tetap bisa dibuka saat offline.
- Alarm tidak muncul berulang tanpa batas untuk event yang sama.
- Mode PAKSA aman, opt-in, dan punya emergency exit.
- Data SQLite tidak rusak saat aplikasi ditutup mendadak.
- User bisa membuat installer Windows.

