<?php

namespace App\Services;

use App\Models\Alerta;
use App\Models\Animal;
use App\Models\Dispositivo;
use App\Models\Potrero;

class AlertService
{
    public function openOrUpdate(
        int $estanciaId,
        string $tipo,
        string $severidad,
        string $titulo,
        string $mensaje,
        ?Animal $animal = null,
        ?Dispositivo $dispositivo = null,
        ?Potrero $potrero = null,
        array $metadata = []
    ): Alerta {
        $alerta = Alerta::query()
            ->where('estancia_id', $estanciaId)
            ->where('tipo', $tipo)
            ->where('estado', 'abierta')
            ->when($animal, fn ($query) => $query->where('animal_id', $animal->id))
            ->when($dispositivo, fn ($query) => $query->where('dispositivo_id', $dispositivo->id))
            ->first();

        if ($alerta) {
            $alerta->update([
                'severidad' => $severidad,
                'titulo' => $titulo,
                'mensaje' => $mensaje,
                'metadata' => array_merge($alerta->metadata ?? [], $metadata),
            ]);

            return $alerta;
        }

        return Alerta::create([
            'estancia_id' => $estanciaId,
            'animal_id' => $animal?->id,
            'dispositivo_id' => $dispositivo?->id,
            'potrero_id' => $potrero?->id,
            'tipo' => $tipo,
            'severidad' => $severidad,
            'estado' => 'abierta',
            'titulo' => $titulo,
            'mensaje' => $mensaje,
            'fecha_hora_apertura' => now(),
            'metadata' => $metadata,
        ]);
    }

    public function closeOpen(string $tipo, ?Animal $animal = null, ?Dispositivo $dispositivo = null): void
    {
        Alerta::query()
            ->where('tipo', $tipo)
            ->where('estado', 'abierta')
            ->when($animal, fn ($query) => $query->where('animal_id', $animal->id))
            ->when($dispositivo, fn ($query) => $query->where('dispositivo_id', $dispositivo->id))
            ->update([
                'estado' => 'cerrada',
                'fecha_hora_cierre' => now(),
                'updated_at' => now(),
            ]);
    }

    public function revisarSenalesPerdidas(int $minutos = 10): int
    {
        $limite = now()->subMinutes($minutos);
        $creadas = 0;

        Dispositivo::query()
            ->with(['asignaciones' => fn ($query) => $query->where('activa', true)->with('animal')])
            ->where('estado', 'activo')
            ->whereNotNull('ultima_senal_at')
            ->where('ultima_senal_at', '<', $limite)
            ->each(function (Dispositivo $dispositivo) use (&$creadas, $minutos): void {
                $animal = $dispositivo->asignaciones->first()?->animal;
                $this->openOrUpdate(
                    $dispositivo->estancia_id,
                    'sin_senal',
                    'advertencia',
                    'Dispositivo sin senal',
                    "El dispositivo {$dispositivo->codigo} lleva mas de {$minutos} minutos sin reportar.",
                    $animal,
                    $dispositivo,
                    null,
                    ['ultima_senal_at' => $dispositivo->ultima_senal_at?->toISOString()]
                );
                $creadas++;
            });

        return $creadas;
    }
}
