<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kelas_mapel', function (Blueprint $table): void {
            $table->foreignId('id_kelas')
                ->constrained('kelas', 'id_kelas')->cascadeOnDelete();
            $table->foreignId('id_mapel')->index()
                ->constrained('mata_pelajaran', 'id_mapel')->cascadeOnDelete();
            $table->timestamps();

            // Primary key komposit sekaligus mencegah pasangan kelas-mapel ganda.
            $table->primary(['id_kelas', 'id_mapel']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kelas_mapel');
    }
};
