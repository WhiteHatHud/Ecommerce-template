"""
Donation API endpoints.
Allows users to view PayNow config, create donations, and view their donation history.
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List
from uuid import UUID, uuid4
from datetime import datetime
from app.core.db import get_db
from app.core.auth import get_current_user_id, get_current_user
from app.core.email import send_donation_confirmation_email
from app.models.donations import DonationCreate, DonationResponse, PayNowConfig
from app.core.config import settings
import random
import string

router = APIRouter()


def generate_donation_reference() -> str:
    """
    Generate unique donation reference number.
    Format: DON-{timestamp}-{random}

    Returns:
        str: Unique reference number
    """
    timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
    random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"DON-{timestamp}-{random_part}"


@router.get("/config", response_model=PayNowConfig)
async def get_paynow_config():
    """
    Get PayNow configuration for donations.
    Public endpoint - no authentication required.

    Returns:
        PayNowConfig: PayNow UEN and configuration details

    Raises:
        HTTPException: 503 if PayNow not configured
    """
    if not settings.PAYNOW_UEN:
        raise HTTPException(
            status_code=503,
            detail="Donation system is not configured. Please contact support."
        )

    return PayNowConfig(
        uen=settings.PAYNOW_UEN,
        proxy_type=settings.PAYNOW_PROXY_TYPE,
        proxy_value=settings.PAYNOW_PROXY_VALUE or settings.PAYNOW_UEN,
        recipient_name=settings.ORGANIZATION_NAME
    )


@router.post("", response_model=DonationResponse, status_code=201)
async def create_donation(
    donation: DonationCreate,
    user: dict = Depends(get_current_user)
):
    """
    Create a new donation.

    Creates a pending donation that requires admin confirmation.
    Sends immediate confirmation email to the donor.

    Args:
        donation: Donation details including amount
        user: Current authenticated user

    Returns:
        DonationResponse: Created donation (status: pending)

    Raises:
        HTTPException: 400 if amount is invalid
        HTTPException: 503 if email system not configured
    """
    db = get_db()

    # Validate amount
    if donation.amount_cents <= 0:
        raise HTTPException(
            status_code=400,
            detail="Donation amount must be greater than 0"
        )

    # Generate unique reference number
    reference = generate_donation_reference()

    # Get user info
    user_id = user.get("sub")
    user_email = user.get("email")
    user_name = user.get("first_name", "Donor")

    # Determine receipt email
    receipt_email = donation.receipt_email if donation.wants_receipt else user_email

    # Create payment record (status: pending)
    payment_dict = {
        "user_id": user_id,
        "amount_cents": donation.amount_cents,
        "currency": "sgd",
        "status": "pending",
        "payment_method": "paynow",
        "reference": reference
    }

    payment_result = db.table("payments").insert(payment_dict).execute()

    if not payment_result.data:
        raise HTTPException(status_code=500, detail="Failed to create payment record")

    payment = payment_result.data[0]
    payment_id = payment["id"]

    # Create donation record (status: pending)
    donation_dict = {
        "payment_id": payment_id,
        "user_id": user_id,
        "wants_receipt": donation.wants_receipt,
        "receipt_email": receipt_email,
        "message": donation.message
    }

    donation_result = db.table("donations").insert(donation_dict).execute()

    if not donation_result.data:
        # Rollback payment
        db.table("payments").delete().eq("id", payment_id).execute()
        raise HTTPException(status_code=500, detail="Failed to create donation")

    donation_record = donation_result.data[0]

    # Send confirmation email
    try:
        send_donation_confirmation_email(
            to_email=receipt_email,
            donor_name=user_name,
            amount_cents=donation.amount_cents,
            currency="sgd",
            donation_id=donation_record["id"],
            reference=reference
        )
    except Exception as e:
        print(f"Warning: Failed to send donation confirmation email: {str(e)}")
        # Don't fail the donation if email fails - admin can still confirm

    return DonationResponse(
        id=donation_record["id"],
        payment_id=payment_id,
        user_id=user_id,
        wants_receipt=donation.wants_receipt,
        receipt_email=receipt_email,
        message=donation.message,
        confirmed_by_user_id=None,
        confirmed_at=None,
        created_at=donation_record["created_at"]
    )


@router.get("/me", response_model=List[DonationResponse])
async def get_my_donations(user_id: str = Depends(get_current_user_id)):
    """
    Get all donations for the current user.

    Returns:
        List[DonationResponse]: User's donation history (newest first)
    """
    db = get_db()

    # Get user's donations
    result = db.table("donations").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()

    donations = []
    for donation in result.data:
        donations.append(DonationResponse(
            id=donation["id"],
            payment_id=donation["payment_id"],
            user_id=donation["user_id"],
            wants_receipt=donation.get("wants_receipt", False),
            receipt_email=donation.get("receipt_email"),
            message=donation.get("message"),
            confirmed_by_user_id=donation.get("confirmed_by_user_id"),
            confirmed_at=donation.get("confirmed_at"),
            created_at=donation["created_at"]
        ))

    return donations
