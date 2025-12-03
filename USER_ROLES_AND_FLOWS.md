# 👥 User Roles & Complete Flow Guide

**Purpose**: Define all user roles and their complete journeys through the system for frontend implementation.

---

## 🎭 User Roles

### 1. **Guest (Unauthenticated User)**
- **Role**: Not logged in
- **Access Level**: Public pages only
- **Clerk Metadata**: None

### 2. **Regular User (Authenticated)**
- **Role**: Logged in user
- **Access Level**: Public pages + User dashboard
- **Clerk Metadata**:
  ```json
  {
    "role": "user"
  }
  ```
  OR no role metadata (defaults to user)

### 3. **Admin (Authenticated)**
- **Role**: Administrator
- **Access Level**: Everything (public + user + admin)
- **Clerk Metadata**:
  ```json
  {
    "role": "admin"
  }
  ```

---

## 🔐 Authentication Flow

### All Users - Initial Landing

```
User opens website (http://localhost:3000)
├─→ NOT logged in (Guest)
│   ├─→ Can browse courses
│   ├─→ Can view course details
│   ├─→ Can view FAQ
│   └─→ CANNOT access cart, checkout, dashboard
│
└─→ Click "Login" or "Sign Up" button
    └─→ Clerk authentication modal opens
        ├─→ Sign In tab
        │   ├─→ Email + Password
        │   └─→ OAuth (Google, GitHub, etc.)
        │
        └─→ Sign Up tab
            ├─→ Email + Password + Name
            └─→ OAuth (Google, GitHub, etc.)
```

### After Successful Login

```
Clerk returns JWT token
├─→ Frontend stores token in memory (Clerk SDK handles this)
├─→ Check user role in Clerk metadata
│   ├─→ role = "admin" → Redirect to Admin Dashboard
│   └─→ role = "user" or no role → Redirect to Home (with user features)
│
└─→ Navigation updates
    ├─→ "Login" button → User avatar + name
    ├─→ Shows "My Dashboard" link
    ├─→ Shows "Cart" icon
    └─→ IF admin: Shows "Admin Panel" link
```

---

## 👤 ROLE 1: Guest User Journey

### **What Guests Can Do:**
- Browse courses
- View course details
- View FAQ
- See donation page
- View About page

### **What Guests CANNOT Do:**
- Add to cart (shows "Login to purchase" button)
- Checkout
- View enrollments
- Make donations
- Access any dashboard

---

### Flow 1: Guest Browsing Courses

```
Step 1: Land on Home Page
├─→ See hero section
├─→ See featured courses grid
└─→ See navigation: [Home] [Courses] [About] [FAQ] [Donate] [Login]

Step 2: Browse Courses
├─→ GET /api/courses
├─→ Display course cards
│   ├─→ Course image
│   ├─→ Course title
│   ├─→ Price
│   ├─→ Level (beginner/intermediate/advanced)
│   └─→ Category
│
└─→ Filter options
    ├─→ By category (programming, design, business)
    ├─→ By level (beginner, intermediate, advanced)
    └─→ By price range

Step 3: Click on Course Card
├─→ Navigate to /courses/{slug}
├─→ GET /api/courses/{id}
├─→ Display full course details
│   ├─→ Course title
│   ├─→ Full description
│   ├─→ Instructor info
│   ├─→ Duration (8 weeks)
│   ├─→ Price
│   └─→ Course sessions (if any)
│
└─→ GET /api/courses/{id}/sessions
    └─→ Display session schedule
        ├─→ Session 1: Dec 1, 10am-12pm
        ├─→ Session 2: Dec 8, 10am-12pm
        └─→ ... (all sessions)

Step 4: Try to Add to Cart
├─→ Click "Add to Cart" button
└─→ Frontend detects NOT logged in
    └─→ Show modal: "Please login to purchase courses"
        └─→ [Login] button → Opens Clerk modal
```

---

### Flow 2: Guest Viewing Donation Page

