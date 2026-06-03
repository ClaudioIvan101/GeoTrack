<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('simulaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('estancia_id')->constrained('estancias')->cascadeOnUpdate()->restrictOnDelete();
            $table->string('nombre');
            $table->enum('tipo', ['celular', 'json', 'script']);
            $table->enum('estado', ['borrador', 'ejecutando', 'pausada', 'finalizada'])->default('borrador');
            $table->jsonb('configuracion')->nullable();
            $table->timestamp('fecha_hora_inicio')->nullable();
            $table->timestamp('fecha_hora_fin')->nullable();
            $table->timestamps();

            $table->index(['estancia_id', 'estado']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('simulaciones');
    }
};
