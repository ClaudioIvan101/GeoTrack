<?php

namespace App\Enums;

enum TipoDispositivo: string
{
    case Collar = 'collar';
    case CelularSimulador = 'celular_simulador';
    case Gateway = 'gateway';
}
