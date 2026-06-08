<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiFormatsResponses;
use App\Http\Controllers\Controller;
use App\Models\Animal;
use App\Models\AsignacionAnimalDispositivo;
use App\Models\Dispositivo;
use App\Models\Estancia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AnimalController extends Controller
{
    use ApiFormatsResponses;

    public function index(): array
    {
        $animales = Animal::query()
            ->with(['asignaciones.dispositivo', 'posicionActual.potrero'])
            ->latest()
            ->get()
            ->map(fn (Animal $animal) => $this->animalPayload($animal))
            ->values();

        return ['animales' => $animales];
    }

    public function store(Request $request): array
    {
        $data = $request->validate([
            'nombre' => ['nullable', 'string', 'max:255'],
            'caravana' => ['required', 'string', 'max:255'],
            'categoria' => ['required', Rule::in(['vaca', 'vaquillona', 'ternero', 'toro', 'novillo', 'Vaca', 'Vaquillona', 'Ternero', 'Toro', 'Novillo'])],
            'raza' => ['nullable', 'string', 'max:255'],
            'sexo' => ['nullable', Rule::in(['hembra', 'macho'])],
            'peso_kg' => ['nullable', 'numeric', 'min:0'],
            'dispositivo_id' => ['nullable', 'integer', 'exists:dispositivos,id'],
        ]);

        return DB::transaction(function () use ($data): array {
            $estancia = Estancia::query()->firstOrCreate(
                ['nombre' => 'Estancia La Margarita'],
                ['activo' => true, 'lat_centro' => -34.6037000, 'lng_centro' => -58.3816000]
            );

            $animal = Animal::create([
                'estancia_id' => $estancia->id,
                'caravana' => $data['caravana'],
                'nombre' => $data['nombre'] ?? $data['caravana'],
                'categoria' => strtolower((string) $data['categoria']),
                'raza' => $data['raza'] ?? null,
                'sexo' => $data['sexo'] ?? null,
                'peso_kg' => $data['peso_kg'] ?? null,
                'estado' => 'activo',
            ]);

            if (! empty($data['dispositivo_id'])) {
                $dispositivo = Dispositivo::findOrFail($data['dispositivo_id']);
                AsignacionAnimalDispositivo::query()
                    ->where('dispositivo_id', $dispositivo->id)
                    ->where('activa', true)
                    ->update(['activa' => false, 'fecha_fin' => now()]);

                AsignacionAnimalDispositivo::create([
                    'animal_id' => $animal->id,
                    'dispositivo_id' => $dispositivo->id,
                    'fecha_inicio' => now(),
                    'activa' => true,
                ]);
            }

            return ['animal' => $this->animalPayload($animal->fresh())];
        });
    }

    public function show(Animal $animal): array
    {
        return ['animal' => $this->animalPayload($animal)];
    }

    public function update(Request $request, Animal $animal): array
    {
        $data = $request->validate([
            'nombre' => ['nullable', 'string', 'max:255'],
            'raza' => ['nullable', 'string', 'max:255'],
            'peso_kg' => ['nullable', 'numeric', 'min:0'],
            'estado' => ['nullable', Rule::in(['activo', 'vendido', 'muerto', 'extraviado'])],
        ]);

        $animal->update($data);

        return ['animal' => $this->animalPayload($animal->fresh())];
    }

    public function destroy(Animal $animal): array
    {
        $animal->update(['estado' => 'extraviado']);

        return ['ok' => true];
    }
}
