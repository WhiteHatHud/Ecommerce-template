# ✅ Phase 3 Testing Checklist

Use this checklist to verify each feature works correctly.

---

## 🛒 1. Checkout & Stripe Webhook

### Setup
- [ ] Stripe test mode configured
- [ ] Stripe webhook secret in `.env`
- [ ] Stripe CLI installed (for testing webhooks)

### Testing Checkout
- [ ] Add course to cart
- [ ] Call `POST /api/cart/checkout`
- [ ] Receive checkout URL
- [ ] Checkout URL opens Stripe payment page
- [ ] Can see course details on Stripe page

### Testing Payment
- [ ] Complete payment with test card: `4242 4242 4242 4242`
- [ ] Redirected to success page
- [ ] Payment appears in Stripe dashboard

### Testing Webhook
- [ ] Stripe CLI listening: `stripe listen --forward-to localhost:8000/api/webhooks/stripe`
- [ ] Webhook receives `checkout.session.completed` event
- [ ] Payment record created in database (status: completed)
- [ ] Enrollment records created for all cart items
- [ ] Cart cleared for user

### Error Cases
- [ ] Test declined card: `4000 0000 0000 0002`
- [ ] Payment record created (status: failed)
- [ ] No enrollments created
- [ ] Cart not cleared

---

## 🎓 2. Enrollment APIs

### My Enrollments
- [ ] `GET /api/enrollments/me` returns user's enrollments
- [ ] Each enrollment includes course details
- [ ] Each enrollment includes session information
- [ ] Only shows current user's enrollments

### Single Enrollment
- [ ] `GET /api/enrollments/{id}` returns enrollment details
- [ ] Returns 404 if enrollment doesn't exist
- [ ] Returns 403 if enrollment belongs to another user

### Calendar Download
- [ ] `POST /api/enrollments/{id}/calendar` generates ICS file
- [ ] ICS file downloads correctly
- [ ] Opening ICS adds events to calendar app
- [ ] All course sessions appear in calendar
- [ ] Session times are correct (UTC)
- [ ] Location/meeting URL included

---

## 📅 3. Admin Session Management

### Create Single Session
- [ ] `POST /api/admin/courses/{id}/sessions` creates session
- [ ] Session appears in course sessions list
- [ ] Start time < End time validation works
- [ ] Requires admin role

### Generate Recurring Sessions
- [ ] `POST /api/admin/courses/{id}/sessions/generate` creates multiple sessions
- [ ] Weekly recurrence works (8 sessions)
- [ ] Daily recurrence works
- [ ] Monthly recurrence works
- [ ] All sessions have same recurrence_group_id
- [ ] Session numbers increment correctly

### Update Session
- [ ] `PATCH /api/admin/sessions/{id}` updates session
- [ ] Can update time
- [ ] Can update location
- [ ] Can update meeting URL
- [ ] Time validation works (end > start)

### Delete Session
- [ ] `DELETE /api/admin/sessions/{id}` deletes session
- [ ] Session removed from database
- [ ] Doesn't affect other sessions

---

## 💝 4. Donations

### User Flow
- [ ] `GET /api/donations/config` returns PayNow details
- [ ] Config includes UEN/proxy info
- [ ] `POST /api/donations` creates donation record
- [ ] Payment record created (provider: paynow, status: pending)
- [ ] Donation record created
- [ ] Receipt email saved if provided
- [ ] Message/dedication saved

### View Donations
- [ ] `GET /api/donations/me` returns user's donations
- [ ] Shows confirmation status
- [ ] Shows payment amount

### Admin Confirmation
- [ ] `GET /api/admin/donations` lists all donations
- [ ] Can filter by confirmed/unconfirmed
- [ ] `PATCH /api/admin/donations/{id}` confirms donation
- [ ] confirmed_at timestamp set
- [ ] confirmed_by_user_id records admin
- [ ] Payment status updated to completed

---

## 🤖 5. FAQ Chatbot

### Basic Chat
- [ ] `POST /api/chat/faq` accepts question
- [ ] Returns answer
- [ ] Returns related FAQs

### With FAQs
- [ ] Question about courses returns course FAQs
- [ ] Question about payment returns payment FAQs
- [ ] Generic question returns general FAQs

