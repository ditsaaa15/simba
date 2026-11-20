<?php

namespace App\Http\Requests\Api\Master;

use App\Http\Requests\Api\DaftarRequest;
use App\Models\Kelas;

/** GET /kelas/{kelas}/mapel?cari=&status=&urut=&arah= — status = status ARSIP mapel; bawaan: aktif. */
class DaftarMapelKelasRequest extends DaftarRequest
{
    public function authorize(): bool
    {
        $kelas = $this->route('kelas');

        return $kelas instanceof Kelas && ($this->user()?->can('lihatMapel', $kelas) ?? false);
    }

    protected function kolomUrut(): array
    {
        return ['nama_mapel', 'id_mapel'];
    }
}
