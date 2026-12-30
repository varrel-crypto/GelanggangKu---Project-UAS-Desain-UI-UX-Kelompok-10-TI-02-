// admin.js - halaman admin: 3 modul CRUD (lapangan, pelanggan, reservasi) dengan pencarian, dan laporan.

if (penggunaAktif() !== 'admin' || !sessionStorage.getItem('admin')) location.href = 'login.html';

// Format kolom: [nama, tipe, opsional?]
const STATUS = ['Menunggu', 'Diterima', 'Ditolak'];
const WARNA = { Menunggu: 'warning', Diterima: 'success', Ditolak: 'danger' };
const KOLOM = {
  lapangan: [
    ['nama', 'text'],
    ['jenis', 'text'],
    ['harga', 'number'],
  ],
  pelanggan: [
    ['nama', 'text'],
    ['telepon', 'tel'],
    ['email', 'email', true],
  ],
  reservasi: [
    ['nama', 'text'],
    ['telepon', 'tel'],
    ['lapangan', 'select'],
    ['tanggal', 'date'],
    ['jam', 'number'],
    ['durasi', 'number'],
    ['status', 'select'],
  ],
};
let aktif,
  edit = -1;
const badge = (s) => buat('span', s, `badge text-bg-${WARNA[s] || 'secondary'}`);

function tombol(teks, warna, aksi) {
  const b = buat('button', teks, `btn btn-sm btn-${warna} me-1`);
  b.type = 'button';
  b.addEventListener('click', aksi);
  return b;
}
function jumlahMenunggu() {
  const n = ambil('reservasi').filter((r) => r.status === 'Menunggu').length;
  $('badgeMenunggu').textContent = n || '';
}
function barisJudul(judul) {
  return buat(
    'tr',
    judul.map((j) => buat('th', j, 'text-capitalize')),
  );
}

function kosongkan() {
  edit = -1;
  const form = $('form');
  form.textContent = '';
  const baris = buat('div', '', 'row');
  for (const [nama, tipe, opsional] of KOLOM[aktif]) {
    const input = buat(tipe === 'select' ? 'select' : 'input', '', 'form-control');
    if (tipe === 'select') {
      const pilihan = nama === 'status' ? STATUS : ambil('lapangan').map((l) => l.nama);
      pilihan.forEach((p) => input.appendChild(buat('option', p)));
    } else input.type = tipe;
    input.name = input.id = 'f_' + nama;
    input.required = !opsional;
    const label = buat('label', nama, 'text-capitalize');
    label.htmlFor = input.id;
    baris.appendChild(buat('div', [label, input], 'col-md mb-2'));
  }
  const simpanBtn = buat('button', 'Simpan', 'btn btn-success me-1');
  simpanBtn.type = 'submit';
  form.appendChild(baris);
  form.appendChild(simpanBtn);
  form.appendChild(tombol('Batal', 'secondary', kosongkan));
  jumlahMenunggu();
}

function tampil() {
  const q = $('cari').value.toLowerCase();
  const tabel = $('tabel');
  tabel.textContent = '';
  tabel.appendChild(barisJudul([...KOLOM[aktif].map((k) => k[0]), 'Aksi']));
  ambil(aktif).forEach((d, i) => {
    if (!Object.values(d).join(' ').toLowerCase().includes(q)) return;
    const sel = KOLOM[aktif].map(([n]) =>
      n === 'status' ? buat('td', [badge(d[n])]) : buat('td', d[n] ?? ''),
    );
    const aksi = [
      tombol('Ubah', 'warning', () => ubah(i)),
      tombol('Hapus', 'danger', () => hapus(i)),
    ];
    if (aktif === 'reservasi' && d.status === 'Menunggu') {
      aksi.unshift(
        tombol('Terima', 'success', () => verif(i, 'Diterima')),
        tombol('Tolak', 'outline-danger', () => verif(i, 'Ditolak')),
      );
    }
    sel.push(buat('td', aksi, 'text-nowrap'));
    tabel.appendChild(buat('tr', sel));
  });
}

