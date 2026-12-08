<?php

namespace Tests\Feature\Master;

use App\Models\Kelas;
use App\Models\KelasMapel;
use App\Models\MataPelajaran;
use App\Models\Tugas;
use App\Policies\TugasPolicy;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\MasterApi;
use Tests\Concerns\MembuatDuniaAkses;
use Tests\DatabaseTestCase;

/** Tahap 7B — mapel pada rombel (kelas_mapel). Dunia uji: kelas A (siswa1, mapel A) dan kelas B (siswa2, mapel B). */
class KelasMapelApiTest extends DatabaseTestCase
{
    use MasterApi, MembuatDuniaAkses;

    private function url(Kelas $kelas, ?MataPelajaran $mapel = null): string
    {
        return '/api/v1/kelas/'.$kelas->id_kelas.'/mapel'.($mapel ? '/'.$mapel->id_mapel : '');
    }

    private function terdaftar(Kelas $kelas, MataPelajaran $mapel): bool
    {
        return DB::table('kelas_mapel')->where('id_kelas', $kelas->id_kelas)->where('id_mapel', $mapel->id_mapel)->exists();
    }

    // ---------------------------------------------------------------- tambah

    public function test_admin_menambah_mapel_ke_rombel(): void
    {
        $d = $this->buatDunia();

        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => $d->mapelB->id_mapel])
            ->assertCreated()
            ->assertJsonPath('data.id_mapel', $d->mapelB->id_mapel)
            ->assertJsonPath('data.id_guru', $d->guruB->id_pengguna)
            ->assertJsonPath('data.jumlah_siswa', 1)
            ->assertJsonPath('data.dari_rombel', true)
            ->assertJsonPath('data.dari_jadwal', false);

        $this->assertTrue($this->terdaftar($d->kelasA, $d->mapelB));
    }

    public function test_siswa_rombel_dan_guru_pengampu_otomatis_mengikuti_mapel(): void
    {
        $d = $this->buatDunia();

        // Sebelum: siswa1 (kelas A) tidak melihat mapel B / tugas B; guruB tidak terkait kelas A.
        $this->assertNotContains($d->tugasB->id_tugas, TugasPolicy::scope(Tugas::query(), $d->siswa1)->pluck('id_tugas')->all());
        $this->sebagai($d->siswa1)->getJson('/api/v1/mapel/'.$d->mapelB->id_mapel)->assertForbidden();

        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => $d->mapelB->id_mapel])->assertCreated();

        // Sesudah: siswa1 mengikuti mapel B; siswa2 (kelas B) tidak terpengaruh; guruB kini terkait kelas A.
        $this->assertContains($d->tugasB->id_tugas, TugasPolicy::scope(Tugas::query(), $d->siswa1)->pluck('id_tugas')->all());
        $this->sebagai($d->siswa1)->getJson('/api/v1/mapel/'.$d->mapelB->id_mapel)->assertOk();
        $this->sebagai($d->siswa1)->getJson('/api/v1/mapel')->assertOk()->assertJsonFragment(['id_mapel' => $d->mapelB->id_mapel]);
        $this->sebagai($d->guruB)->getJson('/api/v1/kelas')->assertOk()->assertJsonFragment(['id_kelas' => $d->kelasA->id_kelas]);
        $this->sebagai($d->guruB)->getJson($this->url($d->kelasA))->assertOk();
    }

    public function test_tambah_mapel_ganda_ditolak_409(): void
    {
        $d = $this->buatDunia();
        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => $d->mapelB->id_mapel])->assertCreated();

        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => $d->mapelB->id_mapel])
            ->assertStatus(409)->assertJsonPath('code', 'already_assigned');
        $this->assertSame(1, DB::table('kelas_mapel')->where('id_kelas', $d->kelasA->id_kelas)->count());
    }

    public function test_mapel_atau_kelas_diarsipkan_ditolak_409(): void
    {
        $d = $this->buatDunia();
        $mapelArsip = MataPelajaran::factory()->diarsipkan()->create(['id_guru' => $d->guruC->id_pengguna]);
        $kelasArsip = Kelas::factory()->diarsipkan()->create(['id_wali' => $d->guruC->id_pengguna]);

        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => $mapelArsip->id_mapel])
            ->assertStatus(409)->assertJsonPath('code', 'subject_archived');
        $this->sebagai($d->admin)->postJson($this->url($kelasArsip), ['id_mapel' => $d->mapelA->id_mapel])
            ->assertStatus(409)->assertJsonPath('code', 'class_archived');
        $this->assertSame(0, DB::table('kelas_mapel')->count());
    }

    public function test_validasi_id_mapel(): void
    {
        $d = $this->buatDunia();

        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), [])->assertStatus(422);
        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => 'abc'])->assertStatus(422);
        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => 999999])->assertStatus(422);
    }

    public function test_hanya_admin_yang_boleh_mengelola_mapel_rombel(): void
    {
        $d = $this->buatDunia();

        // guruA = wali kelas A: boleh kelola anggota, tetapi BUKAN mapel (relasi administratif).
        foreach ([$d->guruA, $d->guruB, $d->guruC, $d->siswa1, $d->siswa2] as $pelaku) {
            $this->sebagai($pelaku)->postJson($this->url($d->kelasA), ['id_mapel' => $d->mapelB->id_mapel])->assertForbidden();
            $this->sebagai($pelaku)->deleteJson($this->url($d->kelasA, $d->mapelA))->assertForbidden();
        }

        $this->assertSame(0, DB::table('kelas_mapel')->count());
    }

    public function test_tanpa_login_ditolak_401(): void
    {
        $d = $this->buatDunia();

        $this->postJson($this->url($d->kelasA), ['id_mapel' => $d->mapelB->id_mapel])->assertUnauthorized();
        $this->getJson($this->url($d->kelasA))->assertUnauthorized();
        $this->getJson('/api/v1/kelas-mapel')->assertUnauthorized();
    }

    // ---------------------------------------------------------------- daftar

    public function test_daftar_mapel_kelas_menandai_sumber_rombel_dan_jadwal(): void
    {
        $d = $this->buatDunia();
        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => $d->mapelB->id_mapel])->assertCreated();

        $r = $this->sebagai($d->admin)->getJson($this->url($d->kelasA))->assertOk()->assertJsonCount(2, 'data');
        $baris = collect($r->json('data'))->keyBy('id_mapel');

        // mapel A: hanya lewat jadwal; mapel B: terdaftar di rombel.
        $this->assertTrue($baris[$d->mapelA->id_mapel]['dari_jadwal']);
        $this->assertFalse($baris[$d->mapelA->id_mapel]['dari_rombel']);
        $this->assertTrue($baris[$d->mapelB->id_mapel]['dari_rombel']);
        $this->assertFalse($baris[$d->mapelB->id_mapel]['dari_jadwal']);
        $this->assertSame(1, $baris[$d->mapelB->id_mapel]['jumlah_siswa']);
        $this->assertSame($d->guruB->id_pengguna, $baris[$d->mapelB->id_mapel]['id_guru']);
    }

    public function test_siapa_boleh_melihat_mapel_kelas(): void
    {
        $d = $this->buatDunia();

        foreach ([$d->admin, $d->guruA /* wali */, $d->siswa1 /* anggota */] as $pelaku) {
            $this->sebagai($pelaku)->getJson($this->url($d->kelasA))->assertOk();
        }
        foreach ([$d->guruC, $d->siswa2 /* kelas lain */] as $pelaku) {
            $this->sebagai($pelaku)->getJson($this->url($d->kelasA))->assertForbidden();
        }
    }

    public function test_daftar_datar_kelas_mapel_dibatasi_menurut_peran(): void
    {
        $d = $this->buatDunia();
        KelasMapel::query()->insert([
            ['id_kelas' => $d->kelasA->id_kelas, 'id_mapel' => $d->mapelA->id_mapel, 'created_at' => now(), 'updated_at' => now()],
            ['id_kelas' => $d->kelasB->id_kelas, 'id_mapel' => $d->mapelB->id_mapel, 'created_at' => now(), 'updated_at' => now()],
        ]);

        $this->sebagai($d->admin)->getJson('/api/v1/kelas-mapel')->assertOk()->assertJsonCount(2, 'data');
        // siswa2 hanya melihat pasangan kelas B; guruA hanya pasangan mapel A.
        $this->sebagai($d->siswa2)->getJson('/api/v1/kelas-mapel')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id_kelas', $d->kelasB->id_kelas)->assertJsonPath('data.0.id_mapel', $d->mapelB->id_mapel);
        $this->sebagai($d->guruA)->getJson('/api/v1/kelas-mapel')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id_mapel', $d->mapelA->id_mapel);
        $this->sebagai($d->guruC)->getJson('/api/v1/kelas-mapel')->assertOk()->assertJsonCount(0, 'data');
    }

    // ---------------------------------------------------------------- lepas

    public function test_admin_melepas_mapel_dan_akses_siswa_hilang(): void
    {
        $d = $this->buatDunia();
        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => $d->mapelB->id_mapel])->assertCreated();

        $this->sebagai($d->admin)->deleteJson($this->url($d->kelasA, $d->mapelB))->assertNoContent();

        $this->assertFalse($this->terdaftar($d->kelasA, $d->mapelB));
        $this->assertNotContains($d->tugasB->id_tugas, TugasPolicy::scope(Tugas::query(), $d->siswa1)->pluck('id_tugas')->all());
        $this->sebagai($d->siswa1)->getJson('/api/v1/mapel/'.$d->mapelB->id_mapel)->assertForbidden();
        // Materi/tugas milik mapel tidak ikut terhapus.
        $this->assertDatabaseHas('tugas', ['id_tugas' => $d->tugasB->id_tugas]);
    }

    public function test_melepas_mapel_yang_tidak_terdaftar_404(): void
    {
        $d = $this->buatDunia();

        // mapel A hanya lewat jadwal di kelas A, bukan di kelas_mapel.
        $this->sebagai($d->admin)->deleteJson($this->url($d->kelasA, $d->mapelA))->assertNotFound();
        $this->sebagai($d->admin)->deleteJson($this->url($d->kelasA, $d->mapelB))->assertNotFound();
    }

    public function test_melepas_mapel_yang_masih_punya_jadwal_ditolak_409(): void
    {
        $d = $this->buatDunia();
        // mapel A terdaftar eksplisit DAN punya jadwal di kelas A: akses tetap lewat jadwal, jadi tidak boleh "dilepas".
        $this->sebagai($d->admin)->postJson($this->url($d->kelasA), ['id_mapel' => $d->mapelA->id_mapel])->assertCreated();

        $this->sebagai($d->admin)->deleteJson($this->url($d->kelasA, $d->mapelA))
            ->assertStatus(409)->assertJsonPath('code', 'subject_has_schedule');
        $this->assertTrue($this->terdaftar($d->kelasA, $d->mapelA));
    }

    public function test_melepas_mapel_pada_kelas_diarsipkan_ditolak_409(): void
    {
        $d = $this->buatDunia();
        $arsip = Kelas::factory()->create(['id_wali' => $d->guruC->id_pengguna]);
        $this->sebagai($d->admin)->postJson($this->url($arsip), ['id_mapel' => $d->mapelB->id_mapel])->assertCreated();
        $arsip->forceFill(['diarsipkan_pada' => now()])->save();

        $this->sebagai($d->admin)->deleteJson($this->url($arsip, $d->mapelB))
            ->assertStatus(409)->assertJsonPath('code', 'class_archived');
    }
}
