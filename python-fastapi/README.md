# TournamentSuite Webhook — Python / FastAPI

## Setup

```bash
pip install -r requirements.txt
```

## Run

```bash
TS_WEBHOOK_SECRET=xxx uvicorn main:app --host 0.0.0.0 --port 8000
```

Point your TournamentSuite webhook URL to `https://<your-host>/webhooks/ts`.