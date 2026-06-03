<?php

namespace App\Enums;

enum SeveridadAlerta: string
{
    case Info = 'info';
    case Advertencia = 'advertencia';
    case Critica = 'critica';
}
