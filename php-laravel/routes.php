<?php

use App\Http\Controllers\TournamentSuiteWebhookController;
use Illuminate\Support\Facades\Route;

Route::post('/webhooks/ts', [TournamentSuiteWebhookController::class, 'handle']);