<?php

namespace App\Console\Commands;

use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

/**
 * php artisan simba:isi-demo [--bersihkan]
 *
 * Mengisi data akademik DEMO di atas guru/kelas/siswa hasil simba:impor-sekolah:
 * mata pelajaran (1 per guru), relasi kelas-mapel, jadwal (5 pekan, bebas bentrok), presensi sesi lampau,
 * materi, tugas, pengumpulan, kuis, nilai, dan pengumuman.
 *
 * - Jalankan SESUDAH simba:impor-sekolah. Menolak jalan bila data akademik sudah ada (kecuali --bersihkan).
 * - Satu transaksi: gagal di tengah = tidak ada data setengah jadi.
 * - Hasil acak dibuat deterministik (seed tetap) agar bisa diulang di database bersih dengan hasil sama.
 * - Berkas materi/jawaban hanyalah placeholder kecil; tautan kuis hanyalah contoh (bukan Google Form sungguhan).
 */
class IsiDataDemo extends Command
{
    protected $signature = 'simba:isi-demo {--bersihkan : Hapus dulu SEMUA data akademik (mapel, jadwal, presensi, materi, tugas, kuis, nilai, pengumuman)}';

    protected $description = 'Isi data demo akademik (jadwal, presensi, materi, tugas, kuis, nilai, pengumuman) di atas data impor sekolah.';

    private const TZ = 'Asia/Jakarta';

    /** Jam mulai 8 slot per hari (durasi 50 menit). */
    private const SLOT = ['07:00', '07:50', '08:40', '09:50', '10:40', '11:30', '13:00', '13:50'];

    private CarbonImmutable $sekarang;

    /** @var array<string,int> */
    private array $hitung = [];

    public function handle(): int
    {
        mt_srand(20261203);
        $this->sekarang = CarbonImmutable::now(self::TZ);

        $guruCsv = $this->bacaCsv('guru.csv');
        if ($guruCsv === null) {
            return self::FAILURE;
        }

        // ---- Prasyarat: data impor harus sudah ada ----
        $idGuruByNip = DB::table('pengguna')->where('peran', 'guru')->whereNotNull('nip')->pluck('id_pengguna', 'nip');
        if ($idGuruByNip->isEmpty()) {
            $this->error('Belum ada guru. Jalankan dulu: php artisan simba:impor-sekolah');

            return self::FAILURE;
        }
        $kelas = DB::table('kelas')->whereNull('diarsipkan_pada')->orderBy('id_kelas')->pluck('nama_kelas', 'id_kelas')->all();
        $siswaPerKelas = [];
        foreach (DB::table('siswa_kelas')->get(['id_siswa', 'id_kelas']) as $r) {
            $siswaPerKelas[$r->id_kelas][] = (int) $r->id_siswa;
        }
        if ($kelas === [] || $siswaPerKelas === []) {
            $this->error('Belum ada kelas/keanggotaan siswa. Jalankan dulu: php artisan simba:impor-sekolah');

            return self::FAILURE;
        }

        // ---- Tolak bila data akademik sudah ada ----
        $tabel = ['mata_pelajaran', 'kelas_mapel', 'jadwal', 'presensi', 'materi', 'tugas', 'pengumpulan_tugas', 'kuis', 'nilai', 'pengumuman'];
        $terisi = array_filter($tabel, fn (string $t) => DB::table($t)->exists());
        if ($terisi !== [] && ! $this->option('bersihkan')) {
            $this->error('Data akademik sudah ada di: '.implode(', ', $terisi).'.');
            $this->line('Perintah ini tidak menimpa data. Pakai --bersihkan hanya bila Anda yakin semuanya data demo.');

            return self::FAILURE;
        }
        if ($terisi !== [] && ! $this->confirm('--bersihkan akan MENGHAPUS semua data akademik di atas (pengguna/kelas tetap). Lanjut?', false)) {
            $this->warn('Dibatalkan.');

            return self::FAILURE;
        }

        $admin = DB::table('pengguna')->where('peran', 'admin')->orderBy('id_pengguna')->value('id_pengguna')
            ?? $idGuruByNip->first();

        DB::transaction(function () use ($guruCsv, $idGuruByNip, $kelas, $siswaPerKelas, $admin, $terisi): void {
            if ($terisi !== []) {
                foreach (['nilai', 'pengumpulan_tugas', 'presensi', 'jadwal', 'kelas_mapel', 'materi', 'tugas', 'kuis', 'pengumuman', 'mata_pelajaran'] as $t) {
                    DB::table($t)->delete();
                }
            }

            $mapel = $this->buatMapel($guruCsv, $idGuruByNip);
            $kelasMapel = $this->buatKelasMapel($mapel, array_keys($kelas));
            $siswaPerMapel = $this->siswaPerMapel($mapel, $kelasMapel, $siswaPerKelas);

            $this->buatJadwalDanPresensi($mapel, $kelasMapel, $siswaPerKelas);
            $this->buatMateri($mapel);
            $this->buatTugas($mapel, $siswaPerMapel);
            $this->buatKuis($mapel, $siswaPerMapel);
            $this->buatPengumuman($mapel, (int) $admin);
        });

        $this->info('Selesai. Ringkasan:');
        foreach ($this->hitung as $k => $n) {
            $this->line(sprintf('  %-20s %d', $k, $n));
        }
        $this->warn('Catatan: berkas materi/jawaban = placeholder kecil; tautan kuis = contoh. Jangan dipakai sebagai data sekolah sungguhan.');

        return self::SUCCESS;
    }

