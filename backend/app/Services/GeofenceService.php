<?php

namespace App\Services;

use App\Models\Potrero;
use Illuminate\Support\Facades\DB;

class GeofenceService
{
    public function findContainingPotrero(int $estanciaId, float $lat, float $lng): ?Potrero
    {
        $id = DB::table('potreros')
            ->where('estancia_id', $estanciaId)
            ->where('activo', true)
            ->whereRaw('ST_Contains(geom, ST_SetSRID(ST_MakePoint(?, ?), 4326))', [$lng, $lat])
            ->orderBy('id')
            ->value('id');

        return $id ? Potrero::find($id) : null;
    }
}
