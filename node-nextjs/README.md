# TournamentSuite Webhook — Next.js 14+

## Setup

1. Copy `route.ts` into your Next.js project at `app/api/webhooks/ts/route.ts`.
2. Set the `TS_WEBHOOK_SECRET` environment variable in `.env.local`:

```
TS_WEBHOOK_SECRET=xxx
```

3. Deploy or run `next dev`. TournamentSuite will POST events to `https://<your-host>/api/webhooks/ts`.