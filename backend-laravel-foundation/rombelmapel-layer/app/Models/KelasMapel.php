<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * Mapel yang diajarkan pada sebuah kelas/rombel (tabel kelas_mapel, PK komposit id_kelas+id_mapel).
 * Siswa kelas itu otomatis mengikuti mapelnya; guru pengampu = id_guru pada mata_pelajaran.
 * Berdampingan dengan jadwal: relasi kelas-mapel = pasangan di kelas_mapel ATAU di jadwal.
 */
class KelasMapel extends Pivot
{
    protected $table = 'kelas_mapel';

    public $incrementing = false;

    public $timestamps = true;

    protected $fillable = ['id_kelas', 'id_mapel'];
}
