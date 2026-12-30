// lapangan.js - halaman detail lapangan: booking dan pembayaran.

const namaLapangan = new URLSearchParams(location.search).get('lapangan');
const lapangan = ambil('lapangan').find((l) => l.nama === namaLapangan);

// ---------- Waktu Jakarta (WIB) ----------
const ZONA_WAKTU = 'Asia/Jakarta';
function waktuJakarta() {
  const bagian = new Intl.DateTimeFormat('en-GB', {
    timeZone: ZONA_WAKTU,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  return Object.fromEntries(
    bagian.filter((p) => p.type !== 'literal').map((p) => [p.type, p.value]),
  );
}
const tanggalJakarta = (w) => `${w.year}-${w.month}-${w.day}`;
const hariIni = tanggalJakarta(waktuJakarta());

// ---------- Tampilan lapangan ----------
if (!lapangan) {
  $('judulLapangan').textContent = 'Lapangan tidak ditemukan';
  $('form').classList.add('hidden');
} else {
  document.title = `${lapangan.nama} - GelanggangKu`;
  $('judulLapangan').textContent = lapangan.nama;
  $('hargaLapangan').textContent = `${rupiah(lapangan.harga)} / jam`;
  $('fotoLapangan').src = lapangan.foto;
  $('fotoLapangan').alt = `Lapangan ${lapangan.nama}`;
  $('lapangan').value = lapangan.nama;
}
$('tanggal').min = hariIni;
$('tanggal').value = hariIni;

// ---------- Pembayaran ----------
function hitungPembayaran(r) {
  const total = biaya(r);
  const jumlah =
    r.rencanaPembayaran === 'dp'
      ? Math.ceil(total * 0.3)
      : r.rencanaPembayaran === 'lunas'
        ? total
        : null;
  return { total, jumlah, sisa: jumlah === null ? null : total - jumlah };
}

function barisTemplate(label, nilai) {
  return buat('p', [buat('strong', `${label}: `), document.createTextNode(nilai)]);
}

function tampilkanPembayaran() {
  const r = {
    lapangan: $('lapangan').value,
    durasi: Number($('durasi').value) || 0,
    rencanaPembayaran: $('rencanaPembayaran').value,
  };
  const p = hitungPembayaran(r);
  $('totalPembayaran').textContent = rupiah(p.total);
  $('jumlahPembayaran').textContent = p.jumlah === null ? 'Pilih Lunas atau DP' : rupiah(p.jumlah);
  $('sisaPembayaran').textContent = p.sisa === null ? '-' : rupiah(p.sisa);

  const detail = $('detailPembayaran');
  detail.textContent = '';
  if ($('metodePembayaran').value === 'qris') {
    const gambarQris = buat('img');
    gambarQris.src = 'img/qris.jpeg';
    gambarQris.alt = 'Kode QRIS untuk pembayaran';
    detail.appendChild(
      buat(
        'div',
        [buat('strong', 'QRIS'), gambarQris],
        'placeholder-qris',
      ),
    );
  } else if ($('metodePembayaran').value === 'rekening') {
    detail.appendChild(
      buat(
        'div',
        [
          barisTemplate('Bank', 'Bank js'),
          barisTemplate('Nomor rekening', '1234567890'),
          barisTemplate('Atas nama', 'Kelompok10'),
        ],
        'template-rekening',
      ),
    );
  } else {
    detail.textContent = 'Pilih metode pembayaran untuk melihat template.';
  }
}

['lapangan', 'metodePembayaran', 'rencanaPembayaran'].forEach((id) =>
  $(id).addEventListener('change', tampilkanPembayaran),
);
$('durasi').addEventListener('input', tampilkanPembayaran);
$('form').addEventListener('reset', () =>
  setTimeout(() => {
    $('tanggal').value = hariIni;
    tampilkanPembayaran();
  }, 0),
);
tampilkanPembayaran();

// ---------- Validasi form: mengembalikan pesan kesalahan, atau '' jika valid ----------
function validasi(r) {
  if (r.nama === '') return 'Nama wajib diisi.';
  if (angka(r.telepon).length < 10) return 'No. HP minimal 10 angka.';
  if (!['qris', 'rekening'].includes(r.metodePembayaran)) return 'Pilih metode pembayaran.';
  if (!['lunas', 'dp'].includes(r.rencanaPembayaran)) return 'Pilih Lunas atau DP 30%.';
  const sekarang = waktuJakarta();
  const hari = tanggalJakarta(sekarang);
  if (r.tanggal === '' || r.tanggal < hari) return 'Pilih tanggal hari ini atau sesudahnya.';
  if (!Number.isInteger(r.jam) || r.jam < 8 || r.jam > 22) return 'Jam mulai harus 8 sampai 22.';
  if (r.tanggal === hari && r.jam <= Number(sekarang.hour)) {
    return 'Jam mulai sudah lewat atau sedang berlangsung menurut waktu WIB.';
  }
  if (!Number.isInteger(r.durasi) || r.durasi < 1 || r.durasi > 3)
    return 'Durasi harus 1 sampai 3 jam.';
  if (r.jam + r.durasi > 23) return 'Lapangan tutup jam 23.00.';
  return '';
}

// ---------- Kirim reservasi ----------
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const r = {
    id: Date.now(),
    nama: $('nama').value.trim(),
    telepon: $('telepon').value.trim(),
    lapangan: $('lapangan').value,
    tanggal: $('tanggal').value,
    jam: Number($('jam').value),
    durasi: Number($('durasi').value),
    metodePembayaran: $('metodePembayaran').value,
    rencanaPembayaran: $('rencanaPembayaran').value,
    status: 'Menunggu',
    dibuat: new Date().toISOString(),
  };
  const list = ambil('reservasi');
  const salah =
    validasi(r) || (bentrok(r, list) ? 'Jadwal sudah terisi. Pilih jam atau tanggal lain.' : '');
  if (salah) {
    $('pesan').textContent = salah;
    return;
  }
  const p = hitungPembayaran(r);
  r.totalPembayaran = p.total;
  r.jumlahPembayaran = p.jumlah;
  r.sisaPembayaran = p.sisa;
  simpan('reservasi', [...list, r]);
  ingat(r.nama, r.telepon);

  const metode = r.metodePembayaran === 'qris' ? 'QRIS' : 'transfer rekening';
  const rencana = r.rencanaPembayaran === 'dp' ? 'DP 30%' : 'Lunas';
  $('pesan').textContent =
    `Reservasi terkirim. Menunggu verifikasi admin. Pembayaran ${rencana} via ${metode}: jumlah dibayar ${rupiah(p.jumlah)}; sisa ${rupiah(p.sisa)}.`;
  e.target.reset();
});
