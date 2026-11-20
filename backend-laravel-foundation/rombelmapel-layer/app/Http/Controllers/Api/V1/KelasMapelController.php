<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Peran;
use App\Http\Controllers\Api\ApiController;
use App\Http\Requests\Api\Master\DaftarKelasMapelRequest;
use App\Http\Requests\Api\Master\DaftarMapelKelasRequest;
use App\Http\Requests\Api\Master\TambahMapelKelasRequest;
use App\Http\Resources\KelasMapelResource;
use App\Http\Resources\MapelKelasResource;
use App\Models\Jadwal;
use App\Models\Kelas;
use App\Models\KelasMapel;
use App\Models\MataPelajaran;
use App\Models\SiswaKelas;
use App\Services\KelasMapelService;
use App\Support\FilterDaftar;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

/** Mapel pada rombel (kelas_mapel). Siswa kelas dan guru pengampu mapel otomatis mengikutinya. */
class KelasMapelController extends ApiController
{
    public function __construct(private readonly KelasMapelService $layanan) {}

    /**
     * GET /kelas-mapel — pasangan (id_kelas, id_mapel) pada kelas_mapel menurut peran:
     * admin = semua, guru = mapel yang diampunya, siswa = kelas yang diikutinya.
     */
    public function daftar(DaftarKelasMapelRequest $request): AnonymousResourceCollection
    {
        $user = $request->user();
        $id = $user->getKey();
        $query = KelasMapel::query();

        match ($user->peran) {
            Peran::Admin => null,
            Peran::Guru => $query->whereIn('id_mapel', MataPelajaran::query()->where('id_guru', $id)->select('id_mapel')),
            Peran::Siswa => $query->whereIn('id_kelas', SiswaKelas::query()->where('id_siswa', $id)->select('id_kelas')),
            default => $query->whereRaw('1 = 0'),
        };

        $query->orderBy('id_kelas')->orderBy('id_mapel');

        return KelasMapelResource::collection($query->paginate($request->perPage()));
    }

    /**
     * GET /kelas/{kelas}/mapel — mapel pada kelas: terdaftar di kelas_mapel ATAU punya jadwal pada kelas itu.
     * dari_rombel=false berarti hanya lewat jadwal (tidak bisa dilepas lewat endpoint ini).
     */
    public function index(DaftarMapelKelasRequest $request, Kelas $kelas): AnonymousResourceCollection
    {
        $query = MataPelajaran::query()->with('guru')->where(fn (Builder $w) => $w
            ->whereIn('id_mapel', KelasMapel::query()->where('id_kelas', $kelas->id_kelas)->select('id_mapel'))
            ->orWhereIn('id_mapel', Jadwal::query()->where('id_kelas', $kelas->id_kelas)->select('id_mapel')));

        FilterDaftar::cari($query, $request->cari(), ['nama_mapel']);
        FilterDaftar::status($query, $request->status(), 'diarsipkan_pada');
        FilterDaftar::urut($query, $request->urut(), $request->arah(), 'id_mapel');

        $halaman = $query->paginate($request->perPage());
        $this->lengkapi($kelas, $halaman->getCollection());

        return MapelKelasResource::collection($halaman);
    }

    /** POST /kelas/{kelas}/mapel {id_mapel} (admin) — 201; 409 class_archived / subject_archived / already_assigned. */
    public function store(TambahMapelKelasRequest $request, Kelas $kelas): JsonResponse
    {
        $mapel = MataPelajaran::query()->with('guru')->findOrFail((int) $request->validated('id_mapel'));

        $this->layanan->tambah($kelas, $mapel);
        $this->lengkapi($kelas, collect([$mapel]));

        return MapelKelasResource::make($mapel)->response()->setStatusCode(201);
    }

    /** DELETE /kelas/{kelas}/mapel/{mapel} (admin) — 204; 404 bila tidak terdaftar; 409 class_archived / subject_has_schedule. */
    public function destroy(Request $request, Kelas $kelas, MataPelajaran $mapel): Response
    {
        Gate::authorize('kelolaMapel', $kelas);

        $this->layanan->lepas($kelas, $mapel);

        return $this->noContent();
    }

    /**
     * Mengisi atribut yang bergantung pada kelas: jumlah_siswa, dari_rombel, dari_jadwal.
     *
     * @param  \Illuminate\Support\Collection<int, MataPelajaran>  $daftarMapel
     */
    private function lengkapi(Kelas $kelas, \Illuminate\Support\Collection $daftarMapel): void
    {
        $jumlah = SiswaKelas::query()->where('id_kelas', $kelas->id_kelas)->count();
        $rombel = KelasMapel::query()->where('id_kelas', $kelas->id_kelas)->pluck('id_mapel')->map(fn ($i) => (int) $i)->all();
        $jadwal = Jadwal::query()->where('id_kelas', $kelas->id_kelas)->distinct()->pluck('id_mapel')->map(fn ($i) => (int) $i)->all();

        $daftarMapel->each(function (MataPelajaran $m) use ($jumlah, $rombel, $jadwal): void {
            $m->setAttribute('jumlah_siswa', $jumlah);
            $m->setAttribute('dari_rombel', in_array((int) $m->id_mapel, $rombel, true));
            $m->setAttribute('dari_jadwal', in_array((int) $m->id_mapel, $jadwal, true));
        });
    }
}
