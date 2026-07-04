import httpx
import asyncio
from datetime import datetime
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from sqlalchemy.orm import Session
from database import SessionLocal
from models import MonitoredURL, HealthCheck

scheduler = BackgroundScheduler()

async def do_ping(url_record: MonitoredURL, db: Session):
    t0 = datetime.now()
    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            resp = await client.get(url_record.url)
        elapsed = (datetime.now() - t0).total_seconds() * 1000

        up = 200 <= resp.status_code < 400
        check = HealthCheck(
            url_id=url_record.id,
            status_code=resp.status_code,
            response_time_ms=round(elapsed, 2),
            is_up=1 if up else 0,
        )
    except Exception as e:
        elapsed = (datetime.now() - t0).total_seconds() * 1000
        check = HealthCheck(
            url_id=url_record.id,
            status_code=None,
            response_time_ms=round(elapsed, 2),
            is_up=0,
            error_message=str(e)[:255],
        )

    db.add(check)
    url_record.last_status = "up" if check.is_up else "down"
    url_record.last_response_time_ms = check.response_time_ms
    url_record.last_checked_at = datetime.now()
    db.commit()

# runs inside scheduler thread - need to spin up event loop manually
def run_all_checks():
    db = SessionLocal()
    try:
        urls = db.query(MonitoredURL).all()
        for u in urls:
            try:
                asyncio.get_event_loop().run_until_complete(do_ping(u, db))
            except Exception as ex:
                # print(f"ping failed for {u.url}: {ex}")
                pass  # silently fail for now, maybe log later
    finally:
        db.close()

def start_scheduler(interval_seconds: int = 60):
    if not scheduler.running:
        scheduler.add_job(
            run_all_checks,
            trigger=IntervalTrigger(seconds=interval_seconds),
            id="pinger",
            replace_existing=True,
        )
        scheduler.start()

def shutdown_scheduler():
    if scheduler.running:
        scheduler.shutdown()
