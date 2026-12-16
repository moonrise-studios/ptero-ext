<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use MoonriseResourceRequests\ResourceRequestController;

Route::get('/', [ResourceRequestController::class, 'ownerIndex'])->name('index');
Route::post('/', [ResourceRequestController::class, 'submit'])->name('submit');
