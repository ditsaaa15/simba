<?php

namespace App\Http\Requests\Api\Master;

use App\Models\Kelas;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * POST /kelas/{kelas}/mapel {id_mapel} — admin saja. Mapel diarsipkan / sudah terdaftar ditolak 409
 * oleh KelasMapelService (bukan 422).
 */
class TambahMapelKelasRequest extends FormRequest
{
    public function authorize(): bool
    {
        $kelas = $this->route('kelas');

        return $kelas instanceof Kelas && ($this->user()?->can('kelolaMapel', $kelas) ?? false);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'id_mapel' => ['required', 'integer', Rule::exists('mata_pelajaran', 'id_mapel')],
        ];
    }
}
