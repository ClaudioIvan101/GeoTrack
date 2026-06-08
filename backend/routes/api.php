<?php

use App\Http\Controllers\Api\AlertaController;
use App\Http\Controllers\Api\AnimalController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DispositivoController;
use App\Http\Controllers\Api\PotreroController;
use App\Http\Controllers\Api\SimulacionController;
use App\Http\Controllers\Api\TelemetryController;
use App\Http\Controllers\Api\TrackingController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', fn () => ['ok' => true, 'servicio' => 'y-alerta-api']);
    Route::get('/dashboard', DashboardController::class);

    Route::apiResource('animales', AnimalController::class);

    Route::get('/dispositivos', [DispositivoController::class, 'index']);
    Route::post('/dispositivos', [DispositivoController::class, 'store']);
    Route::get('/dispositivos/qr/{token}', [DispositivoController::class, 'resolveQr']);
    Route::post('/dispositivos/{dispositivo}/vincular-celular', [DispositivoController::class, 'vincularCelular']);

    Route::get('/potreros', [PotreroController::class, 'index']);
    Route::post('/potreros', [PotreroController::class, 'store']);
    Route::get('/tracking', TrackingController::class);
    Route::post('/telemetria', [TelemetryController::class, 'store']);

    Route::get('/alertas', [AlertaController::class, 'index']);
    Route::patch('/alertas/{alerta}/reconocer', [AlertaController::class, 'reconocer']);
    Route::patch('/alertas/{alerta}/cerrar', [AlertaController::class, 'cerrar']);

    Route::post('/simulaciones/json/reproducir', [SimulacionController::class, 'reproducirJson']);
    Route::post('/simulaciones/script/iniciar', [SimulacionController::class, 'iniciarScript']);
    Route::post('/simulaciones/script/detener', [SimulacionController::class, 'detenerScript']);
    Route::get('/simulaciones/estado', [SimulacionController::class, 'estado']);
});
