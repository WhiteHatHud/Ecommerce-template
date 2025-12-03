# 🎨 Phase 4: Frontend Development Plan

**Goal**: Build complete React/Vite/TypeScript frontend that integrates with the fully-functional backend API.

**Status**: READY TO START

---

## 📋 Phase 4 Overview

Now that the backend is 100% complete, Phase 4 focuses on building a modern, responsive frontend using:
- **Vite** - Fast build tool and dev server
- **React 18** - UI framework
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Clerk** - Authentication
- **Stripe Elements** - Payment UI
- **Zustand** - State management

---

## 🎯 Priority Order

### 1. Project Setup & Configuration ⭐ HIGHEST PRIORITY
- Initialize Vite + React + TypeScript project
- Configure TailwindCSS
- Set up Clerk authentication
- Configure environment variables
- Set up API client (axios)
- Create base layout components

### 2. Core Pages (Public)
- Home page with course listings
- Course detail page
- About page
- FAQ page

### 3. Authentication Pages
- Sign in
- Sign up
- User profile

### 4. Shopping & Checkout Flow
- Shopping cart page
- Checkout flow with Stripe
- Payment success/failure pages

### 5. User Dashboard
- My enrollments
- Calendar downloads
- My donations
- Profile settings

### 6. Admin Dashboard
- Course management
- Session management
- User management
- Payment tracking
- Donation management

### 7. Donation Flow
- Donation page
- PayNow QR code display
- Donation confirmation

### 8. Polish & Testing
- Responsive design
- Loading states
- Error handling
- Performance optimization

---

## 📁 Recommended Project Structure (Vite)

```
frontend/
├── public/
│   └── favicon.ico
├── src/
│   ├── assets/              # Images, icons
│   ├── components/          # Reusable components
│   │   ├── ui/             # UI primitives (Button, Card, etc.)
│   │   ├── layout/         # Layout components (Header, Footer)
│   │   ├── course/         # Course-related components
│   │   ├── cart/           # Cart components
│   │   └── admin/          # Admin-specific components
│   ├── pages/              # Page components
│   │   ├── Home.tsx
│   │   ├── CourseDetail.tsx
│   │   ├── Cart.tsx
│   │   ├── Checkout.tsx
│   │   ├── Dashboard.tsx
│   │   └── admin/
│   ├── hooks/              # Custom React hooks
│   │   ├── useCart.ts
│   │   ├── useCourses.ts
│   │   └── useAuth.ts
│   ├── services/           # API services
│   │   ├── api.ts          # Axios instance
│   │   ├── courses.ts
│   │   ├── cart.ts
│   │   ├── enrollments.ts
│   │   └── donations.ts
│   ├── store/              # Zustand stores
│   │   ├── cartStore.ts
│   │   └── userStore.ts
│   ├── types/              # TypeScript types
│   │   ├── course.ts
│   │   ├── cart.ts
│   │   └── enrollment.ts
│   ├── utils/              # Utility functions
│   │   ├── formatters.ts
│   │   └── validators.ts
│   ├── App.tsx             # Main app component
│   ├── main.tsx            # Entry point
│   ├── router.tsx          # React Router config
│   └── index.css           # Global styles
├── .env                     # Environment variables
├── .env.example
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## 🔧 Configuration Files

### 1. `package.json` (Vite Project)

```json
{
  "name": "hud-courses-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "@clerk/clerk-react": "^4.30.0",
    "axios": "^1.6.7",
    "zustand": "^4.5.0",
    "@stripe/stripe-js": "^3.0.6",
    "@stripe/react-stripe-js": "^2.5.0",
    "react-hook-form": "^7.50.0",
    "zod": "^3.22.4",
    "@hookform/resolvers": "^3.3.4",
    "lucide-react": "^0.323.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.1",
    "date-fns": "^3.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.56",
    "@types/react-dom": "^18.2.19",
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.1.0",
    "typescript": "^5.3.3",
    "tailwindcss": "^3.4.1",
    "autoprefixer": "^10.4.17",
    "postcss": "^8.4.35",
    "eslint": "^8.56.0",
    "@typescript-eslint/eslint-plugin": "^6.21.0",
    "@typescript-eslint/parser": "^6.21.0"
  }
}
```

### 2. `vite.config.ts`

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
```

