import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const WEBHOOK_SECRET = process.env.TS_WEBHOOK_SECRET!;

function verifySignature(rawBody: string, timestamp: string, signature: string): boolean {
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

export async function POST(req: NextRequest) {
  const timestamp = req.headers.get('x-ts-timestamp');
  const signature = req.headers.get('x-ts-signature');

  if (!timestamp || !signature) {
    return NextResponse.json({ error: 'Missing headers' }, { status: 400 });
  }

  const age = Math.floor(Date.now() / 1000) - parseInt(timestamp, 10);
  if (age > 300 || age < -30) {
    return NextResponse.json({ error: 'Timestamp out of range' }, { status: 400 });
  }

  const rawBody = await req.text();

  if (!verifySignature(rawBody, timestamp, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(rawBody);

  switch (event.event) {
    case 'tournament.completed':
      await handleTournamentCompleted(event.data);
      break;
    case 'match.completed':
      await handleMatchCompleted(event.data);
      break;
    case 'participant.registered':
      await handleParticipantRegistered(event.data);
      break;
  }

  return new NextResponse(null, { status: 200 });
}

async function handleTournamentCompleted(data: { tournamentId: string; winnerId: string | null }) {
  console.log('Tournament completed:', data.tournamentId, 'Winner:', data.winnerId);
}

async function handleMatchCompleted(data: { matchId: string; winnerId: string | null }) {
  console.log('Match completed:', data.matchId, 'Winner:', data.winnerId);
}

async function handleParticipantRegistered(data: { participantId: string; tournamentId: string }) {
  console.log('New registration:', data.participantId, 'for', data.tournamentId);
}