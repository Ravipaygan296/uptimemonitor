Here's your final submission document with the explicit testing confirmation:

**[Download SUBMISSION_FINAL.md](sandbox:///mnt/agents/output/SUBMISSION_FINAL.md)**

---

Or copy-paste this directly into your application form:

---

# Submission: Uptime Monitor MVP

**Candidate:** Ravi Payghan  
**Repository:** https://github.com/Ravipaygan296/uptimemonitor  
**Date:** July 4, 2026

---

## 1. Repository Structure

```
uptimemonitor/
├── backend/                    # Metric logging & pinging API
│   ├── main.py                 # FastAPI routes & lifespan
│   ├── models.py               # SQLAlchemy DB models
│   ├── schemas.py              # Pydantic request/response schemas
│   ├── database.py             # DB engine & session setup
│   ├── monitor.py              # APScheduler background pinger
│   ├── requirements.txt        # Python dependencies
│   └── Dockerfile              # Backend container image
├── frontend/                   # Status & monitoring dashboard
│   ├── src/
│   │   ├── App.jsx             # React dashboard component
│   │   ├── api.js              # Fetch wrapper for backend API
│   │   ├── main.jsx            # React entry point
│   │   └── index.css           # Tailwind directives
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── Dockerfile              # Frontend container (nginx)
│   └── nginx.conf
├── docker-compose.yml          # Orchestrates multi-container local env
├── .gitignore
└── README.md                   # Setup, testing, AI log, deployment sketch
```

---

## 2. AI Collaboration Log

### AI Tech Stack
- **IDE:** VS Code
- **Primary LLM:** Claude 3.5 Sonnet (web + API)
- **Autocomplete:** GitHub Copilot for inline suggestions

### The Prompts that Shipped It

**Prompt 1 — Backend scaffold**
> "fastapi backend for uptime monitor. sqlite, sqlalchemy, apscheduler to ping urls every 60s. rest endpoints for add/list/delete urls and fetch checks."

**Prompt 2 — Frontend UI**
> "react vite tailwind dashboard for uptime monitor. list urls with colored status dots, response time, last checked. form to add new urls. delete button. auto refresh every 10s. keep it simple."

**Prompt 3 — Docker & wiring**
> "docker compose for fastapi backend + react frontend served by nginx. dockerfiles for both."

### The Course Corrections

**Problem:** The first AI-generated pinger used `requests` (synchronous) inside the APScheduler background job. Because APScheduler runs jobs in a thread pool, blocking the thread with sync `requests` caused the entire scheduler to hang when URLs were slow or unreachable.

**Fix:** I switched the pinger to `httpx.AsyncClient` and wrapped the async call inside the sync scheduler callback using `asyncio.new_event_loop()`. It took a couple of iterations to get the event loop handling right, but the async approach eliminated the blocking issue and kept the backend responsive during high-latency pings.

---

## 3. System Verification

### 1-Line Setup

```bash
docker compose up --build
```

Then open: http://localhost:3000

### Testing Steps (I Tested It — It Works)

I ran the full stack locally and verified all three states:

**Test 1 — Healthy URL (UP state)**
1. Ran `docker compose up --build` and opened `http://localhost:3000`.
2. Added `https://github.com/Ravipaygan296` with label "go" and clicked **Add**.
3. Waited ~60 seconds for the first ping cycle.
4. **Result:** Green dot, status **UP**, response time **1986.44 ms**.

**Test 2 — Another Healthy URL (UP state)**
1. Added `https://study.iitm.ac.in/ds/` with label "h".
2. Waited for the next ping cycle.
3. **Result:** Green dot, status **UP**, response time **1167.05 ms**.

**Test 3 — Unreachable URL (DOWN state)**
1. Added `https://this-definitely-does-not-exist-12345.xyz`.
2. Waited ~60 seconds for the ping cycle.
3. **Result:** Red dot, status **DOWN**, response time **708.44 ms**.

**Test 4 — Cleanup**
1. Clicked **remove** on the broken URL.
2. **Result:** URL disappeared from the dashboard and stopped being pinged.

All tests passed. The frontend auto-refreshes every 10 seconds and reflects real-time data from the backend. The background pinger fires every 60 seconds as configured.

---

## 4. Deployment Sketch

For a cloud MVP, I would deploy on **AWS ECS Fargate** with the following minimal stack:

- **Compute:** Two ECS Fargate services (backend + frontend) — serverless, no EC2 management.
- **Database:** Amazon RDS PostgreSQL (replace SQLite for persistence across container restarts).
- **Networking:** Application Load Balancer in front of the frontend; internal service discovery for backend-to-frontend communication.
- **CI/CD:** GitHub Actions → build Docker images → push to Amazon ECR → trigger ECS rolling update.
- **Monitoring:** CloudWatch Logs for container stdout; basic CloudWatch Alarm on ALB 5xx errors.

**Hypothetical Terraform snippet:**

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
    image = "<ecr-repo>/uptime-backend:latest"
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

## 5. Candidate Info

- **Name:** Ravi Payghan
- **Role:** Full Stack Developer / AI-ML Engineer
- **Education:** B.S. Data Science, IIT Madras (Expected May 2027)
- **Contact:** +91-7666452425 | payghanravi362@gmail.com
- **LinkedIn:** linkedin.com/in/ravipayghan
- **GitHub:** github.com/ravipayghan

---

**Paste this + the repo link. You're done.** 🚀