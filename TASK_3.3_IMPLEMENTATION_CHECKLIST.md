# 📋 Task 3.3: Admin Session Management - Implementation Checklist

## 🎯 Goal
Implement admin endpoints to manage course sessions - create single sessions, generate recurring sessions, update, and delete.

---

## 📝 Quick Overview

### Endpoints to Implement

1. **`POST /api/admin/courses/{course_id}/sessions`** - Create single session
2. **`POST /api/admin/courses/{course_id}/sessions/generate`** - Generate recurring sessions
3. **`PATCH /api/admin/sessions/{session_id}`** - Update existing session
4. **`DELETE /api/admin/sessions/{session_id}`** - Delete session(s)

---

## 📋 Implementation Checklist

### Phase 1: Review Existing Models ✅ (Verification)
- [ ] Check `models/sessions.py` for existing models
- [ ] Verify `SessionCreate` exists
- [ ] Verify `SessionUpdate` exists
- [ ] Verify `RecurrenceRule` exists
- [ ] Identify any missing models needed

### Phase 2: Create Admin Sessions API File
- [ ] Create `backend/app/api/admin/admin_sessions.py`
- [ ] Import dependencies (FastAPI, database, auth, models)
- [ ] Create APIRouter instance
- [ ] Import admin authentication (`require_admin`)

### Phase 3: Implement Single Session Creation
**Endpoint**: `POST /api/admin/courses/{course_id}/sessions`

**Steps:**
- [ ] Create `create_session` function
- [ ] Add admin authentication dependency
- [ ] Add UUID path parameter for course_id
- [ ] Validate course exists
- [ ] Validate times (end_time > start_time)
- [ ] Insert session into database
- [ ] Return created session

**Request Body:**
```json
{
  "session_number": 1,
  "start_time_utc": "2025-12-01T10:00:00Z",
  "end_time_utc": "2025-12-01T12:00:00Z",
  "location": "Room 101",
  "meeting_url": "https://zoom.us/j/123456789"
}
```

### Phase 4: Implement Recurring Session Generation
**Endpoint**: `POST /api/admin/courses/{course_id}/sessions/generate`

**Steps:**
- [ ] Create `generate_recurring_sessions` function
- [ ] Add admin authentication dependency
- [ ] Parse recurrence rule (frequency, interval, count)
- [ ] Validate start date and duration
- [ ] Generate session dates based on frequency:
  - Daily: Add days
  - Weekly: Add weeks
  - Monthly: Add months
- [ ] Create unique recurrence_group_id (UUID)
- [ ] Bulk insert all sessions
- [ ] Return count of sessions created

**Request Body:**
```json
{
  "frequency": "weekly",
  "interval": 1,
  "count": 8,
  "start_date": "2025-12-01T10:00:00Z",
  "session_duration_minutes": 120,
  "location": "Room 101",
  "meeting_url": "https://zoom.us/j/123456789"
}
```

**Frequency Options:**
- `daily` - Repeat every N days
- `weekly` - Repeat every N weeks
- `monthly` - Repeat every N months

### Phase 5: Implement Session Update
**Endpoint**: `PATCH /api/admin/sessions/{session_id}`

**Steps:**
- [ ] Create `update_session` function
- [ ] Add admin authentication dependency
- [ ] Verify session exists
- [ ] Validate updated times (if provided)
- [ ] Update session in database
- [ ] Return updated session

**Request Body (all optional):**
```json
{
  "start_time_utc": "2025-12-01T11:00:00Z",
  "end_time_utc": "2025-12-01T13:00:00Z",
  "location": "Room 202",
  "meeting_url": "https://zoom.us/j/987654321"
}
```

### Phase 6: Implement Session Deletion
**Endpoint**: `DELETE /api/admin/sessions/{session_id}`

**Steps:**
- [ ] Create `delete_session` function
- [ ] Add admin authentication dependency
- [ ] Add query parameter: `delete_recurrence_group` (boolean, default: false)
- [ ] Verify session exists
- [ ] If `delete_recurrence_group=true`:
  - Get recurrence_group_id from session
  - Delete all sessions with that group ID
- [ ] Else:
  - Delete only this session
- [ ] Return deletion confirmation

**Query Parameters:**
- `delete_recurrence_group`: If true, deletes all sessions in the recurrence group

