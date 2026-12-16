<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use MoonriseHostingCheckIns\CheckInController;

Route::get('/', [CheckInController::class, 'ownerIndex'])->name('index');
Route::patch('/{id}', [CheckInController::class, 'respond'])->whereNumber('id')->name('respond');
