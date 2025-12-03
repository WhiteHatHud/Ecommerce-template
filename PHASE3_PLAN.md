# 🎯 Phase 3: Complete Backend API

**Goal**: Implement all remaining backend endpoints to complete the API before building the frontend.

**Status**: READY TO START

---

## 📋 Phase 3 Overview

Phase 3 focuses on completing the core e-commerce flow:
1. Checkout & Payment Processing (Stripe)
2. Enrollment Management
3. Admin Session Management
4. Donations System
5. FAQ Chatbot

After Phase 3, the backend will be 100% complete and fully testable.

---

## ✅ Priority Order

### 1. Checkout + Stripe Webhook (HIGHEST PRIORITY)

**Why First?**: Core revenue flow - users need to pay for courses

**Endpoints to Implement:**
- `POST /api/cart/checkout` - Create Stripe checkout session
- `POST /api/webhooks/stripe` - Handle Stripe payment confirmations

**What Happens:**
1. User clicks "Checkout" in cart
2. Backend creates Stripe checkout session
3. User completes payment on Stripe
4. Stripe sends webhook to backend
5. Backend creates enrollments
6. User gets confirmation

**Files to Create/Modify:**
- `backend/app/api/checkout.py` - Checkout endpoint
- `backend/app/api/webhooks.py` - Stripe webhook handler
- Add routes to `main.py`

**Testing:**
- Use Stripe test mode
- Test with test card: `4242 4242 4242 4242`
- Verify webhook with Stripe CLI

---

### 2. Enrollment APIs

**Why Second?**: Users need to view their purchased courses

**Endpoints to Implement:**
- `GET /api/enrollments/me` - Get current user's enrollments
- `GET /api/enrollments/{id}` - Get single enrollment details
- `POST /api/enrollments/{id}/calendar` - Download ICS calendar file

**Models to Add:**
- `EnrollmentResponse` - Already exists, enhance if needed
- `EnrollmentWithCourse` - Already exists

**Features:**
- List user's active enrollments
- Show course details
- Download calendar with all session times
- ICS file generation for calendar apps

**Files to Create/Modify:**
- `backend/app/api/enrollments.py`
- Add routes to `main.py`

---

### 3. Admin Session Management

**Why Third?**: Admins need to schedule course sessions

**Endpoints to Implement:**
- `POST /api/admin/courses/{id}/sessions` - Create single session
- `POST /api/admin/courses/{id}/sessions/generate` - Generate recurring sessions
- `PATCH /api/admin/sessions/{id}` - Update session
- `DELETE /api/admin/sessions/{id}` - Delete session

**Features:**
- Create one-time sessions
- Generate recurring sessions (daily/weekly/monthly)
- Update session details (time, location, URL)
- Delete individual sessions

**Files to Create/Modify:**
- `backend/app/api/admin/admin_sessions.py`
- Add routes to `main.py`

---

### 4. Donations

**Why Fourth?**: Additional revenue stream

**User Endpoints:**
- `GET /api/donations/config` - Get PayNow QR code config
- `POST /api/donations` - Create donation record
- `GET /api/donations/me` - Get my donations

**Admin Endpoints:**
- `GET /api/admin/donations` - List all donations
- `PATCH /api/admin/donations/{id}` - Confirm donation received

**Features:**
- PayNow QR code generation
- Optional receipt email
- Donation message/dedication
- Admin confirmation workflow

**Files to Create/Modify:**
- `backend/app/api/donations.py` - User endpoints
- `backend/app/api/admin/admin_donations.py` - Admin endpoints
- Add routes to `main.py`

---

### 5. Chatbot (FAQ)

**Why Last?**: Nice-to-have feature, not critical path

**Endpoints to Implement:**
- `POST /api/chat/faq` - Send question, get AI response

**Features:**
- Query FAQ database
- Use Gemini/Ollama for answers
- Return relevant FAQs
- Simple Q&A interface

**Files to Create/Modify:**
- `backend/app/api/chatbot.py`
- Add routes to `main.py`

