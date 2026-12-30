// index.js - halaman beranda: status login, slider promo, dan daftar lapangan.

// Navigasi sesuai status login
const username = penggunaAktif();
if (username) {
  $('akun').textContent = username;
  $('akun').href = '#pilih-lapangan';
  $('navKeluar').classList.remove('hidden');
}
$('navKeluar').addEventListener('click', keluar);

// Slider promo (array of object)
const gambarPromo = [
  { src: 'img/promo-futsal.jpeg', alt: 'Promo futsal pagi hemat 20 persen' },
  { src: 'img/promo-badminton.jpeg', alt: 'Promo badminton 3 jam bayar 2' },
  { src: 'img/promo-pelajar.jpeg', alt: 'Promo diskon pelajar 15 persen' },
];
let posisi = 0;

function geser(arah) {
  posisi = (posisi + arah + gambarPromo.length) % gambarPromo.length;
  $('slide').src = gambarPromo[posisi].src;
  $('slide').alt = gambarPromo[posisi].alt;
}
$('btnSebelum').addEventListener('click', () => geser(-1));
$('btnBerikut').addEventListener('click', () => geser(1));
setInterval(() => geser(1), 4000);

// Daftar lapangan: setiap kartu menjadi link ke halaman lapangan itu
for (const l of ambil('lapangan')) {
  const foto = buat('img', '', 'w-full aspect-[4/3] object-cover rounded');
  foto.src = l.foto;
  foto.alt = `Lapangan ${l.nama}`;
  const kartu = buat(
    'a',
    [
      foto,
      buat('h3', l.nama, 'text-2xl mt-2'),
      buat('p', `${rupiah(l.harga)} / jam`, 'font-semibold'),
    ],
    'kartu-lapangan',
  );
  kartu.href = `lapangan.html?lapangan=${encodeURIComponent(l.nama)}`;
  $('daftarLapangan').appendChild(kartu);
}
