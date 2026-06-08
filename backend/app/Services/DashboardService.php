<?php

namespace App\Services;

use App\Models\Alerta;
use App\Models\Animal;
use App\Models\Dispositivo;
use App\Models\Estancia;
use App\Models\Potrero;

class DashboardService
{
    public function stats(): array
    {
        $estancia = Estancia::query()->orderBy('id')->first();

        return [
            'nombreEstancia' => $estancia?->nombre ?? 'Y-Alerta Demo',
            'cabezasEnPredio' => Animal::query()->where('estado', 'activo')->count(),
            'alertasActivas' => Alerta::query()->whereIn('estado', ['abierta', 'reconocida'])->count(),
            'lotes' => Potrero::query()->where('activo', true)->count(),
            'dispositivosActivos' => Dispositivo::query()->where('estado', 'activo')->count(),
            'sinSenal' => Alerta::query()->where('tipo', 'sin_senal')->where('estado', 'abierta')->count(),
        ];
    }
}
