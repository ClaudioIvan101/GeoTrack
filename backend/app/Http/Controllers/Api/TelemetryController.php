<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TelemetryIngestionService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TelemetryController extends Controller
{
    public function store(Request $request, TelemetryIngestionService $telemetry): array
    {
        $data = $request->validate([
            'device_code' => ['required', 'string'],
            'source_type' => ['required', Rule::in(['simulada_celular', 'simulada_json', 'simulada_script', 'real_lora'])],
            'lat' => ['required', 'numeric'],
            'lng' => ['required', 'numeric'],
            'battery_pct' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'speed_mps' => ['nullable', 'numeric'],
            'heading_deg' => ['nullable', 'numeric'],
            'recorded_at' => ['nullable', 'date'],
            'payload' => ['nullable', 'array'],
        ]);

        $result = $telemetry->ingest($data);

        return [
            'ok' => true,
            'esta_dentro_potrero' => $result['esta_dentro_potrero'],
            'potrero' => $result['potrero']?->nombre,
        ];
    }
}
