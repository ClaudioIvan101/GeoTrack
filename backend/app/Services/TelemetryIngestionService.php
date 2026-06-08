<?php

namespace App\Services;

use App\Models\AsignacionAnimalDispositivo;
use App\Models\Dispositivo;
use App\Models\PosicionActualAnimal;
use App\Models\PuntoTelemetria;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TelemetryIngestionService
{
    public function __construct(
        private readonly GeofenceService $geofenceService,
        private readonly AlertService $alertService
    ) {
    }

    public function ingest(array $data): array
    {
        return DB::transaction(function () use ($data): array {
            $dispositivo = Dispositivo::query()
                ->where('codigo', $data['device_code'])
                ->first();

            if (! $dispositivo) {
                throw ValidationException::withMessages([
                    'device_code' => 'No existe un dispositivo con ese codigo.',
                ]);
            }

            $asignacion = AsignacionAnimalDispositivo::query()
                ->with('animal')
                ->where('dispositivo_id', $dispositivo->id)
                ->where('activa', true)
                ->latest('fecha_inicio')
                ->first();

            if (! $asignacion?->animal) {
                throw ValidationException::withMessages([
                    'device_code' => 'El dispositivo no esta vinculado a un animal activo.',
                ]);
            }

            $animal = $asignacion->animal;
            $lat = (float) $data['lat'];
            $lng = (float) $data['lng'];
            $recordedAt = $data['recorded_at'] ?? now();

            $punto = PuntoTelemetria::create([
                'estancia_id' => $dispositivo->estancia_id,
                'animal_id' => $animal->id,
                'dispositivo_id' => $dispositivo->id,
                'fecha_hora_registro' => $recordedAt,
                'lat' => $lat,
                'lng' => $lng,
                'bateria_pct' => $data['battery_pct'] ?? null,
                'velocidad_mps' => $data['speed_mps'] ?? null,
                'rumbo_deg' => $data['heading_deg'] ?? null,
                'fuente_datos' => $data['source_type'] ?? $dispositivo->fuente_datos->value,
                'payload' => $data['payload'] ?? null,
            ]);

            DB::table('puntos_telemetria')
                ->where('id', $punto->id)
                ->update(['geom' => DB::raw("ST_SetSRID(ST_MakePoint({$lng}, {$lat}), 4326)")]);

            $potrero = $this->geofenceService->findContainingPotrero($dispositivo->estancia_id, $lat, $lng);

            $posicion = PosicionActualAnimal::updateOrCreate(
                ['animal_id' => $animal->id],
                [
                    'punto_telemetria_id' => $punto->id,
                    'potrero_id' => $potrero?->id,
                    'fecha_hora_registro' => $recordedAt,
                    'lat' => $lat,
                    'lng' => $lng,
                    'bateria_pct' => $data['battery_pct'] ?? null,
                    'esta_dentro_potrero' => (bool) $potrero,
                ]
            );

            DB::table('posiciones_actuales_animales')
                ->where('id', $posicion->id)
                ->update(['geom' => DB::raw("ST_SetSRID(ST_MakePoint({$lng}, {$lat}), 4326)")]);

            $dispositivo->update([
                'bateria_pct' => $data['battery_pct'] ?? $dispositivo->bateria_pct,
                'ultima_senal_at' => now(),
            ]);

            if (! $potrero) {
                $this->alertService->openOrUpdate(
                    $dispositivo->estancia_id,
                    'salida_geocerca',
                    'critica',
                    'Salida de geocerca',
                    "Animal {$animal->caravana} fuera del perimetro registrado.",
                    $animal,
                    $dispositivo,
                    null,
                    ['lat' => $lat, 'lng' => $lng]
                );
            } else {
                $this->alertService->closeOpen('salida_geocerca', $animal, $dispositivo);
            }

            if (($data['battery_pct'] ?? 100) <= 20) {
                $this->alertService->openOrUpdate(
                    $dispositivo->estancia_id,
                    'bateria_baja',
                    'advertencia',
                    'Bateria baja',
                    "Dispositivo {$dispositivo->codigo} con bateria baja.",
                    $animal,
                    $dispositivo,
                    $potrero,
                    ['battery_pct' => $data['battery_pct']]
                );
            } else {
                $this->alertService->closeOpen('bateria_baja', $animal, $dispositivo);
            }

            return [
                'punto' => $punto->fresh(),
                'animal' => $animal,
                'dispositivo' => $dispositivo->fresh(),
                'potrero' => $potrero,
                'esta_dentro_potrero' => (bool) $potrero,
            ];
        });
    }
}
