<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

/**
 * php artisan simba:impor-sekolah [--simulasi]
 *
 * Mengimpor guru, kelas (+ wali), siswa, dan keanggotaan siswa_kelas dari database/data/*.csv.
 * - Password semua akun diambil dari env IMPOR_PASSWORD (min. 12 karakter), di-hash sekali,
 *   TIDAK pernah dicetak. Hapus IMPOR_PASSWORD setelah selesai.
 * - Aman diulang: baris yang NISN/NIP/username/nama kelasnya sudah ada dilewati.
 * - Satu transaksi: gagal di tengah = tidak ada yang tersimpan.
 * - --simulasi: validasi & hitung saja, tanpa menulis ke database.
 */
class ImporDataSekolah extends Command
{
    protected $signature = 'simba:impor-sekolah {--simulasi : Hanya validasi dan hitung, tidak menulis ke database}';

    protected $description = 'Impor guru, kelas, siswa dari database/data/*.csv (password dari env IMPOR_PASSWORD).';

    public function handle(): int
    {
        $guru = $this->baca('guru.csv');
        $siswa = $this->baca('siswa.csv');
        $kelas = $this->baca('kelas.csv');
        if ($guru === null || $siswa === null || $kelas === null) {
            return self::FAILURE;
        }

        $password = (string) (getenv('IMPOR_PASSWORD') ?: '');
        if (! $this->option('simulasi') && mb_strlen($password) < 12) {
            $this->error('Set env IMPOR_PASSWORD (min. 12 karakter) dulu.');

            return self::FAILURE;
        }

        // Validasi referensi sebelum menulis apa pun.
        $nipGuru = array_column($guru, 'nip');
        $namaKelas = array_column($kelas, 'nama_kelas');
        foreach ($kelas as $k) {
            if (! in_array($k['nip_wali'], $nipGuru, true)) {
                $this->error("Wali kelas {$k['nama_kelas']}: NIP {$k['nip_wali']} tidak ada di guru.csv");

                return self::FAILURE;
            }
        }
        foreach ($siswa as $s) {
            if (! in_array($s['kelas'], $namaKelas, true)) {
                $this->error("Siswa {$s['nisn']}: kelas '{$s['kelas']}' tidak ada di kelas.csv");

                return self::FAILURE;
            }
        }

        $this->info(sprintf('Terbaca: %d guru, %d kelas, %d siswa.', count($guru), count($kelas), count($siswa)));
        if ($this->option('simulasi')) {
            $this->info('Simulasi selesai: data valid, tidak ada yang ditulis.');

            return self::SUCCESS;
        }

        $hash = Hash::make($password);
        $punyaNama = Schema::hasColumn('pengguna', 'nama_lengkap');
        $hasil = ['guru' => 0, 'kelas' => 0, 'siswa' => 0, 'anggota' => 0, 'dilewati' => 0];

        DB::transaction(function () use ($guru, $siswa, $kelas, $hash, $punyaNama, &$hasil): void {
            $now = now();

            $buat = function (array $r, string $peran, string $kunci) use ($hash, $punyaNama, $now, &$hasil): void {
                $ada = DB::table('pengguna')->where($kunci, $r[$kunci])
                    ->orWhere('username', $r['username'])
                    ->orWhereRaw('lower(email) = ?', [mb_strtolower($r['email'])])
                    ->exists();
                if ($ada) {
                    $hasil['dilewati']++;

                    return;
                }
                $row = [
                    $kunci => $r[$kunci],
                    'username' => $r['username'],
                    'email' => mb_strtolower($r['email']),
                    'password' => $hash,
                    'peran' => $peran,
                    'nonaktif_pada' => ($r['status'] ?? 'Aktif') === 'Nonaktif' ? $now : null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                if ($punyaNama) {
                    $row['nama_lengkap'] = $r['nama_lengkap'];
                }
                DB::table('pengguna')->insert($row);
                $hasil[$peran === 'guru' ? 'guru' : 'siswa']++;
            };

            foreach ($guru as $r) {
                $buat($r, 'guru', 'nip');
            }

            $idGuru = DB::table('pengguna')->whereIn('nip', array_column($guru, 'nip'))->pluck('id_pengguna', 'nip');
            foreach ($kelas as $k) {
                if (DB::table('kelas')->where('nama_kelas', $k['nama_kelas'])->exists()) {
                    $hasil['dilewati']++;

                    continue;
                }
                DB::table('kelas')->insert([
                    'nama_kelas' => $k['nama_kelas'],
                    'id_wali' => $idGuru[$k['nip_wali']],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
                $hasil['kelas']++;
            }

            foreach ($siswa as $r) {
                $buat($r, 'siswa', 'nisn');
            }

            $idSiswa = DB::table('pengguna')->whereIn('nisn', array_column($siswa, 'nisn'))->pluck('id_pengguna', 'nisn');
            $idKelas = DB::table('kelas')->pluck('id_kelas', 'nama_kelas');
            foreach (array_chunk($siswa, 200) as $paket) {
                $baris = array_map(fn ($s) => [
                    'id_siswa' => $idSiswa[$s['nisn']],
                    'id_kelas' => $idKelas[$s['kelas']],
                    'created_at' => $now,
                    'updated_at' => $now,
                ], $paket);
                $hasil['anggota'] += DB::table('siswa_kelas')->insertOrIgnore($baris);
            }
        });

        $this->info(sprintf(
            'Selesai: %d guru, %d kelas, %d siswa, %d keanggotaan kelas baru; %d dilewati (sudah ada).',
            $hasil['guru'], $hasil['kelas'], $hasil['siswa'], $hasil['anggota'], $hasil['dilewati'],
        ));
        $this->warn('Hapus variabel IMPOR_PASSWORD dari Railway sekarang.');

        return self::SUCCESS;
    }

    /** @return list<array<string,string>>|null */
    private function baca(string $berkas): ?array
    {
        $path = database_path('data/'.$berkas);
        if (! is_file($path)) {
            $this->error("Berkas tidak ditemukan: {$path}");

            return null;
        }
        $f = fopen($path, 'r');
        $head = fgetcsv($f);
        $out = [];
        while (($r = fgetcsv($f)) !== false) {
            if ($r === [null]) {
                continue;
            }
            $out[] = array_combine($head, $r);
        }
        fclose($f);

        return $out;
    }
}
