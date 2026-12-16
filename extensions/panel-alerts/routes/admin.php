<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use MoonrisePanelAlerts\PanelAlertController;

Route::get('/alerts', [PanelAlertController::class, 'index'])->name('index');
Route::post('/alerts', [PanelAlertController::class, 'store'])->name('store');
Route::put('/alerts/{alert}', [PanelAlertController::class, 'update'])->whereNumber('alert')->name('update');
Route::patch('/alerts/{alert}/enabled', [PanelAlertController::class, 'setEnabled'])->whereNumber('alert')->name('enabled');
