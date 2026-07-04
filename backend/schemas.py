from pydantic import BaseModel, HttpUrl
from typing import Optional, List
from datetime import datetime

class URLCreate(BaseModel):
    url: str
    name: Optional[str] = None

class URLResponse(BaseModel):
    id: int
    url: str
    name: Optional[str] = None
    created_at: datetime
    last_status: str
    last_response_time_ms: Optional[float] = None
    last_checked_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class HealthCheckResponse(BaseModel):
    id: int
    url_id: int
    status_code: Optional[int] = None
    response_time_ms: Optional[float] = None
    is_up: bool
    error_message: Optional[str] = None
    checked_at: datetime

    class Config:
        from_attributes = True

class URLWithChecks(URLResponse):
    checks: List[HealthCheckResponse] = []
