# TournamentSuite Webhook — PHP / Laravel

## Setup

1. Copy `WebhookController.php` to `app/Http/Controllers/WebhookController.php` in your Laravel project.
2. Add the route to `routes/api.php` (see `routes.php` in this directory for the snippet).
3. Set the secret in `.env`:

```
TOURNAMENT_SUITE_WEBHOOK_SECRET=xxx
```

4. Exclude the webhook route from CSRF protection by adding it to the `$except` array in `app/Http/Middleware/VerifyCsrfToken.php`:

```php
protected $except = [
    'api/webhooks/ts',
];
```

## Delivery Envelope

Every webhook delivery wraps your event data in a standard envelope:

```json
{
  "event": "tournament.completed",
  "timestamp": "2026-06-22T10:00:00Z",
  "deliveryId": "dlv_...",
  "subscriptionId": "sub_...",
  "aggregateId": "uuid-of-the-resource",
  "aggregateType": "tournament",
  "attemptNumber": 1,
  "data": { ... }
}
```