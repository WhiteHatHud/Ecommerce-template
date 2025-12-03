# 👑 Admin API Guide

Complete guide for admin endpoints and functionality.

---

## 🔐 Admin Access

### Setting Up Admin Role

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Navigate to **Users**
3. Click on your user
4. Go to **Metadata** tab
5. Under **Public metadata**, add:
```json
{
  "role": "admin"
}
```
6. Click **Save**

Now when you sign in, your JWT token will include the admin role.

---

## 📋 Admin Endpoints

All admin endpoints require:
- **Authentication**: Bearer token from Clerk
- **Authorization**: User must have `role: "admin"` in public_metadata

---

## 👥 User Management

### List All Users
```
GET /api/admin/users?limit=100&offset=0
```

**Response:**
```json
[
  {
    "user_id": "user_xxxxx",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role": "user",
    "created_at": 1234567890,
    "enrollment_count": 3
  }
]
```

### Get User Statistics
```
GET /api/admin/users/stats
```

**Response:**
```json
{
  "total_users": 150,
  "total_enrollments": 450,
  "total_revenue_cents": 1500000
}
```

### Update User Role
```
PATCH /api/admin/users/{user_id}/role
Content-Type: application/json

{
  "role": "admin"
}
```

### Get User's Enrollments
```
GET /api/admin/users/{user_id}/enrollments
```

### Get User's Payments
```
GET /api/admin/users/{user_id}/payments
```

---

## 📚 Course Management

### List All Courses (including inactive)
```
GET /api/admin/courses?status=active
```

### Create Course (JSON)
```
POST /api/admin/courses
Content-Type: application/json

{
  "title": "Python Mastery",
  "slug": "python-mastery",
  "description": "Master Python programming",
  "type": "online",
  "price_cents": 9900,
  "capacity": 30,
  "currency": "SGD",
  "status": "active",
  "tags": ["python", "programming"],
  "is_featured": true,
  "hero_title": "Become a Python Expert",
  "hero_description": "Learn from scratch to advanced",
  "thumbnail_url": null
}
```

### Create Course with Image Upload
```
POST /api/admin/courses/with-image
Content-Type: multipart/form-data

title: Python Mastery
slug: python-mastery
description: Master Python programming
type: online
price_cents: 9900
capacity: 30
currency: SGD
status: active
tags: ["python","programming"]
is_featured: true
hero_title: Become a Python Expert
hero_description: Learn from scratch to advanced
image: [image file, max 2MB, JPEG/PNG/WebP]
```

**Image Requirements:**
- Max size: 2MB
- Formats: JPEG, PNG, WebP
- Image stored as base64 data URL in database

**cURL Example:**
```bash
curl -X POST http://localhost:8000/api/admin/courses/with-image \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "title=Python Mastery" \
  -F "slug=python-mastery" \
  -F "description=Master Python programming" \
  -F "type=online" \
  -F "price_cents=9900" \
  -F "capacity=30" \
  -F "currency=SGD" \
  -F "status=active" \
  -F 'tags=["python","programming"]' \
  -F "is_featured=true" \
  -F "hero_title=Become a Python Expert" \
  -F "hero_description=Learn from scratch to advanced" \
  -F "image=@/path/to/image.jpg"
```

### Update Course
```
PATCH /api/admin/courses/{course_id}
Content-Type: application/json

{
  "title": "Updated Title",
  "price_cents": 0,
  "is_featured": false,
  "status": "inactive"
}
```

**Note:** Only include fields you want to update.

### Delete Course
```
DELETE /api/admin/courses/{course_id}
```

**Note:** Will fail if course has enrollments. Archive instead by setting status to "archived".

---

## 💰 Payment/Transaction Management

### List All Payments
```
GET /api/admin/payments?status=completed&limit=100
```

**Query Parameters:**
- `status`: Filter by status (completed/pending/failed)
- `provider`: Filter by provider (stripe/paynow)
- `limit`: Results per page (max 500)
- `offset`: Pagination offset

**Response:**
```json
[
  {
    "id": "uuid",
    "user_id": "user_xxxxx",
    "user_email": "user@example.com",
    "amount_cents": 9900,
    "currency": "SGD",
    "provider": "stripe",
    "status": "completed",
    "created_at": "2025-11-28T10:00:00Z",
    "course_titles": ["Python Mastery", "Web Dev Bootcamp"]
  }
]
```