    /** 1 mapel per guru (nama dari kolom mata_pelajaran di guru.csv). @return list<array{id:int,nama:string,guru:int}> */
    private function buatMapel(array $guruCsv, $idGuruByNip): array
    {
        $now = $this->sekarang;
        $out = [];
        foreach ($guruCsv as $g) {
            $idGuru = $idGuruByNip[$g['nip']] ?? null;
            if ($idGuru === null) {
                continue;
            }
            $nama = trim($g['mata_pelajaran']) !== '' ? trim($g['mata_pelajaran']) : 'Mata Pelajaran Umum';
            $id = DB::table('mata_pelajaran')->insertGetId(
                $this->norm(['nama_mapel' => $nama, 'id_guru' => $idGuru, 'created_at' => $now, 'updated_at' => $now]),
                'id_mapel',
            );
            $out[] = ['id' => (int) $id, 'nama' => $nama, 'guru' => (int) $idGuru];
        }
        $this->hitung['mata_pelajaran'] = count($out);

        return $out;
    }

    /**
     * Tiap kelas mengikuti SEMUA nama mapel; bila satu nama diampu beberapa guru, gurunya dibagi rata antar kelas.
     *
     * @return array<int,list<int>> id_kelas => [id_mapel...]
     */
    private function buatKelasMapel(array $mapel, array $idKelas): array
    {
        $perNama = [];
        foreach ($mapel as $m) {
            $perNama[$m['nama']][] = $m;
        }
        $now = $this->sekarang;
        $hasil = [];
        $baris = [];
        foreach ($idKelas as $k => $id) {
            foreach ($perNama as $daftar) {
                $pilih = $daftar[$k % count($daftar)];
                $hasil[$id][] = $pilih['id'];
                $baris[] = ['id_kelas' => $id, 'id_mapel' => $pilih['id'], 'created_at' => $now, 'updated_at' => $now];
            }
        }
        $this->masuk('kelas_mapel', $baris);

        return $hasil;
    }

    /** @return array<int,list<int>> id_mapel => daftar id_siswa */
    private function siswaPerMapel(array $mapel, array $kelasMapel, array $siswaPerKelas): array
    {
        $out = [];
        foreach ($mapel as $m) {
            $out[$m['id']] = [];
        }
        foreach ($kelasMapel as $idKelas => $daftarMapel) {
            foreach ($daftarMapel as $idMapel) {
                foreach ($siswaPerKelas[$idKelas] ?? [] as $s) {
                    $out[$idMapel][] = $s;
                }
            }
        }

        return $out;
    }

