# Tournament Suite Webhook Examples

Copy-paste webhook handlers for every major language and framework.

## How Webhooks Work

1. You subscribe to events via the API or Developer Portal
2. Tournament Suite delivers a `POST` request to your URL on each event
3. You verify the HMAC signature, then handle the event

```
Tournament Suite → POST https://your-server.com/webhooks/ts
                   X-TS-Timestamp: 1719216000
                   X-TS-Signature: sha256=abc123...
                   Content-Type: application/json

                   { "event": "match.completed", "timestamp": "...", "data": { ... } }
```

## Signature Verification

| Header | Value |
|---|---|
| `X-TS-Timestamp` | Unix timestamp of delivery (seconds) |
| `X-TS-Signature` | `sha256=` + HMAC-SHA256 hex of `{timestamp}.{rawBody}` |

**Replay protection:** Reject events where the timestamp is older than 5 minutes.

## Examples

| Directory | Stack |
|---|---|
| [`node-express/`](node-express/) | Node.js + Express |
| [`node-nextjs/`](node-nextjs/) | Next.js 14+ App Router |
| [`python-fastapi/`](python-fastapi/) | Python + FastAPI |
| [`go-stdlib/`](go-stdlib/) | Go standard library |
| [`php-laravel/`](php-laravel/) | PHP + Laravel |

## Sample Payloads

Sample JSON payloads for all 20 event types are in [`payloads/`](payloads/).

## Event Catalog

Full event catalog with payload shapes: [api-docs → WEBHOOK_EVENTS.md](https://github.com/Tournament-Suite/api-docs/blob/main/WEBHOOK_EVENTS.md)

## TypeScript SDK

If you use TypeScript/JavaScript, the official SDK provides typed parsing + verification:

```bash
npm install @tournamentsuite/sdk
```

```ts
import { parseWebhook } from '@tournamentsuite/sdk';

const payload = parseWebhook(rawBody, headers, process.env.TS_WEBHOOK_SECRET!);
```

→ [sdk-js](https://github.com/Tournament-Suite/sdk-js)

## Delivery Envelope

Every webhook delivery wraps your event data in a standard envelope:

```json
{
  "event": "tournament.completed",
  "timestamp": "2026-06-22T10:00:00Z",
  "deliveryId": "uuid",
  "subscriptionId": "uuid",
  "aggregateId": "uuid-of-the-resource",
  "aggregateType": "tournament",
  "attemptNumber": 1,
  "data": { ... }
}
```

### Headers sent with every delivery

| Header | Description |
|--------|-------------|
| `X-TS-Signature` | `sha256=` + HMAC-SHA256 hex of `timestamp.body` |
| `X-TS-Timestamp` | Unix timestamp in seconds |
| `X-TS-Event` | Event type (e.g. `tournament.completed`) |
| `X-TS-Delivery` | Unique delivery ID |

### Retries

Every status from 200 to 299 counts as received. Otherwise the event is sent again, up to 12 attempts within about 14 and a half hours. `deliveryId` stays the same, so store it to skip repeats.

### Anti-cheat events

`anticheat.*` events have other headers, another secret and only `event` and `data` in the body: see [WEBHOOK_EVENTS.md](https://github.com/Tournament-Suite/api-docs/blob/main/WEBHOOK_EVENTS.md#anti-cheat-events). The handlers here check the other events.
