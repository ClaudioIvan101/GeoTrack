<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('puntos_telemetria', function (Blueprint $table) {
            $table->id();
            $table->foreignId('estancia_id')->constrained('estancias')->cascadeOnUpdate()->restrictOnDelete();
            $table->foreignId('animal_id')->constrained('animales')->cascadeOnUpdate()->restrictOnDelete();
            $table->foreignId('dispositivo_id')->constrained('dispositivos')->cascadeOnUpdate()->restrictOnDelete();
            $table->timestamp('fecha_hora_registro');
            $table->decimal('lat', 10, 7);
            $table->decimal('lng', 10, 7);
            $table->decimal('bateria_pct', 5, 2)->nullable();
            $table->decimal('velocidad_mps', 8, 2)->nullable();
            $table->decimal('rumbo_deg', 6, 2)->nullable();
            $table->enum('fuente_datos', ['simulada_celular', 'simulada_json', 'simulada_script', 'real_lora']);
            $table->jsonb('payload')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['animal_id', 'fecha_hora_registro']);
            $table->index(['dispositivo_id', 'fecha_hora_registro']);
            $table->index(['estancia_id', 'fecha_hora_registro']);
        });

        DB::statement('ALTER TABLE puntos_telemetria ADD COLUMN geom geometry(POINT, 4326)');
        DB::statement('CREATE INDEX puntos_telemetria_geom_gist_idx ON puntos_telemetria USING GIST (geom)');
    }

    public function down(): void
    {
        Schema::dropIfExists('puntos_telemetria');
    }
};