### AI Integration (if configured)
- [ ] Gemini API key configured
- [ ] AI generates contextual answer
- [ ] Answer is relevant to question
- [ ] Fallback works if AI fails

---

## 🔄 End-to-End User Journey

### Complete Purchase Flow
1. [ ] Sign in to platform
2. [ ] Browse courses (`GET /api/courses`)
3. [ ] View course details (`GET /api/courses/{id}`)
4. [ ] Add to cart (`POST /api/cart/items`)
5. [ ] View cart (`GET /api/cart`)
6. [ ] Checkout (`POST /api/cart/checkout`)
7. [ ] Complete Stripe payment
8. [ ] Webhook processes payment
9. [ ] View enrollments (`GET /api/enrollments/me`)
10. [ ] Download calendar (`POST /api/enrollments/{id}/calendar`)
11. [ ] Calendar events appear in calendar app

### Admin Course Setup Flow
1. [ ] Sign in as admin
2. [ ] Create course (`POST /api/admin/courses/with-image`)
3. [ ] Create single session (`POST /api/admin/courses/{id}/sessions`)
4. [ ] Generate weekly sessions (`POST /api/admin/courses/{id}/sessions/generate`)
5. [ ] Update session time (`PATCH /api/admin/sessions/{id}`)
6. [ ] View all courses (`GET /api/admin/courses`)
7. [ ] View course sessions (`GET /api/courses/{id}/sessions`)

### Donation Flow
1. [ ] User views donation page
2. [ ] Gets PayNow config (`GET /api/donations/config`)
3. [ ] Creates donation (`POST /api/donations`)
4. [ ] User scans QR code and pays
5. [ ] Admin lists donations (`GET /api/admin/donations`)
6. [ ] Admin confirms donation (`PATCH /api/admin/donations/{id}`)
7. [ ] User views confirmed donation (`GET /api/donations/me`)

---

## 🐛 Error Handling Tests

### Authentication
- [ ] Endpoints require valid JWT token
- [ ] Admin endpoints require admin role
- [ ] Returns 401 for invalid token
- [ ] Returns 403 for non-admin on admin endpoints

### Validation
- [ ] Invalid course ID returns 404
- [ ] Invalid data returns 400 with clear message
- [ ] Duplicate cart item returns 409
- [ ] Empty cart checkout returns appropriate error

### Stripe Errors
- [ ] Stripe API failure returns 500 with message
- [ ] Invalid webhook signature rejected
- [ ] Malformed webhook data handled gracefully

---

## 📊 Database Verification

After each test, verify in Supabase:

### Payments Table
- [ ] Payment records created
- [ ] Status correct (pending/completed/failed)
- [ ] Amount correct
- [ ] Provider correct (stripe/paynow)
- [ ] Timestamps populated

### Enrollments Table
- [ ] Enrollments created after payment
- [ ] user_id correct
- [ ] course_id correct
- [ ] payment_id references payment
- [ ] status is 'active'

### Cart Table
- [ ] Cart cleared after successful checkout
- [ ] Cart persists after failed payment

### Sessions Table
- [ ] Sessions created correctly
- [ ] Recurring sessions have recurrence_group_id
- [ ] Times are in UTC
- [ ] Session numbers sequential

### Donations Table
- [ ] Donation records created
- [ ] Linked to payment record
- [ ] Confirmation fields updated by admin
- [ ] Receipt email saved

---

## 🎯 Final Verification

Before completing Phase 3:

- [ ] All endpoints return expected responses
- [ ] All error cases handled
- [ ] Database records created correctly
- [ ] Stripe test payments work
- [ ] Webhooks process correctly
- [ ] Calendar files download and work
- [ ] Admin functions work
- [ ] User functions work
- [ ] No console errors
- [ ] API docs accurate (`/docs`)

---

## 📝 Documentation

- [ ] All endpoints documented in Swagger
- [ ] Request/response examples added
- [ ] Error codes documented
- [ ] Update TESTING_GUIDE.md with new endpoints
- [ ] Update ADMIN_GUIDE.md with session management

---

**When all checkboxes are complete, Phase 3 is done!** ✅

Then we can move to Phase 4: Frontend Development 🎨
