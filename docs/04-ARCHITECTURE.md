# Architecture - Ibadah Dulu

## 1. Ringkasan Arsitektur

Ibadah Dulu memakai arsitektur Electron dengan pemisahan jelas:

- Main process: akses sistem, SQLite, scheduler, tray, autostart, window management.
- Preload: jembatan IPC yang aman dan terbatas.
- Renderer: UI React.

SQLite hanya boleh diakses dari main process.

## 2. Diagram Tingkat Tinggi

```text
+--------------------+        typed IPC        +---------------------+
| React Renderer     | <---------------------> | Preload Bridge      |
|                    |                         |                     |
| - Dashboard        |                         | - window.api        |
| - Settings         |                         | - validation shape  |
| - Guides           |                         +----------+----------+
| - Alarm Popup UI   |                                    |
+--------------------+                                    |
                                                          |
                                                          v
                                                +---------------------+
                                                | Electron Main       |
                                                |                     |
                                                | - IPC handlers      |
                                                | - SQLite services   |
                                                | - EQuran client     |
                                                | - Alarm scheduler   |
                                                | - Tray/autostart    |
                                                | - Window manager    |
                                                +----------+----------+
                                                           |
                                                           v
                                                +---------------------+
                                                | SQLite Local DB     |
                                                +---------------------+
```

## 3. Main Process

Tanggung jawab:

- Membuka dan mengatur window aplikasi.
- Membuat popup alarm dan fullscreen overlay.
- Mengelola tray.
- Mengelola launch on startup.
- Menyediakan IPC handler.
- Mengakses SQLite lewat service.
- Mengambil data EQuran.
- Menjadwalkan alarm.
- Menulis log lokal.

Main process tidak boleh berisi logika UI yang detail. Main process hanya mengontrol window dan data.

## 4. Renderer Process

Tanggung jawab:

- Menampilkan dashboard.
- Menampilkan form lokasi.
- Menampilkan pengaturan alarm.
- Menampilkan panduan ibadah.
- Menampilkan popup alarm.
- Menampilkan fullscreen overlay Mode PAKSA.
- Menampilkan Quiet Mode.

Renderer tidak boleh:

- Mengakses SQLite langsung.
- Mengakses filesystem langsung.
- Menggunakan Node API langsung.
- Memanggil endpoint network selain melalui API yang disediakan preload/main.

## 5. Preload Bridge

Preload hanya expose API yang dibutuhkan.

Contoh API target:

```ts
window.ibadahDulu = {
  location: {
    listProvinces(),
    listCities(provinceId),
    saveActiveLocation(locationId)
  },
  schedule: {
    getToday(),
    refresh()
  },
  alarm: {
    listSettings(),
    updateSetting(payload),
    acknowledge(alarmId, action)
  },
  app: {
    getSettings(),
    updateSettings(payload)
  }
}
```

Catatan: ini kontrak konseptual. Implementasi final harus dibuat typed dan divalidasi.

## 6. Service Layer

Service target:

- `EquranService`
- `LocationService`
- `ScheduleService`
- `AlarmSettingsService`
- `AlarmScheduler`
- `AudioService`
- `ForceModeService`
- `QuietModeService`
- `TrayService`
- `StartupService`
- `LogService`

Jangan membuat service baru jika fungsi masih bisa masuk service yang sudah relevan.

`AudioService` bertanggung jawab memilih file audio berdasarkan `audio_key` di `alarm_settings`.

Mapping default:

| audio_key | File |
|---|---|
| `adzan-subuh` | `assets/audio/Adzan_Subuh.wav` |
| `adzan-umum` | `assets/audio/Adzan.wav` |
| `adzan-umum` | `assets/audio/Adzan.wav` |

## 7. Data Flow Lokasi dan Jadwal

```text
User pilih provinsi
  -> renderer minta list kab/kota lewat preload
  -> main fetch EQuran kabkota
  -> user pilih kab/kota
  -> main simpan lokasi aktif ke SQLite
  -> main fetch jadwal sholat
  -> main simpan jadwal ke SQLite
  -> renderer tampilkan dashboard
```

