# 🔗 Phase 4: Backend Integration Plan

**Goal**: Systematically integrate backend API endpoints into the existing newfrontend in phases with testing.

**Current Status**: Frontend structure analyzed, ready for integration.

---

## 📊 Frontend Analysis Summary

### ✅ What's Already Built

**Technology Stack:**
- ✅ Vite + React 18 + TypeScript
- ✅ Clerk authentication (`@clerk/clerk-react`)
- ✅ TanStack Query (`@tanstack/react-query`)
- ✅ Axios for HTTP requests
- ✅ Zustand for state management
- ✅ React Router DOM for routing
- ✅ Shadcn/ui components (Radix UI)
- ✅ TailwindCSS for styling
- ✅ React Hook Form + Zod for forms

**Pages Already Created:**
- ✅ `/` - Index (Home)
- ✅ `/courses` - Course listing
- ✅ `/courses/:id` - Course detail
- ✅ `/about` - About page
- ✅ `/contact` - Contact page
- ✅ `/donate` - Donation page
- ✅ `/newborn-services` - Newborn services
- ✅ `/cart` - Shopping cart
- ✅ `/sign-in` - Sign in
- ✅ `/sign-up` - Sign up
- ✅ `*` - 404 Not Found

**State Management (Zustand):**
- ✅ `cartStore.ts` - Cart state
- ✅ `courseStore.ts` - Course state
- ✅ `userStore.ts` - User state

**API Service Layer:**
- ✅ `services/api.ts` - Axios instance with interceptors
- ✅ API methods defined (coursesApi, cartApi, enrollmentApi, paymentApi)
- ⚠️ **Currently using mock data** - needs real backend integration

**TypeScript Types:**
- ✅ Course, Cart, User, Enrollment interfaces defined
- ⚠️ **Need to align with backend models**

---

## 🎯 Integration Strategy

### Phase 4 will be divided into 6 sub-phases:

1. **Phase 4.1**: Environment & API Configuration
2. **Phase 4.2**: Course Listing & Detail Pages
3. **Phase 4.3**: Shopping Cart Integration
4. **Phase 4.4**: Checkout & Stripe Integration
5. **Phase 4.5**: User Dashboard & Enrollments
6. **Phase 4.6**: Admin Panel & Donations

Each phase includes:
- ✅ Implementation steps
- ✅ Testing checklist
- ✅ Verification commands

---

## 📋 Phase 4.1: Environment & API Configuration

### Objectives:
- Configure environment variables
- Update API base URL
- Wire Clerk authentication to API
- Update TypeScript types to match backend

### Tasks:

#### 1.1 Create `.env` File

**File**: `newfrontend/.env`

```env
# API Configuration
VITE_API_URL=http://localhost:8000

# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

# Stripe (for later)
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

#### 1.2 Update API Service with Clerk Auth

**File**: `newfrontend/src/services/api.ts`

**Current Issue**: Auth interceptor is commented out

**Fix**: Wire Clerk getToken to request interceptor

**Implementation:**
```typescript
import { useAuth } from '@clerk/clerk-react';

// Update request interceptor to use Clerk
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Get Clerk token
    const { getToken } = useAuth();
    const token = await getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
```

**Problem**: `useAuth` can't be called outside component
**Solution**: Create auth helper hook

#### 1.3 Create Auth Helper Hook

**New File**: `newfrontend/src/hooks/useAuthenticatedApi.ts`

```typescript
import { useAuth } from '@clerk/clerk-react';
import { useEffect } from 'react';
import api from '@/services/api';

export function useAuthenticatedApi() {
  const { getToken } = useAuth();

  useEffect(() => {
    // Add request interceptor
    const interceptor = api.interceptors.request.use(
      async (config) => {
        const token = await getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      }
    );

    // Cleanup
    return () => {
      api.interceptors.request.eject(interceptor);
    };
  }, [getToken]);
}
```

#### 1.4 Update TypeScript Types

**File**: `newfrontend/src/types/index.ts`

**Current**: Frontend types don't match backend
**Fix**: Update to match backend models

**Add/Update Types:**
```typescript
// Update Course interface to match backend
export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string; // 'programming' | 'design' | 'business' | 'marketing' | 'other'
  level: 'beginner' | 'intermediate' | 'advanced';
  price_cents: number; // Backend uses cents
  duration_weeks: number;
  image_url: string | null;
  instructor_name: string;
  instructor_bio: string | null;
  instructor_image_url: string | null;
  is_published: boolean;
  created_at: string;
}