```
Step 1: Navigate to /donate
├─→ GET /api/donations/config (public endpoint)
└─→ Display donation page
    ├─→ Organization info
    ├─→ PayNow UEN displayed
    ├─→ Donation amount input (disabled)
    └─→ Message: "Login to make a donation"

Step 2: Guest clicks "Donate"
└─→ Redirect to /sign-in with redirect_url=/donate
```

---

## 👤 ROLE 2: Regular User Journey

### **What Regular Users Can Do:**
- Everything guests can do +
- Add courses to cart
- Checkout and pay
- View their enrollments
- Download calendar for enrolled courses
- Make donations
- View donation history
- Update profile

### **What Regular Users CANNOT Do:**
- Create/edit/delete courses
- Manage sessions
- View all users
- View all payments
- Confirm donations
- Access admin panel

---

### Flow 1: Regular User - Complete Purchase Journey

```
Step 1: User Logs In
├─→ Click "Login" button
├─→ Clerk modal opens
├─→ Enter credentials
├─→ Clerk returns JWT token
└─→ Frontend checks: role = "user" (or no role)
    └─→ Redirect to Home page
        └─→ Navigation shows: [Home] [Courses] [About] [FAQ] [Donate] [Cart 🛒] [User Avatar 👤]

Step 2: Browse and Add to Cart
├─→ Browse courses (same as guest)
├─→ Click on course → View details
├─→ Click "Add to Cart" button
│
└─→ Frontend makes API call:
    ├─→ POST /api/cart/items
    │   Headers: { Authorization: "Bearer <JWT_TOKEN>" }
    │   Body: { "course_id": "course-uuid" }
    │
    ├─→ Response: Cart item created
    └─→ Update cart count badge (🛒 1)

Step 3: Add More Courses (Optional)
├─→ Go back to course list
├─→ Add another course to cart
└─→ Cart count updates (🛒 2)

Step 4: View Cart
├─→ Click cart icon (🛒 2)
├─→ Navigate to /cart
├─→ GET /api/cart/items
│   Headers: { Authorization: "Bearer <JWT_TOKEN>" }
│
└─→ Display cart page
    ├─→ List all cart items
    │   ├─→ Course 1: Python Basics - $99.00 [Remove]
    │   └─→ Course 2: Web Dev - $149.00 [Remove]
    │
    ├─→ Total: $248.00
    └─→ [Proceed to Checkout] button

Step 5: Checkout
├─→ Click "Proceed to Checkout"
├─→ Navigate to /checkout
├─→ POST /api/cart/checkout
│   Headers: { Authorization: "Bearer <JWT_TOKEN>" }
│
├─→ Response:
│   {
│     "session_id": "cs_test_...",
│     "checkout_url": "https://checkout.stripe.com/..."
│   }
│
└─→ Redirect to Stripe Checkout page
    └─→ Stripe hosted payment form
        ├─→ Card details
        ├─→ Billing info
        └─→ [Pay $248.00] button

Step 6: Complete Payment
├─→ User enters card details
│   └─→ Test card: 4242 4242 4242 4242
│       ├─→ Expiry: Any future date (e.g., 12/25)
│       └─→ CVC: Any 3 digits (e.g., 123)
│
├─→ Click "Pay" button
├─→ Stripe processes payment
└─→ Stripe redirects to success URL
    └─→ http://localhost:3000/checkout/success?session_id={SESSION_ID}

Step 7: Backend Webhook (Automatic)
├─→ Stripe sends webhook to backend
│   └─→ POST /api/webhooks/stripe
│       └─→ Event: checkout.session.completed
│
├─→ Backend processes:
│   ├─→ Create payment record (status: completed)
│   ├─→ Create enrollment records (one per course)
│   └─→ Clear user's cart
│
└─→ User is now enrolled!

Step 8: View Success Page
├─→ Display success message
│   ├─→ "Payment successful!"
│   ├─→ "You are now enrolled in 2 courses"
│   └─→ [View My Enrollments] button
│
└─→ Click "View My Enrollments"
    └─→ Navigate to /dashboard/enrollments
```

