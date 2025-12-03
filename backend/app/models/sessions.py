"""
Session data models and schemas.
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID


class SessionBase(BaseModel):
    """Base session schema."""
    course_id: UUID
    session_number: int
    start_time_utc: datetime
    end_time_utc: datetime
    location: Optional[str] = None
    meeting_url: Optional[str] = None
    recurrence_group_id: Optional[UUID] = None


class SessionCreate(SessionBase):
    """Schema for creating a new session."""
    pass


class SessionUpdate(BaseModel):
    """Schema for updating a session."""
    start_time_utc: Optional[datetime] = None
    end_time_utc: Optional[datetime] = None
    location: Optional[str] = None
    meeting_url: Optional[str] = None


class SessionResponse(SessionBase):
    """Session response schema."""
    id: UUID
    created_at: datetime

    class Config:
        from_attributes = True


class RecurrenceRule(BaseModel):
    """Schema for recurring session generation."""
    frequency: str  # 'daily', 'weekly', 'monthly'
    interval: int = 1  # Every X days/weeks/months
    count: int  # Number of occurrences
    start_date: datetime
    session_duration_minutes: int
    location: Optional[str] = None
    meeting_url: Optional[str] = None
