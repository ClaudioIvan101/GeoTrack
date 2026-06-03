<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Estancia extends Model
{
    use HasFactory;

    protected $table = 'estancias';

    protected $fillable = [
        'nombre',
        'descripcion',
        'ubicacion_referencia',
        'lat_centro',
        'lng_centro',
        'activo',
    ];

    protected function casts(): array
    {
        return [
            'lat_centro' => 'decimal:7',
            'lng_centro' => 'decimal:7',
            'activo' => 'boolean',
        ];
    }

    public function usuarios(): BelongsToMany
    {
        return $this->belongsToMany(Usuario::class, 'estancia_usuario', 'estancia_id', 'usuario_id')
            ->withPivot('rol')
            ->withTimestamps();
    }

    public function animales(): HasMany
    {
        return $this->hasMany(Animal::class);
    }

    public function dispositivos(): HasMany
    {
        return $this->hasMany(Dispositivo::class);
    }

    public function potreros(): HasMany
    {
        return $this->hasMany(Potrero::class);
    }

    public function alertas(): HasMany
    {
        return $this->hasMany(Alerta::class);
    }

    public function simulaciones(): HasMany
    {
        return $this->hasMany(Simulacion::class);
    }

    public function puntosTelemetria(): HasMany
    {
        return $this->hasMany(PuntoTelemetria::class);
    }
}