### 3. `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 4. `tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
      },
    },
  },
  plugins: [],
}
```

### 5. `.env` (Environment Variables)

```env
# API Configuration
VITE_API_URL=http://localhost:8000

# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_key

# Stripe
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
```

### 6. `src/main.tsx` (Entry Point)

```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import App from './App'
import './index.css'

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={clerkPubKey}>
      <App />
    </ClerkProvider>
  </React.StrictMode>,
)
```

### 7. `src/App.tsx`

```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SignIn, SignUp, UserButton } from '@clerk/clerk-react'
import Home from './pages/Home'
import CourseDetail from './pages/CourseDetail'
import Cart from './pages/Cart'
import Dashboard from './pages/Dashboard'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses/:id" element={<CourseDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/sign-in/*" element={<SignIn routing="path" path="/sign-in" />} />
        <Route path="/sign-up/*" element={<SignUp routing="path" path="/sign-up" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
```

### 8. `src/services/api.ts` (Axios Setup)

```typescript
import axios from 'axios'
import { useAuth } from '@clerk/clerk-react'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const { getToken } = useAuth()
  const token = await getToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export default api
```

---

## 🚀 Getting Started Steps

### Step 1: Create Vite Project

```bash
cd /Users/hud/Desktop/GitHubDesktop/Ecommerce-template/

# Remove existing Next.js frontend (optional)
rm -rf frontend

# Create new Vite project
npm create vite@latest frontend -- --template react-ts

cd frontend
npm install
```

### Step 2: Install Dependencies

```bash
# Core dependencies
npm install react-router-dom @clerk/clerk-react axios zustand

# Stripe
npm install @stripe/stripe-js @stripe/react-stripe-js

# Forms & validation
npm install react-hook-form zod @hookform/resolvers

# UI & utilities
npm install lucide-react clsx tailwind-merge date-fns

# TailwindCSS
npm install -D tailwindcss autoprefixer postcss
npx tailwindcss init -p
```

### Step 3: Configure Files

1. Copy configurations from above sections
2. Set up `.env` with your keys
3. Create folder structure

### Step 4: Start Development

```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate
uvicorn app.main:app --reload

# Terminal 2: Frontend
cd frontend
npm run dev
```

Frontend: http://localhost:3000
Backend: http://localhost:8000

---

## 📦 Key Pages to Build

### 1. Home Page (`src/pages/Home.tsx`)

**Features:**
- Hero section
- Featured courses grid
- Filter/search courses
- "Add to Cart" buttons

**API Calls:**
- `GET /api/courses` - List all courses
- `POST /api/cart/items` - Add to cart

---

### 2. Course Detail (`src/pages/CourseDetail.tsx`)

**Features:**
- Course title, description, image
- Instructor info
- Course sessions list
- Price
- "Add to Cart" button
- Enrollment status (if enrolled)

**API Calls:**
- `GET /api/courses/{id}` - Course details
- `GET /api/courses/{id}/sessions` - Session list

---

### 3. Shopping Cart (`src/pages/Cart.tsx`)

**Features:**
- List cart items
- Remove items
- Total price
- "Proceed to Checkout" button

**API Calls:**
- `GET /api/cart/items` - Get cart
- `DELETE /api/cart/items/{id}` - Remove item
- `POST /api/cart/checkout` - Start checkout

---

### 4. Checkout (`src/pages/Checkout.tsx`)

**Features:**
- Stripe Elements payment form
- Billing details
- Order summary
- Payment processing

**API Calls:**
- `POST /api/cart/checkout` - Create Stripe session
- Redirect to Stripe Checkout

---

### 5. User Dashboard (`src/pages/Dashboard.tsx`)

**Features:**
- My enrollments
- Download calendar buttons
- My donations
- Profile settings

**API Calls:**
- `GET /api/enrollments/me` - My enrollments
- `POST /api/enrollments/{id}/calendar` - Download ICS
- `GET /api/donations/me` - My donations

---

### 6. Admin Dashboard (`src/pages/admin/Dashboard.tsx`)

**Features:**
- Course management
- Session creation/editing
- User list
- Payment tracking
- Donation confirmation

**API Calls:**
- `POST /api/admin/courses` - Create course
- `POST /api/admin/courses/{id}/sessions/generate` - Generate sessions
- `GET /api/admin/donations?status=pending` - Pending donations
- `PATCH /api/admin/donations/{id}` - Confirm donation

---

## 🎨 Component Examples

### Button Component (`src/components/ui/Button.tsx`)

```typescript
import { ButtonHTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'rounded-lg font-medium transition-colors',
        {
          'bg-primary-600 text-white hover:bg-primary-700': variant === 'primary',
          'bg-gray-200 text-gray-800 hover:bg-gray-300': variant === 'secondary',
          'border-2 border-primary-600 text-primary-600 hover:bg-primary-50': variant === 'outline',
          'px-3 py-1.5 text-sm': size === 'sm',
          'px-4 py-2 text-base': size === 'md',
          'px-6 py-3 text-lg': size === 'lg',
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
```

### Course Card (`src/components/course/CourseCard.tsx`)

```typescript
import { Course } from '@/types/course'
import { Button } from '@/components/ui/Button'
import { useCart } from '@/hooks/useCart'

interface CourseCardProps {
  course: Course
}

export function CourseCard({ course }: CourseCardProps) {
  const { addItem } = useCart()

  return (
    <div className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
      <img
        src={course.image_url}
        alt={course.title}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <h3 className="text-xl font-bold mb-2">{course.title}</h3>
        <p className="text-gray-600 mb-4 line-clamp-2">{course.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary-600">
            ${(course.price_cents / 100).toFixed(2)}
          </span>
          <Button onClick={() => addItem(course.id)}>
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  )
}
```

---

## 🔐 Clerk Integration

### Protected Routes

```typescript
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react'

function ProtectedPage() {
  return (
    <>
      <SignedIn>
        {/* Page content */}
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  )
}
```

### Get JWT Token

```typescript
import { useAuth } from '@clerk/clerk-react'

function MyComponent() {
  const { getToken } = useAuth()

  const fetchData = async () => {
    const token = await getToken()
    const response = await fetch('/api/endpoint', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
  }
}
```

---

## 💳 Stripe Integration

### Stripe Checkout

```typescript
import { loadStripe } from '@stripe/stripe-js'
import api from '@/services/api'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

async function handleCheckout() {
  const { data } = await api.post('/api/cart/checkout')
  const stripe = await stripePromise
  await stripe?.redirectToCheckout({ sessionId: data.session_id })
}
```

---

## 🎯 Phase 4 Milestones

### Milestone 1: Setup (Week 1)
- ✅ Vite + React + TypeScript initialized
- ✅ TailwindCSS configured
- ✅ Clerk authentication working
- ✅ API client set up
- ✅ Basic routing

### Milestone 2: Public Pages (Week 2)
- ✅ Home page with course listings
- ✅ Course detail page
- ✅ Shopping cart

### Milestone 3: Checkout Flow (Week 3)
- ✅ Stripe integration
- ✅ Checkout page
- ✅ Payment success/failure
- ✅ Enrollment creation

### Milestone 4: User Dashboard (Week 4)
- ✅ My enrollments
- ✅ Calendar downloads
- ✅ Donation page
- ✅ Profile settings

### Milestone 5: Admin Dashboard (Week 5)
- ✅ Course management
- ✅ Session management
- ✅ User management
- ✅ Donation confirmation

### Milestone 6: Polish (Week 6)
- ✅ Responsive design
- ✅ Loading/error states
- ✅ Performance optimization
- ✅ Testing

---

## ✅ Success Criteria

Phase 4 is complete when:

- [ ] User can browse courses
- [ ] User can add courses to cart
- [ ] User can checkout and pay with Stripe
- [ ] User can view enrollments
- [ ] User can download ICS calendar
- [ ] User can make donations
- [ ] Admin can create/edit courses
- [ ] Admin can manage sessions
- [ ] Admin can confirm donations
- [ ] All pages are responsive
- [ ] Authentication works correctly
- [ ] API integration is complete

---

**Ready to start Phase 4 with Vite + React + TypeScript!** 🚀
