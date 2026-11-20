<?php

namespace App\Http\Resources;

use App\Models\MataPelajaran;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Mapel pada satu kelas. Atribut jumlah_siswa, dari_rombel, dari_jadwal diisi controller
 * (setAttribute) karena bergantung pada kelas yang sedang dilihat.
 *
 * @mixin MataPelajaran
 */
class MapelKelasResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id_mapel' => $this->id_mapel,
            'nama_mapel' => $this->nama_mapel,
            'id_guru' => $this->id_guru,
            'guru' => new PenggunaPublikResource($this->whenLoaded('guru')),
            'aktif' => $this->aktif(),
            'jumlah_siswa' => (int) $this->getAttribute('jumlah_siswa'),
            // dari_rombel = terdaftar di kelas_mapel (bisa dilepas); dari_jadwal = kelas punya jadwal untuk mapel ini.
            'dari_rombel' => (bool) $this->getAttribute('dari_rombel'),
            'dari_jadwal' => (bool) $this->getAttribute('dari_jadwal'),
        ];
    }
}
