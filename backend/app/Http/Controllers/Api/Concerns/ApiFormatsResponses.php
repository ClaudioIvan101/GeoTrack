<?php

namespace App\Http\Controllers\Api\Concerns;

use App\Models\Alerta;
use App\Models\Animal;
use App\Models\Dispositivo;
use App\Models\Potrero;
use Illuminate\Support\Facades\DB;

trait ApiFormatsResponses
{
    protected function animalPayload(Animal $animal): array
    {
        $animal->loadMissing(['asignaciones.dispositivo', 'posicionActual']);
        $dispositivo = $animal->asignaciones->firstWhere('activa', true)?->dispositivo;

        return [
            'id' => (string) $animal->id,
            'nombre' => $animal->nombre ?? $animal->caravana,
            'caravana' => $animal->caravana,
            'categoria' => ucfirst($animal->categoria->value),
            'raza' => $animal->raza ?? '',
            'lote' => $animal->posicionActual?->potrero?->nombre ?? '',
            'pesoKg' => (float) ($animal->peso_kg ?? 0),
            'bateria' => (int) round((float) ($animal->posicionActual?->bateria_pct ?? $dispositivo?->bateria_pct ?? 100)),
            'sensorLoRaId' => $dispositivo?->codigo,
            'dispositivoId' => $dispositivo?->id,
            'estado' => $animal->estado->value,
        ];
    }

    protected function dispositivoPayload(Dispositivo $dispositivo): array
    {
        return [
            'id' => $dispositivo->id,
            'codigo' => $dispositivo->codigo,
            'qr_token' => $dispositivo->qr_token,
            'tipo' => $dispositivo->tipo->value,
            'fuente_datos' => $dispositivo->fuente_datos->value,
            'bateria_pct' => $dispositivo->bateria_pct ? (float) $dispositivo->bateria_pct : null,
            'estado' => $dispositivo->estado->value,
            'ultima_senal_at' => $dispositivo->ultima_senal_at?->toISOString(),
            'uuid_dispositivo_movil' => $dispositivo->uuid_dispositivo_movil,
        ];
    }

    protected function potreroPayload(Potrero $potrero): array
    {
        $geojson = DB::table('potreros')
            ->where('id', $potrero->id)
            ->selectRaw('ST_AsGeoJSON(geom) as geojson')
            ->value('geojson');

        $vertices = [];
        if ($geojson) {
            $decoded = json_decode($geojson, true);
            foreach (($decoded['coordinates'][0] ?? []) as $coord) {
                $vertices[] = ['lng' => $coord[0], 'lat' => $coord[1]];
            }
        }

        return [
            'id' => (string) $potrero->id,
            'nombre' => $potrero->nombre,
            'descripcion' => $potrero->descripcion,
            'vertices' => $vertices,
            'activo' => $potrero->activo,
        ];
    }

    protected function alertaPayload(Alerta $alerta): array
    {
        return [
            'id' => (string) $alerta->id,
            'tipo' => $alerta->tipo->value,
            'titulo' => $alerta->titulo,
            'mensaje' => $alerta->mensaje,
            'severidad' => $alerta->severidad->value,
            'estado' => $alerta->estado->value,
            'animalId' => $alerta->animal?->caravana,
            'animalCaravana' => $alerta->animal?->caravana,
            'timestamp' => $alerta->fecha_hora_apertura?->diffForHumans() ?? '',
            'leida' => $alerta->estado->value !== 'abierta',
            'metadata' => $alerta->metadata,
        ];
    }
}