### Get Transaction Statistics
```
GET /api/admin/payments/stats
```

**Response:**
```json
{
  "total_revenue_cents": 1500000,
  "total_transactions": 200,
  "completed_transactions": 180,
  "pending_transactions": 15,
  "failed_transactions": 5,
  "stripe_revenue_cents": 1400000,
  "paynow_revenue_cents": 100000
}
```

### Get Payment Details
```
GET /api/admin/payments/{payment_id}
```

Returns full payment details including associated enrollments and courses.

---

## 📊 Common Admin Tasks

### 1. Create a Free Course
```json
{
  "title": "Free Introduction to Coding",
  "slug": "free-intro-coding",
  "type": "online",
  "price_cents": 0,
  "status": "active",
  "is_featured": false
}
```

### 2. Feature a Course on Homepage
```json
{
  "is_featured": true,
  "hero_title": "Master Python in 6 Weeks",
  "hero_description": "From beginner to pro with hands-on projects"
}
```

### 3. Archive a Course
```json
{
  "status": "archived"
}
```

### 4. Make User an Admin
```json
{
  "role": "admin"
}
```

### 5. Review All Pending Payments
```
GET /api/admin/payments?status=pending
```

---

## 🖼️ Image Upload Details

### Uploading Course Images

When creating a course with an image:

1. **File Size**: Maximum 2MB
2. **Formats**: JPEG, JPG, PNG, WebP
3. **Storage**: Images stored as base64 data URLs in database
4. **Validation**: Automatic size and type checking

**Example (using Python requests):**
```python
import requests

with open('course-image.jpg', 'rb') as img:
    files = {'image': img}
    data = {
        'title': 'Python Course',
        'slug': 'python-course',
        'type': 'online',
        'price_cents': 9900,
        # ... other fields
    }

    response = requests.post(
        'http://localhost:8000/api/admin/courses/with-image',
        headers={'Authorization': f'Bearer {token}'},
        data=data,
        files=files
    )
```

**Error Response (file too large):**
```json
{
  "detail": "Image size must be less than 2MB. Current size: 3.45MB"
}
```

**Error Response (invalid type):**
```json
{
  "detail": "Invalid file type. Allowed: image/jpeg, image/jpg, image/png, image/webp"
}
```

---

## 🔍 Testing Admin Endpoints

### Using Swagger UI

1. Go to http://localhost:8000/docs
2. Click "Authorize"
3. Enter: `Bearer YOUR_ADMIN_JWT_TOKEN`
4. Admin endpoints will now be accessible

### Using cURL

```bash
# Get admin token first
TOKEN="your_admin_jwt_token_here"

# List all users
curl -X GET http://localhost:8000/api/admin/users \
  -H "Authorization: Bearer $TOKEN"

# Create course
curl -X POST http://localhost:8000/api/admin/courses \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Course",
    "slug": "test-course",
    "type": "online",
    "price_cents": 5000,
    "status": "active",
    "tags": ["test"]
  }'

# Upload course with image
curl -X POST http://localhost:8000/api/admin/courses/with-image \
  -H "Authorization: Bearer $TOKEN" \
  -F "title=Image Test" \
  -F "slug=image-test" \
  -F "type=online" \
  -F "price_cents=5000" \
  -F "status=active" \
  -F 'tags=["test"]' \
  -F "image=@course-thumbnail.jpg"
```

---

## ⚠️ Security Notes

1. **Admin Only**: All these endpoints require admin role
2. **No Bypass**: Cannot access without proper JWT + role
3. **Clerk Integration**: User roles managed in Clerk
4. **Image Validation**: All uploads validated for size/type
5. **Delete Protection**: Cannot delete courses with enrollments

---

## 📝 Summary

### Admin Capabilities

✅ **User Management**
- View all users
- Update user roles (admin/user)
- View user enrollments & payments
- See platform statistics

✅ **Course Management**
- Create courses (with/without images)
- Update course details
- Set free/paid pricing
- Feature courses on homepage
- Archive/delete courses
- Upload course thumbnails (max 2MB)

✅ **Transaction Review**
- View all payments
- Filter by status/provider
- See transaction statistics
- Track revenue
- View payment details

---

**Ready to manage your platform!** 🚀
