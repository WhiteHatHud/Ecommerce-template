"""
Course data models and schemas.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID


class CourseBase(BaseModel):
    """Base course schema."""
    title: str
    slug: str
    description: Optional[str] = None
    type: str  # 'online', 'hybrid', 'in-person'
    price_cents: int = Field(ge=0, description="Price in cents (0 for free courses)")
    capacity: Optional[int] = None
    currency: str = "SGD"
    status: str = "active"  # 'active', 'inactive', 'archived'
    tags: List[str] = []
    is_featured: bool = Field(default=False, description="Display in hero section")
    hero_title: Optional[str] = Field(None, description="Custom title for hero card")
    hero_description: Optional[str] = Field(None, description="Custom description for hero card")
    thumbnail_url: Optional[str] = Field(None, description="Course card thumbnail image")


class CourseCreate(CourseBase):
    """Schema for creating a new course."""
    pass


class CourseUpdate(BaseModel):
    """Schema for updating a course."""
    title: Optional[str] = None
    description: Optional[str] = None
    type: Optional[str] = None
    price_cents: Optional[int] = Field(None, ge=0)
    capacity: Optional[int] = None
    status: Optional[str] = None
    tags: Optional[List[str]] = None
    is_featured: Optional[bool] = None
    hero_title: Optional[str] = None
    hero_description: Optional[str] = None
    thumbnail_url: Optional[str] = None


class CourseResponse(CourseBase):
    """Course response schema."""
    id: UUID
    created_at: datetime
    updated_at: datetime
    is_free: bool = Field(description="True if price_cents is 0")

    class Config:
        from_attributes = True

    @property
    def is_free(self) -> bool:
        """Check if course is free."""
        return self.price_cents == 0


class CourseCardResponse(BaseModel):
    """Simplified course data for card display."""
    id: UUID
    title: str
    slug: str
    description: Optional[str]
    type: str
    price_cents: int
    currency: str
    is_free: bool
    tags: List[str]
    thumbnail_url: Optional[str]
    is_featured: bool

    @property
    def is_free(self) -> bool:
        return self.price_cents == 0


class HeroCourseResponse(BaseModel):
    """Course data for hero section display."""
    id: UUID
    slug: str
    hero_title: str
    hero_description: Optional[str]
    thumbnail_url: Optional[str]
    price_cents: int
    is_free: bool

    @property
    def is_free(self) -> bool:
        return self.price_cents == 0


class CourseWithSessions(CourseResponse):
    """Course with sessions included."""
    sessions: List[dict] = []
