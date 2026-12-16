<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use MoonriseHostingCheckIns\CheckInController;

Route::get('/', [CheckInController::class, 'adminIndex'])->name('index');
Route::post('/', [CheckInController::class, 'open'])->name('open');
Route::patch('/{id}/close', [CheckInController::class, 'close'])->whereNumber('id')->name('close');
