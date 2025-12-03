# 🧪 Complete Endpoint Testing Guide

**Purpose**: Test all backend API endpoints to ensure they work correctly before frontend integration.

**Backend Status**: ✅ All Phase 3 endpoints implemented

---

## 🔧 Testing Setup

### Prerequisites

1. **Backend Running**
   ```bash
   cd backend
   source venv/bin/activate
   uvicorn app.main:app --reload
   ```

2. **Access Swagger UI**
   - Open: http://localhost:8000/docs
   - Interactive API documentation

3. **Get Test Tokens**
   - Regular user token: Get from Clerk test user
   - Admin token: Get from Clerk admin user (role: "admin")

### Environment Setup

Ensure `.env` has these values:

```env
# Backend
CLERK_SECRET_KEY=sk_test_...
SUPABASE_URL=https://...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=http://localhost:3000

# Email (for donations)
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM_ADDRESS=noreply@hudcourses.com

# PayNow (for donations)
PAYNOW_UEN=123456789A
```

---

## 📋 Testing Checklist by Feature

### ✅ 1. User Authentication

**Endpoints:**
- `POST /api/user/profile` - Get user profile

**Test Steps:**
1. Go to http://localhost:8000/docs
2. Click "Authorize" button
3. Enter: `Bearer YOUR_JWT_TOKEN`
4. Test `POST /api/user/profile`
5. Should return user details

**Expected Response:**
```json
{
  "id": "user_clerk_id",
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "created_at": "2025-11-29T00:00:00Z"
}
```

**Status:** [ ] Pass [ ] Fail

---

### ✅ 2. Courses API

**Endpoints:**
- `GET /api/courses` - List all courses
- `GET /api/courses/{id}` - Get course details
- `GET /api/courses/{id}/sessions` - Get course sessions

#### Test 2.1: List Courses

**Steps:**
1. Go to `GET /api/courses`
2. Click "Try it out"
3. Leave filters empty
4. Click "Execute"

**Expected Response:**
```json
[
  {
    "id": "course-uuid",
    "title": "Python Basics",
    "slug": "python-basics",
    "description": "Learn Python",
    "category": "programming",
    "level": "beginner",
    "price_cents": 9900,
    "duration_weeks": 8,
    "image_url": "https://...",
    "is_published": true,
    "created_at": "2025-11-29T00:00:00Z"
  }
]
```

**Status:** [ ] Pass [ ] Fail

#### Test 2.2: Get Course Details

**Steps:**
1. Copy a course ID from previous test
2. Go to `GET /api/courses/{id}`
3. Paste course ID
4. Execute

**Expected Response:** Same as above + instructor details

**Status:** [ ] Pass [ ] Fail

#### Test 2.3: Get Course Sessions

**Steps:**
1. Go to `GET /api/courses/{id}/sessions`
2. Use course ID
3. Execute

**Expected Response:**
```json
[
  {
    "id": "session-uuid",
    "course_id": "course-uuid",
    "session_number": 1,
    "start_time_utc": "2025-12-01T10:00:00Z",
    "end_time_utc": "2025-12-01T12:00:00Z",
    "location": "Room 101",
    "meeting_url": "https://zoom.us/j/123"
  }
]
```

**Status:** [ ] Pass [ ] Fail

---

### ✅ 3. Shopping Cart

**Endpoints:**
- `GET /api/cart/items` - Get cart items
- `POST /api/cart/items` - Add item to cart
- `DELETE /api/cart/items/{id}` - Remove item from cart

#### Test 3.1: Add to Cart

**Steps:**
1. Authorize with user token
2. Go to `POST /api/cart/items`
3. Request body:
   ```json
   {
     "course_id": "your-course-uuid"
   }
   ```
4. Execute

**Expected Response:**
```json
{
  "id": "cart-item-uuid",
  "user_id": "user_clerk_id",
  "course_id": "course-uuid",
  "created_at": "2025-11-29T00:00:00Z"
}
```