---

### Flow 2: Regular User - View Enrollments

```
Step 1: Go to Dashboard
├─→ Click user avatar → Dropdown menu
├─→ Click "My Dashboard"
└─→ Navigate to /dashboard

Step 2: View Enrollments
├─→ GET /api/enrollments/me
│   Headers: { Authorization: "Bearer <JWT_TOKEN>" }
│
└─→ Display enrollments list
    ├─→ Course 1: Python Basics
    │   ├─→ Enrolled on: Nov 29, 2025
    │   ├─→ Status: Active
    │   ├─→ 8 sessions
    │   └─→ [Download Calendar] [View Details]
    │
    └─→ Course 2: Web Development
        ├─→ Enrolled on: Nov 29, 2025
        ├─→ Status: Active
        ├─→ 10 sessions
        └─→ [Download Calendar] [View Details]

Step 3: Download Calendar
├─→ Click "Download Calendar" button
├─→ POST /api/enrollments/{enrollment_id}/calendar
│   Headers: { Authorization: "Bearer <JWT_TOKEN>" }
│
├─→ Response: ICS file download
└─→ Browser downloads: python-basics-schedule.ics
    └─→ User opens in Calendar app
        └─→ All 8 sessions appear with:
            ├─→ Session dates/times
            ├─→ Location
            └─→ Meeting URL (Zoom link)

Step 4: View Enrollment Details
├─→ Click "View Details"
├─→ Navigate to /dashboard/enrollments/{id}
├─→ GET /api/enrollments/{enrollment_id}
│
└─→ Display detailed view
    ├─→ Course info
    ├─→ All sessions with details
    ├─→ Instructor contact
    └─→ Course materials (future feature)
```

---

### Flow 3: Regular User - Make Donation

```
Step 1: Navigate to Donate Page
├─→ Click "Donate" in navigation
└─→ Navigate to /donate

Step 2: View PayNow Config
├─→ GET /api/donations/config (no auth needed)
└─→ Display donation form
    ├─→ PayNow UEN: 123456789A
    ├─→ QR Code (generated client-side from UEN)
    ├─→ Amount input field
    ├─→ Receipt email (optional)
    └─→ Message/dedication (optional)

Step 3: Make PayNow Transfer
├─→ User scans QR code with banking app
├─→ Banking app opens PayNow transfer
│   ├─→ Recipient: Hud Courses (UEN: 123456789A)
│   └─→ Amount: User enters (e.g., $50.00)
│
└─→ User completes transfer in banking app
    └─→ Payment successful in bank

Step 4: Submit Donation Form
├─→ User fills form on website
│   ├─→ Amount: 5000 (cents)
│   ├─→ Want receipt: Yes
│   ├─→ Receipt email: donor@example.com
│   └─→ Message: "Happy to support!"
│
├─→ Click "Submit Donation"
├─→ POST /api/donations
│   Headers: { Authorization: "Bearer <JWT_TOKEN>" }
│   Body: {
│     "amount_cents": 5000,
│     "wants_receipt": true,
│     "receipt_email": "donor@example.com",
│     "message": "Happy to support!"
│   }
│
└─→ Response: Donation created (status: pending)
    └─→ Reference: DON-20251129120000-ABC123

Step 5: Receive Confirmation Email
├─→ Backend sends email to donor@example.com
└─→ Email content:
    ├─→ Subject: Thank You for Your Donation - DON-...
    ├─→ Amount: S$50.00
    ├─→ Status: Pending Verification
    └─→ "Admin will verify your payment soon"

Step 6: View Donation History
├─→ Navigate to /dashboard/donations
├─→ GET /api/donations/me
│
└─→ Display donations list
    └─→ Donation 1:
        ├─→ Amount: S$50.00
        ├─→ Date: Nov 29, 2025
        ├─→ Status: ⚠ Pending Verification
        └─→ Reference: DON-20251129120000-ABC123

Step 7: Receive Verification Email (After Admin Confirms)
├─→ Admin confirms donation (see admin flow below)
└─→ User receives email:
    ├─→ Subject: Donation Confirmed - DON-...
    ├─→ Amount: S$50.00
    ├─→ Status: ✓ Confirmed
    └─→ Tax receipt information
```

