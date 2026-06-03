<?php

namespace App\Enums;

enum TipoAlerta: string
{
    case SalidaGeocerca = 'salida_geocerca';
    case BateriaBaja = 'bateria_baja';
    case SinSenal = 'sin_senal';
    case Sanitaria = 'sanitaria';
}
