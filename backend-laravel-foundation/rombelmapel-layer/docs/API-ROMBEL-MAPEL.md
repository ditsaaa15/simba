# API Mapel pada Rombel (Tahap 7B)

Menambah relasi langsung **kelas ↔ mapel** (tabel `kelas_mapel`, PK komposit `id_kelas + id_mapel`).
Sebelumnya relasi ini hanya ada lewat `jadwal`. Sekarang: **kelas mengikuti mapel bila ada baris di `jadwal` ATAU di `kelas_mapel`**
(definisi tunggal: `App\Support\RelasiKelasMapel`). Siswa kelas otomatis mengikuti mapelnya; guru pengampu = `mata_pelajaran.id_guru`.

| Endpoint | Peran | Keterangan |
|---|---|---|
| `GET /kelas/{kelas}/mapel` | admin, guru terkait kelas, siswa anggota | Mapel pada kelas (dari `kelas_mapel` dan/atau `jadwal`). Filter `cari`, `status` (bawaan `aktif`), `urut` (`nama_mapel`,`id_mapel`), `arah`. Isi tiap baris: `id_mapel, nama_mapel, id_guru, guru, aktif, jumlah_siswa, dari_rombel, dari_jadwal`. |
| `POST /kelas/{kelas}/mapel` `{id_mapel}` | admin | 201. 422: `id_mapel` kosong/bukan angka/tidak ada. 409: `class_archived`, `subject_archived`, `already_assigned`. |
| `DELETE /kelas/{kelas}/mapel/{mapel}` | admin | 204. 404 bila tidak terdaftar di `kelas_mapel`. 409: `class_archived`, `subject_has_schedule` (kelas masih punya jadwal untuk mapel itu: akses tetap lewat jadwal, hapus jadwalnya dulu). |
| `GET /kelas-mapel` | semua peran | Daftar datar pasangan `{id_kelas, id_mapel}` dari `kelas_mapel`: admin = semua, guru = mapel yang diampu, siswa = kelas yang diikuti. Dipakai frontend untuk katalog relasi. |

## Dampak ke akses (policy/service yang diubah)
`BasePolicy` (`siswaMengikutiMapel`, `guruTerkaitKelas`), `MataPelajaranPolicy`, `TugasPolicy`, `KuisPolicy`, `PengumumanPolicy` (scope siswa),
`KelasPolicy` (scope guru + `lihatMapel`, `kelolaMapel`), `NilaiService::catatNilaiKuis`, `DashboardService::ringkasTugas`.
Semuanya memakai `RelasiKelasMapel` sehingga jadwal tetap berlaku seperti sebelumnya.

## Batasan yang diketahui
- Dashboard guru (`jumlah_kelas_diajar`, jadwal mengajar) masih dihitung dari jadwal saja; mapel yang hanya ada di `kelas_mapel` belum dihitung di sana.
- Mengarsipkan mapel tidak dicegah oleh keberadaan baris `kelas_mapel` (hanya oleh jadwal mendatang, aturan lama).
- `docs/openapi.yaml` dan `API-REFERENCE.md` dibangkitkan dari kode (`python3 verify/gen_openapi.py`); jalankan ulang setelah apply untuk memasukkan 4 route baru.

## Status verifikasi
Hanya `php -l` (sintaks) yang dijalankan. Migrasi, policy, dan `tests/Feature/KelasMapelApiTest.php` BELUM dijalankan (tidak ada Composer/PostgreSQL di lingkungan penyusun).