**Status:** [ ] Pass [ ] Fail

#### Test 3.2: Get Cart Items

**Steps:**
1. Go to `GET /api/cart/items`
2. Execute

**Expected Response:**
```json
[
  {
    "id": "cart-item-uuid",
    "user_id": "user_clerk_id",
    "course_id": "course-uuid",
    "created_at": "2025-11-29T00:00:00Z",
    "course": { /* course details */ }
  }
]
```

**Status:** [ ] Pass [ ] Fail

#### Test 3.3: Remove from Cart

**Steps:**
1. Copy cart item ID from previous test
2. Go to `DELETE /api/cart/items/{id}`
3. Paste cart item ID
4. Execute

**Expected Response:**
```json
{
  "message": "Item removed from cart"
}
```

**Status:** [ ] Pass [ ] Fail

---

### ✅ 4. Checkout & Stripe

**Endpoints:**
- `POST /api/cart/checkout` - Create Stripe checkout session

#### Test 4.1: Create Checkout Session

**Prerequisites:** Have items in cart

**Steps:**
1. Add items to cart first
2. Go to `POST /api/cart/checkout`
3. Execute

**Expected Response:**
```json
{
  "session_id": "cs_test_...",
  "checkout_url": "https://checkout.stripe.com/..."
}
```

**Manual Test:**
1. Copy checkout_url
2. Open in browser
3. Use test card: `4242 4242 4242 4242`
4. Any future date, any CVV
5. Complete payment
6. Should redirect to success page

**Verify:**
- Check `payments` table - new payment record
- Check `enrollments` table - new enrollment records
- Check `cart_items` table - cart should be empty

**Status:** [ ] Pass [ ] Fail

---

### ✅ 5. Stripe Webhook

**Endpoint:**
- `POST /api/webhooks/stripe` - Handle Stripe events

#### Test 5.1: Webhook with Stripe CLI

**Steps:**
```bash
# Terminal 1: Start webhook listener
stripe listen --forward-to localhost:8000/api/webhooks/stripe

# Terminal 2: Trigger test event
stripe trigger checkout.session.completed
```

**Expected Output:**
```
✔ Received event checkout.session.completed
✔ Payment record created
✔ Enrollments created
✔ Cart cleared
```

**Verify in Database:**
```sql
-- Check payment created
SELECT * FROM payments ORDER BY created_at DESC LIMIT 1;

-- Check enrollments created
SELECT * FROM enrollments ORDER BY created_at DESC LIMIT 5;
```

**Status:** [ ] Pass [ ] Fail

---

### ✅ 6. Enrollments

**Endpoints:**
- `GET /api/enrollments/me` - My enrollments
- `GET /api/enrollments/{id}` - Enrollment details
- `POST /api/enrollments/{id}/calendar` - Download ICS calendar

#### Test 6.1: Get My Enrollments

**Prerequisites:** Have at least one enrollment (complete checkout first)

**Steps:**
1. Authorize with user token
2. Go to `GET /api/enrollments/me`
3. Execute

**Expected Response:**
```json
[
  {
    "id": "enrollment-uuid",
    "user_id": "user_clerk_id",
    "course_id": "course-uuid",
    "status": "active",
    "enrolled_at": "2025-11-29T00:00:00Z",
    "course": { /* course details with sessions */ }
  }
]
```

**Status:** [ ] Pass [ ] Fail

#### Test 6.2: Get Enrollment Details

**Steps:**
1. Copy enrollment ID from previous test
2. Go to `GET /api/enrollments/{id}`
3. Paste enrollment ID
4. Execute

**Expected Response:** Same as above with full course details

**Status:** [ ] Pass [ ] Fail

#### Test 6.3: Download Calendar

**Steps:**
1. Go to `POST /api/enrollments/{id}/calendar`
2. Use enrollment ID
3. Execute
4. Click "Download file"

