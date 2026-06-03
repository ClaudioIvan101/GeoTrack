<?php

namespace App\Http\Controllers;

use App\Contracts\DatabaseConnectionTesterInterface;
use Illuminate\Http\JsonResponse;

class DatabaseCheckController extends Controller
{
    protected DatabaseConnectionTesterInterface $dbTester;

    // Inyectamos la interfaz para cumplir con el principio de Inversión de Dependencias (SOLID)
    public function __construct(DatabaseConnectionTesterInterface $dbTester)
    {
        $this->dbTester = $dbTester;
    }

    /**
     * Endpoint invocado de forma única (Single Responsibility Principle)
     */
    public function __invoke(): JsonResponse
    {
        $response = $this->dbTester->testConnection();
        $code = $response['status'] === 'success' ? 200 : 500;

        return response()->json($response, $code);
    }
}
