// data.js - fungsi bersama untuk semua halaman.
// Data disimpan di localStorage sebagai pengganti database (prototype).

const PREFIX = 'gk_'; // awalan kunci untuk data kecil (identitas pengunjung)
const KUNCI_PENGGUNA = 'gk_user';

// Data awal jika localStorage masih kosong
const AWAL = {
  lapangan: [
    { nama: 'Futsal (Indoor)', jenis: 'Futsal', harga: 120000, foto: 'img/futsal.webp' },
    { nama: 'Badminton (Indoor)', jenis: 'Badminton', harga: 45000, foto: 'img/badminton.jpg' },
    { nama: 'Basket (Indoor)', jenis: 'Basket', harga: 150000, foto: 'img/basket.jpg' },
  ],
  pelanggan: [{ nama: 'Budi Santoso', telepon: '081234567890', email: 'budi@contoh.com' }],
  reservasi: [
    {
      nama: 'Budi Santoso',
      telepon: '081234567890',
      lapangan: 'Futsal (Indoor)',
      tanggal: '2026-12-20',
      jam: 19,
      durasi: 2,
      status: 'Diterima',
    },
  ],
};

// Nama lapangan versi lama -> versi baru, supaya data lama tetap terbaca
const NAMA_LAMA = {
  'Futsal A': 'Futsal (Indoor)',
  'Badminton 1': 'Badminton (Indoor)',
  'Basket Indoor': 'Basket (Indoor)',
};
const FOTO_JENIS = {
  futsal: 'img/futsal.webp',
  badminton: 'img/badminton.jpg',
  basket: 'img/basket.jpg',
};

// ---------- Fungsi bantu ----------
const $ = (id) => document.getElementById(id);
const angka = (teks) => String(teks).replace(/\D/g, '');
const salin = (x) => JSON.parse(JSON.stringify(x));
const rupiah = (n) => 'Rp' + (+n).toLocaleString('id-ID');
const fotoJenis = (jenis) => FOTO_JENIS[String(jenis).toLowerCase()] || 'img/futsal.webp';

// Membuat elemen baru berisi teks atau elemen lain (DOM: createElement, appendChild)
function buat(tag, isi = '', kelas = '') {
  const e = document.createElement(tag);
  e.className = kelas;
  if (Array.isArray(isi)) isi.forEach((x) => e.appendChild(x));
  else e.textContent = isi;
  return e;
}

// ---------- Sesi pengguna ----------
function penggunaAktif() {
  return sessionStorage.getItem(KUNCI_PENGGUNA) || '';
}
function simpanPengguna(username) {
  sessionStorage.setItem(KUNCI_PENGGUNA, username);
}
function keluar() {
  sessionStorage.removeItem(KUNCI_PENGGUNA);
  sessionStorage.removeItem('admin');
}

// ---------- Penyimpanan ----------
function ambil(k) {
  let d;
  try {
    d = JSON.parse(localStorage.getItem(k));
  } catch (e) {}
  if (!Array.isArray(d)) d = salin(AWAL[k] || []);
  if (k === 'lapangan') {
    d.forEach((l) => {
      l.nama = NAMA_LAMA[l.nama] || l.nama;
      l.foto = l.foto || fotoJenis(l.jenis);
    });
  }
  if (k === 'reservasi') {
    d.forEach((r) => {
      r.lapangan = NAMA_LAMA[r.lapangan] || r.lapangan;
      if (!r.status) r.status = 'Menunggu'; // data lama tanpa status
    });
  }
  return d;
}
function simpan(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
}
// Mengingat identitas pemesan agar halaman riwayat terisi otomatis
function ingat(nama, telepon) {
  simpan(PREFIX + 'saya', { nama, telepon });
}

// ---------- Aturan reservasi ----------
// true jika jadwal bertabrakan dengan reservasi lain yang belum ditolak
function bentrok(r, list, kecuali = -1) {
  const mulai = +r.jam,
    selesai = mulai + +r.durasi;
  return list.some(
    (x, i) =>
      i !== kecuali &&
      x.status !== 'Ditolak' &&
      x.lapangan === r.lapangan &&
      x.tanggal === r.tanggal &&
      mulai < +x.jam + +x.durasi &&
      +x.jam < selesai,
  );
}
function biaya(r) {
  const l = ambil('lapangan').find((l) => l.nama === r.lapangan);
  return l ? +l.harga * +r.durasi : 0;
}
