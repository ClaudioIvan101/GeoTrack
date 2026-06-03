<?php

namespace App\Services;

use App\Contracts\DatabaseConnectionTesterInterface;
use Illuminate\Support\Facades\DB;
use Exception;

class DatabaseConnectionTester implements DatabaseConnectionTesterInterface
{
    /**
     * Probamos la conexión real a través de PDO para asegurar que responde la DB
     */
    public function testConnection(): array
    {
        try {
            // Intentamos obtener el objeto PDO directamente, lo que fuerza la conexión
            $pdo = DB::connection()->getPdo();
            $database = DB::connection()->getDatabaseName();

            return [
                'status' => 'success',
                'message' => '¡Conectado exitosamente a la base de datos!',
                'data' => [
                    'driver' => DB::connection()->getDriverName(),
                    'database' => $database,
                ]
            ];
        } catch (Exception $e) {
            return [
                'status' => 'error',
                'message' => 'Fallo al intentar conectar a la base de datos.',
                'error' => $e->getMessage()
            ];
        }
    }
}
