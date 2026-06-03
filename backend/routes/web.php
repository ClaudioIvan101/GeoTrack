<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DatabaseCheckController;

Route::get('/', function () {
    return view('welcome');
});

// Ruta simple para comprobar la conexión a la base de datos
Route::get('/db-check', DatabaseCheckController::class);
