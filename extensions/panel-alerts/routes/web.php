<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use MoonrisePanelAlerts\PanelAlertController;

Route::get('/active', [PanelAlertController::class, 'active'])->middleware('throttle:extensions.root')->name('active');
