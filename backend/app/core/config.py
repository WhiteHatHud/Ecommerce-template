"""
Application configuration and settings.
Loads environment variables and provides application-wide configuration.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Application
    APP_NAME: str = "Hud Courses Commerce Platform"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Clerk Authentication
    CLERK_SECRET_KEY: str
    CLERK_PUBLISHABLE_KEY: Optional[str] = None

    # Supabase Database
    SUPABASE_URL: str
    SUPABASE_SERVICE_ROLE_KEY: str

    # Stripe Payment
    STRIPE_SECRET_KEY: str
    STRIPE_WEBHOOK_SECRET: Optional[str] = None

    # PayNow Configuration (for donations)
    PAYNOW_UEN: Optional[str] = None
    PAYNOW_PROXY_TYPE: str = "UEN"
    PAYNOW_PROXY_VALUE: Optional[str] = None

    # Gemini AI (Optional - for FAQ chatbot)
    GEMINI_API_KEY: Optional[str] = None

    # Email Configuration (for donation notifications)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    EMAIL_FROM_NAME: str = "Hud Courses"
    EMAIL_FROM_ADDRESS: Optional[str] = None
    ORGANIZATION_NAME: str = "Hud Courses"

    # CORS Settings
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:3001"]
    FRONTEND_URL: str = "http://localhost:3000"

    # Server Settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


# Global settings instance
settings = Settings()