**Expected Result:**
- ICS file downloads
- Open in calendar app (Apple Calendar, Google Calendar)
- All course sessions appear

**Status:** [ ] Pass [ ] Fail

---

### ✅ 7. Admin - Courses

**Endpoints:**
- `POST /api/admin/courses` - Create course
- `PATCH /api/admin/courses/{id}` - Update course
- `DELETE /api/admin/courses/{id}` - Delete course

#### Test 7.1: Create Course (Admin)

**Steps:**
1. **Authorize with admin token**
2. Go to `POST /api/admin/courses`
3. Request body:
   ```json
   {
     "title": "Test Course",
     "slug": "test-course",
     "description": "This is a test course",
     "category": "programming",
     "level": "beginner",
     "price_cents": 9900,
     "duration_weeks": 8,
     "instructor_name": "John Doe",
     "instructor_bio": "Expert instructor",
     "is_published": true
   }
   ```
4. Execute

**Expected Response:** Created course with ID

**Status:** [ ] Pass [ ] Fail

#### Test 7.2: Update Course

**Steps:**
1. Copy course ID from previous test
2. Go to `PATCH /api/admin/courses/{id}`
3. Request body:
   ```json
   {
     "title": "Updated Test Course",
     "price_cents": 14900
   }
   ```
4. Execute

**Expected Response:** Updated course

**Status:** [ ] Pass [ ] Fail

#### Test 7.3: Delete Course

**Steps:**
1. Go to `DELETE /api/admin/courses/{id}`
2. Use test course ID
3. Execute

**Expected Response:**
```json
{
  "message": "Course deleted successfully"
}
```

**Status:** [ ] Pass [ ] Fail

---

### ✅ 8. Admin - Sessions

**Endpoints:**
- `POST /api/admin/courses/{course_id}/sessions` - Create single session
- `POST /api/admin/courses/{course_id}/sessions/generate` - Generate recurring
- `PATCH /api/admin/sessions/{session_id}` - Update session
- `DELETE /api/admin/sessions/{session_id}` - Delete session

#### Test 8.1: Create Single Session

**Steps:**
1. Authorize with admin token
2. Go to `POST /api/admin/courses/{course_id}/sessions`
3. Request body:
   ```json
   {
     "course_id": "course-uuid",
     "session_number": 1,
     "start_time_utc": "2025-12-01T10:00:00Z",
     "end_time_utc": "2025-12-01T12:00:00Z",
     "location": "Room 101",
     "meeting_url": "https://zoom.us/j/123"
   }
   ```
4. Execute

**Expected Response:** Created session

**Status:** [ ] Pass [ ] Fail

#### Test 8.2: Generate Recurring Sessions

**Steps:**
1. Go to `POST /api/admin/courses/{course_id}/sessions/generate`
2. Request body:
   ```json
   {
     "frequency": "weekly",
     "interval": 1,
     "count": 8,
     "start_date": "2025-12-01T10:00:00Z",
     "session_duration_minutes": 120,
     "location": "Room 101",
     "meeting_url": "https://zoom.us/j/123"
   }
   ```
3. Execute

**Expected Response:**
```json
{
  "message": "Sessions generated successfully",
  "count": 8,
  "recurrence_group_id": "group-uuid",
  "frequency": "weekly",
  "interval": 1
}
```

**Verify:** Check course sessions endpoint - should have 8 sessions

**Status:** [ ] Pass [ ] Fail

#### Test 8.3: Update Session

**Steps:**
1. Copy a session ID
2. Go to `PATCH /api/admin/sessions/{session_id}`
3. Request body:
   ```json
   {
     "location": "Room 202"
   }
   ```
4. Execute

**Expected Response:** Updated session

**Status:** [ ] Pass [ ] Fail

#### Test 8.4: Delete Session

**Steps:**
1. Go to `DELETE /api/admin/sessions/{session_id}`
2. Query parameter: `delete_recurrence_group=false`
3. Execute

