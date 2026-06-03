<?php

namespace App\Models;

use App\Enums\EstadoAlerta;
use App\Enums\SeveridadAlerta;
use App\Enums\TipoAlerta;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Alerta extends Model
{
    use HasFactory;

    protected $table = 'alertas';

    protected $fillable = [
        'estancia_id',
        'animal_id',
        'dispositivo_id',
        'potrero_id',
        'tipo',
        'severidad',
        'estado',
        'titulo',
        'mensaje',
        'fecha_hora_apertura',
        'fecha_hora_reconocimiento',
        'fecha_hora_cierre',
        'metadata',
    ];

    protected function casts(): array
    {
        return [
            'tipo' => TipoAlerta::class,
            'severidad' => SeveridadAlerta::class,
            'estado' => EstadoAlerta::class,
            'fecha_hora_apertura' => 'datetime',
            'fecha_hora_reconocimiento' => 'datetime',
            'fecha_hora_cierre' => 'datetime',
            'metadata' => 'array',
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

    public function potrero(): BelongsTo
    {
        return $this->belongsTo(Potrero::class);
    }
}