---

## 📝 Detailed Task Breakdown

### Task 3.1: Checkout & Stripe Webhook

**Subtasks:**
1. Implement `POST /api/cart/checkout`
   - Get user's cart items
   - Calculate total
   - Create Stripe checkout session
   - Return checkout URL

2. Implement `POST /api/webhooks/stripe`
   - Verify Stripe signature
   - Handle `checkout.session.completed` event
   - Create payment record
   - Create enrollments for purchased courses
   - Clear user's cart
   - Send confirmation (future: email)

3. Add Stripe webhook endpoint to Stripe dashboard

4. Test with Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:8000/api/webhooks/stripe
   ```

**Models Needed:**
- `StripeCheckoutRequest` - ✅ Already exists
- `StripeCheckoutResponse` - ✅ Already exists
- `WebhookEvent` - ✅ Already exists

**Dependencies:**
- Stripe library - ✅ Already installed

---

### Task 3.2: Enrollment APIs

**Subtasks:**
1. Implement `GET /api/enrollments/me`
   - Get user's enrollments
   - Include course details
   - Include session information

2. Implement `GET /api/enrollments/{id}`
   - Get single enrollment
   - Verify user owns it
   - Return full details

3. Implement `POST /api/enrollments/{id}/calendar`
   - Get enrollment's course sessions
   - Generate ICS file using `utils.generate_ics_calendar()`
   - Return ICS file download

**Models Needed:**
- `EnrollmentResponse` - ✅ Already exists
- `EnrollmentWithCourse` - ✅ Already exists

**Testing:**
- Create test enrollment manually in database
- Test calendar download opens in calendar app

---

### Task 3.3: Admin Session Management

**Subtasks:**
1. Implement `POST /api/admin/courses/{id}/sessions`
   - Create single session
   - Validate times (end > start)
   - Associate with course

2. Implement `POST /api/admin/courses/{id}/sessions/generate`
   - Parse recurrence rule
   - Generate multiple sessions
   - Set recurrence_group_id
   - Bulk insert sessions

3. Implement `PATCH /api/admin/sessions/{id}`
   - Update session details
   - Validate times

4. Implement `DELETE /api/admin/sessions/{id}`
   - Delete single session
   - Or delete entire recurrence group

**Models Needed:**
- `SessionCreate` - ✅ Already exists
- `SessionUpdate` - ✅ Already exists
- `RecurrenceRule` - ✅ Already exists

**Recurrence Generation Example:**
```python
# Generate 8 weekly sessions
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

---

### Task 3.4: Donations

**Subtasks:**
1. Implement `GET /api/donations/config`
   - Return PayNow UEN/proxy details
   - Include QR code generation info

2. Implement `POST /api/donations`
   - Create payment record (provider: paynow)
   - Create donation record
   - Return donation ID

3. Implement `GET /api/donations/me`
   - List user's donations
   - Include confirmation status

4. Implement `GET /api/admin/donations`
   - List all donations
   - Filter by confirmed status

5. Implement `PATCH /api/admin/donations/{id}`
   - Mark donation as confirmed
   - Record admin who confirmed

**Models Needed:**
- `DonationCreate` - ✅ Already exists
- `DonationResponse` - ✅ Already exists
- `DonationConfirm` - ✅ Already exists
- `PayNowConfig` - ✅ Already exists

**PayNow Flow:**
1. User enters amount
2. Backend generates payment record
3. Frontend shows PayNow QR code (using UEN)
4. User scans and pays via banking app
5. Admin manually confirms payment
6. Donation marked as confirmed

---

### Task 3.5: FAQ Chatbot

**Subtasks:**
1. Implement `POST /api/chat/faq`
   - Receive user question
   - Query FAQs table for relevant entries
   - Use Gemini/Ollama to generate response
   - Return answer + relevant FAQs

2. Simple implementation (no streaming)
3. Use existing FAQs as context

