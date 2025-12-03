"""
Cart data models and schemas.
"""

from pydantic import BaseModel
from typing import List
from datetime import datetime
from uuid import UUID


class CartItemBase(BaseModel):
    """Base cart item schema."""
    course_id: UUID
    quantity: int = 1


class CartItemCreate(CartItemBase):
    """Schema for adding item to cart."""
    pass


class CartItemUpdate(BaseModel):
    """Schema for updating cart item."""
    quantity: int


class CartItemResponse(CartItemBase):
    """Cart item response schema."""
    id: UUID
    user_id: str
    created_at: datetime

    class Config:
        from_attributes = True


class CartItemWithCourse(CartItemResponse):
    """Cart item with course details."""
    course: dict  # Will include CourseResponse data


class CartResponse(BaseModel):
    """Complete cart response."""
    items: List[CartItemWithCourse]
    total_cents: int
    total_items: int
    currency: str = "SGD"
