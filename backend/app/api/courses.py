"""
Courses API endpoints.
Handles course listing and details.
"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from uuid import UUID
from app.core.db import get_db
from app.models.courses import CourseResponse, CourseCardResponse, HeroCourseResponse
from app.models.sessions import SessionResponse

router = APIRouter()


@router.get("", response_model=List[CourseCardResponse])
async def list_courses(
    type: Optional[str] = Query(None, description="Filter by course type"),
    is_free: Optional[bool] = Query(None, description="Filter free courses"),
    tags: Optional[str] = Query(None, description="Filter by tags (comma-separated)"),
    featured_only: bool = Query(False, description="Show only featured courses")
):
    """
    List all active courses with optional filters.

    Query Parameters:
        - type: Filter by course type ('online', 'hybrid', 'in-person')
        - is_free: Filter free courses (true) or paid courses (false)
        - tags: Filter by tags (comma-separated, e.g., 'python,programming')
        - featured_only: Show only featured courses for hero section

    Returns:
        List[CourseCardResponse]: List of courses
    """
    db = get_db()

    # Build query
    query = db.table("courses").select("*").eq("status", "active")

    # Apply filters
    if type:
        query = query.eq("type", type)

    if is_free is not None:
        if is_free:
            query = query.eq("price_cents", 0)
        else:
            query = query.gt("price_cents", 0)

    if featured_only:
        query = query.eq("is_featured", True)

    # Execute query
    result = query.execute()

    courses = []
    for course in result.data:
        # Filter by tags if provided
        if tags:
            tag_list = [t.strip() for t in tags.split(",")]
            course_tags = course.get("tags", [])
            if not any(tag in course_tags for tag in tag_list):
                continue

        courses.append(CourseCardResponse(
            id=course["id"],
            title=course["title"],
            slug=course["slug"],
            description=course.get("description"),
            type=course["type"],
            price_cents=course["price_cents"],
            currency=course.get("currency", "SGD"),
            is_free=course["price_cents"] == 0,
            tags=course.get("tags", []),
            thumbnail_url=course.get("thumbnail_url"),
            is_featured=course.get("is_featured", False)
        ))

    return courses


@router.get("/featured", response_model=List[HeroCourseResponse])
async def get_featured_courses():
    """
    Get featured courses for hero section.

    Returns:
        List[HeroCourseResponse]: Featured courses with hero content
    """
    db = get_db()

    result = db.table("courses").select("*").eq("status", "active").eq("is_featured", True).execute()

    featured_courses = []
    for course in result.data:
        featured_courses.append(HeroCourseResponse(
            id=course["id"],
            slug=course["slug"],
            hero_title=course.get("hero_title") or course["title"],
            hero_description=course.get("hero_description"),
            thumbnail_url=course.get("thumbnail_url"),
            price_cents=course["price_cents"],
            is_free=course["price_cents"] == 0
        ))

    return featured_courses


@router.get("/{course_id}", response_model=CourseResponse)
async def get_course(course_id: UUID):
    """
    Get detailed information about a specific course.

    Args:
        course_id: UUID of the course

    Returns:
        CourseResponse: Course details

    Raises:
        HTTPException: 404 if course not found
    """
    db = get_db()

    result = db.table("courses").select("*").eq("id", str(course_id)).execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Course not found")

    course = result.data[0]

    return CourseResponse(
        id=course["id"],
        title=course["title"],
        slug=course["slug"],
        description=course.get("description"),
        type=course["type"],
        price_cents=course["price_cents"],
        capacity=course.get("capacity"),
        currency=course.get("currency", "SGD"),
        status=course["status"],
        tags=course.get("tags", []),
        is_featured=course.get("is_featured", False),
        hero_title=course.get("hero_title"),
        hero_description=course.get("hero_description"),
        thumbnail_url=course.get("thumbnail_url"),
        created_at=course["created_at"],
        updated_at=course["updated_at"],
        is_free=course["price_cents"] == 0
    )


@router.get("/{course_id}/sessions", response_model=List[SessionResponse])
async def get_course_sessions(course_id: UUID):
    """
    Get all sessions for a specific course.

    Args:
        course_id: UUID of the course

    Returns:
        List[SessionResponse]: List of course sessions

    Raises:
        HTTPException: 404 if course not found
    """
    db = get_db()

    # Verify course exists
    course_result = db.table("courses").select("id").eq("id", str(course_id)).execute()
    if not course_result.data:
        raise HTTPException(status_code=404, detail="Course not found")

    # Get sessions
    sessions_result = db.table("course_sessions").select("*").eq("course_id", str(course_id)).order("start_time_utc").execute()

    sessions = []
    for session in sessions_result.data:
        sessions.append(SessionResponse(
            id=session["id"],
            course_id=session["course_id"],
            session_number=session["session_number"],
            start_time_utc=session["start_time_utc"],
            end_time_utc=session["end_time_utc"],
            location=session.get("location"),
            meeting_url=session.get("meeting_url"),
            recurrence_group_id=session.get("recurrence_group_id"),
            created_at=session["created_at"]
        ))

    return sessions
