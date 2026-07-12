# PRD - Ibadah Dulu

## 1. Ringkasan Produk

**Ibadah Dulu** adalah aplikasi desktop Windows 11 untuk mengingatkan sholat wajib dan ibadah sunnah bagi pengguna Indonesia yang sering bekerja lama di depan komputer.

Aplikasi ini dibuat untuk membantu pengguna berhenti sejenak dari pekerjaan, menunaikan ibadah, lalu kembali bekerja dengan hati yang lebih tenang. Pengingat harus terasa tegas, tetapi tetap aman, transparan, dan tidak berperilaku seperti malware.

## 2. Latar Belakang

Banyak pengguna komputer menunda sholat karena sedang fokus bekerja, rapat, coding, desain, bermain gim, atau menyelesaikan tugas. Aplikasi pengingat biasa sering mudah diabaikan.

Ibadah Dulu membawa konteks personal: dulu ada orang tua yang mengingatkan dengan tegas. Aplikasi ini mencoba menjadi pengingat lokal di komputer yang membantu pengguna menjaga disiplin ibadah tanpa login, tanpa iklan, tanpa cloud, dan tanpa backend server.

## 3. Tujuan Produk

- Mengingatkan sholat wajib tepat waktu berdasarkan lokasi Indonesia.
- Mengingatkan ibadah sunnah utama sejak versi awal.
- Tetap berfungsi offline setelah jadwal tersimpan.
- Memberi pengingat yang bisa dinaikkan tingkat ketegasannya secara opt-in.
- Menyediakan panduan ibadah ringkas, hati-hati, dan tidak berlebihan dalam klaim.
- Menjadi aplikasi open-source yang mudah dibangun, diaudit, dan dikembangkan.

## 4. Non-Goals

- Tidak membuat aplikasi mobile.
- Tidak membuat backend server.
- Tidak membuat akun pengguna.
- Tidak melakukan cloud sync.
- Tidak menampilkan iklan.
- Tidak mengganti aplikasi fiqih lengkap.
- Tidak mengunci OS secara agresif.
- Tidak menutup aplikasi lain.
- Tidak mematikan komputer.
- Tidak mengubah volume master Windows.

## 5. Target Pengguna

### Pengguna Utama

- Muslim Indonesia yang bekerja di Windows 11.
- Developer, desainer, pekerja kantor, mahasiswa, freelancer, atau pengguna komputer intensif.
- Pengguna yang ingin pengingat ibadah lokal tanpa login dan tanpa cloud.

### Situasi Penggunaan

- Pengguna sedang fokus kerja dan hampir melewatkan waktu sholat.
- Pengguna ingin alarm sunnah seperti Dhuha, Tahajud, Rawatib, Hajat, dan Taubat.
- Pengguna ingin aplikasi tetap mengingatkan meski jendela utama diminimize.

## 6. Prinsip Produk

- **Local-first**: data utama disimpan di perangkat pengguna.
- **Privacy-friendly**: tidak ada login, tracking, cloud sync, atau iklan.
- **Tegas tapi aman**: mode tegas boleh mengganggu fokus kerja, tetapi tidak merusak kontrol pengguna atas komputer.
- **User tetap berkuasa**: Mode PAKSA harus opt-in dan punya emergency exit.
- **Offline-ready**: jadwal yang sudah tersimpan tetap bisa dipakai tanpa internet.
- **Bahasa Indonesia**: seluruh UI dan konten menggunakan Bahasa Indonesia.
- **Tidak overclaim**: konten ibadah tidak menjanjikan hasil dunia secara pasti.

## 7. Platform

- Windows 11 desktop app.
- Build installer Windows melalui `electron-builder`.
- Source code harus tetap bisa dikembangkan di Windows dan Linux.

## 8. Stack Target

- Electron
- React
- Vite
- TypeScript
- SQLite
- better-sqlite3
- electron-builder
- dayjs

