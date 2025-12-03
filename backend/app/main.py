"""
Hud Courses Commerce Platform - FastAPI Backend
Main application entry point.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api import user, courses, cart, checkout, webhooks, enrollments, donations
from app.api.admin import admin_courses, admin_users, admin_payments, admin_sessions, admin_donations

# Create FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Backend API for Hud Courses Commerce Platform",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include API routers
app.include_router(user.router, prefix="/api/user", tags=["User"])
app.include_router(courses.router, prefix="/api/courses", tags=["Courses"])
app.include_router(cart.router, prefix="/api/cart", tags=["Cart"])
app.include_router(checkout.router, prefix="/api/cart", tags=["Checkout"])
app.include_router(enrollments.router, prefix="/api/enrollments", tags=["Enrollments"])
app.include_router(donations.router, prefix="/api/donations", tags=["Donations"])
app.include_router(webhooks.router, prefix="/api/webhooks", tags=["Webhooks"])

# Include Admin routers
app.include_router(admin_courses.router, prefix="/api/admin", tags=["Admin - Courses"])
app.include_router(admin_users.router, prefix="/api/admin", tags=["Admin - Users"])
app.include_router(admin_payments.router, prefix="/api/admin", tags=["Admin - Payments"])
app.include_router(admin_sessions.router, prefix="/api/admin", tags=["Admin - Sessions"])
app.include_router(admin_donations.router, prefix="/api/admin", tags=["Admin - Donations"])


@app.get("/")
async def root():
    """Root endpoint - API health check."""
    return {
        "message": "Hud Courses Commerce Platform API",
        "version": settings.APP_VERSION,
        "status": "online"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


# Startup event
@app.on_event("startup")
async def startup_event():
    """Run on application startup."""
    print(f"🚀 {settings.APP_NAME} v{settings.APP_VERSION} starting up...")
    print(f"📚 API documentation available at http://{settings.HOST}:{settings.PORT}/docs")


# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    """Run on application shutdown."""
    print(f"👋 {settings.APP_NAME} shutting down...")