function tambahPelanggan(r) {
  const p = ambil('pelanggan');
  if (!p.some((x) => angka(x.telepon) === angka(r.telepon))) {
    p.push({ nama: r.nama, telepon: r.telepon, email: '' });
    simpan('pelanggan', p);
  }
}
function verif(i, status) {
  const list = ambil('reservasi');
  if (status === 'Diterima' && bentrok(list[i], list, i))
    return alert('Jadwal bentrok dengan reservasi lain.');
  list[i].status = status;
  list[i].diverifikasi = new Date().toISOString();
  simpan('reservasi', list);
  if (status === 'Diterima') tambahPelanggan(list[i]);
  kosongkan();
  tampil();
}
function ubah(i) {
  edit = i;
  const d = ambil(aktif)[i];
  KOLOM[aktif].forEach(([n]) => ($('f_' + n).value = d[n] ?? ''));
  scrollTo(0, 0);
}
function hapus(i) {
  if (!confirm('Hapus data ini?')) return;
  const list = ambil(aktif);
  list.splice(i, 1);
  simpan(aktif, list);
  kosongkan();
  tampil();
}

function laporan() {
  const dari = $('dari').value,
    sampai = $('sampai').value;
  const data = ambil('reservasi')
    .filter((r) => (!dari || r.tanggal >= dari) && (!sampai || r.tanggal <= sampai))
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.jam - b.jam);
  const hitung = (s) => data.filter((r) => r.status === s).length;
  let pendapatan = 0;
  data.filter((r) => r.status === 'Diterima').forEach((r) => (pendapatan += biaya(r)));

  $('ringkasan').textContent = '';
  const kartu = [
    ['Total reservasi', data.length, 'info'],
    ['Menunggu', hitung('Menunggu'), 'warning'],
    ['Diterima', hitung('Diterima'), 'success'],
    ['Ditolak', hitung('Ditolak'), 'danger'],
    ['Pendapatan (diterima)', rupiah(pendapatan), 'secondary'],
  ];
  kartu.forEach(([judul, nilai, warna]) => {
    const isi = buat(
      'div',
      [buat('h3', nilai), buat('p', judul, 'mb-0')],
      `card card-body text-bg-${warna}`,
    );
    $('ringkasan').appendChild(buat('div', [isi], 'col-6 col-md mb-3'));
  });

  const tabel = $('tabelLaporan');
  tabel.textContent = '';
  tabel.appendChild(
    barisJudul(['Tanggal', 'Nama', 'Lapangan', 'Jam', 'Durasi', 'Biaya', 'Status']),
  );
  data.forEach((r) => {
    const sel = [
      r.tanggal,
      r.nama,
      r.lapangan,
      r.jam + '.00',
      r.durasi + ' jam',
      rupiah(biaya(r)),
    ].map((x) => buat('td', x));
    sel.push(buat('td', [badge(r.status)]));
    tabel.appendChild(buat('tr', sel));
  });
}

function buka(menu) {
  const isLaporan = menu === 'laporan';
  aktif = isLaporan ? 'reservasi' : menu;
  $('judul').textContent = isLaporan ? 'Laporan reservasi' : 'Data ' + menu;
  $('panelCrud').classList.toggle('d-none', isLaporan);
  $('panelLaporan').classList.toggle('d-none', !isLaporan);
  $('cari').value = '';
  if (isLaporan) {
    jumlahMenunggu();
    laporan();
  } else {
    kosongkan();
    tampil();
  }
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = {},
    list = ambil(aktif);
  KOLOM[aktif].forEach(([n, t]) => {
    const v = $('f_' + n).value.trim();
    d[n] = t === 'number' ? Number(v) : v;
  });
  if (aktif === 'reservasi' && d.status !== 'Ditolak' && bentrok(d, list, edit))
    return alert('Jadwal bentrok.');
  if (edit < 0) list.push({ id: Date.now(), ...d });
  else list[edit] = { ...list[edit], ...d };
  if (aktif === 'reservasi' && d.status === 'Diterima') tambahPelanggan(d);
  simpan(aktif, list);
  kosongkan();
  tampil();
});
document
  .querySelectorAll('[data-menu]')
  .forEach((b) => b.addEventListener('click', () => buka(b.dataset.menu)));
$('keluar').addEventListener('click', keluar);
$('cari').addEventListener('input', tampil);
$('dari').addEventListener('change', laporan);
$('sampai').addEventListener('change', laporan);
$('btnReset').addEventListener('click', () => {
  $('dari').value = $('sampai').value = '';
  laporan();
});
$('btnCetak').addEventListener('click', () => print());
buka('reservasi');
