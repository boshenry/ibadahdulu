# Tech Stack - Ibadah Dulu

## 1. Stack Target

Stack yang digunakan:

- Electron
- React
- Vite
- TypeScript
- SQLite
- better-sqlite3
- electron-builder
- dayjs

## 2. Alasan Pemilihan

### Electron

Dipakai karena aplikasi target adalah desktop Windows 11 dan membutuhkan:

- Tray.
- Autostart.
- Window control.
- Fullscreen overlay untuk Mode PAKSA.
- Integrasi audio lokal.
- Akses SQLite di main process.

### React

Dipakai untuk membangun UI dashboard, pengaturan, panduan ibadah, popup alarm, dan overlay.

### Vite

Dipakai untuk developer experience yang cepat dengan React dan TypeScript.

### TypeScript

Dipakai agar kontrak data antara main process, preload, dan renderer lebih jelas.

### SQLite

Dipakai karena aplikasi local-first, tanpa backend, dan membutuhkan cache jadwal serta log lokal.

### better-sqlite3

Dipakai di main process karena sederhana, cepat, dan cocok untuk kebutuhan SQLite lokal.

### electron-builder

Dipakai untuk membuat installer Windows.

### dayjs

Dipakai untuk parsing, formatting, dan perhitungan waktu alarm.

## 3. Batasan Teknis

- Renderer tidak boleh mengakses SQLite langsung.
- SQLite hanya boleh dipakai di main process.
- Renderer berkomunikasi lewat IPC yang diekspos preload.
- `contextIsolation` harus `true`.
- `nodeIntegration` harus `false`.
- Input IPC harus divalidasi di main process.
- Tidak ada backend server.
- Tidak ada login.
- Tidak ada cloud sync.
- Tidak ada analytics.

## 4. Struktur Project Target

Struktur ini menjadi target saat implementasi aplikasi dimulai:

```text
.
â”œâ”€ assets/
â”‚  â””â”€ audio/
â”‚     â””â”€ .gitkeep
â”œâ”€ docs/
â”œâ”€ src/
â”‚  â”œâ”€ main/
â”‚  â”‚  â”œâ”€ app.ts
â”‚  â”‚  â”œâ”€ windows/
â”‚  â”‚  â”œâ”€ ipc/
â”‚  â”‚  â”œâ”€ db/
â”‚  â”‚  â”œâ”€ services/
â”‚  â”‚  â””â”€ scheduler/
â”‚  â”œâ”€ preload/
â”‚  â”‚  â””â”€ index.ts
â”‚  â””â”€ renderer/
â”‚     â”œâ”€ App.tsx
â”‚     â”œâ”€ pages/
â”‚     â”œâ”€ components/
â”‚     â”œâ”€ hooks/
â”‚     â”œâ”€ styles/
â”‚     â””â”€ content/
â”œâ”€ package.json
â”œâ”€ vite.config.ts
â”œâ”€ tsconfig.json
â””â”€ electron-builder.yml
```

Catatan: struktur ini bukan source code saat ini. Ini hanya target implementasi.

## 5. Dependency Utama

Dependency runtime target:

- `electron`
- `react`
- `react-dom`
- `better-sqlite3`
- `dayjs`

Dependency dev/build target:

- `vite`
- `typescript`
- `electron-builder`
- Type definitions sesuai kebutuhan

## 6. Audio Lokal

Repository tidak boleh menyertakan file audio berlisensi tidak jelas.

Folder target:

```text
assets/audio/.gitkeep
```

README project nanti wajib menjelaskan user perlu menambahkan sendiri:

```text
assets/audio/Adzan_Subuh.wav
assets/audio/Adzan.wav
assets/audio/Adzan.wav
```

Perilaku aplikasi:

- Jika `Adzan_Subuh.wav` belum tersedia, tampilkan peringatan di pengaturan audio.
- Jika `Adzan.wav` belum tersedia, tampilkan peringatan di pengaturan audio.
- Jika `Adzan.wav` belum tersedia, tampilkan peringatan di pengaturan audio.
- Alarm tidak boleh crash ketika file audio hilang.

Mapping audio default:

| audio_key | File | Penggunaan |
|---|---|---|
| `adzan-subuh` | `assets/audio/Adzan_Subuh.wav` | Alarm Subuh |
| `adzan-umum` | `assets/audio/Adzan.wav` | Alarm Dzuhur, Ashar, Maghrib, Isya |
| `adzan-umum` | `assets/audio/Adzan.wav` | Alarm ibadah sunnah |

## 7. Build Target

Target build:

- Windows installer untuk Windows 11.
- Build development tetap bisa berjalan di Windows dan Linux.

Contoh script target nanti:

```json
{
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "dev:electron": "electron .",
    "build": "tsc && vite build",
    "dist": "electron-builder"
  }
}
```

Script aktual harus disesuaikan dengan struktur implementasi final.

## 8. Time Handling

Gunakan `dayjs` untuk:

- Format tanggal dan jam.
- Perhitungan reminder relatif.
- Perhitungan countdown Quiet Mode.
- Perbandingan jadwal hari ini.

Prinsip:

- Simpan tanggal dalam format stabil seperti `YYYY-MM-DD`.
- Simpan jam sholat dalam format `HH:mm`.
- Hindari parsing tanggal bebas tanpa format.

## 9. Network

Network hanya digunakan untuk EQuran API:

- Ambil provinsi.
- Ambil kabupaten/kota.
- Ambil jadwal sholat.

Aplikasi harus tetap bisa berjalan tanpa internet jika jadwal sudah tersimpan.

## 10. Security Electron

Konfigurasi wajib:

```ts
webPreferences: {
  contextIsolation: true,
  nodeIntegration: false,
  preload: "path-ke-preload"
}
```

Aturan:

- Jangan expose `ipcRenderer` mentah ke renderer.
- Preload hanya expose API yang sempit dan typed.
- Validasi semua payload dari renderer.
- Jangan gunakan remote module.
- Jangan izinkan renderer membaca file bebas.

## 11. Cross Platform Development

Walaupun target runtime adalah Windows 11, source code harus bisa dikembangkan di Windows dan Linux.

Aturan:

- Gunakan `path.join`, bukan string path hardcoded dengan slash tertentu.
- Hindari command script yang hanya berjalan di satu OS jika ada alternatif lintas platform.
- Fitur Windows-specific harus dibungkus adapter agar development Linux tidak rusak.
- Jangan hardcode drive path seperti `C:\` atau `D:\` di source code aplikasi.

