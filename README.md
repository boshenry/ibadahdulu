# Ibadah Dulu

Ibadah Dulu adalah aplikasi desktop Windows untuk pengingat sholat wajib dan ibadah sunnah. Aplikasi berjalan secara local-first, tanpa login, tanpa iklan, tanpa analytics, dan tanpa cloud sync.

> Status rilis: Beta 0.5.1

## Menggunakan aplikasi

1. Unduh ZIP portable dari halaman GitHub Releases.
2. Ekstrak seluruh isi ZIP ke satu folder.
3. Jalankan `ibadah-dulu.exe`.
4. Pilih lokasi, periksa jadwal, lalu atur alarm yang diinginkan.

Jangan menjalankan EXE langsung dari dalam ZIP. Aplikasi membutuhkan folder `resources` dan file pendukung lain yang ada di paket.

Build publik belum ditandatangani dengan sertifikat code signing. Windows SmartScreen dapat menampilkan peringatan `Unknown publisher`; periksa checksum SHA-256 pada halaman rilis sebelum menjalankan aplikasi.

## Privasi dan koneksi internet

Data pengaturan dan jadwal tersimpan secara lokal. Aplikasi menghubungi API EQuran untuk mengambil daftar wilayah dan jadwal sholat. Rincian tersedia di [PRIVACY.md](PRIVACY.md).

## Audio

Paket memakai dua file: `Adzan_Subuh.wav` untuk Subuh dan `Adzan.wav` untuk seluruh alarm lainnya. Untuk mengganti suara, timpa file WAV di folder `resources/assets/audio` dengan nama yang sama.

## Development

```bash
npm install
npm run dev
```

Build produksi Windows:

```bash
npm run dist
```

Dokumen teknis pengembangan berada di folder `docs/`.

## Lisensi

Source code dilisensikan dengan [MIT License](LICENSE). Copyright (c) 2026 Hamba Allah.
