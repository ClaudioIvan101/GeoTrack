<?php

namespace App\Services;

use App\Models\Animal;
use App\Models\Alerta;
use App\Models\AsignacionAnimalDispositivo;
use App\Models\Dispositivo;
use App\Models\Estancia;
use App\Models\Potrero;
use App\Models\Simulacion;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

class SimulationService
{
    public function __construct(
        private readonly TelemetryIngestionService $telemetry,
        private readonly QrDeviceService $qrDeviceService
    ) {
    }

    public function ensureDemoBase(int $cantidadAnimales = 5): array
    {
        $estancia = Estancia::firstOrCreate(
            ['nombre' => 'Estancia La Margarita'],
            [
                'descripcion' => 'Datos demo para presentacion MVP',
                'ubicacion_referencia' => 'Demo Buenos Aires',
                'lat_centro' => -34.6037000,
                'lng_centro' => -58.3816000,
                'activo' => true,
            ]
        );

        $potrero = Potrero::query()
            ->where('estancia_id', $estancia->id)
            ->where('activo', true)
            ->whereRaw('geom IS NOT NULL')
            ->latest()
            ->first();

        if (! $potrero) {
            $potrero = Potrero::firstOrCreate(
                ['estancia_id' => $estancia->id, 'nombre' => 'Potrero Norte'],
                ['descripcion' => 'Geocerca demo', 'activo' => true]
            );

            DB::table('potreros')
                ->where('id', $potrero->id)
                ->update([
                    'geom' => DB::raw("ST_GeomFromText('POLYGON((-58.386 -34.608,-58.376 -34.608,-58.376 -34.600,-58.386 -34.600,-58.386 -34.608))', 4326)"),
                ]);
        }

        $animales = [];
        for ($i = 1; $i <= $cantidadAnimales; $i++) {
            $numero = str_pad((string) $i, 3, '0', STR_PAD_LEFT);
            $animal = Animal::firstOrCreate(
                ['estancia_id' => $estancia->id, 'caravana' => "AR-DEMO-{$numero}"],
                [
                    'nombre' => "Animal Demo {$numero}",
                    'categoria' => $i % 3 === 0 ? 'novillo' : 'vaca',
                    'raza' => $i % 2 === 0 ? 'Hereford' : 'Angus',
                    'sexo' => $i % 3 === 0 ? 'macho' : 'hembra',
                    'peso_kg' => 320 + ($i * 12),
                    'estado' => 'activo',
                ]
            );

            $dispositivo = Dispositivo::firstOrCreate(
                ['estancia_id' => $estancia->id, 'codigo' => "SIM-COLLAR-{$numero}"],
                [
                    'qr_token' => (string) Str::uuid(),
                    'tipo' => 'collar',
                    'fuente_datos' => 'simulada_script',
                    'bateria_pct' => 95,
                    'estado' => 'activo',
                    'metadata' => ['demo' => true],
                ]
            );

            $this->qrDeviceService->ensureToken($dispositivo);

            AsignacionAnimalDispositivo::query()
                ->where('dispositivo_id', $dispositivo->id)
                ->where('animal_id', '!=', $animal->id)
                ->where('activa', true)
                ->update(['activa' => false, 'fecha_fin' => now()]);

            AsignacionAnimalDispositivo::updateOrCreate(
                ['animal_id' => $animal->id, 'dispositivo_id' => $dispositivo->id, 'activa' => true],
                ['fecha_inicio' => now()]
            );

            $animales[] = [$animal, $dispositivo];
        }

        Animal::query()
            ->where('estancia_id', $estancia->id)
            ->where('caravana', 'like', 'AR-DEMO-%')
            ->whereNotIn('id', collect($animales)->map(fn (array $pair) => $pair[0]->id))
            ->update(['estado' => 'extraviado']);

        return compact('estancia', 'potrero', 'animales');
    }

    public function runScript(int $cantidadAnimales = 5, string $modo = 'mixto', int $pasos = 8, int $intervaloSegundos = 0): array
    {
        $base = $this->ensureDemoBase($cantidadAnimales);
        $eventos = 0;
        $area = $this->simulationArea($base['potrero']);

        $this->closePreviousDemoAlerts();

        Simulacion::create([
            'estancia_id' => $base['estancia']->id,
            'nombre' => "Script {$modo}",
            'tipo' => 'script',
            'estado' => 'ejecutando',
            'configuracion' => compact('cantidadAnimales', 'modo', 'pasos', 'intervaloSegundos'),
            'fecha_hora_inicio' => now(),
        ]);

        for ($paso = 0; $paso < $pasos; $paso++) {
            foreach ($base['animales'] as $index => [$animal, $dispositivo]) {
                $point = $this->pointInside($area, $index, $paso);
                $lat = $point['lat'];
                $lng = $point['lng'];
                $battery = 92 - $paso;

                if (in_array($modo, ['escape', 'mixto'], true) && $index === 0 && $paso >= max(2, (int) floor($pasos / 2))) {
                    $point = $this->pointEscaping($area, $paso, $pasos);
                    $lat = $point['lat'];
                    $lng = $point['lng'];
                }

                if (in_array($modo, ['bateria', 'mixto'], true) && $index === 1) {
                    $battery = max(8, 30 - ($paso * 4));
                }

                if (in_array($modo, ['sin-senal', 'mixto'], true) && $index === 2 && $paso > 2) {
                    $dispositivo->update(['ultima_senal_at' => now()->subMinutes(20)]);
                    continue;
                }

                $this->telemetry->ingest([
                    'device_code' => $dispositivo->codigo,
                    'source_type' => 'simulada_script',
                    'lat' => $lat,
                    'lng' => $lng,
                    'battery_pct' => $battery,
                    'recorded_at' => now(),
                    'payload' => ['modo' => $modo, 'paso' => $paso],
                ]);
                $eventos++;
            }

            if ($intervaloSegundos > 0 && $paso < $pasos - 1) {
                sleep($intervaloSegundos);
            }
        }

        app(AlertService::class)->revisarSenalesPerdidas(10);

        Simulacion::query()
            ->where('estancia_id', $base['estancia']->id)
            ->where('tipo', 'script')
            ->where('estado', 'ejecutando')
            ->latest()
            ->first()
            ?->update(['estado' => 'finalizada', 'fecha_hora_fin' => now()]);

        return [
            'eventos' => $eventos,
            'modo' => $modo,
            'animales' => $cantidadAnimales,
            'potrero' => $base['potrero']->nombre,
        ];
    }

