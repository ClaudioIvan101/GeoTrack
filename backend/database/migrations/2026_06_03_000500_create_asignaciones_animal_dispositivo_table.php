<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asignaciones_animal_dispositivo', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->constrained('animales')->cascadeOnUpdate()->cascadeOnDelete();
            $table->foreignId('dispositivo_id')->constrained('dispositivos')->cascadeOnUpdate()->cascadeOnDelete();
            $table->timestamp('fecha_inicio');
            $table->timestamp('fecha_fin')->nullable();
            $table->boolean('activa')->default(true);
            $table->timestamps();

            $table->index(['animal_id', 'activa']);
            $table->index(['dispositivo_id', 'activa']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('asignaciones_animal_dispositivo');
    }
};
