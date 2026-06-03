<?php

namespace App\Enums;

enum EstadoSimulacion: string
{
    case Borrador = 'borrador';
    case Ejecutando = 'ejecutando';
    case Pausada = 'pausada';
    case Finalizada = 'finalizada';
}