---

## 👨‍💼 ROLE 3: Admin Journey

### **What Admins Can Do:**
- Everything regular users can do +
- Create/edit/delete courses
- Create/edit/delete course sessions
- Generate recurring sessions
- View all users
- View all payments
- View all donations
- Confirm donations
- Manage site content

### **Navigation Differences:**
```
Regular User Nav:
[Home] [Courses] [About] [FAQ] [Donate] [Cart 🛒] [User Avatar 👤]
└─→ Dropdown: [My Dashboard] [Profile] [Logout]

Admin Nav:
[Home] [Courses] [About] [FAQ] [Donate] [Cart 🛒] [👑 Admin] [User Avatar 👤]
└─→ Dropdown: [My Dashboard] [Admin Panel] [Profile] [Logout]
```

---

### Flow 1: Admin - Create Course

```
Step 1: Access Admin Panel
├─→ Click "👑 Admin" in navigation
└─→ Navigate to /admin
    └─→ Admin Dashboard displays
        ├─→ [Courses Management]
        ├─→ [Sessions Management]
        ├─→ [Users Management]
        ├─→ [Payments Tracking]
        └─→ [Donations Management]

Step 2: Go to Course Management
├─→ Click "Courses Management"
├─→ Navigate to /admin/courses
├─→ GET /api/courses (shows all courses)
│
└─→ Display course management page
    ├─→ List of all courses
    │   ├─→ Published courses (green badge)
    │   └─→ Draft courses (gray badge)
    │
    └─→ [+ Create New Course] button

Step 3: Create New Course
├─→ Click "+ Create New Course"
├─→ Navigate to /admin/courses/new
└─→ Display course creation form
    ├─→ Title (required)
    ├─→ Slug (auto-generated from title)
    ├─→ Description (required)
    ├─→ Category dropdown (programming, design, business, marketing, other)
    ├─→ Level dropdown (beginner, intermediate, advanced)
    ├─→ Price in cents (e.g., 9900 for $99.00)
    ├─→ Duration in weeks (e.g., 8)
    ├─→ Image URL
    ├─→ Instructor name (required)
    ├─→ Instructor bio
    ├─→ Instructor image URL
    ├─→ Publish status (checkbox)
    └─→ [Create Course] button

Step 4: Submit Course
├─→ Fill all fields
├─→ Click "Create Course"
├─→ POST /api/admin/courses
│   Headers: { Authorization: "Bearer <ADMIN_JWT_TOKEN>" }
│   Body: {
│     "title": "Advanced Python Programming",
│     "slug": "advanced-python-programming",
│     "description": "Master advanced Python concepts",
│     "category": "programming",
│     "level": "advanced",
│     "price_cents": 14900,
│     "duration_weeks": 12,
│     "image_url": "https://example.com/python.jpg",
│     "instructor_name": "Dr. Jane Smith",
│     "instructor_bio": "PhD in Computer Science",
│     "instructor_image_url": "https://example.com/jane.jpg",
│     "is_published": true
│   }
│
└─→ Response: Course created with ID
    └─→ Redirect to /admin/courses/{id}
        └─→ Show success message: "Course created!"
        └─→ [Add Sessions] button prominent
```

---

### Flow 2: Admin - Generate Course Sessions