Jika offline:

```text
renderer minta jadwal hari ini
  -> main cek SQLite
  -> jika ada cache, return cache
  -> jika tidak ada cache, return empty state + error reason
```

## 8. Data Flow Alarm

```text
App start
  -> main load settings dan jadwal hari ini
  -> scheduler hitung alarm berikutnya
  -> waktu alarm tiba
  -> main buat popup/overlay sesuai mode
  -> audio lokal diputar
  -> user pilih aksi
  -> main tulis alarm_logs
  -> jika mulai ibadah, tampilkan Quiet Mode
```

## 9. Window Model

Window target:

- Main window: dashboard dan pengaturan.
- Alarm popup window: Mode Normal dan Tegas.
- Force overlay window: Mode PAKSA fullscreen.
- Quiet Mode window atau view: layar tenang setelah user mulai ibadah.

Mode Tegas:

- `alwaysOnTop` aktif.
- Ukuran popup tetap.
- Tidak fullscreen.

Mode PAKSA:

- Fullscreen.
- Overlay jelas berasal dari Ibadah Dulu.
- Emergency exit selalu tersedia.

## 10. Scheduler

Scheduler harus:

- Menggunakan jadwal dari SQLite.
- Menghindari duplicate trigger.
- Menjadwalkan ulang setelah:
  - aplikasi start,
  - jadwal refresh,
  - lokasi berubah,
  - setting alarm berubah,
  - sistem resume dari sleep.

Prinsip:

- Simpan alarm event yang sudah trigger agar tidak muncul berulang.
- Hitung jadwal berdasarkan tanggal lokal.
- Saat melewati tengah malam, refresh atau load jadwal hari baru.

## 11. Offline Strategy

- Jadwal disimpan per lokasi dan tanggal.
- Dashboard memakai cache jika network gagal.
- Refresh manual tidak boleh menghapus cache valid.
- Alarm tetap memakai jadwal cache.
- Jika cache hari ini tidak ada, aplikasi harus jujur menampilkan status tidak tersedia.

## 12. Security

Wajib:

- `contextIsolation: true`
- `nodeIntegration: false`
- Preload aman
- Renderer tidak akses SQLite langsung
- SQLite hanya main process
- Validasi input IPC

Validasi IPC:

- Tipe data.
- Required fields.
- Enum action.
- Batas panjang string, terutama alasan emergency exit.
- Sanitasi nilai waktu dan tanggal.

## 13. Mode PAKSA Safety Boundaries

Mode PAKSA boleh:

- Menampilkan fullscreen overlay.
- Memutar audio berulang.
- Membatasi tombol stop.
- Mewajibkan alasan untuk emergency exit.
- Mencatat event lokal.

Mode PAKSA tidak boleh:

- Menutup aplikasi lain.
- Mematikan komputer.
- Mengunci OS secara berbahaya.
- Mengubah volume master Windows.
- Menyembunyikan identitas aplikasi.
- Menghilangkan emergency exit.
- Menghalangi user dari tindakan darurat.

## 14. Error Handling

Prinsip error:

- Jujur dan spesifik.
- Jangan pura-pura sukses.
- Jangan hapus data lama saat sync gagal.
- Tampilkan fallback jika memungkinkan.

Contoh pesan:

- "Jadwal belum tersedia untuk hari ini. Sambungkan internet lalu coba refresh."
- "File audio Adzan_Subuh.wav belum ditemukan."
- "Lokasi belum dipilih. Pilih provinsi dan kabupaten/kota dulu."

## 15. Testing Target

Minimal pengujian:

- Unit test service waktu alarm.
- Unit test mapping data EQuran.
- Unit test validasi IPC.
- Integration test SQLite repository.
- Manual QA Mode PAKSA.
- Manual QA offline mode.
- Manual QA installer Windows.

