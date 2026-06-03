<?php

namespace App\Models;

use App\Enums\CategoriaAnimal;
use App\Enums\EstadoAnimal;
use App\Enums\SexoAnimal;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Animal extends Model
{
    use HasFactory;

    protected $table = 'animales';

    protected $fillable = [
        'estancia_id',
        'caravana',
        'nombre',
        'categoria',
        'raza',
        'sexo',
        'peso_kg',
        'estado',
        'observaciones',
    ];

    protected function casts(): array
    {
        return [
            'categoria' => CategoriaAnimal::class,
            'sexo' => SexoAnimal::class,
            'peso_kg' => 'decimal:2',
            'estado' => EstadoAnimal::class,
        ];
    }

    public function estancia(): BelongsTo
    {
        return $this->belongsTo(Estancia::class);
    }

    public function asignaciones(): HasMany
    {
        return $this->hasMany(AsignacionAnimalDispositivo::class);
    }

    public function puntosTelemetria(): HasMany
    {
        return $this->hasMany(PuntoTelemetria::class);
    }

    public function posicionActual(): HasOne
    {
        return $this->hasOne(PosicionActualAnimal::class);
    }

    public function alertas(): HasMany
    {
        return $this->hasMany(Alerta::class);
    }
}