// Add Session interface
export interface CourseSession {
  id: string;
  course_id: string;
  session_number: number;
  start_time_utc: string;
  end_time_utc: string;
  location: string | null;
  meeting_url: string | null;
  recurrence_group_id: string | null;
  created_at: string;
}

// Update CartItem to match backend
export interface CartItem {
  id: string;
  user_id: string;
  course_id: string;
  created_at: string;
  course: Course; // Expanded from backend
}

// Add Enrollment interface
export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'cancelled';
  enrolled_at: string;
  course: Course;
}

// Add Donation interfaces
export interface Donation {
  id: string;
  payment_id: string;
  user_id: string;
  wants_receipt: boolean;
  receipt_email: string | null;
  message: string | null;
  confirmed_by_user_id: string | null;
  confirmed_at: string | null;
  created_at: string;
}
```

#### 1.5 Update API Base URL

**File**: `newfrontend/src/services/api.ts`

**Change**:
```typescript
// Before
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// After
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
```

**Note**: Backend routes already include `/api` prefix

### Testing Phase 4.1

```bash
# 1. Check environment variables
cd newfrontend
cat .env

# 2. Start frontend
npm run dev

# 3. Open browser to http://localhost:5173
# 4. Check console for API errors
# 5. Verify Clerk loads (should see login button)
```

**Success Criteria:**
- ✅ Frontend starts without errors
- ✅ Clerk loads successfully
- ✅ API URL points to backend (http://localhost:8000)
- ✅ No TypeScript errors

---

## 📋 Phase 4.2: Course Listing & Detail Pages

### Objectives:
- Replace mock course data with real backend API
- Fetch courses from `GET /api/courses`
- Fetch course details from `GET /api/courses/{id}`
- Fetch course sessions from `GET /api/courses/{id}/sessions`

### Tasks:

#### 2.1 Update Course API Service

**File**: `newfrontend/src/services/api.ts`

**Update coursesApi:**
```typescript
export const coursesApi = {
  // Get all courses
  getAll: (params?: {
    category?: string;
    level?: string;
    featured?: boolean;
    is_published?: boolean;
  }) => api.get('/api/courses', { params }),

  // Get single course
  getById: (id: string) => api.get(`/api/courses/${id}`),

  // Get course sessions
  getSessions: (id: string) => api.get(`/api/courses/${id}/sessions`),

  // Get featured courses
  getFeatured: () => api.get('/api/courses', {
    params: { featured: true, is_published: true }
  }),
};
```

#### 2.2 Create React Query Hook for Courses

**New File**: `newfrontend/src/hooks/useCourses.ts`

```typescript
import { useQuery } from '@tanstack/react-query';
import { coursesApi } from '@/services/api';
import { Course } from '@/types';

export function useCourses(params?: {
  category?: string;
  level?: string;
  featured?: boolean;
}) {
  return useQuery<Course[]>({
    queryKey: ['courses', params],
    queryFn: async () => {
      const response = await coursesApi.getAll(params);
      return response.data;
    },
  });
}

