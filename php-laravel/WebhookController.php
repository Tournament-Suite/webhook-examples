<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

class TournamentSuiteWebhookController extends Controller
{
    private string $secret;

    public function __construct()
    {
        $this->secret = config('services.tournament_suite.webhook_secret');
    }

    public function handle(Request $request): Response
    {
        $timestamp = $request->header('X-TS-Timestamp');
        $signature = $request->header('X-TS-Signature');
        $rawBody = $request->getContent();

        if (!$timestamp || !$signature) {
            return response('Missing headers', 400);
        }

        if ($this->isReplayAttack($timestamp)) {
            return response('Timestamp out of range', 400);
        }

        if (!$this->verifySignature($rawBody, $timestamp, $signature)) {
            return response('Invalid signature', 401);
        }

        $event = json_decode($rawBody, true);
        $eventType = $event['event'] ?? null;
        $data = $event['data'] ?? [];

        match ($eventType) {
            'tournament.completed' => $this->handleTournamentCompleted($data),
            'match.completed'      => $this->handleMatchCompleted($data),
            'match.started'        => $this->handleMatchStarted($data),
            'participant.registered' => $this->handleParticipantRegistered($data),
            'payout.processed'     => $this->handlePayoutProcessed($data),
            default                => Log::info("Unhandled TS webhook event: {$eventType}"),
        };

        return response('OK', 200);
    }

    private function verifySignature(string $rawBody, string $timestamp, string $signature): bool
    {
        $payload = "{$timestamp}.{$rawBody}";
        $expected = 'sha256=' . hash_hmac('sha256', $payload, $this->secret);
        return hash_equals($expected, $signature);
    }

    private function isReplayAttack(string $timestamp): bool
    {
        $age = time() - (int) $timestamp;
        return $age > 300 || $age < -30;
    }

    private function handleTournamentCompleted(array $data): void
    {
        Log::info('Tournament completed', [
            'tournamentId' => $data['tournamentId'] ?? null,
            'winner'       => $data['winnerName'] ?? null,
        ]);
        // e.g. dispatch a job, update your database
    }

    private function handleMatchCompleted(array $data): void
    {
        Log::info('Match completed', ['matchId' => $data['matchId'] ?? null]);
    }

    private function handleMatchStarted(array $data): void
    {
        Log::info('Match started', ['matchId' => $data['matchId'] ?? null]);
    }

    private function handleParticipantRegistered(array $data): void
    {
        Log::info('Participant registered', ['tournamentId' => $data['tournamentId'] ?? null]);
    }

    private function handlePayoutProcessed(array $data): void
    {
        Log::info('Payout processed', ['participantId' => $data['participantId'] ?? null]);
    }
}