```
Step 1: Navigate to Course Sessions
├─→ From course detail page
├─→ Click "Manage Sessions" tab
└─→ Display sessions management
    ├─→ Current sessions: 0
    └─→ [+ Create Single Session] [+ Generate Recurring Sessions]

Step 2: Generate Recurring Sessions
├─→ Click "+ Generate Recurring Sessions"
└─→ Modal/form appears
    ├─→ Frequency: [Daily] [Weekly ✓] [Monthly]
    ├─→ Interval: 1 (every 1 week)
    ├─→ Number of sessions: 12
    ├─→ First session date: Dec 1, 2025
    ├─→ Start time: 10:00 AM
    ├─→ Duration: 120 minutes (2 hours)
    ├─→ Location: "Room 101" or "Online"
    ├─→ Meeting URL: https://zoom.us/j/123456789
    └─→ [Generate Sessions] button

Step 3: Submit Generation
├─→ Click "Generate Sessions"
├─→ POST /api/admin/courses/{course_id}/sessions/generate
│   Headers: { Authorization: "Bearer <ADMIN_JWT_TOKEN>" }
│   Body: {
│     "frequency": "weekly",
│     "interval": 1,
│     "count": 12,
│     "start_date": "2025-12-01T10:00:00Z",
│     "session_duration_minutes": 120,
│     "location": "Room 101",
│     "meeting_url": "https://zoom.us/j/123456789"
│   }
│
└─→ Response:
    {
      "message": "Sessions generated successfully",
      "count": 12,
      "recurrence_group_id": "group-uuid",
      "frequency": "weekly",
      "interval": 1
    }

Step 4: View Generated Sessions
├─→ Page refreshes
└─→ Display 12 sessions
    ├─→ Session 1: Dec 1, 2025, 10:00-12:00
    ├─→ Session 2: Dec 8, 2025, 10:00-12:00
    ├─→ Session 3: Dec 15, 2025, 10:00-12:00
    ├─→ ...
    └─→ Session 12: Feb 16, 2026, 10:00-12:00
        └─→ Each session has [Edit] [Delete] buttons

Step 5: Edit Single Session (Optional)
├─→ Click "Edit" on Session 5
├─→ Modal appears with current values
├─→ Change location to "Room 202"
├─→ PATCH /api/admin/sessions/{session_id}
│   Body: { "location": "Room 202" }
│
└─→ Session updated

Step 6: Delete Entire Recurrence Group (Optional)
├─→ Click "Delete" on any session
├─→ Modal asks: "Delete only this session or entire series?"
│   ├─→ [Delete This Session Only]
│   └─→ [Delete All 12 Sessions] ← Admin clicks this
│
├─→ DELETE /api/admin/sessions/{session_id}?delete_recurrence_group=true
└─→ All 12 sessions deleted
```

---

### Flow 3: Admin - Manage Donations

