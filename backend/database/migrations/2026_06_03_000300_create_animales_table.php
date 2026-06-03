<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('animales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('estancia_id')->constrained('estancias')->cascadeOnUpdate()->restrictOnDelete();
            $table->string('caravana');
            $table->string('nombre')->nullable();
            $table->enum('categoria', ['vaca', 'vaquillona', 'ternero', 'toro', 'novillo']);
            $table->string('raza')->nullable();
            $table->enum('sexo', ['hembra', 'macho'])->nullable();
            $table->decimal('peso_kg', 8, 2)->nullable();
            $table->enum('estado', ['activo', 'vendido', 'muerto', 'extraviado'])->default('activo');
            $table->text('observaciones')->nullable();
            $table->timestamps();

            $table->unique(['estancia_id', 'caravana']);
            $table->index(['estancia_id', 'estado']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('animales');
    }
};
