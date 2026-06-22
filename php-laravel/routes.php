<?php

use App\Http\Controllers\TournamentSuiteWebhookController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| TournamentSuite Webhook Route
|--------------------------------------------------------------------------
| Add this snippet to your routes/api.php file.
*/

Route::post('/webhooks/ts', [TournamentSuiteWebhookController::class, 'handle']);