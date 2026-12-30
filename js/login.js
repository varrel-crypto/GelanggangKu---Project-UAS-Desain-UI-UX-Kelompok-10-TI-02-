// login.js - halaman login untuk user dan admin (akun demo, simulasi untuk prototype).

// Daftar akun berupa array of object
const AKUN = [
  { username: 'admin', password: 'admin123', peran: 'admin' },
  { username: 'user', password: 'user123', peran: 'user' },
];

$('f').addEventListener('submit', (e) => {
  e.preventDefault();
  const username = $('u').value.trim();
  const password = $('p').value;
  const akun = AKUN.find((a) => a.username === username && a.password === password);
  if (!akun) {
    $('m').textContent = 'Username atau password salah.';
    return;
  }
  simpanPengguna(akun.username);
  if (akun.peran === 'admin') sessionStorage.setItem('admin', '1');
  location.href = akun.peran === 'admin' ? 'admin.html' : 'index.html#pilih-lapangan';
});
