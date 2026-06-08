<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiFormatsResponses;
use App\Http\Controllers\Controller;
use App\Models\Estancia;
use App\Models\Potrero;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PotreroController extends Controller
{
    use ApiFormatsResponses;

    public function index(): array
    {
        return [
            'potreros' => Potrero::query()
                ->where('activo', true)
                ->get()
                ->map(fn (Potrero $potrero) => $this->potreroPayload($potrero)),
        ];
    }

    public function store(Request $request): array
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'descripcion' => ['nullable', 'string'],
            'vertices' => ['required', 'array', 'min:3'],
            'vertices.*.lat' => ['required', 'numeric'],
            'vertices.*.lng' => ['required', 'numeric'],
        ]);

        $estancia = Estancia::query()->firstOrCreate(
            ['nombre' => 'Estancia La Margarita'],
            ['activo' => true, 'lat_centro' => -34.6037000, 'lng_centro' => -58.3816000]
        );

        $potrero = Potrero::create([
            'estancia_id' => $estancia->id,
            'nombre' => $data['nombre'],
            'descripcion' => $data['descripcion'] ?? null,
            'activo' => true,
        ]);

        $vertices = $data['vertices'];
        $first = $vertices[0];
        $last = $vertices[array_key_last($vertices)];
        if ($first['lat'] !== $last['lat'] || $first['lng'] !== $last['lng']) {
            $vertices[] = $first;
        }

        $pairs = collect($vertices)
            ->map(fn (array $point) => ((float) $point['lng']).' '.((float) $point['lat']))
            ->implode(',');

        DB::table('potreros')
            ->where('id', $potrero->id)
            ->update(['geom' => DB::raw("ST_GeomFromText('POLYGON(({$pairs}))', 4326)")]);

        return ['potrero' => $this->potreroPayload($potrero->fresh())];
    }
}