    public function runJson(string $path): array
    {
        if (! is_file($path)) {
            throw new InvalidArgumentException("No existe el archivo de simulacion: {$path}");
        }

        $data = json_decode((string) file_get_contents($path), true);
        if (! is_array($data) || ! isset($data['rutas'])) {
            throw new InvalidArgumentException('JSON de simulacion invalido.');
        }

        $base = $this->ensureDemoBase(max(1, count($data['rutas'])));
        $eventos = 0;

        foreach ($data['rutas'] as $ruta) {
            $deviceCode = $ruta['device_code'] ?? null;
            if (! $deviceCode) {
                continue;
            }

            foreach ($ruta['points'] ?? [] as $point) {
                $this->telemetry->ingest([
                    'device_code' => $deviceCode,
                    'source_type' => 'simulada_json',
                    'lat' => $point['lat'],
                    'lng' => $point['lng'],
                    'battery_pct' => $point['battery_pct'] ?? 90,
                    'recorded_at' => now(),
                    'payload' => ['simulation' => $data['nombre'] ?? basename($path)],
                ]);
                $eventos++;

                $intervaloMs = (int) ($data['intervalo_ms'] ?? 0);
                if ($intervaloMs > 0) {
                    usleep($intervaloMs * 1000);
                }
            }
        }

        return ['eventos' => $eventos, 'archivo' => $path];
    }

    private function simulationArea(Potrero $potrero): array
    {
        $area = DB::table('potreros')
            ->where('id', $potrero->id)
            ->selectRaw('
                ST_X(ST_Centroid(geom)) as center_lng,
                ST_Y(ST_Centroid(geom)) as center_lat,
                ST_XMin(Box3D(geom)) as min_lng,
                ST_XMax(Box3D(geom)) as max_lng,
                ST_YMin(Box3D(geom)) as min_lat,
                ST_YMax(Box3D(geom)) as max_lat
            ')
            ->first();

        $width = max(0.0001, (float) $area->max_lng - (float) $area->min_lng);
        $height = max(0.0001, (float) $area->max_lat - (float) $area->min_lat);

        return [
            'center_lng' => (float) $area->center_lng,
            'center_lat' => (float) $area->center_lat,
            'min_lng' => (float) $area->min_lng,
            'max_lng' => (float) $area->max_lng,
            'min_lat' => (float) $area->min_lat,
            'max_lat' => (float) $area->max_lat,
            'safe_lng_step' => $width * 0.06,
            'safe_lat_step' => $height * 0.06,
            'escape_lng_step' => $width * 0.12,
            'escape_lat_step' => $height * 0.12,
        ];
    }

    private function closePreviousDemoAlerts(): void
    {
        Alerta::query()
            ->whereIn('estado', ['abierta', 'reconocida'])
            ->where(function ($query): void {
                $query
                    ->whereHas('animal', fn ($animalQuery) => $animalQuery->where('caravana', 'like', 'AR-DEMO-%'))
                    ->orWhereHas('dispositivo', fn ($deviceQuery) => $deviceQuery->where('codigo', 'like', 'SIM-COLLAR-%'));
            })
            ->update([
                'estado' => 'cerrada',
                'fecha_hora_cierre' => now(),
                'updated_at' => now(),
            ]);
    }

    private function pointInside(array $area, int $index, int $paso): array
    {
        $pattern = (($index * 2) + $paso) % 5 - 2;
        $secondary = (($index + $paso * 2) % 5) - 2;

        return [
            'lat' => $area['center_lat'] + ($secondary * $area['safe_lat_step']),
            'lng' => $area['center_lng'] + ($pattern * $area['safe_lng_step']),
        ];
    }

    private function pointEscaping(array $area, int $paso, int $pasos): array
    {
        $escapeStart = max(2, (int) floor($pasos / 2));
        $distance = max(1, $paso - $escapeStart + 1);

        return [
            'lat' => $area['min_lat'] - ($distance * $area['escape_lat_step']),
            'lng' => $area['min_lng'] - ($distance * $area['escape_lng_step']),
        ];
    }
}
