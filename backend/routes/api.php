<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RessourceController;
use Illuminate\Support\Facades\Route;

// Routes publiques
Route::post('/login', [AuthController::class, 'login']);

// Routes protégées par Sanctum
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Ressources (consultation par tous les profils connectés)
    Route::get('/ressources', [RessourceController::class, 'index']);
    Route::get('/ressources/{ressource}', [RessourceController::class, 'show']);

    // Exemple de route réservée à l'administrateur
    Route::get('/admin/check', function () {
        return response()->json(['message' => 'Accès administrateur validé.']);
    })->middleware('role:ADMINISTRATEUR');
});