# Wireframes - Ibadah Dulu

## 1. Dashboard

```text
+------------------------------------------------------------------------------+
| Ibadah Dulu                                           Offline cache: Tidak    |
+----------------------+-------------------------------------------------------+
| Dashboard            | Assalamu'alaikum                                      |
| Lokasi               | Bandung, Jawa Barat                                  |
| Alarm                |                                                       |
| Mode PAKSA           | Ibadah berikutnya                                    |
| Panduan Ibadah       | +---------------------------------------------------+ |
| Tentang              | | Dzuhur                                            | |
|                      | | 11:58                                             | |
|                      | | 4 rakaat                                          | |
|                      | | Berhenti dulu. Ibadah dulu.                       | |
|                      | +---------------------------------------------------+ |
|                      |                                                       |
|                      | Jadwal hari ini                                      |
|                      | +---------+--------+----------+                      |
|                      | | Subuh   | 04:32  | Sudah lewat |                  |
|                      | | Dzuhur  | 11:58  | Berikutnya  |                  |
|                      | | Ashar   | 15:19  | Belum tiba  |                  |
|                      | | Maghrib | 17:52  | Belum tiba  |                  |
|                      | | Isya    | 19:04  | Belum tiba  |                  |
|                      | +---------+--------+----------+                      |
|                      |                                                       |
|                      | [Refresh jadwal] [Atur alarm]                        |
+----------------------+-------------------------------------------------------+
```

## 2. Lokasi

```text
+------------------------------------------------------------------------------+
| Ibadah Dulu > Lokasi                                                          |
+----------------------+-------------------------------------------------------+
| Dashboard            | Lokasi jadwal sholat                                  |
| Lokasi               |                                                       |
| Alarm                | Deteksi lokasi hanya memberi saran. Kamu tetap perlu  |
| Mode PAKSA           | mengonfirmasi provinsi dan kabupaten/kota.            |
| Panduan Ibadah       |                                                       |
| Tentang              | [Deteksi lokasi dari perangkat]                       |
|                      |                                                       |
|                      | Provinsi                                              |
|                      | +---------------------------------------------------+ |
|                      | | Jawa Barat                                      v | |
|                      | +---------------------------------------------------+ |
|                      |                                                       |
|                      | Kabupaten/Kota                                        |
|                      | +---------------------------------------------------+ |
|                      | | Kota Bandung                                   v | |
|                      | +---------------------------------------------------+ |
|                      |                                                       |
|                      | Saran deteksi: Bandung, Jawa Barat                   |
|                      |                                                       |
|                      | [Simpan lokasi] [Refresh jadwal]                     |
+----------------------+-------------------------------------------------------+
```

## 3. Alarm

```text
+------------------------------------------------------------------------------+
| Ibadah Dulu > Alarm                                                           |
+----------------------+-------------------------------------------------------+
| Dashboard            | Alarm sholat wajib                                    |
| Lokasi               | +--------+--------+--------+----------+               |
| Alarm                | | Aktif  | Ibadah | Waktu  | Mode     |               |
| Mode PAKSA           | | ON     | Subuh  | 04:32  | Tegas    |               |
| Panduan Ibadah       | | ON     | Dzuhur | 11:58  | Normal   |               |
| Tentang              | | ON     | Ashar  | 15:19  | Normal   |               |
|                      | | ON     | Maghrib| 17:52  | Normal   |               |
|                      | | ON     | Isya   | 19:04  | Normal   |               |
|                      | +--------+--------+--------+----------+               |
|                      |                                                       |
|                      | Alarm sunnah                                          |
|                      | +--------+----------+----------+--------+             |
|                      | | ON     | Dhuha    | 08:00    | 2 rakaat |            |
|                      | | ON     | Tahajud  | -60 Subuh| 2 rakaat |            |
|                      | | ON     | Rawatib  | 12 rakaat| Aktif    |            |
|                      | | OFF    | Hajat    | Custom   | 2 rakaat |            |
|                      | | OFF    | Taubat   | Custom   | 2 rakaat |            |
|                      | +--------+----------+----------+--------+             |
+----------------------+-------------------------------------------------------+
```

## 4. Mode PAKSA

```text
+------------------------------------------------------------------------------+
| Ibadah Dulu > Mode PAKSA                                                      |
+----------------------+-------------------------------------------------------+
| Dashboard            | Mode PAKSA                                             |
| Lokasi               |                                                       |
| Alarm                | Mode ini dibuat untuk pengingat yang sangat tegas.     |
| Mode PAKSA           | Aplikasi akan menampilkan overlay fullscreen dan audio |
| Panduan Ibadah       | berulang, tetapi tetap menyediakan emergency exit.     |
| Tentang              |                                                       |
|                      | Mode PAKSA tidak akan:                                |
|                      | - menutup aplikasi lain                               |
|                      | - mematikan komputer                                  |
|                      | - mengunci OS secara berbahaya                        |
|                      | - mengubah volume master Windows                      |
|                      |                                                       |
|                      | [ ] Saya paham dan ingin mengaktifkan Mode PAKSA      |
|                      |                                                       |
|                      | Snooze maksimal: [ 1 ]                                |
|                      | Stop boleh setelah: [ 120 detik ]                     |
|                      |                                                       |
|                      | [Simpan pengaturan]                                   |
+----------------------+-------------------------------------------------------+
```

## 5. Panduan Ibadah

