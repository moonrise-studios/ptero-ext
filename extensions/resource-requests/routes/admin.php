<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use MoonriseResourceRequests\ResourceRequestController;

Route::get('/', [ResourceRequestController::class, 'adminIndex'])->name('index');
Route::patch('/{id}', [ResourceRequestController::class, 'review'])->whereNumber('id')->name('review');