    private function buatJadwalDanPresensi(array $mapel, array $kelasMapel, array $siswaPerKelas): void
    {
        $guruByMapel = array_column($mapel, 'guru', 'id');
        $now = $this->sekarang;

        // Pola mingguan bebas bentrok: 2 sesi per kelas-mapel, tidak ada kelas/guru ganda di slot yang sama.
        $pakaiKelas = [];
        $pakaiGuru = [];
        $pola = []; // [idKelas, idMapel, hari(0-4), slot(0-7)]
        $kelasKe = 0;
        foreach ($kelasMapel as $idKelas => $daftarMapel) {
            foreach ($daftarMapel as $j => $idMapel) {
                $guru = $guruByMapel[$idMapel];
                $hariPertama = null;
                for ($sesi = 0; $sesi < 2; $sesi++) {
                    $offset = ($kelasKe * 7 + $j * 5 + $sesi * 17) % 40;
                    for ($langkah = 0; $langkah < 40; $langkah++) {
                        $idx = ($offset + $langkah) % 40;
                        $hari = intdiv($idx, 8);
                        $slot = $idx % 8;
                        if ($hari === $hariPertama || isset($pakaiKelas[$idKelas][$hari][$slot]) || isset($pakaiGuru[$guru][$hari][$slot])) {
                            continue;
                        }
                        $pakaiKelas[$idKelas][$hari][$slot] = true;
                        $pakaiGuru[$guru][$hari][$slot] = true;
                        $pola[] = [$idKelas, $idMapel, $hari, $slot];
                        $hariPertama = $hari;
                        break;
                    }
                }
            }
            $kelasKe++;
        }

        // Perluas ke 5 pekan: 2 pekan lalu, pekan ini, 2 pekan depan.
        $senin = $this->sekarang->startOfWeek();
        $lat = $this->koordinat('PRESENSI_LAT', -6.9667);
        $lng = $this->koordinat('PRESENSI_LNG', 110.4167);
        $nJadwal = 0;
        $presensi = [];
        $nPresensi = 0;
        $tulis = function () use (&$presensi, &$nPresensi): void {
            if ($presensi !== []) {
                $this->masuk('presensi', $presensi, false);
                $nPresensi += count($presensi);
                $presensi = [];
            }
        };

        for ($pekan = -2; $pekan <= 2; $pekan++) {
            foreach ($pola as [$idKelas, $idMapel, $hari, $slot]) {
                [$jam, $menit] = array_map('intval', explode(':', self::SLOT[$slot]));
                $mulai = $senin->addWeeks($pekan)->addDays($hari)->setTime($jam, $menit);
                $selesai = $mulai->addMinutes(50);

                $idJadwal = DB::table('jadwal')->insertGetId($this->norm([
                    'id_mapel' => $idMapel,
                    'id_kelas' => $idKelas,
                    'id_guru' => $guruByMapel[$idMapel],
                    'waktu_mulai' => $mulai->toIso8601String(),
                    'waktu_selesai' => $selesai->toIso8601String(),
                    'created_at' => $now,
                    'updated_at' => $now,
                ]), 'id_jadwal');
                $nJadwal++;

                if ($selesai >= $this->sekarang) {
                    continue; // sesi yang belum selesai: belum ada presensi
                }
                foreach ($siswaPerKelas[$idKelas] ?? [] as $idSiswa) {
                    $presensi[] = $this->barisPresensi($idSiswa, $idJadwal, $mulai, $lat, $lng, $now);
                }
                if (count($presensi) >= 1000) {
                    $tulis();
                }
            }
        }
        $tulis();
        $this->hitung['jadwal'] = $nJadwal;
        $this->hitung['presensi'] = $nPresensi;
    }

    private function barisPresensi(int $idSiswa, int $idJadwal, CarbonImmutable $mulai, float $lat, float $lng, CarbonImmutable $now): array
    {
        $r = mt_rand(1, 100);
        $status = match (true) {
            $r <= 84 => 'hadir',
            $r <= 90 => 'terlambat',
            $r <= 94 => 'izin',
            $r <= 97 => 'sakit',
            default => 'alpa',
        };
        $masuk = in_array($status, ['hadir', 'terlambat'], true);
        $checkin = null;
        if ($status === 'hadir') {
            $checkin = $mulai->subMinutes(mt_rand(0, 10));
        } elseif ($status === 'terlambat') {
            $checkin = $mulai->addMinutes(mt_rand(6, 25));
        }

        return [
            'id_siswa' => $idSiswa,
            'id_jadwal' => $idJadwal,
            'waktu_checkin' => $checkin?->toIso8601String(),
            'status_kehadiran' => $status,
            'lokasi_lat' => $masuk ? round($lat + mt_rand(-30, 30) / 100000, 7) : null,
            'lokasi_lng' => $masuk ? round($lng + mt_rand(-30, 30) / 100000, 7) : null,
            'status_validasi_lokasi' => $masuk ? 'valid' : 'belum_divalidasi',
            'created_at' => $now,
            'updated_at' => $now,
        ];
    }

