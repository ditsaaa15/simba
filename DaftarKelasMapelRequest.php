<?php

namespace App\Http\Requests\Api\Master;

use App\Http\Requests\Api\PaginationRequest;

/** GET /kelas-mapel — daftar datar pasangan (id_kelas, id_mapel) pada kelas_mapel; isi dibatasi menurut peran di controller. */
class DaftarKelasMapelRequest extends PaginationRequest {}
