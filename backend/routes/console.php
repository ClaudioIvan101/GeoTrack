<?php

use App\Models\Dispositivo;
use App\Services\QrDeviceService;
use App\Services\SimulationService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('demo:qr {codigo}', function (string $codigo): int {
    $dispositivo = Dispositivo::query()->where('codigo', $codigo)->first();

    if (! $dispositivo) {
        $this->error("No existe el dispositivo {$codigo}.");
        return 1;
    }

    $payload = app(QrDeviceService::class)->payload($dispositivo);
    $json = json_encode($payload, JSON_UNESCAPED_SLASHES);
    $encoded = urlencode((string) $json);
    $dir = storage_path('app/public/qrs');

    File::ensureDirectoryExists($dir);
    File::put("{$dir}/{$codigo}.json", json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    File::put("{$dir}/{$codigo}.html", <<<HTML
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>QR {$codigo}</title>
  <style>
    body { font-family: Arial, sans-serif; display: grid; min-height: 100vh; place-items: center; background: #f7f7f3; color: #1b1b18; }
    main { text-align: center; background: white; padding: 32px; border: 1px solid #ddd; border-radius: 12px; }
    img { width: 300px; height: 300px; image-rendering: pixelated; }
    code { display: block; max-width: 360px; white-space: pre-wrap; word-break: break-word; margin-top: 16px; font-size: 12px; }
  </style>
</head>
<body>
  <main>
    <h1>{$codigo}</h1>
    <img alt="QR {$codigo}" src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data={$encoded}">
    <code>{$json}</code>
  </main>
</body>
</html>
HTML);

    $this->info("QR generado: {$dir}/{$codigo}.html");
    $this->line($json);

    return 0;
})->purpose('Genera un QR HTML para un dispositivo demo');

Artisan::command('sim:json {path=storage/app/simulations/demo_geocerca.json}', function (string $path): int {
    $fullPath = str_starts_with($path, base_path()) ? $path : base_path($path);
    $result = app(SimulationService::class)->runJson($fullPath);
    $this->info('Simulacion JSON finalizada');
    $this->line(json_encode($result, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

    return 0;
})->purpose('Reproduce una simulacion desde JSON');

Artisan::command('sim:script {--animales=8} {--intervalo=0} {--modo=mixto} {--pasos=8}', function (): int {
    $result = app(SimulationService::class)->runScript(
        (int) $this->option('animales'),
        (string) $this->option('modo'),
        (int) $this->option('pasos'),
        (int) $this->option('intervalo')
    );

    $this->info('Simulacion por script finalizada');
    $this->line(json_encode($result, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

    return 0;
})->purpose('Genera movimiento simulado para animales demo');
