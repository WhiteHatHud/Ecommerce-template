"""
Donation data models and schemas.
"""

from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from uuid import UUID


class DonationBase(BaseModel):
    """Base donation schema."""
    user_id: Optional[str] = None
    wants_receipt: bool = False
    receipt_email: Optional[EmailStr] = None
    message: Optional[str] = None


class DonationCreate(DonationBase):
    """Schema for creating a donation."""
    amount_cents: int


class DonationResponse(DonationBase):
    """Donation response schema."""
    id: UUID
    payment_id: UUID
    confirmed_by_user_id: Optional[str] = None
    confirmed_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class DonationConfirm(BaseModel):
    """Schema for confirming a donation (admin only)."""
    confirmed: bool = True


class PayNowConfig(BaseModel):
    """PayNow QR code configuration."""
    uen: str
    proxy_type: str
    proxy_value: str
    recipient_name: str = "Hud Courses Platform"