    private function buatMateri(array $mapel): void
    {
        $topik = ['Pengantar dan Konsep Dasar', 'Pendalaman Materi', 'Latihan dan Pembahasan', 'Rangkuman dan Persiapan Ujian'];
        $disk = Storage::disk((string) config('materi.disk', 'local'));
        $now = $this->sekarang;
        $baris = [];
        foreach ($mapel as $m) {
            foreach ($topik as $i => $t) {
                $judul = "{$m['nama']} - Bab ".($i + 1).": {$t}";
                $path = config('materi.direktori', 'materi').'/'.$m['id'].'/'.Str::uuid().'.pdf';
                $this->tulisBerkas($disk, $path, $this->pdf($judul, 'Materi demo LMS Simba'));
                $dibuat = $now->subDays(20 - $i * 4);
                $baris[] = ['judul' => $judul, 'file' => $path, 'id_mapel' => $m['id'], 'created_at' => $dibuat, 'updated_at' => $dibuat];
            }
        }
        $this->masuk('materi', $baris);
    }

    private function buatTugas(array $mapel, array $siswaPerMapel): void
    {
        $disk = Storage::disk((string) config('tugas.disk', 'local'));
        $now = $this->sekarang;
        $umpan = ['Bagus, pertahankan.', 'Sudah baik, perhatikan ketelitian.', 'Perlu latihan tambahan pada langkah akhir.', 'Jawaban lengkap dan rapi.', 'Cukup baik, tingkatkan penjelasan.'];
        $tugasDef = [
            ['Latihan Soal Bab 1', 'Kerjakan seluruh soal latihan Bab 1 dan kumpulkan dalam satu berkas.', -12, 92, true],
            ['Tugas Proyek Bab 2', 'Buat ringkasan dan contoh penerapan materi Bab 2, lalu kumpulkan.', -4, 78, false],
            ['Tugas Mandiri Bab 3', 'Pelajari materi Bab 3 dan kerjakan soal yang diberikan di kelas.', 6, 0, false],
        ];

        $nTugas = $nKumpul = $nNilai = 0;
        foreach ($mapel as $m) {
            $siswa = $siswaPerMapel[$m['id']] ?? [];
            foreach ($tugasDef as [$judul, $instruksi, $hariTenggat, $persenKumpul, $semuaDinilai]) {
                $batas = $now->setTime(23, 59)->addDays($hariTenggat);
                $dibuat = $batas->subDays(7);
                $idTugas = (int) DB::table('tugas')->insertGetId($this->norm([
                    'judul' => "{$judul} - {$m['nama']}",
                    'instruksi' => $instruksi,
                    'batas_waktu' => $batas->toIso8601String(),
                    'lampiran' => null,
                    'id_mapel' => $m['id'],
                    'created_at' => $dibuat,
                    'updated_at' => $dibuat,
                ]), 'id_tugas');
                $nTugas++;

                if ($persenKumpul === 0) {
                    continue; // tugas yang belum jatuh tempo: belum ada pengumpulan
                }
                $berkas = config('tugas.direktori_jawaban', 'tugas/jawaban')."/{$idTugas}/contoh-jawaban.txt";
                $this->tulisBerkas($disk, $berkas, "Contoh jawaban demo untuk tugas {$idTugas}.\n");

                $baris = [];
                $rencanaNilai = [];
                foreach ($siswa as $idSiswa) {
                    if (mt_rand(1, 100) > $persenKumpul) {
                        continue;
                    }
                    $telat = mt_rand(1, 100) <= 6;
                    $kumpul = $telat ? $batas->addHours(mt_rand(1, 20)) : $batas->subHours(mt_rand(1, 96));
                    $dinilai = $semuaDinilai || mt_rand(1, 100) <= 50;
                    $baris[] = [
                        'id_siswa' => $idSiswa,
                        'id_tugas' => $idTugas,
                        'jawaban_file' => $berkas,
                        'status' => $dinilai ? 'dinilai' : ($telat ? 'terlambat' : 'dikumpulkan'),
                        'waktu_kumpul' => $kumpul->toIso8601String(),
                        'created_at' => $kumpul,
                        'updated_at' => $kumpul,
                    ];
                    if ($dinilai) {
                        $rencanaNilai[$idSiswa] = true;
                    }
                }
                $this->masuk('pengumpulan_tugas', $baris, false);
                $nKumpul += count($baris);

                $idPengumpulan = DB::table('pengumpulan_tugas')->where('id_tugas', $idTugas)->pluck('id_pengumpulan', 'id_siswa');
                $nilai = [];
                foreach (array_keys($rencanaNilai) as $idSiswa) {
                    $nilai[] = [
                        'id_siswa' => $idSiswa,
                        'id_pengumpulan' => $idPengumpulan[$idSiswa],
                        'id_kuis' => null,
                        'nilai' => $this->angkaNilai(),
                        'umpan_balik' => $umpan[mt_rand(0, count($umpan) - 1)],
                        'created_at' => $batas->addDay(),
                        'updated_at' => $batas->addDay(),
                    ];
                }
                $this->masuk('nilai', $nilai, false);
                $nNilai += count($nilai);
            }
        }
        $this->hitung['tugas'] = $nTugas;
        $this->hitung['pengumpulan_tugas'] = $nKumpul;
        $this->hitung['nilai (tugas)'] = $nNilai;
    }

