# TournamentSuite Webhook — Next.js 14+

## Setup

1. Copy `route.ts` into your Next.js project at `app/api/webhooks/ts/route.ts`.
2. Set the `TS_WEBHOOK_SECRET` environment variable in `.env.local`:

```
TS_WEBHOOK_SECRET=xxx
```

3. Deploy or run `next dev`. TournamentSuite will POST events to `https://<your-host>/api/webhooks/ts`.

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