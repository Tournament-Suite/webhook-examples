# TournamentSuite Webhook — Node.js / Express

## Setup

```bash
npm install
```

## Run

```bash
TS_WEBHOOK_SECRET=xxx node index.js
```

The server listens on port `3000` by default. Point your TournamentSuite webhook URL to `https://<your-host>/webhooks/ts`.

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