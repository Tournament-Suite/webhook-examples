const express = require('express');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.TS_WEBHOOK_SECRET;

if (!WEBHOOK_SECRET) {
  throw new Error('TS_WEBHOOK_SECRET environment variable is required');
}

// Use raw body for signature verification
app.use('/webhooks/ts', express.raw({ type: 'application/json' }));

function verifySignature(rawBody, timestamp, signature) {
  const payload = `${timestamp}.${rawBody}`;
  const expected = 'sha256=' + crypto
    .createHmac('sha256', WEBHOOK_SECRET)
    .update(payload)
    .digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

function isReplayAttack(timestamp) {
  const age = Math.floor(Date.now() / 1000) - parseInt(timestamp, 10);
  return age > 300 || age < -30;
}

app.post('/webhooks/ts', (req, res) => {
  const timestamp = req.headers['x-ts-timestamp'];
  const signature = req.headers['x-ts-signature'];
  const rawBody = req.body.toString();

  if (!timestamp || !signature) {
    return res.status(400).json({ error: 'Missing signature headers' });
  }

  if (isReplayAttack(timestamp)) {
    return res.status(400).json({ error: 'Timestamp too old or too new' });
  }

  if (!verifySignature(rawBody, timestamp, signature)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const event = JSON.parse(rawBody);

  // Handle events
  switch (event.event) {
    case 'tournament.completed':
      console.log('Tournament completed:', event.data.tournamentId, 'Winner:', event.data.winnerName);
      break;

    case 'match.started':
      console.log('Match started:', event.data.matchId, 'Round:', event.data.round);
      break;

    case 'match.completed':
      console.log('Match completed:', event.data.matchId, 'Winner:', event.data.winnerId);
      break;

    case 'participant.registered':
      console.log('New registration:', event.data.teamName, 'for', event.data.tournamentId);
      break;

    case 'payout.processed':
      console.log('Payout processed for participant:', event.data.participantId);
      break;

    default:
      console.log('Unhandled event:', event.event);
  }

  // Always return 200 quickly — process async if needed
  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log(`Webhook handler listening on port ${PORT}`);
});