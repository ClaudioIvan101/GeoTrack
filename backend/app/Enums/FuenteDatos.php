<?php

namespace App\Enums;

enum FuenteDatos: string
{
    case SimuladaCelular = 'simulada_celular';
    case SimuladaJson = 'simulada_json';
    case SimuladaScript = 'simulada_script';
    case RealLora = 'real_lora';
}
