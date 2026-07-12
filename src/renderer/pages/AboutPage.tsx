export function AboutPage() {
  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Tentang</p>
          <h2>Ibadah Dulu</h2>
        </div>
      </header>
      <section className="panel readable">
        <p>Pengingat sholat dan ibadah sunnah untuk pengguna Windows Indonesia yang sering terlalu lama bekerja di depan komputer.</p>
        <ul>
          <li>Local-first</li>
          <li>Tanpa login</li>
          <li>Tanpa cloud sync</li>
          <li>Tanpa iklan</li>
        </ul>
        <h3>Audio lokal</h3>
        <p>Tambahkan file sendiri di folder berikut:</p>
        <pre>{`assets/audio/Adzan_Subuh.wav\nassets/audio/Adzan.wav`}</pre>
        <p><strong>Sumber:</strong> <em>Adhan Recordings from Doha, Qatar</em> - Internet Archive</p>
        <p><strong>Status hak cipta:</strong> Public Domain Mark 1.0</p>
        <p><a href="https://archive.org/details/adhan.recordings.from.doha.qatar" target="_blank" rel="noreferrer">https://archive.org/details/adhan.recordings.from.doha.qatar</a></p>
      </section>

      <section className="panel readable">
        <h3>Mode PAKSA</h3>
        <p>Mode PAKSA bisa dipilih manual dari halaman Alarm untuk setiap ibadah. Saat alarm aktif, aplikasi menampilkan fullscreen overlay, memutar audio berulang, dan membatasi tombol stop biasa.</p>
        <h3>Batas keamanan</h3>
        <ul>
          <li>Tidak menutup aplikasi lain.</li>
          <li>Tidak mematikan komputer.</li>
          <li>Tidak mengunci Windows.</li>
          <li>Tidak mengubah volume master Windows.</li>
          <li>Emergency exit tetap tersedia dan wajib mengisi alasan.</li>
        </ul>
        <h3>Catatan lokal</h3>
        <p>Event Mode PAKSA dicatat ke database lokal SQLite: overlay muncul, mulai ibadah, dan emergency exit. Tidak ada login, backend, atau cloud sync.</p>
      </section>
    </div>
  );
}