### Phase 7: Add Helper Functions
- [ ] Create `validate_session_times()` - Ensures end > start
- [ ] Create `generate_session_dates()` - Calculates recurring dates
- [ ] Add proper error handling

### Phase 8: Update main.py
- [ ] Import `admin_sessions` router
- [ ] Register router with prefix `/api/admin`
- [ ] Add tag "Admin - Sessions"

### Phase 9: Test All Endpoints
- [ ] Test single session creation
- [ ] Test recurring session generation (daily, weekly, monthly)
- [ ] Test session update
- [ ] Test single session deletion
- [ ] Test recurrence group deletion
- [ ] Verify admin-only access
- [ ] Test error cases

---

## 🔍 Detailed Implementation Plan

### Endpoint 1: Create Single Session

**Function Signature:**
```python
@router.post("/courses/{course_id}/sessions", response_model=SessionResponse)
async def create_session(
    course_id: UUID,
    session_data: SessionCreate,
    admin: dict = Depends(require_admin)
):
```

**Logic:**
1. Verify course exists
2. Validate times: `end_time_utc > start_time_utc`
3. Insert session with auto-generated ID
4. Return created session

**Error Cases:**
- Course not found → 404
- Invalid times (end before start) → 400
- Not admin → 403

---

### Endpoint 2: Generate Recurring Sessions

**Function Signature:**
```python
@router.post("/courses/{course_id}/sessions/generate")
async def generate_recurring_sessions(
    course_id: UUID,
    recurrence: RecurrenceRule,
    admin: dict = Depends(require_admin)
):
```

**Logic:**
1. Verify course exists
2. Parse recurrence rule
3. Generate session dates:
   ```python
   from datetime import timedelta

   if frequency == "daily":
       delta = timedelta(days=interval)
   elif frequency == "weekly":
       delta = timedelta(weeks=interval)
   elif frequency == "monthly":
       delta = relativedelta(months=interval)  # Need dateutil
   ```
4. Create recurrence_group_id: `str(uuid.uuid4())`
5. Build session objects (all with same group ID)
6. Bulk insert
7. Return count

**Example Generation:**
```python
# Weekly sessions, 8 weeks
frequency = "weekly"
interval = 1
count = 8
start_date = "2025-12-01T10:00:00Z"
duration = 120 minutes

# Generates:
# Session 1: 2025-12-01 10:00-12:00
# Session 2: 2025-12-08 10:00-12:00
# Session 3: 2025-12-15 10:00-12:00
# ... (8 sessions total)
```

**Error Cases:**
- Course not found → 404
- Invalid frequency → 400
- Count < 1 → 400
- Duration < 1 → 400

---

### Endpoint 3: Update Session

**Function Signature:**
```python
@router.patch("/sessions/{session_id}", response_model=SessionResponse)
async def update_session(
    session_id: UUID,
    updates: SessionUpdate,
    admin: dict = Depends(require_admin)
):
```

**Logic:**
1. Get existing session
2. Validate new times if provided
3. Update only provided fields
4. Return updated session

**Partial Update Support:**
- Can update only location
- Can update only times
- Can update any combination

**Error Cases:**
- Session not found → 404
- Invalid times → 400
- Not admin → 403

---

### Endpoint 4: Delete Session(s)

**Function Signature:**
```python
@router.delete("/sessions/{session_id}")
async def delete_session(
    session_id: UUID,
    delete_recurrence_group: bool = False,
    admin: dict = Depends(require_admin)
):
```

**Logic:**
1. Get session
2. If `delete_recurrence_group=true`:
   ```python
   if session["recurrence_group_id"]:
       db.table("course_sessions").delete().eq(
           "recurrence_group_id",
           session["recurrence_group_id"]
       ).execute()
   ```
3. Else:
   ```python
   db.table("course_sessions").delete().eq(
       "id",
       str(session_id)
   ).execute()
   ```
4. Return deletion count

**Response:**
```json
{
  "message": "Session deleted successfully",
  "deleted_count": 1
}
```

Or for group deletion:
```json
{
  "message": "Recurrence group deleted successfully",
  "deleted_count": 8
}
```

**Error Cases:**
- Session not found → 404
- Not admin → 403

---

## 🧪 Testing Plan

### Test 1: Create Single Session

