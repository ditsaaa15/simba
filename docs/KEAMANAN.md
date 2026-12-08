# Keamanan SIMBA — temuan, perbaikan, dan yang belum teruji

Ditinjau dari kode (bukan uji penetrasi). Backend Laravel TIDAK dijalankan di lingkungan peninjau, jadi butir backend = hasil membaca kode.

## Sudah ada (dibaca di kode)
- Login dibatasi percobaan (`LOGIN_MAX_ATTEMPTS`, bawaan 5, kunci 5 menit per akun+IP); rate limit API (`API_RATE_LIMIT`) dan rute `auth`/`password-reset`.
- Kebijakan kata sandi: minimal 10 karakter, huruf besar+kecil, angka (`Password::defaults()` di `AuthServiceProvider`).
- Sesi Sanctum SPA: cookie `Secure`, `SameSite=lax`, sesi terenkripsi di database, CSRF; tanpa token di browser.
- Peran dicek di server (`role`, `akun.aktif`, policy); frontend hanya menyembunyikan menu.
- Berkas unggahan di disk privat (di luar `public/`), hanya lewat endpoint API.
- `.env` dan `kredensial*.csv` ada di `.gitignore`; pemindaian pola kunci/rahasia di repo: tidak ditemukan. `sekolah.json` hanya berisi hash bcrypt.
- Caddy menolak dotfile, `composer.*`, `artisan`, `.env`, `.log`; header `Server`/`X-Powered-By` dibuang.

## Ditambah pada tinjauan ini
- `docker/Caddyfile`: header keamanan — HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, dan Content-Security-Policy (sumber sendiri + Google Fonts). BELUM diuji: Caddy/FrankenPHP tidak ada di lingkungan peninjau. Setelah deploy, buka situs dan periksa Console browser; bila ada pelanggaran CSP (mis. gambar/skrip dari luar), longgarkan direktif yang bersangkutan.

## Risiko yang diketahui (belum diperbaiki)
- `npm audit --omit=dev`: 4 kerentanan (2 tinggi, 2 sedang) lewat `exceljs` → `uuid` (<11.1.1, pemeriksaan batas buffer). Dipakai hanya untuk ekspor leger `.xlsx` di klien; tidak menerima uuid dari pengguna. Perbaikan otomatis (`--force`) menurunkan exceljs ke 3.4.0 (perubahan besar) sehingga tidak dilakukan; pantau rilis exceljs.
- Tidak ada 2FA (di desain Figma ada tab "Keamanan & Autentikasi 2FA"; backend belum punya).
- Akun fiktif dari `simba:isi-data-sekolah` memakai password acak per akun; bagikan lewat saluran aman dan minta diganti. Belum ada tombol reset password oleh admin.
- `TRUSTED_PROXIES=100.64.0.0/10` hanyalah rentang yang teramati; verifikasi (docs/TAHAP-4.md). Salah isi dapat membuat IP klien (dipakai pembatas login) keliru.
- Mode simulasi (`VITE_USE_MOCK=true`) menampilkan akun demo di halaman login; jangan aktifkan di produksi (build produksi wajib `VITE_USE_MOCK=false`).

## Daftar periksa sebelum membuka ke pengguna
1. `APP_DEBUG=false`, `APP_KEY` terisi, `SESSION_SECURE_COOKIE=true`.
2. Hapus `ADMIN_PASSWORD`, `SEED_DEFAULT_PASSWORD`, `SEED_DEMO`, `ISI_DATA_SEKOLAH` dari Railway setelah dipakai.
3. Ganti password `admin.sekolah` dan simpan `kredensial.csv` di luar GitHub.
4. Periksa header: `curl -sI https://<domain> | grep -iE "strict|content-security|x-frame"`.
5. Jalankan `php artisan simba:cek-produksi` dan `php artisan test`.
