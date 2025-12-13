"""
User API endpoints.
Handles user profile operations.
"""

from fastapi import APIRouter, Depends
from app.core.auth import get_current_user
from app.models.users import UserResponse, UserUpdate

router = APIRouter()


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(current_user: dict = Depends(get_current_user)):
    """
    Get current user's profile from database.

    Returns:
        UserResponse: Current user's profile data including role
    """
    from app.core.db import get_db

    db = get_db()
    user_id = current_user["user_id"]

    # Get user from database
    result = db.table("users").select("*").eq("user_id", user_id).execute()

    if result.data:
        user_data = result.data[0]
        return UserResponse(
            user_id=user_data["user_id"],
            email=user_data.get("email") or current_user.get("email"),
            first_name=user_data.get("first_name"),
            last_name=user_data.get("last_name"),
            role=user_data.get("role", "user")
        )
    else:
        # User not in database yet, return basic info
        return UserResponse(
            user_id=user_id,
            email=current_user.get("email"),
            first_name=None,
            last_name=None,
            role="user"
        )


@router.patch("/me", response_model=UserResponse)
async def update_user_profile(
    user_update: UserUpdate,
    current_user: dict = Depends(get_current_user)
):
    """
    Update current user's profile.
    Note: This updates Clerk metadata via their API.

    Args:
        user_update: Updated user data

    Returns:
        UserResponse: Updated user profile
    """
    # In a full implementation, you would update Clerk user metadata here
    # using the Clerk API with the user_id
    # For now, we'll return the current user with updated data

    return UserResponse(
        user_id=current_user["user_id"],
        email=current_user.get("email"),
        first_name=user_update.first_name or current_user.get("metadata", {}).get("first_name"),
        last_name=user_update.last_name or current_user.get("metadata", {}).get("last_name"),
        role=current_user.get("metadata", {}).get("role")
    )