```
Step 1: Navigate to Donations Management
├─→ Click "Donations Management" in Admin Panel
├─→ Navigate to /admin/donations
├─→ GET /api/admin/donations?status=pending
│   Headers: { Authorization: "Bearer <ADMIN_JWT_TOKEN>" }
│
└─→ Display donations dashboard
    ├─→ Filter tabs:
    │   ├─→ [All] [Pending ⚠ 3] [Confirmed ✓ 15]
    │   └─→ Currently on "Pending" tab
    │
    └─→ Pending donations list:
        ├─→ Donation 1:
        │   ├─→ Donor: john@example.com
        │   ├─→ Amount: S$50.00
        │   ├─→ Date: Nov 29, 2025 12:00 PM
        │   ├─→ Reference: DON-20251129120000-ABC123
        │   ├─→ Message: "Happy to support!"
        │   └─→ [View Details] [Confirm Payment]
        │
        ├─→ Donation 2: S$100.00
        └─→ Donation 3: S$25.00

Step 2: Verify Payment in Bank
├─→ Admin logs into bank account (external)
├─→ Check PayNow transactions
└─→ Find transfer:
    ├─→ From: John Doe (john@example.com)
    ├─→ Amount: S$50.00
    ├─→ Date: Nov 29, 2025 12:00 PM
    └─→ ✓ Payment confirmed in bank

Step 3: Confirm Donation
├─→ Back in admin panel
├─→ Click "Confirm Payment" on Donation 1
├─→ Confirmation modal appears
│   ├─→ "Confirm you received S$50.00 from john@example.com?"
│   ├─→ Reference: DON-20251129120000-ABC123
│   ├─→ Optional admin note: [text field]
│   └─→ [Cancel] [Confirm Payment]
│
├─→ Click "Confirm Payment"
├─→ PATCH /api/admin/donations/{donation_id}
│   Headers: { Authorization: "Bearer <ADMIN_JWT_TOKEN>" }
│   Body: { "confirmed": true }
│
└─→ Response: Donation confirmed
    ├─→ Donation status: pending → confirmed
    ├─→ Payment status: pending → completed
    ├─→ confirmed_by_user_id: admin_clerk_id
    └─→ confirmed_at: 2025-11-29T12:05:00Z

Step 4: Email Sent to Donor (Automatic)
└─→ Backend sends verification email
    ├─→ To: john@example.com
    ├─→ Subject: Donation Confirmed - DON-...
    └─→ Content:
        ├─→ ✓ Success icon
        ├─→ "Donation Confirmed!"
        ├─→ Amount: S$50.00
        ├─→ Reference: DON-20251129120000-ABC123
        └─→ Tax receipt information

Step 5: Donation Moves to Confirmed Tab
├─→ Donation removed from "Pending" tab
├─→ Badge updates: [Pending ⚠ 2] [Confirmed ✓ 16]
└─→ Click "Confirmed" tab
    └─→ Donation appears in confirmed list
        └─→ Shows: ✓ confirmed badge, admin who confirmed, timestamp
```

---

### Flow 4: Admin - View All Users

```
Step 1: Navigate to Users Management
├─→ Click "Users Management"
├─→ Navigate to /admin/users
├─→ GET /api/admin/users
│
└─→ Display users list
    ├─→ User 1:
    │   ├─→ Name: John Doe
    │   ├─→ Email: john@example.com
    │   ├─→ Role: User
    │   ├─→ Joined: Nov 15, 2025
    │   ├─→ Enrollments: 2 courses
    │   └─→ [View Details]
    │
    ├─→ User 2:
    │   ├─→ Name: Jane Smith
    │   ├─→ Email: jane@example.com
    │   ├─→ Role: Admin
    │   ├─→ Joined: Nov 1, 2025
    │   └─→ Enrollments: 5 courses
    │
    └─→ ... (all users)

Step 2: View User Details
├─→ Click "View Details" on User 1
├─→ Navigate to /admin/users/{user_id}
├─→ GET /api/admin/users/{user_id}
│
└─→ Display user profile
    ├─→ Personal info
    ├─→ Enrollment history
    ├─→ Payment history
    ├─→ Donation history
    └─→ Activity log
```

---

### Flow 5: Admin - View Payments

```
Step 1: Navigate to Payments Tracking
├─→ Click "Payments Tracking"
├─→ Navigate to /admin/payments
├─→ GET /api/admin/payments
│
└─→ Display payments dashboard
    ├─→ Total revenue: $15,248.00
    ├─→ This month: $3,450.00
    ├─→ Payment methods breakdown:
    │   ├─→ Stripe: $14,500.00 (95%)
    │   └─→ PayNow: $748.00 (5%)
    │
    └─→ Recent payments list:
        ├─→ Payment 1:
        │   ├─→ User: john@example.com
        │   ├─→ Amount: $248.00
        │   ├─→ Method: Stripe
        │   ├─→ Status: ✓ Completed
        │   ├─→ Date: Nov 29, 2025
        │   ├─→ Courses: 2 (Python Basics, Web Dev)
        │   └─→ Reference: cs_test_...
        │
        └─→ ... (all payments)
```

---

## 📱 Component Visibility Matrix

### Navigation Bar

