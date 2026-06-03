<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alertas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('estancia_id')->constrained('estancias')->cascadeOnUpdate()->restrictOnDelete();
            $table->foreignId('animal_id')->nullable()->constrained('animales')->cascadeOnUpdate()->nullOnDelete();
            $table->foreignId('dispositivo_id')->nullable()->constrained('dispositivos')->cascadeOnUpdate()->nullOnDelete();
            $table->foreignId('potrero_id')->nullable()->constrained('potreros')->cascadeOnUpdate()->nullOnDelete();
            $table->enum('tipo', ['salida_geocerca', 'bateria_baja', 'sin_senal', 'sanitaria']);
            $table->enum('severidad', ['info', 'advertencia', 'critica']);
            $table->enum('estado', ['abierta', 'reconocida', 'cerrada'])->default('abierta');
            $table->string('titulo');
            $table->text('mensaje');
            $table->timestamp('fecha_hora_apertura');
            $table->timestamp('fecha_hora_reconocimiento')->nullable();
            $table->timestamp('fecha_hora_cierre')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->index(['estancia_id', 'estado', 'severidad']);
            $table->index(['animal_id', 'estado']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alertas');
    }
};
