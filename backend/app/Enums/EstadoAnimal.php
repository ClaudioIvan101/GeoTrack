<?php

namespace App\Enums;

enum EstadoAnimal: string
{
    case Activo = 'activo';
    case Vendido = 'vendido';
    case Muerto = 'muerto';
    case Extraviado = 'extraviado';
}
