"""
Admin Donation Management API endpoints.
Allows admins to view all donations and confirm payments.
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.core.db import get_db
from app.core.auth import require_admin
from app.core.email import send_donation_verified_email
from app.models.donations import DonationResponse, DonationConfirm

router = APIRouter()


@router.get("/donations", response_model=List[dict])
async def get_all_donations(
    status: Optional[str] = Query(None, description="Filter by status: 'pending' or 'confirmed'"),
    admin: dict = Depends(require_admin)
):
    """
    Get all donations (admin only).

    Optionally filter by confirmation status.

    Args:
        status: Optional status filter ('pending' or 'confirmed')
        admin: Current admin user

    Returns:
        List[dict]: All donations with payment details and user info

    Raises:
        HTTPException: 400 if invalid status filter
    """
    db = get_db()

    # Validate status filter
    if status and status not in ["pending", "confirmed"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid status. Must be 'pending' or 'confirmed'"
        )

    # Get all donations with payment details
    donation_query = db.table("donations").select(
        "*, payments(id, amount_cents, currency, status, payment_method, reference, created_at)"
    )

    # Apply status filter if provided
    if status == "pending":
        donation_query = donation_query.is_("confirmed_at", "null")
    elif status == "confirmed":
        donation_query = donation_query.not_.is_("confirmed_at", "null")

    result = donation_query.order("created_at", desc=True).execute()

    # Enrich with user details
    enriched_donations = []
    for donation in result.data:
        # Get user info from Clerk (simplified - in production might cache this)
        user_id = donation.get("user_id")

        enriched_donation = {
            "id": donation["id"],
            "payment_id": donation["payment_id"],
            "user_id": user_id,
            "wants_receipt": donation.get("wants_receipt", False),
            "receipt_email": donation.get("receipt_email"),
            "message": donation.get("message"),
            "confirmed_by_user_id": donation.get("confirmed_by_user_id"),
            "confirmed_at": donation.get("confirmed_at"),
            "created_at": donation["created_at"],
            "payment": donation.get("payments")
        }

        enriched_donations.append(enriched_donation)

    return enriched_donations


@router.patch("/donations/{donation_id}", response_model=DonationResponse)
async def confirm_donation(
    donation_id: UUID,
    confirm_data: DonationConfirm,
    admin: dict = Depends(require_admin)
):
    """
    Confirm a donation (admin only).

    Updates donation status to confirmed and sends verification email to donor.
    Also updates the associated payment status to 'completed'.

    Args:
        donation_id: UUID of the donation to confirm
        confirm_data: Confirmation details
        admin: Current admin user

    Returns:
        DonationResponse: Updated donation

    Raises:
        HTTPException: 404 if donation not found
        HTTPException: 400 if donation already confirmed
    """
    db = get_db()
    admin_user_id = admin.get("sub")

    # Get donation with payment details
    donation_result = db.table("donations").select(
        "*, payments(id, amount_cents, currency, reference)"
    ).eq("id", str(donation_id)).execute()

    if not donation_result.data:
        raise HTTPException(status_code=404, detail="Donation not found")

    donation = donation_result.data[0]

    # Check if already confirmed
    if donation.get("confirmed_at"):
        raise HTTPException(
            status_code=400,
            detail="Donation already confirmed"
        )

    # Update donation status
    update_dict = {
        "confirmed_by_user_id": admin_user_id,
        "confirmed_at": datetime.utcnow().isoformat()
    }

    updated_donation = db.table("donations").update(update_dict).eq(
        "id", str(donation_id)
    ).execute()

    if not updated_donation.data:
        raise HTTPException(status_code=500, detail="Failed to confirm donation")

    # Update payment status to completed
    payment_id = donation["payment_id"]
    db.table("payments").update({"status": "completed"}).eq("id", payment_id).execute()

    # Get payment details
    payment = donation.get("payments")
    if not payment:
        # Fallback: fetch payment separately
        payment_result = db.table("payments").select("*").eq("id", payment_id).execute()
        payment = payment_result.data[0] if payment_result.data else {}

    # Send verification email
    receipt_email = donation.get("receipt_email")
    if receipt_email:
        try:
            # Get donor name from user_id (simplified - in production would fetch from Clerk)
            donor_name = "Valued Donor"

            send_donation_verified_email(
                to_email=receipt_email,
                donor_name=donor_name,
                amount_cents=payment.get("amount_cents", 0),
                currency=payment.get("currency", "sgd"),
                donation_id=str(donation_id),
                reference=payment.get("reference", ""),
                message=None  # Could add admin message field if needed
            )
        except Exception as e:
            print(f"Warning: Failed to send donation verification email: {str(e)}")
            # Don't fail the confirmation if email fails

    confirmed_donation = updated_donation.data[0]

    return DonationResponse(
        id=confirmed_donation["id"],
        payment_id=confirmed_donation["payment_id"],
        user_id=confirmed_donation["user_id"],
        wants_receipt=confirmed_donation.get("wants_receipt", False),
        receipt_email=confirmed_donation.get("receipt_email"),
        message=confirmed_donation.get("message"),
        confirmed_by_user_id=confirmed_donation["confirmed_by_user_id"],
        confirmed_at=confirmed_donation["confirmed_at"],
        created_at=confirmed_donation["created_at"]
    )