```bash
TOKEN="admin_jwt_token"
COURSE_ID="course-uuid"

curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "session_number": 1,
    "start_time_utc": "2025-12-01T10:00:00Z",
    "end_time_utc": "2025-12-01T12:00:00Z",
    "location": "Room 101",
    "meeting_url": "https://zoom.us/j/123"
  }' \
  http://localhost:8000/api/admin/courses/$COURSE_ID/sessions
```

**Expected**: 201 Created, session object returned

---

### Test 2: Generate Recurring Sessions

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "frequency": "weekly",
    "interval": 1,
    "count": 8,
    "start_date": "2025-12-01T10:00:00Z",
    "session_duration_minutes": 120,
    "location": "Room 101",
    "meeting_url": "https://zoom.us/j/123"
  }' \
  http://localhost:8000/api/admin/courses/$COURSE_ID/sessions/generate
```

**Expected**: 201 Created, message with count

**Verify in Database:**
```sql
SELECT * FROM course_sessions
WHERE course_id = 'course-uuid'
ORDER BY start_time_utc;
```

Should show 8 sessions, all with same recurrence_group_id

---

### Test 3: Update Session

```bash
SESSION_ID="session-uuid"

curl -X PATCH \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Room 202",
    "meeting_url": "https://zoom.us/j/456"
  }' \
  http://localhost:8000/api/admin/sessions/$SESSION_ID
```

**Expected**: 200 OK, updated session

---

### Test 4: Delete Single Session

```bash
curl -X DELETE \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:8000/api/admin/sessions/$SESSION_ID
```

**Expected**: 200 OK, deletion confirmation

---

### Test 5: Delete Recurrence Group

```bash
curl -X DELETE \
  -H "Authorization: Bearer $TOKEN" \
  "http://localhost:8000/api/admin/sessions/$SESSION_ID?delete_recurrence_group=true"
```

**Expected**: 200 OK, all sessions in group deleted

---

## 📊 Database Operations

### Insert Single Session
```python
session_data = {
    "course_id": str(course_id),
    "session_number": session_data.session_number,
    "start_time_utc": session_data.start_time_utc.isoformat(),
    "end_time_utc": session_data.end_time_utc.isoformat(),
    "location": session_data.location,
    "meeting_url": session_data.meeting_url
}

result = db.table("course_sessions").insert(session_data).execute()
```

### Bulk Insert Recurring Sessions
```python
sessions = []
for i in range(count):
    session_date = start_date + (delta * i)
    sessions.append({
        "course_id": str(course_id),
        "session_number": i + 1,
        "start_time_utc": session_date.isoformat(),
        "end_time_utc": (session_date + duration).isoformat(),
        "location": location,
        "meeting_url": meeting_url,
        "recurrence_group_id": group_id
    })

result = db.table("course_sessions").insert(sessions).execute()
```

### Update Session
```python
updates = {}
if session_update.start_time_utc:
    updates["start_time_utc"] = session_update.start_time_utc.isoformat()
if session_update.end_time_utc:
    updates["end_time_utc"] = session_update.end_time_utc.isoformat()
if session_update.location:
    updates["location"] = session_update.location
if session_update.meeting_url:
    updates["meeting_url"] = session_update.meeting_url

result = db.table("course_sessions").update(updates).eq("id", str(session_id)).execute()
```

### Delete Sessions
```python
# Single session
db.table("course_sessions").delete().eq("id", str(session_id)).execute()

# Recurrence group
db.table("course_sessions").delete().eq("recurrence_group_id", group_id).execute()
```

---

## 🔧 Helper Functions to Implement

### 1. Validate Session Times
```python
def validate_session_times(start_time: datetime, end_time: datetime):
    if end_time <= start_time:
        raise HTTPException(
            status_code=400,
            detail="End time must be after start time"
        )
```

### 2. Generate Session Dates
```python
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta

def generate_session_dates(
    start_date: datetime,
    frequency: str,
    interval: int,
    count: int
) -> list[datetime]:
    dates = []

    if frequency == "daily":
        delta = timedelta(days=interval)
    elif frequency == "weekly":
        delta = timedelta(weeks=interval)
    elif frequency == "monthly":
        # Use relativedelta for month arithmetic
        delta = None
    else:
        raise ValueError(f"Invalid frequency: {frequency}")

    for i in range(count):
        if frequency == "monthly":
            session_date = start_date + relativedelta(months=interval * i)
        else:
            session_date = start_date + (delta * i)
        dates.append(session_date)

    return dates
