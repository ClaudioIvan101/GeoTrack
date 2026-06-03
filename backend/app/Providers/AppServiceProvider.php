<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Contracts\DatabaseConnectionTesterInterface;
use App\Services\DatabaseConnectionTester;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Registramos nuestros servicios de base de datos
     */
    public function register(): void
    {
        // Vinculamos el contrato a la implementación concreta para mantener SOLID
        $this->app->bind(DatabaseConnectionTesterInterface::class, DatabaseConnectionTester::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
