<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Menambah kolom nama lengkap (NULLABLE) pada pengguna. ERD awal tidak punya nama,
 * sehingga UI memakai username/NISN/NIP. Kolom ini hanya menyimpan data dari impor;
 * API/UI belum membacanya sampai Resource & frontend diperbarui.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('pengguna', 'nama_lengkap')) {
            Schema::table('pengguna', function (Blueprint $table): void {
                $table->string('nama_lengkap', 150)->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('pengguna', 'nama_lengkap')) {
            Schema::table('pengguna', fn (Blueprint $table) => $table->dropColumn('nama_lengkap'));
        }
    }
};
