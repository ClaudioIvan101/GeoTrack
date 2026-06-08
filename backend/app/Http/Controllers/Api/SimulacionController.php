<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Simulacion;
use App\Services\SimulationService;
use Illuminate\Http\Request;

class SimulacionController extends Controller
{
    public function reproducirJson(Request $request, SimulationService $simulationService): array
    {
        $data = $request->validate([
            'path' => ['nullable', 'string'],
        ]);

        $path = $data['path'] ?? storage_path('app/simulations/demo_geocerca.json');

        return ['resultado' => $simulationService->runJson($path)];
    }

    public function iniciarScript(Request $request, SimulationService $simulationService): array
    {
        $data = $request->validate([
            'animales' => ['nullable', 'integer', 'min:1', 'max:50'],
            'modo' => ['nullable', 'in:normal,escape,bateria,sin-senal,mixto'],
            'pasos' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        return [
            'resultado' => $simulationService->runScript(
                $data['animales'] ?? 8,
                $data['modo'] ?? 'mixto',
                $data['pasos'] ?? 8,
                0
            ),
        ];
    }

    public function detenerScript(): array
    {
        Simulacion::query()
            ->where('tipo', 'script')
            ->where('estado', 'ejecutando')
            ->update(['estado' => 'finalizada', 'fecha_hora_fin' => now(), 'updated_at' => now()]);

        return ['ok' => true];
    }

    public function estado(): array
    {
        return [
            'simulaciones' => Simulacion::query()
                ->latest()
                ->limit(10)
                ->get(),
        ];
    }
}
