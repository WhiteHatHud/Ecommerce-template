"""
Enrollment data models and schemas.
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID


class EnrollmentBase(BaseModel):
    """Base enrollment schema."""
    course_id: UUID
    user_id: str


class EnrollmentCreate(EnrollmentBase):
    """Schema for creating an enrollment."""
    payment_id: Optional[UUID] = None


class EnrollmentUpdate(BaseModel):
    """Schema for updating an enrollment."""
    status: str  # 'active', 'cancelled', 'completed'


class EnrollmentResponse(EnrollmentBase):
    """Enrollment response schema."""
    id: UUID
    status: str
    payment_id: Optional[UUID] = None
    enrolled_at: datetime

    class Config:
        from_attributes = True


class EnrollmentWithCourse(EnrollmentResponse):
    """Enrollment with course details."""
    course: dict  # Will include CourseResponse data


class EnrollmentDetail(EnrollmentResponse):
    """Detailed enrollment with course and sessions."""
    course: dict  # Course details including sessions list
