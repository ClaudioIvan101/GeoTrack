<?php

/**
 * Laravel - A PHP Framework For Web Artisans
 *
 * @package  Laravel
 * @author   Taylor Otwell <taylor@laravel.com>
 */

// Decodificamos la URI de la petición actual
$uri = urldecode(
    parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)
);

// Este archivo nos permite emular la funcionalidad "mod_rewrite" de Apache
// desde el servidor web integrado de PHP. Nos proporciona una forma conveniente
// de probar una aplicación Laravel sin tener que instalar un servidor web real.
if ($uri !== '/' && file_exists(__DIR__.'/public'.$uri)) {
    return false;
}

require_once __DIR__.'/public/index.php';