| Component | Guest | User | Admin |
|-----------|-------|------|-------|
| Logo | ✅ | ✅ | ✅ |
| Home | ✅ | ✅ | ✅ |
| Courses | ✅ | ✅ | ✅ |
| About | ✅ | ✅ | ✅ |
| FAQ | ✅ | ✅ | ✅ |
| Donate | ✅ | ✅ | ✅ |
| Cart Icon | ❌ | ✅ | ✅ |
| Admin Icon (👑) | ❌ | ❌ | ✅ |
| Login Button | ✅ | ❌ | ❌ |
| User Avatar | ❌ | ✅ | ✅ |

### User Avatar Dropdown

| Menu Item | Guest | User | Admin |
|-----------|-------|------|-------|
| My Dashboard | ❌ | ✅ | ✅ |
| Admin Panel | ❌ | ❌ | ✅ |
| Profile Settings | ❌ | ✅ | ✅ |
| Logout | ❌ | ✅ | ✅ |

### Course Card Actions

| Action | Guest | User | Admin |
|--------|-------|------|-------|
| View Details | ✅ | ✅ | ✅ |
| Add to Cart | Shows "Login" | ✅ | ✅ |
| Edit Course | ❌ | ❌ | ✅ |
| Delete Course | ❌ | ❌ | ❌* |

*Admin can delete from admin panel, not from public course card

### Dashboard Pages Access

| Page | Guest | User | Admin |
|------|-------|------|-------|
| /dashboard | ❌ → Login | ✅ | ✅ |
| /dashboard/enrollments | ❌ → Login | ✅ | ✅ |
| /dashboard/donations | ❌ → Login | ✅ | ✅ |
| /dashboard/profile | ❌ → Login | ✅ | ✅ |
| /admin | ❌ → 403 | ❌ → 403 | ✅ |
| /admin/courses | ❌ → 403 | ❌ → 403 | ✅ |
| /admin/sessions | ❌ → 403 | ❌ → 403 | ✅ |
| /admin/users | ❌ → 403 | ❌ → 403 | ✅ |
| /admin/payments | ❌ → 403 | ❌ → 403 | ✅ |
| /admin/donations | ❌ → 403 | ❌ → 403 | ✅ |

---

## 🔒 API Endpoint Access Matrix

### Public Endpoints (No Auth Required)

| Endpoint | Guest | User | Admin |
|----------|-------|------|-------|
| GET /api/courses | ✅ | ✅ | ✅ |
| GET /api/courses/{id} | ✅ | ✅ | ✅ |
| GET /api/courses/{id}/sessions | ✅ | ✅ | ✅ |
| GET /api/donations/config | ✅ | ✅ | ✅ |

### User Endpoints (Auth Required)

| Endpoint | Guest | User | Admin |
|----------|-------|------|-------|
| POST /api/user/profile | ❌ 401 | ✅ | ✅ |
| GET /api/cart/items | ❌ 401 | ✅ | ✅ |
| POST /api/cart/items | ❌ 401 | ✅ | ✅ |
| DELETE /api/cart/items/{id} | ❌ 401 | ✅ | ✅ |
| POST /api/cart/checkout | ❌ 401 | ✅ | ✅ |
| GET /api/enrollments/me | ❌ 401 | ✅ | ✅ |
| GET /api/enrollments/{id} | ❌ 401 | ✅ Own only | ✅ |
| POST /api/enrollments/{id}/calendar | ❌ 401 | ✅ Own only | ✅ |
| POST /api/donations | ❌ 401 | ✅ | ✅ |
| GET /api/donations/me | ❌ 401 | ✅ | ✅ |

### Admin Endpoints (Admin Role Required)