```text
+------------------------------------------------------------------------------+
| Ibadah Dulu > Panduan Ibadah                                                  |
+----------------------+-------------------------------------------------------+
| Dashboard            | Panduan ringkas                                       |
| Lokasi               |                                                       |
| Alarm                | [Dhuha] [Tahajud] [Rawatib] [Hajat] [Taubat]         |
| Mode PAKSA           |                                                       |
| Panduan Ibadah       | Dhuha                                                 |
| Tentang              | +---------------------------------------------------+ |
|                      | | Jumlah rakaat: default 2, opsi 2/4/6/8/12          | |
|                      | | Cara singkat: dua rakaat sekali salam.             | |
|                      | | Pengingat: ibadah ini membantu membuka hari dengan | |
|                      | | syukur, disiplin, dan ingat kepada Allah.          | |
|                      | +---------------------------------------------------+ |
|                      |                                                       |
|                      | Catatan                                               |
|                      | Panduan ini ringkas dan bukan pengganti belajar       |
|                      | langsung dari guru atau sumber yang terpercaya.       |
+----------------------+-------------------------------------------------------+
```

## 6. Tentang

```text
+------------------------------------------------------------------------------+
| Ibadah Dulu > Tentang                                                         |
+----------------------+-------------------------------------------------------+
| Dashboard            | Ibadah Dulu                                           |
| Lokasi               |                                                       |
| Alarm                | Pengingat sholat dan ibadah sunnah untuk pengguna    |
| Mode PAKSA           | Windows Indonesia yang sering terlalu lama bekerja    |
| Panduan Ibadah       | di depan komputer.                                    |
| Tentang              |                                                       |
|                      | Prinsip aplikasi:                                    |
|                      | - local-first                                         |
|                      | - tanpa login                                         |
|                      | - tanpa cloud sync                                    |
|                      | - tanpa iklan                                         |
|                      | - open-source                                         |
|                      |                                                       |
|                      | Audio lokal                                           |
|                      | Tambahkan file sendiri:                               |
|                      | assets/audio/Adzan_Subuh.wav                          |
|                      | assets/audio/Adzan.wav                           |
|                      | assets/audio/Adzan.wav                        |
+----------------------+-------------------------------------------------------+
```

## 7. Popup Alarm

```text
+------------------------------------------------------+
| Ibadah Dulu                                          |
+------------------------------------------------------+
| Waktunya Dzuhur                                      |
| 11:58                                                |
|                                                      |
| Jumlah rakaat                                        |
| 4 rakaat                                             |
|                                                      |
| Cara singkat                                         |
| Tunaikan sholat Dzuhur empat rakaat.                 |
|                                                      |
| Kenapa penting                                       |
| Sholat adalah jeda utama untuk kembali mengingat     |
| Allah dan menata lagi arah hari ini.                 |
|                                                      |
| [Saya akan sholat sekarang]                          |
| [Snooze 5 menit] [Stop]                              |
+------------------------------------------------------+
```

## 8. Fullscreen Overlay Mode PAKSA

```text
+==============================================================================+
| IBADAH DULU - MODE PAKSA                                                      |
+==============================================================================+
|                                                                              |
|                              Waktunya Subuh                                  |
|                                  04:32                                       |
|                                                                              |
|                                2 rakaat                                      |
|                                                                              |
|  Berhenti dulu. Tunaikan sholat Subuh.                                       |
|                                                                              |
|  Cara singkat: sholat Subuh dua rakaat.                                      |
|                                                                              |
|  Kenapa penting: sholat membantu kita kembali mengingat Allah sebelum        |
|  melanjutkan urusan dunia.                                                   |
|                                                                              |
|                         [Saya akan sholat sekarang]                          |
|                                                                              |
|  Snooze tersisa: 0                                                           |
|  Stop tersedia setelah: 01:12                                                |
|                                                                              |
|  [Darurat: keluar dengan alasan]                                             |
|                                                                              |
|  Catatan: Mode PAKSA tidak menutup aplikasi lain, tidak mematikan komputer,  |
|  dan tidak mengubah volume master Windows.                                   |
+==============================================================================+
```

## 9. Emergency Exit Dialog

```text
+------------------------------------------------------+
| Keluar Darurat dari Mode PAKSA                       |
+------------------------------------------------------+
| Gunakan ini hanya jika kamu benar-benar perlu keluar. |
| Alasan akan disimpan di log lokal.                    |
|                                                      |
| Alasan                                               |
| +--------------------------------------------------+ |
| |                                                  | |
| +--------------------------------------------------+ |
|                                                      |
| [Batal] [Keluar darurat]                            |
+------------------------------------------------------+
```

## 10. Quiet Mode

```text
+------------------------------------------------------+
| Ibadah Dulu                                          |
+------------------------------------------------------+
|                                                      |
|                 Tenang dulu. Ibadah dulu.            |
|                                                      |
|                       09:42                          |
|                                                      |
|          Audio sudah berhenti. Selesaikan ibadah     |
|          dengan tenang sebelum kembali bekerja.       |
|                                                      |
+------------------------------------------------------+
```

## 11. Quiet Mode Selesai

```text
+------------------------------------------------------+
| Ibadah Dulu                                          |
+------------------------------------------------------+
|                                                      |
|       Semoga Allah menerima ibadahmu.                |
|       Lanjutkan kerja dengan hati yang lebih tenang. |
|                                                      |
|                   [Kembali ke dashboard]             |
|                                                      |
+------------------------------------------------------+
```

