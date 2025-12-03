"""
Webhook API endpoints.
Handles Stripe webhook events for payment processing.
"""

from fastapi import APIRouter, HTTPException, Request, Header
import stripe
from datetime import datetime, timezone
from app.core.config import settings
from app.core.db import get_db

router = APIRouter()

# Configure Stripe
stripe.api_key = settings.STRIPE_SECRET_KEY


@router.post("/stripe")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None, alias="Stripe-Signature")
):
    """
    Handle Stripe webhook events.

    This endpoint processes Stripe webhooks, specifically:
    - checkout.session.completed: Create payment record and enrollments
    - checkout.session.async_payment_succeeded: Handle async payment success
    - checkout.session.async_payment_failed: Handle async payment failure

    Security:
    - Verifies webhook signature to ensure request is from Stripe
    - Uses STRIPE_WEBHOOK_SECRET for verification

    Flow:
    1. Verify webhook signature
    2. Parse event type
    3. For successful checkout:
       - Create payment record
       - Create enrollments for all courses
       - Clear user's cart
    4. Return 200 OK to Stripe

    Returns:
        dict: Success message

    Raises:
        HTTPException: 400 if signature invalid or webhook secret not set
        HTTPException: 500 if processing fails
    """
    # Get raw request body
    payload = await request.body()

    # Verify webhook secret is configured
    if not settings.STRIPE_WEBHOOK_SECRET:
        raise HTTPException(
            status_code=500,
            detail="Stripe webhook secret not configured"
        )

    # Verify webhook signature
    try:
        event = stripe.Webhook.construct_event(
            payload, stripe_signature, settings.STRIPE_WEBHOOK_SECRET
        )
    except ValueError:
        # Invalid payload
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError:
        # Invalid signature
        raise HTTPException(status_code=400, detail="Invalid signature")

    # Handle the event
    event_type = event["type"]

    if event_type == "checkout.session.completed":
        session = event["data"]["object"]
        await handle_successful_payment(session)

    elif event_type == "checkout.session.async_payment_succeeded":
        session = event["data"]["object"]
        await handle_successful_payment(session)

    elif event_type == "checkout.session.async_payment_failed":
        session = event["data"]["object"]
        await handle_failed_payment(session)

    # Return success to Stripe
    return {"status": "success", "event_type": event_type}


async def handle_successful_payment(session: dict):
    """
    Process a successful payment from Stripe checkout.

    This function:
    1. Creates a payment record
    2. Creates enrollments for all purchased courses
    3. Clears the user's cart

    Args:
        session: Stripe checkout session object
    """
    db = get_db()

    # Extract data from session
    user_id = session["metadata"]["user_id"]
    course_ids = session["metadata"]["course_ids"].split(",")
    amount_total = session["amount_total"]  # Total in cents
    currency = session["currency"]
    payment_intent_id = session.get("payment_intent", "")

    # Create payment record
    payment_data = {
        "user_id": user_id,
        "amount_cents": amount_total,
        "currency": currency.upper(),
        "provider": "stripe",
        "provider_payment_id": payment_intent_id,
        "status": "completed",
        "metadata": {
            "checkout_session_id": session["id"],
            "course_ids": course_ids
        }
    }

    payment_result = db.table("payments").insert(payment_data).execute()

    if not payment_result.data:
        raise HTTPException(status_code=500, detail="Failed to create payment record")

    payment_id = payment_result.data[0]["id"]

    # Create enrollments for each course
    enrollments = []
    for course_id in course_ids:
        enrollment_data = {
            "user_id": user_id,
            "course_id": course_id,
            "payment_id": payment_id,
            "status": "active",
            "enrolled_at": datetime.now(timezone.utc).isoformat()
        }
        enrollments.append(enrollment_data)

    # Bulk insert enrollments
    if enrollments:
        db.table("enrollments").insert(enrollments).execute()

    # Clear user's cart
    db.table("cart_items").delete().eq("user_id", user_id).execute()

    print(f"✅ Payment processed: User {user_id}, Amount: {amount_total} {currency}, Courses: {len(course_ids)}")


async def handle_failed_payment(session: dict):
    """
    Handle failed payment from Stripe.

    This function creates a payment record with 'failed' status.

    Args:
        session: Stripe checkout session object
    """
    db = get_db()

    # Extract data from session
    user_id = session["metadata"]["user_id"]
    course_ids = session["metadata"]["course_ids"].split(",")
    amount_total = session["amount_total"]
    currency = session["currency"]

    # Create failed payment record
    payment_data = {
        "user_id": user_id,
        "amount_cents": amount_total,
        "currency": currency.upper(),
        "provider": "stripe",
        "provider_payment_id": session.get("payment_intent", ""),
        "status": "failed",
        "metadata": {
            "checkout_session_id": session["id"],
            "course_ids": course_ids,
            "failure_reason": "async_payment_failed"
        }
    }

    db.table("payments").insert(payment_data).execute()

    print(f"❌ Payment failed: User {user_id}, Amount: {amount_total} {currency}")
