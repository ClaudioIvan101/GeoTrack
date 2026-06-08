<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiFormatsResponses;
use App\Http\Controllers\Controller;
use App\Models\Dispositivo;
use App\Models\Estancia;
use App\Services\QrDeviceService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class DispositivoController extends Controller
{
    use ApiFormatsResponses;

    public function index(): array
    {
        return [
            'dispositivos' => Dispositivo::query()
                ->latest()
                ->get()
                ->map(fn (Dispositivo $dispositivo) => $this->dispositivoPayload($dispositivo)),
        ];
    }

    public function store(Request $request, QrDeviceService $qrDeviceService): array
    {
        $data = $request->validate([
            'codigo' => ['required', 'string', 'max:255'],
            'tipo' => ['required', Rule::in(['collar', 'celular_simulador', 'gateway'])],
            'fuente_datos' => ['required', Rule::in(['simulada_celular', 'simulada_json', 'simulada_script', 'real_lora'])],
        ]);

        $estancia = Estancia::query()->firstOrCreate(
            ['nombre' => 'Estancia La Margarita'],
            ['activo' => true, 'lat_centro' => -34.6037000, 'lng_centro' => -58.3816000]
        );

        $dispositivo = Dispositivo::firstOrCreate(
            ['estancia_id' => $estancia->id, 'codigo' => $data['codigo']],
            [
                'qr_token' => (string) Str::uuid(),
                'tipo' => $data['tipo'],
                'fuente_datos' => $data['fuente_datos'],
                'estado' => 'activo',
            ]
        );

        return [
            'dispositivo' => $this->dispositivoPayload($qrDeviceService->ensureToken($dispositivo)),
            'qr_payload' => $qrDeviceService->payload($dispositivo),
        ];
    }

    public function resolveQr(string $token, QrDeviceService $qrDeviceService): array
    {
        $dispositivo = $qrDeviceService->resolve(urldecode($token));

        return [
            'dispositivo' => $this->dispositivoPayload($dispositivo),
            'qr_payload' => $qrDeviceService->payload($dispositivo),
        ];
    }

    public function vincularCelular(Request $request, Dispositivo $dispositivo, QrDeviceService $qrDeviceService): array
    {
        $data = $request->validate([
            'uuid_dispositivo_movil' => ['required', 'string', 'max:255'],
        ]);

        return [
            'dispositivo' => $this->dispositivoPayload(
                $qrDeviceService->vincularCelular($dispositivo, $data['uuid_dispositivo_movil'])
            ),
        ];
    }
}
