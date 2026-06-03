<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dispositivos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('estancia_id')->constrained('estancias')->cascadeOnUpdate()->restrictOnDelete();
            $table->string('codigo');
            $table->enum('tipo', ['collar', 'celular_simulador', 'gateway']);
            $table->enum('fuente_datos', ['simulada_celular', 'simulada_json', 'simulada_script', 'real_lora']);
            $table->decimal('bateria_pct', 5, 2)->nullable();
            $table->enum('estado', ['activo', 'inactivo', 'mantenimiento'])->default('activo');
            $table->timestamp('ultima_senal_at')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->unique(['estancia_id', 'codigo']);
            $table->index(['estancia_id', 'estado']);
            $table->index('ultima_senal_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dispositivos');
    }
};
