<?php

namespace App\Http\Resources;

use App\Models\KelasMapel;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin KelasMapel */
class KelasMapelResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id_kelas' => (int) $this->id_kelas,
            'id_mapel' => (int) $this->id_mapel,
        ];
    }
}
