<?php

namespace App\Enums;

enum EstadoDispositivo: string
{
    case Activo = 'activo';
    case Inactivo = 'inactivo';
    case Mantenimiento = 'mantenimiento';
}
