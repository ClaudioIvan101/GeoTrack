<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiFormatsResponses;
use App\Http\Controllers\Controller;
use App\Models\Alerta;
use App\Models\Potrero;
use App\Models\PosicionActualAnimal;

class TrackingController extends Controller
{
    use ApiFormatsResponses;

    public function __invoke(): array
    {
        $potreros = Potrero::query()
            ->where('activo', true)
            ->get()
            ->map(fn (Potrero $potrero) => $this->potreroPayload($potrero))
            ->values();

        $animales = PosicionActualAnimal::query()
            ->with(['animal.asignaciones.dispositivo', 'potrero'])
            ->whereHas('animal', fn ($query) => $query->where('estado', 'activo'))
            ->latest('fecha_hora_registro')
            ->get()
            ->map(function (PosicionActualAnimal $posicion): array {
                $animal = $posicion->animal;
                $dispositivo = $animal?->asignaciones->firstWhere('activa', true)?->dispositivo;
                $bateria = (float) ($posicion->bateria_pct ?? $dispositivo?->bateria_pct ?? 100);
                $sinSenal = $dispositivo?->ultima_senal_at && $dispositivo->ultima_senal_at->lt(now()->subMinutes(10));
                $estado = $sinSenal ? 'sin_senal' : (! $posicion->esta_dentro_potrero ? 'alerta' : 'ok');

                if ($bateria <= 20 && $estado === 'ok') {
                    $estado = 'bateria';
                }

                return [
                    'id' => (string) $animal?->id,
                    'nombre' => $animal?->nombre ?? $animal?->caravana,
                    'caravana' => $animal?->caravana,
                    'coordenadas' => [
                        'latitude' => (float) $posicion->lat,
                        'longitude' => (float) $posicion->lng,
                    ],
                    'estado' => $estado,
                    'bateria' => (int) round($bateria),
                    'potrero' => $posicion->potrero?->nombre,
                    'ultimaLectura' => $posicion->fecha_hora_registro?->toISOString(),
                ];
            })
            ->values();

        $critical = Alerta::query()
            ->where('estado', 'abierta')
            ->whereIn('severidad', ['critica', 'advertencia'])
            ->latest('fecha_hora_apertura')
            ->first();

        return [
            'potreros' => $potreros,
            'animales' => $animales,
            'criticalAlert' => $critical ? [
                'id' => (string) $critical->id,
                'mensaje' => $critical->mensaje,
                'tipo' => $critical->severidad->value === 'critica' ? 'peligro' : 'advertencia',
            ] : null,
        ];
    }
}
