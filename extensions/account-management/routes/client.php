<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use MoonriseAccountManagement\ProfileController;
use Pterodactyl\Http\Middleware\Api\Admin\RequireSessionAuthentication;

Route::get('/profile', [ProfileController::class, 'show'])->name('profile');
Route::patch('/profile', [ProfileController::class, 'update'])
    ->middleware(RequireSessionAuthentication::class)
    ->name('profile.update');
