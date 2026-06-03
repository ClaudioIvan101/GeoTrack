<?php

namespace App\Enums;

enum RolUsuario: string
{
    case Dueno = 'dueno';
    case Admin = 'admin';
    case Operador = 'operador';
    case Visor = 'visor';
}
