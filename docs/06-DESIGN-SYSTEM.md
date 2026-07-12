# Design System - Ibadah Dulu

## 1. Arah Desain

Ibadah Dulu harus terasa:

- Tenang
- Tegas
- Jujur
- Lokal
- Tidak menggurui
- Tidak seperti aplikasi iklan atau gamifikasi berlebihan

Desain harus membantu user berhenti bekerja sejenak, bukan sekadar mempercantik dashboard.

## 2. Prinsip UI

- Bahasa Indonesia jelas dan singkat.
- Fokus utama pada ibadah berikutnya.
- Mode PAKSA harus terlihat serius dan transparan.
- Jangan memakai dark pattern.
- Jangan membuat emergency exit tersembunyi.
- Jangan memenuhi UI dengan motivasi panjang.
- Konten panduan ringkas dan mudah dibaca.

## 3. Tone of Voice

Gunakan nada:

- Mengingatkan
- Tegas saat perlu
- Hangat
- Tidak menghakimi
- Tidak menjanjikan hasil dunia secara pasti

Contoh baik:

- "Waktunya berhenti dulu. Ibadah dulu."
- "Ambil jeda sebentar untuk menunaikan sholat."
- "Semoga Allah menerima ibadahmu."
- "Mode PAKSA aktif. Kamu tetap bisa keluar darurat dengan menulis alasan."

Hindari:

- "Kalau sholat ini pasti rezeki lancar."
- "Kamu gagal kalau menunda."
- "Aplikasi akan memaksa komputer kamu."
- "Tidak ada jalan keluar."

## 4. Palet Warna

Palet awal:

| Token | Warna | Penggunaan |
|---|---|---|
| `background` | `#F7F5EF` | Latar utama hangat |
| `surface` | `#FFFFFF` | Panel dan modal |
| `text` | `#20231F` | Teks utama |
| `muted` | `#6B7068` | Teks sekunder |
| `border` | `#D9D5C8` | Garis pemisah |
| `primary` | `#1F6F5B` | Aksi utama |
| `primaryDark` | `#13483B` | Hover/tegas |
| `warning` | `#B86B16` | Peringatan |
| `danger` | `#B42318` | Emergency/Mode PAKSA |
| `calm` | `#DDEBE4` | Quiet Mode |

Catatan:

- Jangan membuat UI didominasi satu warna hijau saja.
- Gunakan kontras cukup untuk aksesibilitas.
- Mode PAKSA boleh memakai warna danger, tetapi jangan berlebihan sampai sulit dibaca.

## 5. Tipografi

Gunakan system font agar ringan:

```css
font-family: "Segoe UI", Arial, sans-serif;
```

Skala:

| Token | Ukuran | Penggunaan |
|---|---:|---|
| `display` | 36px | Ibadah berikutnya |
| `h1` | 28px | Judul halaman |
| `h2` | 22px | Section |
| `body` | 16px | Teks utama |
| `small` | 13px | Metadata |

Aturan:

- Jangan scale font dengan viewport width.
- Jangan gunakan letter spacing negatif.
- Pastikan teks tombol tidak terpotong.

## 6. Layout

Target layout desktop:

- Sidebar kiri untuk navigasi.
- Area konten kanan.
- Dashboard menonjolkan ibadah berikutnya.
- Setting memakai form yang padat dan jelas.

Ukuran:

- Main window minimal: 960 x 640.
- Popup alarm normal: sekitar 520 x 420.
- Overlay PAKSA: fullscreen.

## 7. Komponen

### Button

Jenis:

- Primary: aksi utama seperti "Saya akan sholat sekarang".
- Secondary: aksi netral.
- Danger: emergency exit atau stop di Mode PAKSA.
- Ghost: navigasi ringan.

### Card

Dipakai untuk item jadwal atau ringkasan. Jangan memasukkan card di dalam card.

### Toggle

Dipakai untuk:

- Aktif/nonaktif alarm.
- Launch on startup.
- Minimize to tray.
- Mode PAKSA opt-in.

### Select

Dipakai untuk:

- Provinsi.
- Kabupaten/kota.
- Mode alarm.
- Jumlah rakaat.

### Countdown

Dipakai di Quiet Mode.

Harus besar, jelas, dan tidak membuat layout berubah.

## 8. Status Visual Jadwal

| Status | Tampilan |
|---|---|
| Belum tiba | Normal |
| Berikutnya | Primary highlight |
| Sudah lewat | Muted |
| Cache offline | Badge "Offline cache" |
| Jadwal belum ada | Empty state |

## 9. Popup Alarm

Popup harus berisi:

- Nama ibadah.
- Waktu.
- Jumlah rakaat.
- Cara singkat.
- Kenapa ibadah ini penting.
- Tombol aksi.

Prioritas tombol:

1. Saya akan sholat sekarang
2. Snooze
3. Stop

Mode PAKSA:

- Tombol utama tetap "Saya akan sholat sekarang".
- Emergency exit tersedia tetapi tidak menjadi tombol utama.
- Jika emergency exit diklik, minta alasan.

## 10. Quiet Mode

Quiet Mode harus:

- Tenang dan minim distraksi.
- Menampilkan countdown.
- Tidak menampilkan banyak teks.
- Menampilkan pesan akhir:

> Semoga Allah menerima ibadahmu. Lanjutkan kerja dengan hati yang lebih tenang.

## 11. Aksesibilitas

Minimal:

- Semua tombol bisa diakses keyboard.
- Focus state terlihat.
- Kontras teks cukup.
- Jangan hanya mengandalkan warna untuk status.
- Label form harus jelas.
- Jangan ada teks yang overlap pada ukuran window minimal.

## 12. Ikon

Jika memakai ikon:

- Gunakan library ikon yang konsisten.
- Ikon hanya mendukung label, bukan menggantikan informasi penting.
- Tombol ikon harus punya tooltip atau accessible label.