    private function buatKuis(array $mapel, array $siswaPerMapel): void
    {
        $now = $this->sekarang;
        $nKuis = $nNilai = 0;
        foreach ($mapel as $m) {
            foreach ([1, 2] as $ke) {
                $idKuis = (int) DB::table('kuis')->insertGetId($this->norm([
                    'judul' => "Kuis {$ke} - {$m['nama']}",
                    'tautan_google_form' => 'https://docs.google.com/forms/d/e/CONTOH-DEMO-'.$m['id'].'-'.$ke.'/viewform',
                    'id_mapel' => $m['id'],
                    'created_at' => $now->subDays($ke === 1 ? 14 : 3),
                    'updated_at' => $now->subDays($ke === 1 ? 14 : 3),
                ]), 'id_kuis');
                $nKuis++;

                if ($ke !== 1) {
                    continue; // kuis terbaru belum dinilai
                }
                $nilai = [];
                foreach ($siswaPerMapel[$m['id']] ?? [] as $idSiswa) {
                    if (mt_rand(1, 100) > 95) {
                        continue;
                    }
                    $nilai[] = [
                        'id_siswa' => $idSiswa,
                        'id_pengumpulan' => null,
                        'id_kuis' => $idKuis,
                        'nilai' => $this->angkaNilai(),
                        'umpan_balik' => null,
                        'created_at' => $now->subDays(13),
                        'updated_at' => $now->subDays(13),
                    ];
                }
                $this->masuk('nilai', $nilai, false);
                $nNilai += count($nilai);
            }
        }
        $this->hitung['kuis'] = $nKuis;
        $this->hitung['nilai (kuis)'] = $nNilai;
    }

