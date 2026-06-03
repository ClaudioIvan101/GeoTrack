<?php

namespace App\Contracts;

/**
 * Contrato para verificar el estado de la conexión a la base de datos
 */
interface DatabaseConnectionTesterInterface
{
    public function testConnection(): array;
}
