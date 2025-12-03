"""
Admin Session Management API endpoints.
Allows admins to create, update, and delete course sessions.
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List
from uuid import UUID, uuid4
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta
from app.core.db import get_db
from app.core.auth import require_admin
from app.models.sessions import SessionCreate, SessionUpdate, SessionResponse, RecurrenceRule

router = APIRouter()


def validate_session_times(start_time: datetime, end_time: datetime):
    """
    Validate that session end time is after start time.

    Args:
        start_time: Session start time
        end_time: Session end time

    Raises:
        HTTPException: 400 if end time is not after start time
    """
    if end_time <= start_time:
        raise HTTPException(
            status_code=400,
            detail="End time must be after start time"
        )


def generate_session_dates(
    start_date: datetime,
    frequency: str,
    interval: int,
    count: int
) -> List[datetime]:
    """
    Generate list of session dates based on recurrence rule.

    Args:
        start_date: First session date
        frequency: 'daily', 'weekly', or 'monthly'
        interval: Repeat every N days/weeks/months
        count: Number of sessions to generate

    Returns:
        List[datetime]: List of session start dates

    Raises:
        HTTPException: 400 if invalid frequency
    """
    if frequency not in ["daily", "weekly", "monthly"]:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid frequency: {frequency}. Must be 'daily', 'weekly', or 'monthly'"
        )

    if interval < 1:
        raise HTTPException(status_code=400, detail="Interval must be at least 1")

    if count < 1:
        raise HTTPException(status_code=400, detail="Count must be at least 1")

    dates = []

    for i in range(count):
        if frequency == "daily":
            session_date = start_date + timedelta(days=interval * i)
        elif frequency == "weekly":
            session_date = start_date + timedelta(weeks=interval * i)
        elif frequency == "monthly":
            session_date = start_date + relativedelta(months=interval * i)

        dates.append(session_date)

    return dates


@router.post("/courses/{course_id}/sessions", response_model=SessionResponse, status_code=201)
async def create_session(
    course_id: UUID,
    session_data: SessionCreate,
    admin: dict = Depends(require_admin)
):
    """
    Create a single course session.

    Args:
        course_id: UUID of the course
        session_data: Session details

    Returns:
        SessionResponse: Created session

    Raises:
        HTTPException: 404 if course not found
        HTTPException: 400 if invalid session times
    """
    db = get_db()

    # Verify course exists
    course_result = db.table("courses").select("id").eq("id", str(course_id)).execute()

    if not course_result.data:
        raise HTTPException(status_code=404, detail="Course not found")

    # Validate session times
    validate_session_times(session_data.start_time_utc, session_data.end_time_utc)

    # Create session
    session_dict = {
        "course_id": str(course_id),
        "session_number": session_data.session_number,
        "start_time_utc": session_data.start_time_utc.isoformat(),
        "end_time_utc": session_data.end_time_utc.isoformat(),
        "location": session_data.location,
        "meeting_url": session_data.meeting_url,
        "recurrence_group_id": str(session_data.recurrence_group_id) if session_data.recurrence_group_id else None
    }

    result = db.table("course_sessions").insert(session_dict).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create session")

    session = result.data[0]

    return SessionResponse(
        id=session["id"],
        course_id=session["course_id"],
        session_number=session["session_number"],
        start_time_utc=session["start_time_utc"],
        end_time_utc=session["end_time_utc"],
        location=session.get("location"),
        meeting_url=session.get("meeting_url"),
        recurrence_group_id=session.get("recurrence_group_id"),
        created_at=session["created_at"]
    )


@router.post("/courses/{course_id}/sessions/generate", status_code=201)
async def generate_recurring_sessions(
    course_id: UUID,
    recurrence: RecurrenceRule,
    admin: dict = Depends(require_admin)
):
    """
    Generate multiple recurring sessions for a course.

    This endpoint creates multiple sessions based on a recurrence pattern:
    - Daily: Sessions every N days
    - Weekly: Sessions every N weeks (e.g., every Monday)
    - Monthly: Sessions every N months

    All generated sessions share the same recurrence_group_id.

    Args:
        course_id: UUID of the course
        recurrence: Recurrence rule defining pattern

    Returns:
        dict: Success message with session count

    Raises:
        HTTPException: 404 if course not found
        HTTPException: 400 if invalid recurrence rule
    """
    db = get_db()

    # Verify course exists
    course_result = db.table("courses").select("id").eq("id", str(course_id)).execute()

    if not course_result.data:
        raise HTTPException(status_code=404, detail="Course not found")

    # Validate session duration
    if recurrence.session_duration_minutes < 1:
        raise HTTPException(
            status_code=400,
            detail="Session duration must be at least 1 minute"
        )

    # Generate session dates
    session_dates = generate_session_dates(
        start_date=recurrence.start_date,
        frequency=recurrence.frequency,
        interval=recurrence.interval,
        count=recurrence.count
    )

    # Create recurrence group ID
    recurrence_group_id = str(uuid4())

    # Build sessions
    sessions = []
    session_duration = timedelta(minutes=recurrence.session_duration_minutes)

    for i, session_date in enumerate(session_dates):
        end_time = session_date + session_duration

        sessions.append({
            "course_id": str(course_id),
            "session_number": i + 1,
            "start_time_utc": session_date.isoformat(),
            "end_time_utc": end_time.isoformat(),
            "location": recurrence.location,
            "meeting_url": recurrence.meeting_url,
            "recurrence_group_id": recurrence_group_id
        })

    # Bulk insert
    result = db.table("course_sessions").insert(sessions).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to generate sessions")

    return {
        "message": "Sessions generated successfully",
        "count": len(result.data),
        "recurrence_group_id": recurrence_group_id,
        "frequency": recurrence.frequency,
        "interval": recurrence.interval
    }


@router.patch("/sessions/{session_id}", response_model=SessionResponse)
async def update_session(
    session_id: UUID,
    updates: SessionUpdate,
    admin: dict = Depends(require_admin)
):
    """
    Update a course session.

    Allows partial updates - only provided fields will be updated.

    Args:
        session_id: UUID of the session to update
        updates: Fields to update

    Returns:
        SessionResponse: Updated session

    Raises:
        HTTPException: 404 if session not found
        HTTPException: 400 if invalid session times
    """
    db = get_db()

    # Verify session exists
    session_result = db.table("course_sessions").select("*").eq("id", str(session_id)).execute()

    if not session_result.data:
        raise HTTPException(status_code=404, detail="Session not found")

    existing_session = session_result.data[0]

    # Build update dict
    update_dict = {}

    if updates.start_time_utc is not None:
        update_dict["start_time_utc"] = updates.start_time_utc.isoformat()

    if updates.end_time_utc is not None:
        update_dict["end_time_utc"] = updates.end_time_utc.isoformat()

    if updates.location is not None:
        update_dict["location"] = updates.location

    if updates.meeting_url is not None:
        update_dict["meeting_url"] = updates.meeting_url

    # Validate times if both are provided
    if "start_time_utc" in update_dict and "end_time_utc" in update_dict:
        validate_session_times(updates.start_time_utc, updates.end_time_utc)
    elif "start_time_utc" in update_dict:
        # Validate new start time with existing end time
        end_time = datetime.fromisoformat(existing_session["end_time_utc"].replace("Z", "+00:00"))
        validate_session_times(updates.start_time_utc, end_time)
    elif "end_time_utc" in update_dict:
        # Validate existing start time with new end time
        start_time = datetime.fromisoformat(existing_session["start_time_utc"].replace("Z", "+00:00"))
        validate_session_times(start_time, updates.end_time_utc)

    if not update_dict:
        raise HTTPException(status_code=400, detail="No fields to update")

    # Update session
    result = db.table("course_sessions").update(update_dict).eq("id", str(session_id)).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to update session")

    session = result.data[0]

    return SessionResponse(
        id=session["id"],
        course_id=session["course_id"],
        session_number=session["session_number"],
        start_time_utc=session["start_time_utc"],
        end_time_utc=session["end_time_utc"],
        location=session.get("location"),
        meeting_url=session.get("meeting_url"),
        recurrence_group_id=session.get("recurrence_group_id"),
        created_at=session["created_at"]
    )


@router.delete("/sessions/{session_id}")
async def delete_session(
    session_id: UUID,
    delete_recurrence_group: bool = Query(False, description="Delete all sessions in recurrence group"),
    admin: dict = Depends(require_admin)
):
    """
    Delete a course session.

    Can delete either:
    - Single session (default)
    - All sessions in recurrence group (if delete_recurrence_group=true)

    Args:
        session_id: UUID of the session to delete
        delete_recurrence_group: If true, deletes all sessions with the same recurrence_group_id

    Returns:
        dict: Deletion confirmation with count

    Raises:
        HTTPException: 404 if session not found
    """
    db = get_db()

    # Verify session exists
    session_result = db.table("course_sessions").select("*").eq("id", str(session_id)).execute()

    if not session_result.data:
        raise HTTPException(status_code=404, detail="Session not found")

    session = session_result.data[0]

    if delete_recurrence_group and session.get("recurrence_group_id"):
        # Delete all sessions in recurrence group
        result = db.table("course_sessions").delete().eq(
            "recurrence_group_id",
            session["recurrence_group_id"]
        ).execute()

        deleted_count = len(result.data) if result.data else 0

        return {
            "message": "Recurrence group deleted successfully",
            "deleted_count": deleted_count,
            "recurrence_group_id": session["recurrence_group_id"]
        }
    else:
        # Delete only this session
        db.table("course_sessions").delete().eq("id", str(session_id)).execute()

        return {
            "message": "Session deleted successfully",
            "deleted_count": 1,
            "session_id": str(session_id)
        }