## 9. Sumber Jadwal Sholat

Sumber jadwal menggunakan EQuran.id API Jadwal Shalat.

Endpoint:

- `GET https://equran.id/api/v2/shalat/provinsi`
- `POST https://equran.id/api/v2/shalat/kabkota`
- `POST https://equran.id/api/v2/shalat`

Aplikasi harus menyimpan hasil jadwal ke SQLite agar bisa digunakan offline setelah data tersedia.

## 10. Ruang Lingkup Versi Awal

Versi awal yang dianggap layak rilis pertama harus memiliki:

- Pemilihan provinsi dan kabupaten/kota.
- Deteksi lokasi optional dari Windows/Electron geolocation sebagai saran.
- Konfirmasi lokasi oleh user sebelum dipakai.
- Fetch jadwal sholat dari EQuran.
- Cache jadwal ke SQLite.
- Dashboard jadwal hari ini.
- Alarm sholat wajib.
- Alarm ibadah sunnah wajib awal: Dhuha, Tahajud, Rawatib, Hajat, Taubat.
- Popup alarm berisi nama ibadah, waktu, jumlah rakaat, cara singkat, alasan penting, dan tombol aksi.
- Audio alarm lokal dari file user.
- Mode Normal, Tegas, dan PAKSA.
- Quiet Mode setelah user memilih mulai ibadah.
- Log alarm dan log Mode PAKSA.
- Minimize to tray.
- Launch on startup.
- Installer Windows.

## 11. Fitur Utama

### 11.1 Lokasi

Pengguna dapat memilih:

- Provinsi
- Kabupaten/kota

Deteksi lokasi optional:

- Aplikasi boleh meminta izin geolocation.
- Hasil deteksi hanya menjadi saran.
- User harus mengonfirmasi lokasi sebelum jadwal dipakai.
- Jika geolocation gagal, aplikasi tetap bisa dipakai lewat pilihan manual.

### 11.2 Jadwal Sholat

Jadwal wajib:

- Subuh
- Dzuhur
- Ashar
- Maghrib
- Isya

Jumlah rakaat:

- Subuh: 2 rakaat
- Dzuhur: 4 rakaat
- Ashar: 4 rakaat
- Maghrib: 3 rakaat
- Isya: 4 rakaat

### 11.3 Ibadah Sunnah

Fitur sunnah wajib sejak versi awal:

- Dhuha
- Tahajud
- Rawatib
- Hajat
- Taubat

Setiap ibadah sunnah harus bisa diaktifkan atau dinonaktifkan melalui pengaturan alarm.

### 11.4 Alarm

Setiap popup alarm harus menampilkan:

- Nama ibadah
- Waktu
- Jumlah rakaat
- Cara singkat
- Kenapa ibadah ini penting
- Tombol aksi

Tombol aksi minimal:

- Saya akan sholat sekarang
- Snooze
- Stop
- Darurat, khusus Mode PAKSA

### 11.5 Mode Ketegasan

Tersedia 3 level:

1. Normal
2. Tegas
3. PAKSA

#### Normal

- Popup biasa.
- Audio berbunyi.
- User bisa stop atau snooze.

#### Tegas

- Jendela alarm always-on-top.
- Audio berulang.
- Snooze terbatas.
- Tidak fullscreen.
- Tetap bisa dihentikan sesuai aturan setting.

#### PAKSA

- Opt-in.
- Fullscreen overlay.
- Audio berulang.
- Tombol stop dibatasi.
- Emergency exit tersedia.
- Emergency exit wajib isi alasan.
- Event dicatat ke log lokal.
- Tidak menutup aplikasi lain.
- Tidak mematikan komputer.
- Tidak mengunci OS secara berbahaya.
- Tidak mengubah volume master Windows.

### 11.6 Quiet Mode

Saat user memilih **Saya akan sholat sekarang**:

- Audio berhenti.
- Muncul layar tenang.
- Ada countdown durasi ibadah.
- Setelah selesai tampil pesan:

> Semoga Allah menerima ibadahmu. Lanjutkan kerja dengan hati yang lebih tenang.

### 11.7 Audio Lokal

- Audio harus memakai file lokal.
- Aplikasi tidak bergantung pada ringtone Windows.
- Azan Subuh harus bisa memakai file berbeda dari azan sholat wajib lain.
- Mapping audio default:
  - Subuh: `adzan-subuh`
  - Dzuhur, Ashar, Maghrib, Isya: `adzan-umum`
  - Ibadah sunnah: `adzan-umum`
- File audio berlisensi tidak jelas tidak boleh di-commit.
- Folder `assets/audio` hanya boleh berisi `.gitkeep` di repository.
- README project nanti harus menjelaskan user perlu menambahkan:
  - `assets/audio/Adzan_Subuh.wav`
  - `assets/audio/Adzan.wav`
  - `assets/audio/Adzan.wav`

## 12. Privacy

Aplikasi tidak boleh:

- Mengirim data pribadi ke server aplikasi sendiri.
- Membuat akun.
- Menyimpan token login.
- Melakukan tracking analytics.
- Mengirim log alarm ke cloud.

Data lokal yang disimpan:

- Lokasi pilihan user.
- Jadwal sholat cache.
- Pengaturan alarm.
- Log alarm.
- Log emergency exit Mode PAKSA.

## 13. Acceptance Criteria Versi Awal

Aplikasi dianggap selesai untuk rilis awal saat semua kriteria berikut terpenuhi:

- User bisa memilih provinsi dan kabupaten/kota dari EQuran.
- User bisa memakai lokasi hasil geolocation hanya setelah konfirmasi manual.
- Jadwal sholat hari ini tampil sesuai lokasi terpilih.
- Jadwal yang sudah diambil tersimpan di SQLite.
- Aplikasi tetap menampilkan jadwal tersimpan saat offline.
- Alarm wajib untuk Subuh, Dzuhur, Ashar, Maghrib, dan Isya bisa berjalan.
- Alarm sunnah Dhuha, Tahajud, Rawatib, Hajat, dan Taubat tersedia.
- Popup alarm menampilkan nama ibadah, waktu, jumlah rakaat, cara singkat, alasan penting, dan tombol aksi.
- Mode Normal, Tegas, dan PAKSA berjalan sesuai batas keamanan.
- Mode PAKSA harus opt-in dan memiliki emergency exit dengan alasan.
- Quiet Mode menghentikan audio, menampilkan countdown, dan menampilkan pesan selesai.
- Audio menggunakan file lokal dan tidak bergantung pada ringtone Windows.
- Alarm Subuh memakai file audio Subuh, sedangkan Dzuhur/Ashar/Maghrib/Isya memakai file audio umum.
- Alarm dan Mode PAKSA tercatat ke log lokal.
- Renderer tidak mengakses SQLite langsung.
- `contextIsolation` aktif.
- `nodeIntegration` mati.
- IPC divalidasi di main process.
- Aplikasi bisa minimize to tray.
- Aplikasi bisa launch on startup.
- Installer Windows bisa dibuat dengan `electron-builder`.

## 14. Risiko Produk

- API EQuran tidak tersedia: mitigasi dengan cache offline dan pesan error jelas.
- User belum menambahkan audio lokal: mitigasi dengan validasi file dan fallback silent dengan peringatan.
- Mode PAKSA dianggap mengganggu: mitigasi dengan opt-in, penjelasan jelas, emergency exit, dan log lokal.
- Perbedaan waktu sistem: aplikasi perlu memberi peringatan jika waktu komputer tampak tidak valid.
- Perbedaan interpretasi ibadah sunnah: konten harus ringkas, hati-hati, dan tidak memaksa satu pendapat secara berlebihan.

