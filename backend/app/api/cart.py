"""
Cart API endpoints.
Handles shopping cart operations.
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List
from uuid import UUID
from app.core.db import get_db
from app.core.auth import get_current_user_id
from app.models.cart import CartItemCreate, CartItemUpdate, CartItemWithCourse, CartResponse

router = APIRouter()


@router.get("/items", response_model=CartResponse)
async def get_cart_items(user_id: str = Depends(get_current_user_id)):
    """
    Get current user's shopping cart items.

    Returns:
        CartResponse: Cart with items and totals
    """
    db = get_db()

    # Get cart items
    cart_items_result = db.table("cart_items").select("*").eq("user_id", user_id).execute()

    items = []
    total_cents = 0

    for cart_item in cart_items_result.data:
        # Get course details
        course_result = db.table("courses").select("*").eq("id", cart_item["course_id"]).execute()

        if course_result.data:
            course = course_result.data[0]
            item_total = course["price_cents"] * cart_item["quantity"]
            total_cents += item_total

            items.append(CartItemWithCourse(
                id=cart_item["id"],
                user_id=cart_item["user_id"],
                course_id=cart_item["course_id"],
                quantity=cart_item["quantity"],
                created_at=cart_item["created_at"],
                course={
                    "id": course["id"],
                    "title": course["title"],
                    "slug": course["slug"],
                    "price_cents": course["price_cents"],
                    "currency": course.get("currency", "SGD"),
                    "thumbnail_url": course.get("thumbnail_url"),
                    "is_free": course["price_cents"] == 0
                }
            ))

    return CartResponse(
        items=items,
        total_cents=total_cents,
        total_items=len(items),
        currency="SGD"
    )


@router.post("/items", response_model=CartItemWithCourse, status_code=201)
async def add_to_cart(
    item: CartItemCreate,
    user_id: str = Depends(get_current_user_id)
):
    """
    Add course to cart.

    Args:
        item: Cart item to add

    Returns:
        CartItemWithCourse: Added cart item with course details

    Raises:
        HTTPException: 404 if course not found, 409 if already in cart
    """
    db = get_db()

    # Verify course exists and is active
    course_result = db.table("courses").select("*").eq("id", str(item.course_id)).eq("status", "active").execute()

    if not course_result.data:
        raise HTTPException(status_code=404, detail="Course not found or inactive")

    course = course_result.data[0]

    # Check if already in cart
    existing_result = db.table("cart_items").select("*").eq("user_id", user_id).eq("course_id", str(item.course_id)).execute()

    if existing_result.data:
        # Item already exists, update quantity instead
        existing_item = existing_result.data[0]
        new_quantity = existing_item["quantity"] + item.quantity

        update_result = db.table("cart_items").update({"quantity": new_quantity}).eq("id", existing_item["id"]).execute()

        if not update_result.data:
            raise HTTPException(status_code=500, detail="Failed to update cart item")

        cart_item = update_result.data[0]
    else:
        # Add new item to cart
        cart_item_data = {
            "user_id": user_id,
            "course_id": str(item.course_id),
            "quantity": item.quantity
        }

        result = db.table("cart_items").insert(cart_item_data).execute()

        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to add to cart")

        cart_item = result.data[0]

    return CartItemWithCourse(
        id=cart_item["id"],
        user_id=cart_item["user_id"],
        course_id=cart_item["course_id"],
        quantity=cart_item["quantity"],
        created_at=cart_item["created_at"],
        course={
            "id": course["id"],
            "title": course["title"],
            "slug": course["slug"],
            "price_cents": course["price_cents"],
            "currency": course.get("currency", "SGD"),
            "thumbnail_url": course.get("thumbnail_url"),
            "is_free": course["price_cents"] == 0
        }
    )


@router.patch("/items/{item_id}", response_model=CartItemWithCourse)
async def update_cart_item(
    item_id: UUID,
    update: CartItemUpdate,
    user_id: str = Depends(get_current_user_id)
):
    """
    Update cart item quantity.

    Args:
        item_id: Cart item ID
        update: Updated quantity

    Returns:
        CartItemWithCourse: Updated cart item

    Raises:
        HTTPException: 404 if cart item not found
    """
    db = get_db()

    # Verify cart item belongs to user
    cart_item_result = db.table("cart_items").select("*").eq("id", str(item_id)).eq("user_id", user_id).execute()

    if not cart_item_result.data:
        raise HTTPException(status_code=404, detail="Cart item not found")

    # Update quantity
    updated_result = db.table("cart_items").update({"quantity": update.quantity}).eq("id", str(item_id)).execute()

    if not updated_result.data:
        raise HTTPException(status_code=500, detail="Failed to update cart item")

    cart_item = updated_result.data[0]

    # Get course details
    course_result = db.table("courses").select("*").eq("id", cart_item["course_id"]).execute()
    course = course_result.data[0] if course_result.data else {}

    return CartItemWithCourse(
        id=cart_item["id"],
        user_id=cart_item["user_id"],
        course_id=cart_item["course_id"],
        quantity=cart_item["quantity"],
        created_at=cart_item["created_at"],
        course={
            "id": course["id"],
            "title": course["title"],
            "slug": course["slug"],
            "price_cents": course["price_cents"],
            "currency": course.get("currency", "SGD"),
            "thumbnail_url": course.get("thumbnail_url"),
            "is_free": course["price_cents"] == 0
        }
    )


@router.delete("/items/{item_id}", status_code=204)
async def remove_from_cart(
    item_id: UUID,
    user_id: str = Depends(get_current_user_id)
):
    """
    Remove item from cart.

    Args:
        item_id: Cart item ID

    Raises:
        HTTPException: 404 if cart item not found
    """
    db = get_db()

    # Verify cart item belongs to user
    cart_item_result = db.table("cart_items").select("id").eq("id", str(item_id)).eq("user_id", user_id).execute()

    if not cart_item_result.data:
        raise HTTPException(status_code=404, detail="Cart item not found")

    # Delete cart item
    db.table("cart_items").delete().eq("id", str(item_id)).execute()

    return None


@router.delete("", status_code=204)
async def clear_cart(user_id: str = Depends(get_current_user_id)):
    """
    Clear all items from cart.

    Args:
        user_id: Current user ID
    """
    db = get_db()

    # Delete all cart items for this user
    db.table("cart_items").delete().eq("user_id", user_id).execute()

    return None
