# 📋 Task 3.2: Enrollment APIs - Implementation Checklist

## 🎯 Goal
Implement endpoints for users to view their purchased courses and download calendar files.

---

## 📝 Implementation Checklist

### Phase 1: Review Existing Models ✅ (Verification)
- [ ] Check if `EnrollmentResponse` model exists in `models/enrollments.py`
- [ ] Check if `EnrollmentWithCourse` model exists
- [ ] Verify we have all needed fields
- [ ] Identify any missing models we need to create

### Phase 2: Create Enrollment API File
- [ ] Create `backend/app/api/enrollments.py`
- [ ] Import necessary dependencies (FastAPI, database, auth, models)
- [ ] Create APIRouter instance

### Phase 3: Implement `GET /api/enrollments/me`
**Purpose**: List all enrollments for the current user

**Steps:**
- [ ] Create async function `get_my_enrollments`
- [ ] Add authentication dependency (`get_current_user_id`)
- [ ] Query database for user's enrollments
- [ ] Join with courses table to get course details
- [ ] Join with course_sessions table to get session info
- [ ] Format response with enrollment + course data
- [ ] Return list of enrollments

**Response Structure:**
```python
[
  {
    "id": "enrollment-uuid",
    "user_id": "user123",
    "course_id": "course-uuid",
    "payment_id": "payment-uuid",
    "status": "active",
    "enrolled_at": "2025-11-29T...",
    "course": {
      "id": "course-uuid",
      "title": "Course Name",
      "description": "...",
      "type": "online",
      "thumbnail_url": "...",
      "session_count": 8
    }
  }
]
```

### Phase 4: Implement `GET /api/enrollments/{id}`
**Purpose**: Get details of a single enrollment

**Steps:**
- [ ] Create async function `get_enrollment_details`
- [ ] Add authentication dependency
- [ ] Add UUID path parameter for enrollment_id
- [ ] Query enrollment by ID
- [ ] Verify enrollment belongs to current user (security check!)
- [ ] Get course details
- [ ] Get all sessions for the course
- [ ] Return detailed enrollment with course + sessions

**Response Structure:**
```python
{
  "id": "enrollment-uuid",
  "user_id": "user123",
  "course_id": "course-uuid",
  "payment_id": "payment-uuid",
  "status": "active",
  "enrolled_at": "2025-11-29T...",
  "course": {
    "id": "course-uuid",
    "title": "Course Name",
    "description": "Full description...",
    "type": "online",
    "price_cents": 5000,
    "currency": "SGD",
    "thumbnail_url": "...",
    "sessions": [
      {
        "id": "session-uuid",
        "session_number": 1,
        "start_time_utc": "2025-12-01T10:00:00Z",
        "end_time_utc": "2025-12-01T12:00:00Z",
        "location": "Room 101",
        "meeting_url": "https://zoom.us/..."
      }
    ]
  }
}
```

### Phase 5: Implement `POST /api/enrollments/{id}/calendar`
**Purpose**: Download ICS calendar file with all course sessions

**Steps:**
- [ ] Create async function `download_enrollment_calendar`
- [ ] Add authentication dependency
- [ ] Add UUID path parameter for enrollment_id
- [ ] Query enrollment and verify ownership
- [ ] Get course details
- [ ] Get all sessions for the course
- [ ] Use existing `generate_ics_calendar()` from utils
- [ ] Format sessions data for ICS generation
- [ ] Return ICS file as downloadable response

**ICS File Format:**
- Filename: `{course-slug}-schedule.ics`
- Content-Type: `text/calendar`
- Contains all course sessions as calendar events

### Phase 6: Check/Create Models (if needed)
- [ ] Review `backend/app/models/enrollments.py`
- [ ] Ensure `EnrollmentResponse` has all fields
- [ ] Ensure `EnrollmentWithCourse` exists
- [ ] Create `EnrollmentDetail` model if needed (with sessions)
- [ ] Create `CourseWithSessions` model if needed

### Phase 7: Verify Utils Function Exists
- [ ] Check if `generate_ics_calendar()` exists in `app/core/utils.py`
- [ ] Verify it takes sessions and course info
- [ ] Verify it returns ICS file string
- [ ] If missing, implement it using `ics` library

### Phase 8: Update main.py
- [ ] Import `enrollments` router
- [ ] Add router to app with prefix `/api/enrollments`
- [ ] Add tag "Enrollments"

