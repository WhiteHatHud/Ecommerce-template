"""
Database connection and utilities.
Provides Supabase client for database operations.
"""

from supabase import create_client, Client
from .config import settings


class Database:
    """Database connection manager for Supabase."""

    _client: Client | None = None

    @classmethod
    def get_client(cls) -> Client:
        """
        Get or create Supabase client instance.
        Uses service role key for backend operations (bypasses RLS).

        Returns:
            Client: Supabase client instance
        """
        if cls._client is None:
            cls._client = create_client(
                settings.SUPABASE_URL,
                settings.SUPABASE_SERVICE_ROLE_KEY
            )
        return cls._client

    @classmethod
    def close(cls):
        """Close the database connection."""
        if cls._client is not None:
            cls._client = None


# Convenience function to get database client
def get_db() -> Client:
    """
    Get database client for use in API endpoints.

    Returns:
        Client: Supabase client instance
    """
    return Database.get_client()