**Expected Response:**
```json
{
  "message": "Session deleted successfully",
  "deleted_count": 1,
  "session_id": "session-uuid"
}
```

**Status:** [ ] Pass [ ] Fail

#### Test 8.5: Delete Recurrence Group

**Steps:**
1. Use a session from recurring group
2. Go to `DELETE /api/admin/sessions/{session_id}`
3. Query parameter: `delete_recurrence_group=true`
4. Execute

**Expected Response:**
```json
{
  "message": "Recurrence group deleted successfully",
  "deleted_count": 8,
  "recurrence_group_id": "group-uuid"
}
```

**Status:** [ ] Pass [ ] Fail

---

### ✅ 9. Donations - User

**Endpoints:**
- `GET /api/donations/config` - Get PayNow config
- `POST /api/donations` - Create donation
- `GET /api/donations/me` - My donations

#### Test 9.1: Get PayNow Config

**Steps:**
1. Go to `GET /api/donations/config` (no auth required)
2. Execute

**Expected Response:**
```json
{
  "uen": "123456789A",
  "proxy_type": "UEN",
  "proxy_value": "123456789A",
  "recipient_name": "Hud Courses"
}
```

**Status:** [ ] Pass [ ] Fail

#### Test 9.2: Create Donation

**Steps:**
1. Authorize with user token
2. Go to `POST /api/donations`
3. Request body:
   ```json
   {
     "amount_cents": 5000,
     "wants_receipt": true,
     "receipt_email": "donor@example.com",
     "message": "Happy to support!"
   }
   ```
4. Execute

**Expected Response:**
```json
{
  "id": "donation-uuid",
  "payment_id": "payment-uuid",
  "user_id": "user_clerk_id",
  "wants_receipt": true,
  "receipt_email": "donor@example.com",
  "message": "Happy to support!",
  "confirmed_by_user_id": null,
  "confirmed_at": null,
  "created_at": "2025-11-29T00:00:00Z"
}
```

**Verify:**
- Check email inbox - should receive confirmation email
- Email should have reference number like `DON-20251129120000-ABC123`

**Status:** [ ] Pass [ ] Fail

#### Test 9.3: Get My Donations

**Steps:**
1. Go to `GET /api/donations/me`
2. Execute

**Expected Response:** Array of user's donations

**Status:** [ ] Pass [ ] Fail

---

### ✅ 10. Donations - Admin

**Endpoints:**
- `GET /api/admin/donations` - List all donations
- `PATCH /api/admin/donations/{id}` - Confirm donation

#### Test 10.1: List All Donations

**Steps:**
1. Authorize with admin token
2. Go to `GET /api/admin/donations?status=pending`
3. Execute

**Expected Response:**
```json
[
  {
    "id": "donation-uuid",
    "payment_id": "payment-uuid",
    "user_id": "user_clerk_id",
    "wants_receipt": true,
    "receipt_email": "donor@example.com",
    "message": "Happy to support!",
    "confirmed_by_user_id": null,
    "confirmed_at": null,
    "created_at": "2025-11-29T00:00:00Z",
    "payment": {
      "id": "payment-uuid",
      "amount_cents": 5000,
      "currency": "sgd",
      "status": "pending",
      "payment_method": "paynow",
      "reference": "DON-20251129120000-ABC123"
    }
  }
]
```

**Status:** [ ] Pass [ ] Fail

#### Test 10.2: Confirm Donation

**Steps:**
1. Copy donation ID from previous test
2. Go to `PATCH /api/admin/donations/{donation_id}`
3. Request body:
   ```json
   {
     "confirmed": true
   }
   ```
4. Execute

**Expected Response:** Updated donation with `confirmed_at` and `confirmed_by_user_id`

**Verify:**
- Check email inbox - should receive verification email
- Email should say "Donation Confirmed!"
- Payment status should be "completed"

