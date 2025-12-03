# 🧪 API Testing Guide

This guide shows you how to test your backend API endpoints using Clerk JWT authentication.

---

## 🚀 Quick Start

### 1. Start Both Servers

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 2. Sign Up / Sign In

1. Go to http://localhost:3000
2. Click "Sign Up" to create an account (or "Sign In" if you already have one)
3. Complete the Clerk signup flow

### 3. Get Your JWT Token

1. After signing in, click "Go to API Testing Dashboard" or go to http://localhost:3000/test-token
2. Click "Get JWT Token"
3. Copy the token from the text area

---

## 🔑 How to Use JWT Tokens

### Option 1: Using the Web Interface (Easiest)

1. Go to http://localhost:3000/test-token
2. Click the test buttons to try different endpoints
3. View the results on the page

### Option 2: Using cURL (Terminal)

The test page shows you ready-to-copy cURL commands. Example:

```bash
curl -X GET http://localhost:8000/api/user/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### Option 3: Using the API Docs (Swagger UI)

1. Go to http://localhost:8000/docs
2. Click "Authorize" button at the top right
3. Enter: `Bearer YOUR_JWT_TOKEN_HERE`
4. Click "Authorize"
5. Now you can test all endpoints with the "Try it out" button

---

## 📋 Available Endpoints

### Public Endpoints (No Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| GET | `/health` | Health status |
| GET | `/api/courses` | List all courses |
| GET | `/api/courses/featured` | Get featured courses |
| GET | `/api/courses/{id}` | Get course details |
| GET | `/api/courses/{id}/sessions` | Get course sessions |

### Authenticated Endpoints (Requires JWT)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/me` | Get current user |
| PATCH | `/api/user/me` | Update user profile |
| GET | `/api/cart` | Get user's cart |
| POST | `/api/cart/items` | Add course to cart |
| PATCH | `/api/cart/items/{id}` | Update cart item |
| DELETE | `/api/cart/items/{id}` | Remove from cart |

---

## 🧪 Testing Examples

### Test 1: Get Current User

```bash
curl -X GET http://localhost:8000/api/user/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response:**
```json
{
  "user_id": "user_xxxxx",
  "email": "your@email.com",
  "first_name": null,
  "last_name": null,
  "role": null
}
```

### Test 2: Get Courses (No Auth)

```bash
curl -X GET http://localhost:8000/api/courses
```

**Expected Response:**
```json
[
  {
    "id": "uuid-here",
    "title": "Introduction to Python",
    "slug": "intro-python",
    "description": "Learn Python from scratch",
    "type": "online",
    "price_cents": 9900,
    "currency": "SGD",
    "is_free": false,
    "tags": ["programming", "python", "beginner"],
    "thumbnail_url": null,
    "is_featured": true
  }
]
```

### Test 3: Get Cart

```bash
curl -X GET http://localhost:8000/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response:**
```json
{
  "items": [],
  "total_cents": 0,
  "total_items": 0,
  "currency": "SGD"
}
```

### Test 4: Add to Cart

```bash
curl -X POST http://localhost:8000/api/cart/items \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "course_id": "YOUR_COURSE_ID_HERE",
    "quantity": 1
  }'
```

### Test 5: Get Featured Courses

```bash
curl -X GET http://localhost:8000/api/courses/featured
```

### Test 6: Filter Free Courses

```bash
curl -X GET "http://localhost:8000/api/courses?is_free=true"
```

### Test 7: Filter by Type

```bash
curl -X GET "http://localhost:8000/api/courses?type=online"
```

---

## 🔧 Setting Up Admin User

To test admin endpoints (Phase 5), you need to set admin role:

1. Go to Clerk Dashboard (https://dashboard.clerk.com)
2. Navigate to Users
3. Click on your user
4. Go to "Metadata" tab
5. Under "Public metadata", add:
```json
{
  "role": "admin"
}
```
6. Click Save

Now when you get a new JWT token, it will include the admin role.

---

## 🐛 Troubleshooting

### Error: "Module not found: email-validator"
```bash
cd backend
source venv/bin/activate
pip install email-validator
```

### Error: "Invalid token" or "Token has expired"
- JWT tokens expire after some time
- Go to http://localhost:3000/test-token and click "Get JWT Token" again
- Use the new token

### Error: "CORS error"
- Make sure backend is running on port 8000
- Check that `CORS_ORIGINS` in backend/.env includes `http://localhost:3000`

### Error: "Course not found" when adding to cart
- First, get a course ID by calling `GET /api/courses`
- Copy the `id` field from one of the courses
- Use that ID in your add to cart request

---

## 📊 Testing Workflow

1. **Start servers** (backend + frontend)
2. **Sign up/in** via frontend
3. **Get JWT token** from /test-token page
4. **Test public endpoints** (no auth needed)
   - GET /api/courses
   - GET /api/courses/featured
5. **Test authenticated endpoints** with JWT
   - GET /api/user/me
   - GET /api/cart
6. **Test write operations**
   - POST /api/cart/items (add course)
   - PATCH /api/cart/items/{id} (update quantity)
   - DELETE /api/cart/items/{id} (remove)

---

## 🎯 Next Steps

After testing all endpoints successfully, you're ready for **Phase 3: Frontend Implementation**!

Phase 3 will build:
- Course listing page with cards
- Course detail pages
- Shopping cart UI
- User dashboard
- Full integration with all backend APIs

---

**Happy Testing!** 🚀