**Models Needed:**
```python
class ChatRequest(BaseModel):
    question: str

class ChatResponse(BaseModel):
    answer: str
    related_faqs: List[dict]
```

**Implementation:**
- If Gemini API key exists, use Gemini
- Otherwise, simple keyword matching in FAQs
- Return top 3 relevant FAQs

---

## 🧪 Testing Plan

After implementing each task:

### 1. Unit Testing (Optional)
- Write pytest tests for each endpoint
- Mock Stripe webhook calls
- Test enrollment creation

### 2. Manual Testing
- Test each endpoint via Swagger UI
- Test complete user flow:
  1. Add courses to cart
  2. Checkout
  3. Complete payment (Stripe test mode)
  4. Verify enrollments created
  5. Download calendar
  6. View enrollments

### 3. Webhook Testing
```bash
# Install Stripe CLI
stripe listen --forward-to localhost:8000/api/webhooks/stripe

# Trigger test webhook
stripe trigger checkout.session.completed
```

---

## 📊 Success Criteria

Phase 3 is complete when:

- [ ] User can checkout cart and pay via Stripe
- [ ] Stripe webhook creates enrollments automatically
- [ ] User can view their enrollments
- [ ] User can download ICS calendar for enrolled courses
- [ ] Admin can create course sessions (single or recurring)
- [ ] Admin can edit/delete sessions
- [ ] User can create donation records
- [ ] Admin can view and confirm donations
- [ ] FAQ chatbot returns relevant answers
- [ ] All endpoints tested and working
- [ ] Complete user journey works end-to-end

---

## 📁 Files to Create

**New API Files:**
1. `backend/app/api/checkout.py`
2. `backend/app/api/webhooks.py`
3. `backend/app/api/enrollments.py`
4. `backend/app/api/donations.py`
5. `backend/app/api/chatbot.py`
6. `backend/app/api/admin/admin_sessions.py`
7. `backend/app/api/admin/admin_donations.py`

**Modified Files:**
1. `backend/app/main.py` - Add new routers

**New Model Files (if needed):**
1. `backend/app/models/chatbot.py` - Chat schemas

---

## 🔄 Development Workflow

For each task:

1. **Plan** - Review task requirements
2. **Implement** - Write endpoint code
3. **Test** - Test via Swagger UI
4. **Document** - Update API docs
5. **Commit** - Git commit changes

---

## 📚 API Endpoints Summary

### User Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/cart/checkout` | Create checkout session |
| GET | `/api/enrollments/me` | My enrollments |
| GET | `/api/enrollments/{id}` | Enrollment details |
| POST | `/api/enrollments/{id}/calendar` | Download ICS |
| GET | `/api/donations/config` | PayNow config |
| POST | `/api/donations` | Create donation |
| GET | `/api/donations/me` | My donations |
| POST | `/api/chat/faq` | Ask question |

### Admin Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/courses/{id}/sessions` | Create session |
| POST | `/api/admin/courses/{id}/sessions/generate` | Generate recurring |
| PATCH | `/api/admin/sessions/{id}` | Update session |
| DELETE | `/api/admin/sessions/{id}` | Delete session |
| GET | `/api/admin/donations` | List donations |
| PATCH | `/api/admin/donations/{id}` | Confirm donation |

### Webhooks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webhooks/stripe` | Stripe webhook |

---

## 🎯 Next Steps

1. **Start with Task 3.1** - Checkout & Stripe Webhook (highest priority)
2. **Test thoroughly** - Use Stripe test mode
3. **Move to Task 3.2** - Enrollments
4. **Continue in order** - Complete remaining tasks
5. **Full integration test** - Test complete user journey

---

## ⏭️ After Phase 3

Once Phase 3 is complete:

**Phase 4: Frontend Development**
- Course listing UI
- Course detail pages
- Shopping cart UI
- Checkout flow
- User dashboard
- Admin dashboard
- Enrollment management UI
- All frontend features

**Backend will be 100% complete** and ready for frontend integration!

---

**Let's start with Checkout & Stripe integration!** 🚀
