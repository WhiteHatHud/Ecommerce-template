"""
Payment data models and schemas.
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID


class PaymentBase(BaseModel):
    """Base payment schema."""
    amount_cents: int
    currency: str = "SGD"
    provider: str  # 'stripe' or 'paynow'


class PaymentCreate(PaymentBase):
    """Schema for creating a payment."""
    user_id: str


class PaymentResponse(PaymentBase):
    """Payment response schema."""
    id: UUID
    user_id: str
    status: str  # 'pending', 'completed', 'failed', 'refunded'
    stripe_payment_intent_id: Optional[str] = None
    stripe_checkout_session_id: Optional[str] = None
    paynow_reference: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class StripeCheckoutRequest(BaseModel):
    """Request schema for Stripe checkout."""
    success_url: str
    cancel_url: str


class StripeCheckoutResponse(BaseModel):
    """Response schema for Stripe checkout."""
    checkout_url: str
    session_id: str


class WebhookEvent(BaseModel):
    """Stripe webhook event schema."""
    type: str
    data: dict