    private function buatPengumuman(array $mapel, int $penulisUmum): void
    {
        $now = $this->sekarang;
        $baris = [];
        $umum = [
            ['Selamat Datang di LMS Simba', 'Selamat datang di LMS Simba. Silakan lengkapi profil dan cek jadwal pelajaran Anda.'],
            ['Jadwal Penilaian Akhir Semester', 'Penilaian akhir semester dilaksanakan dua pekan lagi. Pelajari materi dan kerjakan tugas yang tertunda.'],
            ['Tata Tertib Presensi Online', 'Presensi dilakukan saat sesi berlangsung dan dari lokasi sekolah. Keterlambatan lebih dari 5 menit dicatat terlambat.'],
            ['Libur Nasional dan Cuti Bersama', 'Pembelajaran diliburkan pada tanggal merah dan cuti bersama sesuai kalender pendidikan.'],
            ['Pembaruan Aplikasi LMS Simba', 'Tampilan jadwal dan presensi telah diperbarui. Laporkan kendala kepada wali kelas.'],
        ];
        foreach ($umum as $i => [$judul, $isi]) {
            $t = $now->subDays(14 - $i * 3);
            $baris[] = ['judul' => $judul, 'isi' => $isi, 'cakupan' => 'global', 'id_penulis' => $penulisUmum, 'id_mapel' => null, 'created_at' => $t, 'updated_at' => $t];
        }
        foreach ($mapel as $i => $m) {
            foreach ([['Materi Baru', 'Materi terbaru sudah tersedia. Silakan unduh dan pelajari sebelum pertemuan berikutnya.'], ['Pengingat Tugas', 'Jangan lupa mengumpulkan tugas sebelum tenggat. Tugas terlambat dapat ditolak sistem.']] as $j => [$judul, $isi]) {
                $t = $now->subDays(10 - ($i + $j) % 8);
                $baris[] = ['judul' => "{$judul} {$m['nama']}", 'isi' => $isi, 'cakupan' => 'mapel', 'id_penulis' => $m['guru'], 'id_mapel' => $m['id'], 'created_at' => $t, 'updated_at' => $t];
            }
        }
        $this->masuk('pengumuman', $baris);
    }

    // ---------------------------------------------------------------- util

    /** Carbon -> string UTC (kolom created_at/updated_at bertipe timestamp tanpa zona; kolom *Tz sudah ISO-8601). */
    private function norm(array $row): array
    {
        foreach ($row as $k => $v) {
            if ($v instanceof CarbonImmutable) {
                $row[$k] = $v->utc()->format('Y-m-d H:i:s');
            }
        }

        return $row;
    }

    private function angkaNilai(): float
    {
        $n = (mt_rand(55, 100) + mt_rand(65, 100)) / 2 + mt_rand(0, 99) / 100;

        return round(min($n, 100.0), 2);
    }

    /** Insert massal per paket; $hitung=true menambah hitungan ringkasan dengan nama tabel. */
    private function masuk(string $tabel, array $baris, bool $hitung = true): void
    {
        foreach (array_chunk($baris, 800) as $paket) {
            DB::table($tabel)->insert(array_map(fn (array $r) => $this->norm($r), $paket));
        }
        if ($hitung) {
            $this->hitung[$tabel] = ($this->hitung[$tabel] ?? 0) + count($baris);
        }
    }

    private function tulisBerkas($disk, string $path, string $isi): void
    {
        try {
            $disk->put($path, $isi);
        } catch (Throwable $e) {
            $this->warn("Gagal menulis berkas placeholder {$path}: ".$e->getMessage());
        }
    }

    private function koordinat(string $env, float $default): float
    {
        $v = getenv($env);

        return is_string($v) && is_numeric($v) ? (float) $v : $default;
    }

    /** PDF satu halaman minimal yang valid (placeholder). */
    private function pdf(string $judul, string $isi): string
    {
        $esc = fn (string $s): string => str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], Str::ascii($s));
        $stream = 'BT /F1 16 Tf 72 760 Td ('.$esc(mb_substr($judul, 0, 70)).') Tj 0 -28 Td /F1 12 Tf ('.$esc($isi).') Tj ET';
        $obj = [
            '<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
            '<< /Length '.strlen($stream)." >>\nstream\n{$stream}\nendstream",
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
        ];
        $out = "%PDF-1.4\n";
        $offset = [];
        foreach ($obj as $i => $o) {
            $offset[] = strlen($out);
            $out .= ($i + 1)." 0 obj\n{$o}\nendobj\n";
        }
        $xref = strlen($out);
        $out .= "xref\n0 ".(count($obj) + 1)."\n0000000000 65535 f \n";
        foreach ($offset as $o) {
            $out .= sprintf("%010d 00000 n \n", $o);
        }

        return $out."trailer\n<< /Size ".(count($obj) + 1)." /Root 1 0 R >>\nstartxref\n{$xref}\n%%EOF\n";
    }

    /** @return list<array<string,string>>|null */
    private function bacaCsv(string $berkas): ?array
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
            if ($r !== [null]) {
                $out[] = array_combine($head, $r);
            }
        }
        fclose($f);

        return $out;
    }
}