### Phase 9: Test Endpoints
- [ ] Start backend server
- [ ] Create test enrollment in database (or use real checkout)
- [ ] Test `GET /api/enrollments/me` in Swagger UI
- [ ] Test `GET /api/enrollments/{id}` with valid ID
- [ ] Test ownership verification (try accessing other user's enrollment)
- [ ] Test calendar download
- [ ] Verify ICS file opens in calendar app

---

## 🔍 Detailed Implementation Plan

### Endpoint 1: `GET /api/enrollments/me`

**Query Logic:**
```python
# Get enrollments
enrollments = db.table("enrollments").select("*").eq("user_id", user_id).execute()

# For each enrollment:
for enrollment in enrollments:
    # Get course
    course = db.table("courses").select("*").eq("id", enrollment["course_id"]).execute()

    # Get session count
    sessions = db.table("course_sessions").select("id").eq("course_id", enrollment["course_id"]).execute()

    # Build response
```

**Error Cases:**
- No authentication → 403 Forbidden
- Invalid token → 401 Unauthorized
- No enrollments → Return empty list `[]`

---

### Endpoint 2: `GET /api/enrollments/{id}`

**Security Check:**
```python
# Critical: Verify ownership
enrollment = db.table("enrollments").select("*").eq("id", enrollment_id).execute()

if enrollment.user_id != current_user_id:
    raise HTTPException(403, "Not authorized to view this enrollment")
```

**Query Logic:**
```python
# Get enrollment
enrollment = db.table("enrollments").select("*").eq("id", enrollment_id).execute()

# Verify ownership
if enrollment["user_id"] != user_id:
    raise HTTPException(403, "Access denied")

# Get course
course = db.table("courses").select("*").eq("id", enrollment["course_id"]).execute()

# Get all sessions
sessions = db.table("course_sessions").select("*").eq("course_id", enrollment["course_id"]).order("start_time_utc").execute()

# Build detailed response
```

**Error Cases:**
- No authentication → 403 Forbidden
- Invalid enrollment ID → 404 Not Found
- Enrollment belongs to different user → 403 Access Denied
- Course not found → 500 (shouldn't happen if data integrity is maintained)

---

### Endpoint 3: `POST /api/enrollments/{id}/calendar`

**ICS Generation:**
```python
from fastapi.responses import Response
from app.core.utils import generate_ics_calendar

# Get enrollment and verify ownership
# Get course and sessions

# Generate ICS
ics_content = generate_ics_calendar(
    course_title=course["title"],
    course_description=course["description"],
    sessions=sessions_data
)

# Return as downloadable file
return Response(
    content=ics_content,
    media_type="text/calendar",
    headers={
        "Content-Disposition": f'attachment; filename="{course["slug"]}-schedule.ics"'
    }
)
```

**ICS Event Format:**
```
BEGIN:VEVENT
UID:session-uuid@yourapp.com
DTSTART:20251201T100000Z
DTEND:20251201T120000Z
SUMMARY:Course Name - Session 1
DESCRIPTION:Course description
LOCATION:Room 101 or Zoom URL
END:VEVENT
```

**Error Cases:**
- No authentication → 403 Forbidden
- Invalid enrollment ID → 404 Not Found
- Enrollment belongs to different user → 403 Access Denied
- No sessions for course → Return empty calendar

---

## 🧪 Testing Plan

### Test 1: List My Enrollments
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:8000/api/enrollments/me
```

**Expected**: List of user's enrollments with course details

### Test 2: Get Enrollment Details
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:8000/api/enrollments/ENROLLMENT_ID
```

**Expected**: Detailed enrollment with all sessions

### Test 3: Download Calendar
```bash
curl -H "Authorization: Bearer TOKEN" \
  -O -J \
  http://localhost:8000/api/enrollments/ENROLLMENT_ID/calendar
```

**Expected**: ICS file downloaded

### Test 4: Access Control
```bash
# Try to access another user's enrollment
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:8000/api/enrollments/OTHER_USER_ENROLLMENT_ID
```

**Expected**: 403 Access Denied

---

## 📊 Database Queries Needed

### Query 1: Get User's Enrollments with Course Info
```sql
SELECT
  e.*,
  c.title,
  c.description,
  c.type,
  c.thumbnail_url,
  c.slug
FROM enrollments e
JOIN courses c ON e.course_id = c.id
WHERE e.user_id = 'user123'
ORDER BY e.enrolled_at DESC;
```

### Query 2: Get Session Count
```sql
SELECT COUNT(*) as session_count
FROM course_sessions
WHERE course_id = 'course-uuid';
```

### Query 3: Get All Sessions for Course
```sql
SELECT *
FROM course_sessions
WHERE course_id = 'course-uuid'
ORDER BY start_time_utc ASC;
```

---

## 🔧 Files to Create/Modify

### New Files:
1. `backend/app/api/enrollments.py` - Main API endpoints

### Files to Check/Modify:
1. `backend/app/models/enrollments.py` - Verify/add models
2. `backend/app/core/utils.py` - Verify/add ICS generation
3. `backend/app/main.py` - Add router

---

## ✅ Success Criteria

Task 3.2 is complete when:

- [ ] `GET /api/enrollments/me` returns user's enrollments
- [ ] `GET /api/enrollments/{id}` returns detailed enrollment
- [ ] `POST /api/enrollments/{id}/calendar` downloads ICS file
- [ ] ICS file opens in calendar app (Apple Calendar, Google Calendar, Outlook)
- [ ] Access control prevents viewing other users' enrollments
- [ ] All endpoints require authentication
- [ ] No errors in server logs
- [ ] All endpoints visible in Swagger UI
- [ ] Tests pass in Swagger UI

---

## 🎯 Implementation Order

**Step-by-step:**

1. Review existing models
2. Check if utils has ICS generation
3. Create `enrollments.py` file
4. Implement `GET /api/enrollments/me` (simplest)
5. Test it works
6. Implement `GET /api/enrollments/{id}`
7. Test it works
8. Implement calendar download
9. Test ICS file
10. Update main.py
11. Full integration test

---

## 📚 Dependencies Used

- **FastAPI**: Router, HTTPException, Depends, Response
- **UUID**: For enrollment ID validation
- **Database**: Supabase client
- **Auth**: get_current_user_id
- **Models**: EnrollmentResponse, EnrollmentWithCourse
- **Utils**: generate_ics_calendar
- **ics library**: For ICS file generation (already in requirements.txt)

---

**Ready to implement!** 🚀

Would you like me to proceed with the implementation?
