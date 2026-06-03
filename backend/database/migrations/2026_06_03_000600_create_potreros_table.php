<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('potreros', function (Blueprint $table) {
            $table->id();
            $table->foreignId('estancia_id')->constrained('estancias')->cascadeOnUpdate()->restrictOnDelete();
            $table->string('nombre');
            $table->text('descripcion')->nullable();
            $table->boolean('activo')->default(true);
            $table->timestamps();

            $table->unique(['estancia_id', 'nombre']);
        });

        DB::statement('ALTER TABLE potreros ADD COLUMN geom geometry(POLYGON, 4326)');
        DB::statement('CREATE INDEX potreros_geom_gist_idx ON potreros USING GIST (geom)');
    }

    public function down(): void
    {
        Schema::dropIfExists('potreros');
    }
};
