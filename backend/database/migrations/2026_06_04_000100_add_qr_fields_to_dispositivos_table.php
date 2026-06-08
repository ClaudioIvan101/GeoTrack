<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dispositivos', function (Blueprint $table) {
            $table->string('qr_token')->nullable()->unique()->after('codigo');
            $table->string('uuid_dispositivo_movil')->nullable()->after('metadata');
            $table->timestamp('vinculado_at')->nullable()->after('uuid_dispositivo_movil');
        });
    }

    public function down(): void
    {
        Schema::table('dispositivos', function (Blueprint $table) {
            $table->dropColumn(['qr_token', 'uuid_dispositivo_movil', 'vinculado_at']);
        });
    }
};
