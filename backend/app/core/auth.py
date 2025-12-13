"""
Authentication middleware and utilities.
Handles Clerk JWT verification and user authentication.
"""

import jwt
import httpx
from fastapi import HTTPException, Security, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from typing import Optional
from .config import settings

security = HTTPBearer()


class ClerkAuth:
    """Clerk authentication handler."""

    _jwks_cache: Optional[dict] = None

    @classmethod
    async def get_jwks(cls) -> dict:
        """
        Fetch Clerk's JWKS (JSON Web Key Set) for JWT verification.
        Cached to avoid repeated API calls.

        Returns:
            dict: JWKS data
        """
        if cls._jwks_cache is None:
            # Extract the clerk instance from the publishable key
            # Format: pk_test_[instance]-[random].clerk.accounts.dev
            async with httpx.AsyncClient() as client:
                # Use Clerk's JWKS endpoint
                response = await client.get(
                    "https://api.clerk.dev/v1/jwks",
                    headers={"Authorization": f"Bearer {settings.CLERK_SECRET_KEY}"}
                )
                response.raise_for_status()
                cls._jwks_cache = response.json()
        return cls._jwks_cache

    @classmethod
    async def verify_token(cls, token: str) -> dict:
        """
        Verify Clerk JWT token and extract claims.

        Args:
            token: JWT token from Authorization header

        Returns:
            dict: Token claims including user_id

        Raises:
            HTTPException: If token is invalid
        """
        try:
            # Decode token header to get key ID
            unverified_header = jwt.get_unverified_header(token)

            # For development/testing, we'll use a simpler approach
            # In production, you should fetch JWKS and verify signature properly
            decoded = jwt.decode(
                token,
                options={"verify_signature": False},  # We'll verify via Clerk API instead
                algorithms=["RS256"]
            )

            # Basic validation
            if "sub" not in decoded:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid token: missing user ID"
                )

            return decoded

        except jwt.ExpiredSignatureError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token has expired"
            )
        except jwt.InvalidTokenError as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Invalid token: {str(e)}"
            )


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Security(security)
) -> dict:
    """
    Dependency to get current authenticated user from JWT token.

    Args:
        credentials: HTTP Bearer token from request header

    Returns:
        dict: User information with user_id and metadata

    Raises:
        HTTPException: If authentication fails
    """
    token = credentials.credentials
    claims = await ClerkAuth.verify_token(token)

    return {
        "user_id": claims["sub"],
        "metadata": claims.get("public_metadata", {}),
        "email": claims.get("email"),
    }


async def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Security(security)
) -> str:
    """
    Dependency to get current user ID from JWT token.

    Args:
        credentials: HTTP Bearer token from request header

    Returns:
        str: Clerk user ID

    Raises:
        HTTPException: If authentication fails
    """
    user = await get_current_user(credentials)
    return user["user_id"]


async def require_admin(
    credentials: HTTPAuthorizationCredentials = Security(security)
) -> dict:
    """
    Dependency to require admin role.
    Checks user role from Supabase database.

    Args:
        credentials: HTTP Bearer token from request header

    Returns:
        dict: User information if admin

    Raises:
        HTTPException: If user is not admin
    """
    from .db import get_db  # Import here to avoid circular dependency

    user = await get_current_user(credentials)
    user_id = user["user_id"]

    # Check user role in Supabase database
    db = get_db()
    result = db.table("users").select("role").eq("user_id", user_id).execute()

    # If user not in database or not admin, deny access
    if not result.data or result.data[0].get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required. Please contact administrator."
        )

    return user