**Status:** [ ] Pass [ ] Fail

---

### ✅ 11. Admin - Users

**Endpoints:**
- `GET /api/admin/users` - List all users
- `GET /api/admin/users/{id}` - Get user details

#### Test 11.1: List Users

**Steps:**
1. Authorize with admin token
2. Go to `GET /api/admin/users`
3. Execute

**Expected Response:** Array of user profiles

**Status:** [ ] Pass [ ] Fail

---

### ✅ 12. Admin - Payments

**Endpoints:**
- `GET /api/admin/payments` - List all payments

#### Test 12.1: List Payments

**Steps:**
1. Authorize with admin token
2. Go to `GET /api/admin/payments`
3. Execute

**Expected Response:**
```json
[
  {
    "id": "payment-uuid",
    "user_id": "user_clerk_id",
    "amount_cents": 9900,
    "currency": "usd",
    "status": "completed",
    "payment_method": "stripe",
    "stripe_session_id": "cs_test_...",
    "created_at": "2025-11-29T00:00:00Z"
  }
]
```

**Status:** [ ] Pass [ ] Fail

---

## 🚨 Common Issues & Solutions

### Issue: 401 Unauthorized

**Cause:** Invalid or missing JWT token

**Fix:**
1. Get fresh JWT from Clerk
2. Click "Authorize" in Swagger
3. Enter `Bearer YOUR_TOKEN`

### Issue: 403 Forbidden

**Cause:** Not admin (for admin endpoints)

**Fix:**
1. Set user role to "admin" in Clerk dashboard
2. User → Metadata → Public metadata:
   ```json
   {
     "role": "admin"
   }
   ```
3. Get new JWT token

### Issue: 404 Not Found

**Cause:** Invalid UUID or resource doesn't exist

**Fix:**
1. Verify UUID format
2. Check resource exists in database
3. Use correct endpoint path

### Issue: Email not sending (donations)

**Cause:** Missing email configuration

**Fix:**
1. Set SMTP credentials in `.env`
2. Use Gmail App Password (not regular password)
3. Check server logs for email errors

### Issue: Stripe webhook not working

**Cause:** Webhook secret mismatch

**Fix:**
1. Use Stripe CLI: `stripe listen --forward-to localhost:8000/api/webhooks/stripe`
2. Copy webhook secret from CLI output
3. Update `STRIPE_WEBHOOK_SECRET` in `.env`

---

## 📊 Testing Summary

### Completion Checklist

**Core Features:**
- [ ] User authentication works
- [ ] Courses API returns data
- [ ] Shopping cart add/remove works
- [ ] Checkout creates Stripe session
- [ ] Stripe webhook creates enrollments
- [ ] Enrollments API works
- [ ] Calendar download works

**Admin Features:**
- [ ] Admin can create courses
- [ ] Admin can update courses
- [ ] Admin can delete courses
- [ ] Admin can create sessions
- [ ] Admin can generate recurring sessions
- [ ] Admin can update/delete sessions
- [ ] Admin can view all users
- [ ] Admin can view all payments
- [ ] Admin can view all donations
- [ ] Admin can confirm donations

**Donations:**
- [ ] PayNow config returns UEN
- [ ] User can create donation
- [ ] Confirmation email sent
- [ ] Admin can view donations
- [ ] Admin can confirm donation
- [ ] Verification email sent

**Security:**
- [ ] Endpoints require authentication
- [ ] Admin endpoints require admin role
- [ ] Users can only access own data
- [ ] Invalid tokens rejected

---

## 🎯 Next Steps After Testing

Once all tests pass:

1. **Document any issues** - Create issues for bugs
2. **Update API documentation** - Add examples to README
3. **Start frontend development** - Phase 4
4. **Integration testing** - Test with real frontend
5. **Performance testing** - Load testing
6. **Security audit** - Review authentication/authorization

---

**All endpoints tested and working? You're ready for Phase 4!** 🚀
