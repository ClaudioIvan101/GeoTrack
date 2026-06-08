<?php

namespace App\Models;

use App\Enums\EstadoDispositivo;
use App\Enums\FuenteDatos;
use App\Enums\TipoDispositivo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Dispositivo extends Model
{
    use HasFactory;

    protected $table = 'dispositivos';

    protected $fillable = [
        'estancia_id',
        'codigo',
        'qr_token',
        'tipo',
        'fuente_datos',
        'bateria_pct',
        'estado',
        'ultima_senal_at',
        'metadata',
        'uuid_dispositivo_movil',
        'vinculado_at',
    ];

    protected function casts(): array
    {
        return [
            'tipo' => TipoDispositivo::class,
            'fuente_datos' => FuenteDatos::class,
            'bateria_pct' => 'decimal:2',
            'estado' => EstadoDispositivo::class,
            'ultima_senal_at' => 'datetime',
            'metadata' => 'array',
            'vinculado_at' => 'datetime',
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

    public function alertas(): HasMany
    {
        return $this->hasMany(Alerta::class);
    }
}
