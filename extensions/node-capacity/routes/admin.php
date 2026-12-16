<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use MoonriseNodeCapacity\NodeCapacityController;

Route::get('/', NodeCapacityController::class)->name('index');
