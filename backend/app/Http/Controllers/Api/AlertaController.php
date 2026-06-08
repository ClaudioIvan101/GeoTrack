<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiFormatsResponses;
use App\Http\Controllers\Controller;
use App\Models\Alerta;
use Illuminate\Http\Request;

class AlertaController extends Controller
{
    use ApiFormatsResponses;

    public function index(Request $request): array
    {
        $alertas = Alerta::query()
            ->with(['animal', 'dispositivo', 'potrero'])
            ->when(
                $request->query('estado'),
                fn ($query, $estado) => $estado === 'all' ? $query : $query->where('estado', $estado),
                fn ($query) => $query->where('estado', '!=', 'cerrada')
            )
            ->when($request->query('tipo'), fn ($query, $tipo) => $query->where('tipo', $tipo))
            ->latest('fecha_hora_apertura')
            ->get()
            ->map(fn (Alerta $alerta) => $this->alertaPayload($alerta));

        return ['alertas' => $alertas];
    }

    public function reconocer(Alerta $alerta): array
    {
        $alerta->update([
            'estado' => 'reconocida',
            'fecha_hora_reconocimiento' => now(),
        ]);

        return ['alerta' => $this->alertaPayload($alerta->fresh())];
    }

    public function cerrar(Alerta $alerta): array
    {
        $alerta->update([
            'estado' => 'cerrada',
            'fecha_hora_cierre' => now(),
        ]);

        return ['alerta' => $this->alertaPayload($alerta->fresh())];
    }
}
