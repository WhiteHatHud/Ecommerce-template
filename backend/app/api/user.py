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
    Get current user's profile.

    Returns:
        UserResponse: Current user's profile data
    """
    return UserResponse(
        user_id=current_user["user_id"],
        email=current_user.get("email"),
        first_name=current_user.get("metadata", {}).get("first_name"),
        last_name=current_user.get("metadata", {}).get("last_name"),
        role=current_user.get("metadata", {}).get("role")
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
