import hashlib
import hmac
import json
import os
import time
from fastapi import FastAPI, Header, HTTPException, Request

app = FastAPI()
WEBHOOK_SECRET = os.environ["TS_WEBHOOK_SECRET"]


def verify_signature(raw_body: bytes, timestamp: str, signature: str) -> bool:
    payload = f"{timestamp}.{raw_body.decode()}"
    expected = "sha256=" + hmac.new(
        WEBHOOK_SECRET.encode(), payload.encode(), hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(signature, expected)


@app.post("/webhooks/ts")
async def handle_webhook(
    request: Request,
    x_ts_timestamp: str = Header(...),
    x_ts_signature: str = Header(...),
):
    raw_body = await request.body()

    # Replay protection
    age = int(time.time()) - int(x_ts_timestamp)
    if age > 300 or age < -30:
        raise HTTPException(status_code=400, detail="Timestamp out of range")

    if not verify_signature(raw_body, x_ts_timestamp, x_ts_signature):
        raise HTTPException(status_code=401, detail="Invalid signature")

    event = json.loads(raw_body)
    event_type = event.get("event")
    data = event.get("data", {})

    handlers = {
        "tournament.completed": handle_tournament_completed,
        "match.completed": handle_match_completed,
        "participant.registered": handle_participant_registered,
        "payout.processed": handle_payout_processed,
    }

    handler = handlers.get(event_type)
    if handler:
        await handler(data)
    else:
        print(f"Unhandled event: {event_type}")

    return {"ok": True}


async def handle_tournament_completed(data: dict):
    print(f"Tournament completed: {data.get('tournamentId')} Winner: {data.get('winnerName')}")


async def handle_match_completed(data: dict):
    print(f"Match completed: {data.get('matchId')} Winner: {data.get('winnerId')}")


async def handle_participant_registered(data: dict):
    print(f"New registration: {data.get('teamName')} for {data.get('tournamentId')}")


async def handle_payout_processed(data: dict):
    print(f"Payout processed: {data.get('participantId')}")