<?php

namespace App\Enums;

enum EstadoAlerta: string
{
    case Abierta = 'abierta';
    case Reconocida = 'reconocida';
    case Cerrada = 'cerrada';
}
