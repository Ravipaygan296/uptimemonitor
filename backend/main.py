from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from contextlib import asynccontextmanager
import os

from database import engine, Base, get_db
from models import MonitoredURL, HealthCheck
from schemas import URLCreate, URLResponse, HealthCheckResponse, URLWithChecks
from monitor import start_scheduler, shutdown_scheduler

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    interval = int(os.getenv("CHECK_INTERVAL_SECONDS", "60"))
    start_scheduler(interval)
    yield
    shutdown_scheduler()

app = FastAPI(title="uptime-monitor", lifespan=lifespan)

# CORS - wide open for local dev, tighten in prod
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/urls", response_model=URLResponse)
def add_url(payload: URLCreate, db: Session = Depends(get_db)):
    existing = db.query(MonitoredURL).filter(MonitoredURL.url == payload.url).first()
    if existing:
        raise HTTPException(status_code=400, detail="already monitoring this url")
    url = MonitoredURL(url=payload.url, name=payload.name)
    db.add(url)
    db.commit()
    db.refresh(url)
    return url

@app.get("/urls", response_model=list[URLResponse])
def list_urls(db: Session = Depends(get_db)):
    return db.query(MonitoredURL).order_by(MonitoredURL.created_at.desc()).all()

@app.get("/urls/{url_id}", response_model=URLWithChecks)
def get_url(url_id: int, db: Session = Depends(get_db)):
    url = db.query(MonitoredURL).filter(MonitoredURL.id == url_id).first()
    if not url:
        raise HTTPException(status_code=404, detail="not found")
    return url

@app.delete("/urls/{url_id}")
def delete_url(url_id: int, db: Session = Depends(get_db)):
    url = db.query(MonitoredURL).filter(MonitoredURL.id == url_id).first()
    if not url:
        raise HTTPException(status_code=404, detail="not found")
    db.delete(url)
    db.commit()
    return {"ok": True}

@app.get("/urls/{url_id}/checks", response_model=list[HealthCheckResponse])
def get_checks(url_id: int, limit: int = 20, db: Session = Depends(get_db)):
    return (
        db.query(HealthCheck)
        .filter(HealthCheck.url_id == url_id)
        .order_by(HealthCheck.checked_at.desc())
        .limit(limit)
        .all()
    )

@app.get("/health")
def health():
    return {"status": "ok"}
