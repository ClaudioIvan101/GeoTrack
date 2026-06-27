<?php

namespace App\Services;

use App\Models\Dispositivo;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class QrDeviceService
{
    public function ensureToken(Dispositivo $dispositivo): Dispositivo
    {
        if (! $dispositivo->qr_token) {
            $dispositivo->update(['qr_token' => (string) Str::uuid()]);
        }

        return $dispositivo->fresh();
    }

    public function payload(Dispositivo $dispositivo): array
    {
        $dispositivo = $this->ensureToken($dispositivo);

        return [
            'type' => 'geotrack-device',
            'version' => 1,
            'device_code' => $dispositivo->codigo,
            'qr_token' => $dispositivo->qr_token,
        ];
    }

    public function resolve(string $tokenOrPayload): Dispositivo
    {
        $token = $tokenOrPayload;
        $decoded = json_decode($tokenOrPayload, true);

        if (is_array($decoded)) {
            $token = $decoded['qr_token'] ?? $decoded['device_code'] ?? '';
        }

        $dispositivo = Dispositivo::query()
            ->where('qr_token', $token)
            ->orWhere('codigo', $token)
            ->first();

        if (! $dispositivo) {
            throw ValidationException::withMessages([
                'qr_token' => 'QR no reconocido.',
            ]);
        }

        return $dispositivo;
    }

    public function vincularCelular(Dispositivo $dispositivo, string $uuidMovil): Dispositivo
    {
        $dispositivo->update([
            'uuid_dispositivo_movil' => $uuidMovil,
            'vinculado_at' => now(),
        ]);

        return $dispositivo->fresh();
    }
}
