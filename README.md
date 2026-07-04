# Uptime Monitor

A simple uptime monitoring app. Pings URLs every minute and shows if they're up or down.

Built this for an assignment. Wanted to keep it simple and actually working end-to-end.

---

## Quick Start

```bash
docker compose up --build
```

Then open http://localhost:3000

---

## What it does

- **Backend**: FastAPI + SQLite + APScheduler. REST API for CRUD on URLs. Background job pings them every 60s.
- **Frontend**: React + Vite + Tailwind. Lists URLs with status dots, response times, last check timestamp. Auto-refreshes every 10s.
- **Docker**: One `docker compose up` spins everything up.

---

## How I tested it

1. Add `https://example.com` -> wait a minute -> should show green/up with a response time
2. Add `https://this-definitely-does-not-exist-12345.xyz` -> wait a minute -> should show red/down
3. Hit "remove" to delete either one

---

## API

| Method | Path | What it does |
|--------|------|-------------|
| POST | /urls | add a new url |
| GET | /urls | list all monitored urls |
| GET | /urls/{id} | get one url + its history |
| DELETE | /urls/{id} | remove a url |
| GET | /urls/{id}/checks | get recent health checks |
| GET | /health | health check |

---

## Deploying it (rough sketch)

I'd probably throw this on AWS ECS Fargate for a quick MVP. Backend and frontend as separate services. RDS Postgres instead of SQLite. ALB in front. GitHub Actions for CI/CD.

Rough terraform idea:

```hcl
resource "aws_ecs_cluster" "uptime" {
  name = "uptime-monitor"
}

resource "aws_ecs_task_definition" "backend" {
  family                   = "uptime-backend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "256"
  memory                   = "512"
  container_definitions = jsonencode([{
    name  = "backend"
    image = "<ecr>/uptime-backend:latest"
    portMappings = [{ containerPort = 8000 }]
    environment = [
      { name = "DATABASE_URL", value = "postgresql://..." },
      { name = "CHECK_INTERVAL_SECONDS", value = "60" }
    ]
  }])
}

resource "aws_ecs_service" "backend" {
  name            = "uptime-backend"
  cluster         = aws_ecs_cluster.uptime.id
  task_definition = aws_ecs_task_definition.backend.arn
  desired_count   = 1
  launch_type     = "FARGATE"
}
```

---

## How I built this (AI log)

**Tools used:**
-IDE: VS Code (my daily driver)
-Primary LLM: Claude 3.5 Sonnet (web + API)
-Autocomplete: GitHub Copilot for small stuff
**What I asked for:**

1. *"fastapi backend for uptime monitor. sqlite, sqlalchemy, apscheduler to ping urls every 60s. rest endpoints for add/list/delete urls and fetch checks."*

2. *"react vite tailwind dashboard for uptime monitor. list urls with colored status dots, response time, last checked. form to add new urls. delete button. auto refresh every 10s. keep it simple."*

3. *"docker compose for fastapi backend + react frontend served by nginx. dockerfiles for both."*

**What went wrong:**

First version of the pinger used `requests` (sync) inside the APScheduler job. Since APScheduler runs in a thread pool, blocking the thread with sync requests was bad - especially when URLs were slow or unreachable. The whole scheduler would get stuck.

I had to switch it to `httpx.AsyncClient` and wrap the async call inside the sync scheduler callback with `asyncio.get_event_loop().run_until_complete()`. Took a couple tries to get the loop handling right but it works now.

Also, the frontend initially didn't handle the "unknown" state well (before first ping). Added a gray dot for that.

---

## Project structure

```
.
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   ├── monitor.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

---

## Notes

- Check interval is 60s by default, change `CHECK_INTERVAL_SECONDS` env var if you want
- Frontend polls every 10s
- SQLite is fine for MVP but swap to Postgres for anything real
- CORS is wide open for local dev - lock it down in production
