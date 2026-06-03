<?php

namespace App\Models;

use App\Enums\FuenteDatos;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class PuntoTelemetria extends Model
{
    use HasFactory;

    protected $table = 'puntos_telemetria';

    public const UPDATED_AT = null;

    protected $fillable = [
        'estancia_id',
        'animal_id',
        'dispositivo_id',
        'fecha_hora_registro',
        'lat',
        'lng',
        'bateria_pct',
        'velocidad_mps',
        'rumbo_deg',
        'fuente_datos',
        'payload',
    ];

    protected function casts(): array
    {
        return [
            'fecha_hora_registro' => 'datetime',
            'lat' => 'decimal:7',
            'lng' => 'decimal:7',
            'bateria_pct' => 'decimal:2',
            'velocidad_mps' => 'decimal:2',
            'rumbo_deg' => 'decimal:2',
            'fuente_datos' => FuenteDatos::class,
            'payload' => 'array',
            'created_at' => 'datetime',
        ];
    }

    public function estancia(): BelongsTo
    {
        return $this->belongsTo(Estancia::class);
    }

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    public function dispositivo(): BelongsTo
    {
        return $this->belongsTo(Dispositivo::class);
    }

    public function posicionActual(): HasOne
    {
        return $this->hasOne(PosicionActualAnimal::class);
    }
}
