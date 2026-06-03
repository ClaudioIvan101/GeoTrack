<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PosicionActualAnimal extends Model
{
    use HasFactory;

    protected $table = 'posiciones_actuales_animales';

    protected $fillable = [
        'animal_id',
        'punto_telemetria_id',
        'potrero_id',
        'fecha_hora_registro',
        'lat',
        'lng',
        'bateria_pct',
        'esta_dentro_potrero',
    ];

    protected function casts(): array
    {
        return [
            'fecha_hora_registro' => 'datetime',
            'lat' => 'decimal:7',
            'lng' => 'decimal:7',
            'bateria_pct' => 'decimal:2',
            'esta_dentro_potrero' => 'boolean',
        ];
    }

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    public function puntoTelemetria(): BelongsTo
    {
        return $this->belongsTo(PuntoTelemetria::class);
    }

    public function potrero(): BelongsTo
    {
        return $this->belongsTo(Potrero::class);
    }
}
