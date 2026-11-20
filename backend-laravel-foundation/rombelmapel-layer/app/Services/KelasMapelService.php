<?php

namespace App\Services;

use App\Exceptions\KonflikBisnisException;
use App\Models\Jadwal;
use App\Models\Kelas;
use App\Models\KelasMapel;
use App\Models\MataPelajaran;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * Mapel pada rombel (tabel kelas_mapel). Validasi bentuk input ada di Form Request; PK komposit
 * adalah jaring pengaman terakhir terhadap race condition.
 */
class KelasMapelService
{
    /** Menambahkan mapel ke kelas. 409: kelas/mapel diarsipkan (class_archived/subject_archived) atau sudah terdaftar (already_assigned). */
    public function tambah(Kelas $kelas, MataPelajaran $mapel): void
    {
        DB::transaction(function () use ($kelas, $mapel): void {
            $kelas = Kelas::query()->lockForUpdate()->findOrFail($kelas->getKey());
            $mapel = MataPelajaran::query()->lockForUpdate()->findOrFail($mapel->getKey());

            if (! $kelas->aktif()) {
                throw new KonflikBisnisException('Kelas sudah diarsipkan; mapel tidak dapat diubah.', 'class_archived');
            }

            if (! $mapel->aktif()) {
                throw new KonflikBisnisException('Mata pelajaran sudah diarsipkan dan tidak dapat ditambahkan.', 'subject_archived');
            }

            $sekarang = now();

            try {
                KelasMapel::query()->insert([
                    'id_kelas' => $kelas->id_kelas, 'id_mapel' => $mapel->id_mapel,
                    'created_at' => $sekarang, 'updated_at' => $sekarang,
                ]);
            } catch (UniqueConstraintViolationException) {
                throw new KonflikBisnisException('Mapel ini sudah terdaftar pada rombel.', 'already_assigned');
            }
        });
    }

    /**
     * Melepas mapel dari kelas. Aturan:
     *  - kelas diarsipkan: 409 (class_archived);
     *  - mapel tidak terdaftar di kelas_mapel: 404;
     *  - kelas masih punya jadwal untuk mapel itu: 409 (subject_has_schedule), sebab akses siswa tetap berjalan lewat jadwal
     *    sehingga "melepas" akan menyesatkan. Hapus/ubah jadwalnya dulu.
     * Materi, tugas, kuis, dan nilai milik mapel tidak pernah ikut terhapus.
     */
    public function lepas(Kelas $kelas, MataPelajaran $mapel): void
    {
        DB::transaction(function () use ($kelas, $mapel): void {
            $kelas = Kelas::query()->lockForUpdate()->findOrFail($kelas->getKey());

            if (! $kelas->aktif()) {
                throw new KonflikBisnisException('Kelas sudah diarsipkan; mapel tidak dapat diubah.', 'class_archived');
            }

            $baris = KelasMapel::query()->where('id_kelas', $kelas->id_kelas)->where('id_mapel', $mapel->getKey());

            if (! $baris->exists()) {
                throw new NotFoundHttpException('Mapel tidak terdaftar pada rombel ini.');
            }

            if (Jadwal::query()->where('id_kelas', $kelas->id_kelas)->where('id_mapel', $mapel->getKey())->exists()) {
                throw new KonflikBisnisException('Rombel masih punya jadwal untuk mapel ini; hapus jadwalnya terlebih dahulu.', 'subject_has_schedule');
            }

            $baris->delete();
        });
    }
}
