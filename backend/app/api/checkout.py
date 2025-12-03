"""
Checkout API endpoints.
Handles Stripe checkout session creation.
"""

from fastapi import APIRouter, HTTPException, Depends
import stripe
from app.core.config import settings
from app.core.db import get_db
from app.core.auth import get_current_user_id
from app.models.payments import StripeCheckoutResponse

router = APIRouter()

# Configure Stripe
stripe.api_key = settings.STRIPE_SECRET_KEY


@router.post("/checkout", response_model=StripeCheckoutResponse)
async def create_checkout_session(user_id: str = Depends(get_current_user_id)):
    """
    Create a Stripe checkout session for the user's cart.

    This endpoint:
    1. Gets the user's cart items
    2. Validates all courses exist and are active
    3. Calculates the total amount
    4. Creates a Stripe checkout session
    5. Returns the checkout URL

    Returns:
        StripeCheckoutResponse: Contains checkout_url and session_id

    Raises:
        HTTPException: 400 if cart is empty or contains free courses
        HTTPException: 404 if any course not found
        HTTPException: 500 if Stripe session creation fails
    """
    db = get_db()

    # Get user's cart items
    cart_items_result = db.table("cart_items").select("*").eq("user_id", user_id).execute()

    if not cart_items_result.data:
        raise HTTPException(status_code=400, detail="Cart is empty")

    # Build line items for Stripe and validate courses
    line_items = []
    total_cents = 0
    course_ids = []

    for cart_item in cart_items_result.data:
        # Get course details
        course_result = db.table("courses").select("*").eq("id", cart_item["course_id"]).eq("status", "active").execute()

        if not course_result.data:
            raise HTTPException(
                status_code=404,
                detail=f"Course {cart_item['course_id']} not found or inactive"
            )

        course = course_result.data[0]

        # Skip free courses (they don't need payment)
        if course["price_cents"] == 0:
            continue

        course_ids.append(course["id"])
        item_total = course["price_cents"] * cart_item["quantity"]
        total_cents += item_total

        # Create Stripe line item
        line_items.append({
            "price_data": {
                "currency": course.get("currency", "sgd").lower(),
                "unit_amount": course["price_cents"],
                "product_data": {
                    "name": course["title"],
                    "description": course.get("description", "")[:500],  # Stripe limit
                    "images": [course["thumbnail_url"]] if course.get("thumbnail_url") else [],
                }
            },
            "quantity": cart_item["quantity"]
        })

    if not line_items:
        raise HTTPException(
            status_code=400,
            detail="Cart only contains free courses. No payment required."
        )

    try:
        # Create Stripe checkout session
        checkout_session = stripe.checkout.Session.create(
            payment_method_types=["card", "paynow"],
            line_items=line_items,
            mode="payment",
            success_url=f"{settings.FRONTEND_URL}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{settings.FRONTEND_URL}/cart",
            client_reference_id=user_id,  # Store user_id to identify the buyer
            metadata={
                "user_id": user_id,
                "course_ids": ",".join(course_ids)  # Store course IDs for webhook
            }
        )

        return StripeCheckoutResponse(
            checkout_url=checkout_session.url,
            session_id=checkout_session.id
        )

    except stripe.error.StripeError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create checkout session: {str(e)}"
        )
