# Admin Setup Guide

## Step 1: Set Up Admin User in Clerk

Since we're using Clerk for authentication, you need to:

1. **Sign up for an account in your app**:
   - Go to http://localhost:8080
   - Click "Sign In" or go to http://localhost:8080/auth-test
   - Sign up with your email (this will be your admin account)
   - **Important**: Copy your Clerk User ID after signing in

2. **Get your Clerk User ID**:
   - After signing in, go to http://localhost:8080/auth-test
   - Click "Show JWT Token"
   - Your user ID is in the JWT token, OR
   - Go to Clerk Dashboard → Users → Find your user → Copy User ID
   - Example format: `user_2a...` (starts with `user_`)

## Step 2: Add Admin Role in Supabase

1. **Go to Supabase Dashboard**:
   - URL: https://supabase.com/dashboard
   - Navigate to your project: `ieraovjkhfuoniargysn`

2. **Open SQL Editor**:
   - In left sidebar, click "SQL Editor"
   - Click "New Query"

3. **Run this SQL to create users table (if not exists)**:
```sql
-- Create users table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.users (
    user_id TEXT PRIMARY KEY,
    email TEXT,
    first_name TEXT,
    last_name TEXT,
    role TEXT DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on role for faster queries
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
```

4. **Insert your admin user** (replace `YOUR_CLERK_USER_ID` with your actual Clerk user ID):
```sql
-- Insert admin user
INSERT INTO public.users (user_id, email, role)
VALUES ('YOUR_CLERK_USER_ID', 'your-email@example.com', 'admin')
ON CONFLICT (user_id)
DO UPDATE SET role = 'admin';
```

Example:
```sql
INSERT INTO public.users (user_id, email, role)
VALUES ('user_2aBC123xyz', 'admin@example.com', 'admin')
ON CONFLICT (user_id)
DO UPDATE SET role = 'admin';
```

5. **Verify admin user was created**:
```sql
SELECT * FROM public.users WHERE role = 'admin';
```

## Step 3: Access Admin Panel

Once your user has the `admin` role in the database:

1. **Login to your app**: http://localhost:8080
2. **Navigate to Admin Panel**: http://localhost:8080/admin
3. **You should see**:
   - Course Management (Create, Edit, Delete)
   - Session Management
   - User Management
   - Enrollment Management

## Step 4: Create a New Course

From the Admin Panel:

1. Click "Create New Course"
2. Fill in the form:
   - **Title**: Course name (e.g., "React Fundamentals")
   - **Slug**: URL-friendly name (e.g., "react-fundamentals")
   - **Description**: Full course description
   - **Type**: Select online/hybrid/in-person
   - **Price**: Enter price in dollars (will be converted to cents)
   - **Capacity**: Max students (optional)
   - **Tags**: Add tags like "web", "react", "beginner"
   - **Featured**: Check if you want it in hero section
   - **Thumbnail URL**: Image URL for course card
3. Click "Create Course"
4. Course will appear immediately on the Courses page

## Quick Reference: Your Credentials

**Frontend URL**: http://localhost:8080
**Backend URL**: http://localhost:8000
**Backend API Docs**: http://localhost:8000/docs

**Supabase Project**: ieraovjkhfuoniargysn
**Database URL**: postgresql://postgres:!Massword123@db.ieraovjkhfuoniargysn.supabase.co:5432/postgres

**Clerk Publishable Key**: pk_test_ZGFyaW5nLWtpd2ktODQuY2xlcmsuYWNjb3VudHMuZGV2JA

## Troubleshooting

### "Unauthorized" or "Access Denied"
- Make sure you're logged in with the account you set as admin
- Verify in Supabase that your user_id has role='admin'
- Check browser console for auth errors

### Can't find Clerk User ID
- Go to http://localhost:8080/auth-test
- Click "Show JWT Token"
- Decode the JWT at https://jwt.io (paste the token)
- Look for the "sub" field - that's your user ID

### Admin panel not showing
- The admin panel will be created in the next step
- For now, you can use the backend API docs at http://localhost:8000/docs
- Navigate to POST /api/admin/courses endpoint
