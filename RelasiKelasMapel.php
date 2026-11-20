<?php

namespace App\Support;

use App\Models\Jadwal;
use App\Models\KelasMapel;
use Closure;
use Illuminate\Database\Eloquent\Builder;

/**
 * Satu-satunya definisi "kelas mengikuti mapel": ada baris di jadwal ATAU di kelas_mapel.
 * Dipakai semua policy/service agar aturan akses tidak tersebar dan tidak saling berbeda.
 */
final class RelasiKelasMapel
{
    /**
     * Batasi $query ke baris yang kolom mapelnya termasuk mapel pada kelas-kelas tertentu.
     *
     * @param  Builder<*>  $query
     * @param  string  $kolom  kolom id_mapel pada $query
     * @param  Closure(): mixed  $idKelas  fungsi yang menghasilkan SUBQUERY id_kelas baru tiap dipanggil
     * @return Builder<*>
     */
    public static function batasiMapelDiKelas(Builder $query, string $kolom, Closure $idKelas): Builder
    {
        return $query->where(fn (Builder $w) => $w
            ->whereIn($kolom, Jadwal::query()->whereIn('id_kelas', $idKelas())->select('id_mapel'))
            ->orWhereIn($kolom, KelasMapel::query()->whereIn('id_kelas', $idKelas())->select('id_mapel')));
    }

    /**
     * Batasi $query ke baris yang kolom kelasnya termasuk kelas yang mengikuti satu mapel.
     *
     * @param  Builder<*>  $query
     * @param  string  $kolom  kolom id_kelas pada $query
     * @return Builder<*>
     */
    public static function batasiKelasDiMapel(Builder $query, string $kolom, int $idMapel): Builder
    {
        return $query->where(fn (Builder $w) => $w
            ->whereIn($kolom, Jadwal::query()->where('id_mapel', $idMapel)->select('id_kelas'))
            ->orWhereIn($kolom, KelasMapel::query()->where('id_mapel', $idMapel)->select('id_kelas')));
    }
}
