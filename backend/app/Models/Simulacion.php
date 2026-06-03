<?php

namespace App\Models;

use App\Enums\EstadoSimulacion;
use App\Enums\TipoSimulacion;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Simulacion extends Model
{
    use HasFactory;

    protected $table = 'simulaciones';

    protected $fillable = [
        'estancia_id',
        'nombre',
        'tipo',
        'estado',
        'configuracion',
        'fecha_hora_inicio',
        'fecha_hora_fin',
    ];

    protected function casts(): array
    {
        return [
            'tipo' => TipoSimulacion::class,
            'estado' => EstadoSimulacion::class,
            'configuracion' => 'array',
            'fecha_hora_inicio' => 'datetime',
            'fecha_hora_fin' => 'datetime',
        ];
    }

    public function estancia(): BelongsTo
    {
        return $this->belongsTo(Estancia::class);
    }
}