| Endpoint | Guest | User | Admin |
|----------|-------|------|-------|
| POST /api/admin/courses | ❌ 401 | ❌ 403 | ✅ |
| PATCH /api/admin/courses/{id} | ❌ 401 | ❌ 403 | ✅ |
| DELETE /api/admin/courses/{id} | ❌ 401 | ❌ 403 | ✅ |
| POST /api/admin/courses/{id}/sessions | ❌ 401 | ❌ 403 | ✅ |
| POST /api/admin/courses/{id}/sessions/generate | ❌ 401 | ❌ 403 | ✅ |
| PATCH /api/admin/sessions/{id} | ❌ 401 | ❌ 403 | ✅ |
| DELETE /api/admin/sessions/{id} | ❌ 401 | ❌ 403 | ✅ |
| GET /api/admin/users | ❌ 401 | ❌ 403 | ✅ |
| GET /api/admin/payments | ❌ 401 | ❌ 403 | ✅ |
| GET /api/admin/donations | ❌ 401 | ❌ 403 | ✅ |
| PATCH /api/admin/donations/{id} | ❌ 401 | ❌ 403 | ✅ |

**Error Codes:**
- 401 Unauthorized: No valid JWT token
- 403 Forbidden: Valid token but insufficient permissions (not admin)

---

## 🎨 Frontend Implementation Guide

### 1. Check User Role

```typescript
import { useUser } from '@clerk/clerk-react'

function MyComponent() {
  const { user } = useUser()

  const isAdmin = user?.publicMetadata?.role === 'admin'
  const isAuthenticated = !!user

  return (
    <>
      {/* Show to everyone */}
      <PublicContent />

      {/* Show only to authenticated users */}
      {isAuthenticated && <UserContent />}

      {/* Show only to admins */}
      {isAdmin && <AdminContent />}
    </>
  )
}
```

### 2. Protect Routes

```typescript
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react'

// User route protection
function UserDashboard() {
  return (
    <>
      <SignedIn>
        <DashboardContent />
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  )
}

// Admin route protection
function AdminPanel() {
  const { user } = useUser()
  const isAdmin = user?.publicMetadata?.role === 'admin'

  if (!user) return <RedirectToSignIn />
  if (!isAdmin) return <div>403 - Access Denied</div>

  return <AdminContent />
}
```

### 3. Conditional Navigation

```typescript
function Navigation() {
  const { user } = useUser()
  const isAdmin = user?.publicMetadata?.role === 'admin'

  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/courses">Courses</Link>
      <Link to="/about">About</Link>
      <Link to="/faq">FAQ</Link>
      <Link to="/donate">Donate</Link>

      {/* Show cart only to authenticated users */}
      {user && <Link to="/cart">🛒 Cart</Link>}

      {/* Show admin link only to admins */}
      {isAdmin && <Link to="/admin">👑 Admin</Link>}

      {/* Show login or user menu */}
      {!user ? (
        <Link to="/sign-in">Login</Link>
      ) : (
        <UserMenu isAdmin={isAdmin} />
      )}
    </nav>
  )
}
```

---

## 🎯 Summary for Frontend Designer

### Tell your AI designer:

**"We have 3 user roles:**

1. **Guest (not logged in)**
   - Can browse courses and view details
   - Cannot add to cart or purchase
   - Show "Login to purchase" on course cards

2. **Regular User (logged in, role: "user" or no role)**
   - Can browse, add to cart, checkout, view enrollments, make donations
   - Navigation shows: Cart icon, User avatar
   - Can access /dashboard routes
   - Cannot access /admin routes

3. **Admin (logged in, role: "admin" in Clerk metadata)**
   - Can do everything users can do
   - Plus: Create/edit courses, manage sessions, confirm donations
   - Navigation shows: Cart icon, Admin icon (👑), User avatar
   - Can access /admin routes

**Complete user journeys:**
- Regular User: Browse → Add to Cart → Checkout with Stripe → View Enrollments → Download Calendar
- Admin: Create Course → Generate 12 Weekly Sessions → Manage Donations → Confirm Payments

**All flows are documented above with step-by-step API calls and UI states.**"

---

**Use this document to guide your frontend implementation!** 🚀
