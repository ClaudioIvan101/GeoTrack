<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posiciones_actuales_animales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->constrained('animales')->cascadeOnUpdate()->cascadeOnDelete();
            $table->foreignId('punto_telemetria_id')->constrained('puntos_telemetria')->cascadeOnUpdate()->cascadeOnDelete();
            $table->foreignId('potrero_id')->nullable()->constrained('potreros')->cascadeOnUpdate()->nullOnDelete();
            $table->timestamp('fecha_hora_registro');
            $table->decimal('lat', 10, 7);
            $table->decimal('lng', 10, 7);
            $table->decimal('bateria_pct', 5, 2)->nullable();
            $table->boolean('esta_dentro_potrero');
            $table->timestamps();

            $table->unique('animal_id');
            $table->unique('punto_telemetria_id');
        });

        DB::statement('ALTER TABLE posiciones_actuales_animales ADD COLUMN geom geometry(POINT, 4326)');
        DB::statement('CREATE INDEX posiciones_actuales_animales_geom_gist_idx ON posiciones_actuales_animales USING GIST (geom)');
    }

    public function down(): void
    {
        Schema::dropIfExists('posiciones_actuales_animales');
    }
};