```

---

## 📦 Dependencies Needed

### Check if installed:
- [ ] `python-dateutil` for `relativedelta` (monthly recurrence)

**Add to requirements.txt if missing:**
```txt
python-dateutil==2.8.2
```

---

## 🔒 Security Notes

### Admin-Only Access
All endpoints require `require_admin` dependency:
```python
admin: dict = Depends(require_admin)
```

**This ensures:**
- Only users with `role: "admin"` in Clerk metadata can access
- Regular users get 403 Forbidden
- Invalid tokens get 401 Unauthorized

---

## 📁 Files to Create/Modify

### New Files:
1. `backend/app/api/admin/admin_sessions.py` - Main API endpoints (~250 lines)

### Files to Modify:
1. `backend/app/main.py` - Add admin_sessions router
2. `backend/requirements.txt` - Add python-dateutil (if missing)

### Files to Verify:
1. `backend/app/models/sessions.py` - Check existing models
2. `backend/app/core/auth.py` - Verify `require_admin` exists

---

## ✅ Success Criteria

Task 3.3 is complete when:

- [ ] Single session creation works
- [ ] Recurring session generation works (daily, weekly, monthly)
- [ ] Generated sessions have correct times and intervals
- [ ] Session update works (partial updates supported)
- [ ] Single session deletion works
- [ ] Recurrence group deletion works (deletes all sessions in group)
- [ ] All endpoints require admin authentication
- [ ] Non-admins get 403 Forbidden
- [ ] Time validation prevents invalid sessions
- [ ] Course validation prevents sessions for non-existent courses
- [ ] All endpoints visible in Swagger UI
- [ ] Sessions appear in enrollment calendar downloads

---

## 🧮 Recurrence Examples

### Example 1: 8 Weekly Sessions
```json
{
  "frequency": "weekly",
  "interval": 1,
  "count": 8,
  "start_date": "2025-12-01T10:00:00Z",
  "session_duration_minutes": 120,
  "location": "Room 101"
}
```

**Generates:**
- Session 1: Dec 1, 2025, 10:00-12:00
- Session 2: Dec 8, 2025, 10:00-12:00
- Session 3: Dec 15, 2025, 10:00-12:00
- ... (8 total)

### Example 2: 5 Daily Sessions
```json
{
  "frequency": "daily",
  "interval": 1,
  "count": 5,
  "start_date": "2025-12-01T14:00:00Z",
  "session_duration_minutes": 90
}
```

**Generates:**
- Session 1: Dec 1, 2025, 14:00-15:30
- Session 2: Dec 2, 2025, 14:00-15:30
- Session 3: Dec 3, 2025, 14:00-15:30
- Session 4: Dec 4, 2025, 14:00-15:30
- Session 5: Dec 5, 2025, 14:00-15:30

### Example 3: 12 Monthly Sessions
```json
{
  "frequency": "monthly",
  "interval": 1,
  "count": 12,
  "start_date": "2025-12-01T18:00:00Z",
  "session_duration_minutes": 180,
  "location": "Conference Room"
}
```

**Generates:**
- Session 1: Dec 1, 2025, 18:00-21:00
- Session 2: Jan 1, 2026, 18:00-21:00
- Session 3: Feb 1, 2026, 18:00-21:00
- ... (12 total, one per month)

---

## 🎯 Implementation Order

**Step-by-step:**

1. Review existing session models
2. Check if python-dateutil is installed
3. Create `admin_sessions.py` file
4. Implement helper functions first
5. Implement `POST /courses/{id}/sessions` (simplest)
6. Test single session creation
7. Implement `POST /courses/{id}/sessions/generate`
8. Test recurring generation (daily, weekly, monthly)
9. Implement `PATCH /sessions/{id}`
10. Test session updates
11. Implement `DELETE /sessions/{id}`
12. Test deletions (single and group)
13. Update main.py
14. Full integration test with enrollment calendar

---

## 🔗 Integration Points

### Works With:

1. **Enrollment APIs (Task 3.2)** ✅
   - Sessions appear in `GET /api/enrollments/{id}`
   - Calendar downloads include all sessions

2. **Course Management** ✅
   - Sessions linked to courses
   - Course must exist to create sessions

3. **Public Endpoints** ✅
   - `GET /api/courses/{id}/sessions` shows these sessions

---

**Ready to implement!** 🚀

Shall I proceed with the implementation?
