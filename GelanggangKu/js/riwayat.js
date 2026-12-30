// riwayat.js - halaman riwayat: reservasi yang sudah diverifikasi admin.

function tampilRiwayat(nama, telepon) {
  const semua = ambil('reservasi').filter(
    (r) =>
      r.nama.trim().toLowerCase() === nama.trim().toLowerCase() &&
      angka(r.telepon) === angka(telepon),
  );
  const diterima = semua
    .filter((r) => r.status === 'Diterima')
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.jam - a.jam);
  const menunggu = semua.filter((r) => r.status === 'Menunggu').length;
  $('infoRiwayat').textContent = menunggu
    ? `${menunggu} reservasi masih menunggu verifikasi admin.`
    : '';

  const tabel = $('tabelRiwayat');
  tabel.textContent = '';
  if (diterima.length === 0) {
    tabel.appendChild(buat('tr', [buat('td', 'Belum ada reservasi yang diverifikasi.', 'p-2')]));
    return;
  }
  const judul = ['Tanggal', 'Lapangan', 'Jam', 'Biaya', 'Status'];
  tabel.appendChild(
    buat(
      'tr',
      judul.map((j) => buat('th', j, 'p-2')),
      'border-b border-slate-400',
    ),
  );
  diterima.forEach((r) => {
    const isi = [
      r.tanggal,
      r.lapangan,
      `${r.jam}.00-${+r.jam + +r.durasi}.00`,
      rupiah(biaya(r)),
      r.status,
    ];
    tabel.appendChild(
      buat(
        'tr',
        isi.map((x) => buat('td', x, 'p-2')),
      ),
    );
  });
}

$('formRiwayat').addEventListener('submit', (e) => {
  e.preventDefault();
  ingat($('rNama').value.trim(), $('rTelepon').value.trim());
  tampilRiwayat($('rNama').value.trim(), $('rTelepon').value.trim());
});

try {
  const s = JSON.parse(localStorage.getItem(PREFIX + 'saya'));
  if (s) {
    $('rNama').value = s.nama;
    $('rTelepon').value = s.telepon;
    tampilRiwayat(s.nama, s.telepon);
  }
} catch (e) {}
