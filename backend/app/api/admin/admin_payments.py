"""
Admin payments/transactions management endpoints.
Requires admin role.
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID
from app.core.db import get_db
from app.core.auth import require_admin

router = APIRouter()


class PaymentListResponse(BaseModel):
    """Payment list item."""
    id: UUID
    user_id: str
    user_email: Optional[str] = None
    amount_cents: int
    currency: str
    provider: str
    status: str
    created_at: datetime
    course_titles: List[str] = []


class TransactionStats(BaseModel):
    """Transaction statistics."""
    total_revenue_cents: int
    total_transactions: int
    completed_transactions: int
    pending_transactions: int
    failed_transactions: int
    stripe_revenue_cents: int
    paynow_revenue_cents: int


@router.get("/payments", response_model=List[PaymentListResponse])
async def list_payments(
    status: Optional[str] = Query(None, description="Filter by status"),
    provider: Optional[str] = Query(None, description="Filter by provider (stripe/paynow)"),
    limit: int = Query(100, le=500),
    offset: int = Query(0),
    admin: dict = Depends(require_admin)
):
    """
    List all payments/transactions - Admin only.

    Query Parameters:
        - status: Filter by payment status
        - provider: Filter by provider (stripe/paynow)
        - limit: Number of results (max 500)
        - offset: Pagination offset

    Returns:
        List[PaymentListResponse]: Payment transactions
    """
    db = get_db()

    query = db.table("payments").select("*")

    if status:
        query = query.eq("status", status)
    if provider:
        query = query.eq("provider", provider)

    result = query.order("created_at", desc=True).limit(limit).offset(offset).execute()

    payments = []
    for payment in result.data:
        # Get user email from Clerk (simplified - in production cache this)
        user_email = None

        # Get associated enrollments to find course titles
        enrollments = db.table("enrollments").select("course_id").eq("payment_id", payment["id"]).execute()

        course_titles = []
        if enrollments.data:
            for enrollment in enrollments.data:
                course = db.table("courses").select("title").eq("id", enrollment["course_id"]).execute()
                if course.data:
                    course_titles.append(course.data[0]["title"])

        payments.append(PaymentListResponse(
            id=payment["id"],
            user_id=payment["user_id"],
            user_email=user_email,
            amount_cents=payment["amount_cents"],
            currency=payment["currency"],
            provider=payment["provider"],
            status=payment["status"],
            created_at=payment["created_at"],
            course_titles=course_titles
        ))

    return payments


@router.get("/payments/stats", response_model=TransactionStats)
async def get_transaction_stats(admin: dict = Depends(require_admin)):
    """
    Get payment/transaction statistics - Admin only.

    Returns:
        TransactionStats: Transaction statistics
    """
    db = get_db()

    all_payments = db.table("payments").select("*").execute()

    total_transactions = len(all_payments.data) if all_payments.data else 0
    completed = [p for p in all_payments.data if p["status"] == "completed"]
    pending = [p for p in all_payments.data if p["status"] == "pending"]
    failed = [p for p in all_payments.data if p["status"] == "failed"]

    total_revenue = sum(p["amount_cents"] for p in completed)
    stripe_revenue = sum(p["amount_cents"] for p in completed if p["provider"] == "stripe")
    paynow_revenue = sum(p["amount_cents"] for p in completed if p["provider"] == "paynow")

    return TransactionStats(
        total_revenue_cents=total_revenue,
        total_transactions=total_transactions,
        completed_transactions=len(completed),
        pending_transactions=len(pending),
        failed_transactions=len(failed),
        stripe_revenue_cents=stripe_revenue,
        paynow_revenue_cents=paynow_revenue
    )


@router.get("/payments/{payment_id}")
async def get_payment_details(
    payment_id: UUID,
    admin: dict = Depends(require_admin)
):
    """
    Get detailed payment information - Admin only.

    Args:
        payment_id: Payment UUID

    Returns:
        dict: Payment details with enrollments
    """
    db = get_db()

    # Get payment
    payment_result = db.table("payments").select("*").eq("id", str(payment_id)).execute()
    if not payment_result.data:
        raise HTTPException(status_code=404, detail="Payment not found")

    payment = payment_result.data[0]

    # Get associated enrollments
    enrollments_result = db.table("enrollments").select("*").eq("payment_id", str(payment_id)).execute()

    enrollments = []
    for enrollment in enrollments_result.data:
        course = db.table("courses").select("*").eq("id", enrollment["course_id"]).execute()
        enrollments.append({
            "id": enrollment["id"],
            "course_id": enrollment["course_id"],
            "status": enrollment["status"],
            "enrolled_at": enrollment["enrolled_at"],
            "course": course.data[0] if course.data else None
        })

    return {
        **payment,
        "enrollments": enrollments
    }