export function useCourse(id: string) {
  return useQuery<Course>({
    queryKey: ['course', id],
    queryFn: async () => {
      const response = await coursesApi.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
}

export function useCourseSessions(courseId: string) {
  return useQuery({
    queryKey: ['course-sessions', courseId],
    queryFn: async () => {
      const response = await coursesApi.getSessions(courseId);
      return response.data;
    },
    enabled: !!courseId,
  });
}
```

#### 2.3 Update Courses Page

**File**: `newfrontend/src/pages/Courses.tsx`

**Replace mock data with real API:**
```typescript
import { useCourses } from '@/hooks/useCourses';
import { Skeleton } from '@/components/ui/skeleton';

export default function Courses() {
  const [selectedCategory, setSelectedCategory] = useState<string | 'all'>('all');
  const [sortOption, setSortOption] = useState<SortOption>('name-asc');

  // Fetch courses from backend
  const { data: courses, isLoading, error } = useCourses({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
  });

  // Loading state
  if (isLoading) {
    return (
      <Layout>
        <div className="container-wide section-spacing">
          <h1 className="text-3xl mb-8">Loading courses...</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-80 w-full" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  // Error state
  if (error) {
    return (
      <Layout>
        <div className="container-wide section-spacing">
          <h1 className="text-3xl mb-8">Error loading courses</h1>
          <p className="text-red-500">{error.message}</p>
        </div>
      </Layout>
    );
  }

  // Sort courses client-side
  const sortedCourses = courses ? [...courses].sort((a, b) => {
    switch (sortOption) {
      case 'name-asc':
        return a.title.localeCompare(b.title);
      case 'name-desc':
        return b.title.localeCompare(a.title);
      case 'price-asc':
        return a.price_cents - b.price_cents;
      case 'price-desc':
        return b.price_cents - a.price_cents;
      default:
        return 0;
    }
  }) : [];

  return (
    <Layout>
      {/* ... rest of the component */}
      <CourseGrid courses={sortedCourses} columns={3} />
    </Layout>
  );
}
```

#### 2.4 Update CourseDetail Page

**File**: `newfrontend/src/pages/CourseDetail.tsx`

**Fetch course and sessions from backend:**
```typescript
import { useParams } from 'react-router-dom';
import { useCourse, useCourseSessions } from '@/hooks/useCourses';

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: course, isLoading, error } = useCourse(id!);
  const { data: sessions } = useCourseSessions(id!);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!course) return <div>Course not found</div>;

  return (
    <Layout>
      <div className="container-wide section-spacing">
        <h1>{course.title}</h1>
        <p>{course.description}</p>
        <p>Price: ${(course.price_cents / 100).toFixed(2)}</p>

        {/* Sessions */}
        {sessions && sessions.length > 0 && (
          <div className="mt-8">
            <h2>Course Sessions</h2>
            {sessions.map((session) => (
              <div key={session.id} className="border p-4 mb-2">
                <p>Session {session.session_number}</p>
                <p>{new Date(session.start_time_utc).toLocaleString()}</p>
                {session.location && <p>Location: {session.location}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
```

### Testing Phase 4.2

```bash
# 1. Ensure backend is running
cd backend
source venv/bin/activate
uvicorn app.main:app --reload

# 2. Create test course in backend
# Go to http://localhost:8000/docs
# Use POST /api/admin/courses to create a course

# 3. Start frontend
cd newfrontend
npm run dev

# 4. Navigate to http://localhost:5173/courses
# Should see real courses from backend

# 5. Click on a course
# Should see course details and sessions
```

**Success Criteria:**
- ✅ Courses page loads data from backend
- ✅ Course cards display correct information
- ✅ Clicking a course shows detail page
- ✅ Course sessions display (if any)
- ✅ No console errors

---

## 📋 Phase 4.3: Shopping Cart Integration

### Objectives:
- Integrate cart with backend `GET /api/cart/items`
- Add to cart: `POST /api/cart/items`
- Remove from cart: `DELETE /api/cart/items/{id}`
- Display cart items with real data

### Tasks:

#### 3.1 Update Cart API Service

**File**: `newfrontend/src/services/api.ts`

**Fix cart API methods:**
```typescript
export const cartApi = {
  // Get cart items
  get: () => api.get('/api/cart/items'),

  // Add item to cart
  add: (course_id: string) =>
    api.post('/api/cart/items', { course_id }),

  // Remove item from cart
  remove: (cart_item_id: string) =>
    api.delete(`/api/cart/items/${cart_item_id}`),
};
```

#### 3.2 Create Cart Hook

**New File**: `newfrontend/src/hooks/useCart.ts`

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartApi } from '@/services/api';
import { CartItem } from '@/types';
import { useAuth } from '@clerk/clerk-react';
import { toast } from 'sonner';

export function useCart() {
  const queryClient = useQueryClient();
  const { isSignedIn } = useAuth();

  // Get cart items
  const { data: cartItems, isLoading } = useQuery<CartItem[]>({
    queryKey: ['cart'],
    queryFn: async () => {
      const response = await cartApi.get();
      return response.data;
    },
    enabled: isSignedIn, // Only fetch if user is signed in
  });

  // Add to cart mutation
  const addToCart = useMutation({
    mutationFn: (courseId: string) => cartApi.add(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Course added to cart!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to add to cart');
    },
  });

  // Remove from cart mutation
  const removeFromCart = useMutation({
    mutationFn: (cartItemId: string) => cartApi.remove(cartItemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Course removed from cart');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to remove from cart');
    },
  });

  // Calculate total
  const total = cartItems?.reduce((sum, item) =>
    sum + item.course.price_cents, 0
  ) || 0;

  return {
    cartItems: cartItems || [],
    isLoading,
    total,
    addToCart: addToCart.mutate,
    removeFromCart: removeFromCart.mutate,
    itemCount: cartItems?.length || 0,
  };
}
```

#### 3.3 Update Cart Page

**File**: `newfrontend/src/pages/Cart.tsx`

**Use real cart data:**
```typescript
import { useCart } from '@/hooks/useCart';
import { SignedIn, SignedOut, SignInButton } from '@clerk/clerk-react';

export default function Cart() {
  const { cartItems, isLoading, total, removeFromCart } = useCart();

  if (isLoading) {
    return <Layout><div>Loading cart...</div></Layout>;
  }

  return (
    <Layout>
      <SignedOut>
        <div className="container text-center py-20">
          <h1 className="text-3xl mb-4">Sign in to view your cart</h1>
          <SignInButton mode="modal">
            <button className="btn-primary">Sign In</button>
          </SignInButton>
        </div>
      </SignedOut>

      <SignedIn>
        <div className="container py-10">
          <h1 className="text-3xl mb-8">Shopping Cart</h1>

          {cartItems.length === 0 ? (
            <p>Your cart is empty</p>
          ) : (
            <>
              {cartItems.map((item) => (
                <div key={item.id} className="border p-4 mb-4 flex justify-between">
                  <div>
                    <h3>{item.course.title}</h3>
                    <p>${(item.course.price_cents / 100).toFixed(2)}</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className="mt-8 text-right">
                <p className="text-2xl font-bold">
                  Total: ${(total / 100).toFixed(2)}
                </p>
                <button className="btn-primary mt-4">
                  Proceed to Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </SignedIn>
    </Layout>
  );
}
```

#### 3.4 Add "Add to Cart" to Course Cards

**Update**: Course card component to include add to cart button

```typescript
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@clerk/clerk-react';
import { SignInButton } from '@clerk/clerk-react';

function CourseCard({ course }) {
  const { addToCart } = useCart();
  const { isSignedIn } = useAuth();

  const handleAddToCart = () => {
    if (!isSignedIn) {
      // Show sign in modal
      return;
    }
    addToCart(course.id);
  };

  return (
    <div className="course-card">
      <h3>{course.title}</h3>
      <p>${(course.price_cents / 100).toFixed(2)}</p>

      {isSignedIn ? (
        <button onClick={handleAddToCart}>Add to Cart</button>
      ) : (
        <SignInButton mode="modal">
          <button>Sign in to Purchase</button>
        </SignInButton>
      )}
    </div>
  );
}
```

### Testing Phase 4.3

```bash
# 1. Sign in to frontend
# 2. Browse to courses page
# 3. Click "Add to Cart" on a course
# 4. Should see toast notification "Course added to cart!"
# 5. Navigate to /cart
# 6. Should see course in cart
# 7. Click "Remove" - course should be removed
# 8. Verify backend API calls in Network tab
```

**Success Criteria:**
- ✅ Can add courses to cart
- ✅ Cart page shows real data
- ✅ Can remove items from cart
- ✅ Cart count updates in navigation
- ✅ Cart persists on page refresh

---

## 📋 Phase 4.4: Checkout & Stripe Integration

*(To be implemented next)*

---

## 📋 Phase 4.5: User Dashboard & Enrollments

*(To be implemented next)*

---

## 📋 Phase 4.6: Admin Panel & Donations

*(To be implemented next)*

---

## 🎯 Current Status & Next Steps

### Completed Analysis:
✅ Frontend structure understood
✅ Existing components mapped
✅ Mock data identified
✅ Integration plan created

### Ready to Start:
**Phase 4.1**: Environment & API Configuration

This is a systematic, testable approach to integrate the backend. Each phase can be implemented, tested, and verified before moving to the next.

Would you like me to start implementing Phase 4.1?
