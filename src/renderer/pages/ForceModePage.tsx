export function ForceModePage() {
  return (
    <div className="page-stack readable">
      <header className="page-header">
        <div>
          <p className="eyebrow">Mode PAKSA</p>
          <h2>Pengingat tegas yang tetap aman</h2>
        </div>
      </header>

      <section className="panel">
        <h3>Status v0.4</h3>
        <p>Mode PAKSA sudah bisa dipilih manual dari halaman Alarm untuk setiap ibadah. Saat alarm aktif, aplikasi menampilkan fullscreen overlay, memutar audio berulang, dan membatasi tombol stop biasa.</p>
      </section>

      <section className="panel">
        <h3>Batas keamanan</h3>
        <ul>
          <li>Tidak menutup aplikasi lain.</li>
          <li>Tidak mematikan komputer.</li>
          <li>Tidak mengunci Windows.</li>
          <li>Tidak mengubah volume master Windows.</li>
          <li>Emergency exit tetap tersedia dan wajib mengisi alasan.</li>
        </ul>
      </section>

      <section className="panel">
        <h3>Catatan lokal</h3>
        <p>Event Mode PAKSA dicatat ke database lokal SQLite: overlay muncul, mulai ibadah, dan emergency exit. Tidak ada login, backend, atau cloud sync.</p>
      </section>
    </div>
  );
}
