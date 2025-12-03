"""
Enrollment API endpoints.
Allows users to view their course enrollments and download calendars.
"""

from fastapi import APIRouter, HTTPException, Depends, Response
from typing import List
from uuid import UUID
from app.core.db import get_db
from app.core.auth import get_current_user_id
from app.core.utils import generate_ics_calendar
from app.models.enrollments import EnrollmentWithCourse, EnrollmentDetail

router = APIRouter()


@router.get("/me", response_model=List[EnrollmentWithCourse])
async def get_my_enrollments(user_id: str = Depends(get_current_user_id)):
    """
    Get all enrollments for the current user.

    Returns a list of enrollments with course details including:
    - Enrollment information (status, enrolled date)
    - Course details (title, description, type, thumbnail)
    - Session count

    Returns:
        List[EnrollmentWithCourse]: List of user's enrollments

    Raises:
        HTTPException: 403 if not authenticated
    """
    db = get_db()

    # Get user's enrollments
    enrollments_result = db.table("enrollments").select("*").eq("user_id", user_id).order("enrolled_at", desc=True).execute()

    if not enrollments_result.data:
        return []

    enrollments_with_courses = []

    for enrollment in enrollments_result.data:
        # Get course details
        course_result = db.table("courses").select("*").eq("id", enrollment["course_id"]).execute()

        if not course_result.data:
            continue  # Skip if course not found (shouldn't happen)

        course = course_result.data[0]

        # Get session count
        sessions_result = db.table("course_sessions").select("id").eq("course_id", enrollment["course_id"]).execute()
        session_count = len(sessions_result.data) if sessions_result.data else 0

        # Build response
        enrollments_with_courses.append(EnrollmentWithCourse(
            id=enrollment["id"],
            user_id=enrollment["user_id"],
            course_id=enrollment["course_id"],
            payment_id=enrollment.get("payment_id"),
            status=enrollment["status"],
            enrolled_at=enrollment["enrolled_at"],
            course={
                "id": course["id"],
                "title": course["title"],
                "slug": course["slug"],
                "description": course.get("description"),
                "type": course["type"],
                "thumbnail_url": course.get("thumbnail_url"),
                "is_free": course["price_cents"] == 0,
                "session_count": session_count
            }
        ))

    return enrollments_with_courses


@router.get("/{enrollment_id}", response_model=EnrollmentDetail)
async def get_enrollment_details(
    enrollment_id: UUID,
    user_id: str = Depends(get_current_user_id)
):
    """
    Get detailed information about a specific enrollment.

    Includes:
    - Enrollment information
    - Full course details
    - All course sessions with times and locations

    Args:
        enrollment_id: UUID of the enrollment

    Returns:
        EnrollmentDetail: Detailed enrollment with course and sessions

    Raises:
        HTTPException: 404 if enrollment not found
        HTTPException: 403 if enrollment belongs to another user
    """
    db = get_db()

    # Get enrollment
    enrollment_result = db.table("enrollments").select("*").eq("id", str(enrollment_id)).execute()

    if not enrollment_result.data:
        raise HTTPException(status_code=404, detail="Enrollment not found")

    enrollment = enrollment_result.data[0]

    # Verify ownership (SECURITY: Prevent users from viewing other users' enrollments)
    if enrollment["user_id"] != user_id:
        raise HTTPException(status_code=403, detail="Access denied: You don't own this enrollment")

    # Get course details
    course_result = db.table("courses").select("*").eq("id", enrollment["course_id"]).execute()

    if not course_result.data:
        raise HTTPException(status_code=404, detail="Course not found")

    course = course_result.data[0]

    # Get all sessions for the course
    sessions_result = db.table("course_sessions").select("*").eq("course_id", enrollment["course_id"]).order("start_time_utc").execute()

    sessions = []
    if sessions_result.data:
        for session in sessions_result.data:
            sessions.append({
                "id": session["id"],
                "session_number": session["session_number"],
                "start_time_utc": session["start_time_utc"],
                "end_time_utc": session["end_time_utc"],
                "location": session.get("location"),
                "meeting_url": session.get("meeting_url"),
                "recurrence_group_id": session.get("recurrence_group_id")
            })

    # Build detailed response
    return EnrollmentDetail(
        id=enrollment["id"],
        user_id=enrollment["user_id"],
        course_id=enrollment["course_id"],
        payment_id=enrollment.get("payment_id"),
        status=enrollment["status"],
        enrolled_at=enrollment["enrolled_at"],
        course={
            "id": course["id"],
            "title": course["title"],
            "slug": course["slug"],
            "description": course.get("description"),
            "type": course["type"],
            "price_cents": course["price_cents"],
            "currency": course.get("currency", "SGD"),
            "thumbnail_url": course.get("thumbnail_url"),
            "is_free": course["price_cents"] == 0,
            "tags": course.get("tags", []),
            "sessions": sessions
        }
    )


@router.post("/{enrollment_id}/calendar")
async def download_enrollment_calendar(
    enrollment_id: UUID,
    user_id: str = Depends(get_current_user_id)
):
    """
    Download ICS calendar file for an enrollment's course sessions.

    Generates an ICS (iCalendar) file that can be imported into:
    - Apple Calendar
    - Google Calendar
    - Outlook
    - Any calendar app supporting ICS format

    Args:
        enrollment_id: UUID of the enrollment

    Returns:
        Response: ICS file download

    Raises:
        HTTPException: 404 if enrollment not found
        HTTPException: 403 if enrollment belongs to another user
    """
    db = get_db()

    # Get enrollment
    enrollment_result = db.table("enrollments").select("*").eq("id", str(enrollment_id)).execute()

    if not enrollment_result.data:
        raise HTTPException(status_code=404, detail="Enrollment not found")

    enrollment = enrollment_result.data[0]

    # Verify ownership (SECURITY)
    if enrollment["user_id"] != user_id:
        raise HTTPException(status_code=403, detail="Access denied: You don't own this enrollment")

    # Get course details
    course_result = db.table("courses").select("*").eq("id", enrollment["course_id"]).execute()

    if not course_result.data:
        raise HTTPException(status_code=404, detail="Course not found")

    course = course_result.data[0]

    # Get all sessions
    sessions_result = db.table("course_sessions").select("*").eq("course_id", enrollment["course_id"]).order("start_time_utc").execute()

    if not sessions_result.data:
        # Return empty calendar if no sessions
        sessions = []
    else:
        sessions = sessions_result.data

    # Generate ICS calendar
    ics_content = generate_ics_calendar(
        course_title=course["title"],
        sessions=sessions
    )

    # Return as downloadable file
    filename = f"{course['slug']}-schedule.ics"

    return Response(
        content=ics_content,
        media_type="text/calendar",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )
