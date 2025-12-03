"""
Admin user management endpoints.
Requires admin role.
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from pydantic import BaseModel
import httpx
from app.core.auth import require_admin
from app.core.config import settings
from app.core.db import get_db

router = APIRouter()


class UserListResponse(BaseModel):
    """User list item response."""
    user_id: str
    email: Optional[str]
    first_name: Optional[str]
    last_name: Optional[str]
    role: Optional[str]
    created_at: int
    enrollment_count: int = 0


class UserRoleUpdate(BaseModel):
    """Update user role."""
    role: str  # 'admin' or 'user'


class UserStats(BaseModel):
    """User statistics."""
    total_users: int
    total_enrollments: int
    total_revenue_cents: int


@router.get("/users", response_model=List[UserListResponse])
async def list_users(
    limit: int = 100,
    offset: int = 0,
    admin: dict = Depends(require_admin)
):
    """
    List all users from Clerk - Admin only.

    Query Parameters:
        - limit: Number of users to return (max 500)
        - offset: Offset for pagination

    Returns:
        List[UserListResponse]: List of users with enrollment counts
    """
    # Get users from Clerk API
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "https://api.clerk.com/v1/users",
            headers={
                "Authorization": f"Bearer {settings.CLERK_SECRET_KEY}",
                "Content-Type": "application/json"
            },
            params={
                "limit": min(limit, 500),
                "offset": offset
            }
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=500,
                detail=f"Failed to fetch users from Clerk: {response.text}"
            )

        clerk_users = response.json()

    # Get enrollment counts from database
    db = get_db()
    users_list = []

    for user_data in clerk_users:
        user_id = user_data["id"]

        # Count enrollments for this user
        enrollments = db.table("enrollments").select("id", count="exact").eq("user_id", user_id).execute()
        enrollment_count = len(enrollments.data) if enrollments.data else 0

        # Get primary email
        email = None
        if user_data.get("email_addresses"):
            primary_email = next(
                (e for e in user_data["email_addresses"] if e.get("id") == user_data.get("primary_email_address_id")),
                None
            )
            if primary_email:
                email = primary_email.get("email_address")

        users_list.append(UserListResponse(
            user_id=user_id,
            email=email,
            first_name=user_data.get("first_name"),
            last_name=user_data.get("last_name"),
            role=user_data.get("public_metadata", {}).get("role"),
            created_at=user_data.get("created_at", 0),
            enrollment_count=enrollment_count
        ))

    return users_list


@router.get("/users/stats", response_model=UserStats)
async def get_user_stats(admin: dict = Depends(require_admin)):
    """
    Get user statistics - Admin only.

    Returns:
        UserStats: User statistics
    """
    db = get_db()

    # Get total users from Clerk
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "https://api.clerk.com/v1/users/count",
            headers={
                "Authorization": f"Bearer {settings.CLERK_SECRET_KEY}"
            }
        )
        total_users = response.json().get("object", "total_count") if response.status_code == 200 else 0

    # Get enrollment count
    enrollments_result = db.table("enrollments").select("id", count="exact").execute()
    total_enrollments = len(enrollments_result.data) if enrollments_result.data else 0

    # Get total revenue from completed payments
    payments_result = db.table("payments").select("amount_cents").eq("status", "completed").execute()
    total_revenue = sum(p["amount_cents"] for p in payments_result.data) if payments_result.data else 0

    return UserStats(
        total_users=total_users if isinstance(total_users, int) else 0,
        total_enrollments=total_enrollments,
        total_revenue_cents=total_revenue
    )


@router.patch("/users/{user_id}/role")
async def update_user_role(
    user_id: str,
    role_update: UserRoleUpdate,
    admin: dict = Depends(require_admin)
):
    """
    Update user role (admin/user) - Admin only.

    Args:
        user_id: Clerk user ID
        role_update: New role

    Returns:
        dict: Success message
    """
    if role_update.role not in ["admin", "user"]:
        raise HTTPException(status_code=400, detail="Role must be 'admin' or 'user'")

    # Update user metadata in Clerk
    async with httpx.AsyncClient() as client:
        response = await client.patch(
            f"https://api.clerk.com/v1/users/{user_id}/metadata",
            headers={
                "Authorization": f"Bearer {settings.CLERK_SECRET_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "public_metadata": {
                    "role": role_update.role
                }
            }
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=500,
                detail=f"Failed to update user role: {response.text}"
            )

    return {
        "message": f"User role updated to {role_update.role}",
        "user_id": user_id,
        "role": role_update.role
    }


@router.get("/users/{user_id}/enrollments")
async def get_user_enrollments(
    user_id: str,
    admin: dict = Depends(require_admin)
):
    """
    Get all enrollments for a specific user - Admin only.

    Args:
        user_id: Clerk user ID

    Returns:
        List: User's enrollments with course details
    """
    db = get_db()

    # Get enrollments
    enrollments_result = db.table("enrollments").select("*").eq("user_id", user_id).execute()

    enrollments_with_courses = []
    for enrollment in enrollments_result.data:
        # Get course details
        course_result = db.table("courses").select("*").eq("id", enrollment["course_id"]).execute()
        course = course_result.data[0] if course_result.data else None

        enrollments_with_courses.append({
            "id": enrollment["id"],
            "course_id": enrollment["course_id"],
            "status": enrollment["status"],
            "enrolled_at": enrollment["enrolled_at"],
            "course": {
                "title": course["title"] if course else "Unknown",
                "slug": course["slug"] if course else "",
                "price_cents": course["price_cents"] if course else 0
            } if course else None
        })

    return enrollments_with_courses


@router.get("/users/{user_id}/payments")
async def get_user_payments(
    user_id: str,
    admin: dict = Depends(require_admin)
):
    """
    Get all payments for a specific user - Admin only.

    Args:
        user_id: Clerk user ID

    Returns:
        List: User's payment history
    """
    db = get_db()

    result = db.table("payments").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()

    return result.data if result.data else []
