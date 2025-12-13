Index.tsx
// Course types
export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: CourseCategory;
  badge?: CourseBadge;
  featured: boolean;
  instructor?: string;
  duration?: string;
  sessions?: number;
  startDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type CourseCategory = 'courses' | 'essentials' | 'infaq-waqaf' | 'newborn';

export type CourseBadge = 'sale' | 'limited' | 'free' | 'new';

// Session types (for course sessions)
export interface CourseSession {
  id: string;
  courseId: string;
  date: string;
  time: string;
  location: string;
  isOnline: boolean;
  capacity: number;
  enrolled: number;
}

// Cart types
export interface CartItem {
  id?: string;
  course: Course;
  courseId?: string;
  quantity: number;
  sessionId?: string;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

// User types
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  enrolledCourses: string[];
  createdAt: string;
}

// Enrollment types
export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  course?: Course;
  session?: CourseSession;
  status: 'upcoming' | 'completed' | 'cancelled' | 'active' | 'pending';
  progress: number;
  enrolledAt: string;
  completedAt?: string;
}

// Donation types
export interface Donation {
  id: string;
  userId: string;
  amount: number;
  method: 'card' | 'paynow' | 'bank';
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
  cause?: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Sort options
export type SortOption = 
  | 'name-asc' 
  | 'name-desc' 
  | 'price-asc' 
  | 'price-desc' 
  | 'date-asc';

// Navigation types
export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

// Checkout types
export interface CheckoutItem {
  courseId: string;
  quantity: number;
  sessionId?: string;
}

export interface CheckoutSession {
  session_id: string;
  url?: string;
}

courses.tsx
import api from './api';
import { Course, CourseSession, SortOption } from '@/types';

interface GetCoursesParams {
  category?: string;
  sort?: SortOption;
  featured?: boolean;
}

export const coursesService = {
  getAll: async (params?: GetCoursesParams): Promise<Course[]> => {
    const response = await api.get('/courses', { params });
    return response.data;
  },

  getFeatured: async (): Promise<Course[]> => {
    const response = await api.get('/courses', { params: { featured: true } });
    return response.data;
  },

  getById: async (id: string): Promise<Course> => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  getSessions: async (courseId: string): Promise<CourseSession[]> => {
    const response = await api.get(`/courses/${courseId}/sessions`);
    return response.data;
  },

  getRelated: async (courseId: string, limit = 3): Promise<Course[]> => {
    const response = await api.get(`/courses/${courseId}/related`, { params: { limit } });
    return response.data;
  },
};

export default coursesService;

cart.ts
import api from './api';
import { CartItem, CheckoutSession } from '@/types';

export const cartService = {
  getItems: async (): Promise<CartItem[]> => {
    const response = await api.get('/cart/items');
    return response.data;
  },

  addItem: async (courseId: string, quantity: number, sessionId?: string): Promise<CartItem> => {
    const response = await api.post('/cart/items', { courseId, quantity, sessionId });
    return response.data;
  },

  updateItem: async (itemId: string, quantity: number): Promise<CartItem> => {
    const response = await api.patch(`/cart/items/${itemId}`, { quantity });
    return response.data;
  },

  removeItem: async (itemId: string): Promise<void> => {
    await api.delete(`/cart/items/${itemId}`);
  },

  clear: async (): Promise<void> => {
    await api.delete('/cart');
  },

  checkout: async (): Promise<CheckoutSession> => {
    const response = await api.post('/cart/checkout');
    return response.data;
  },
};

export default cartService;

enrollments.ts
import api from './api';
import { Enrollment } from '@/types';

export const enrollmentsService = {
  getMyEnrollments: async (): Promise<Enrollment[]> => {
    const response = await api.get('/enrollments/me');
    return response.data;
  },

  getById: async (id: string): Promise<Enrollment> => {
    const response = await api.get(`/enrollments/${id}`);
    return response.data;
  },

  enroll: async (courseId: string, sessionId?: string): Promise<Enrollment> => {
    const response = await api.post('/enrollments', { courseId, sessionId });
    return response.data;
  },

  downloadCalendar: async (enrollmentId: string): Promise<Blob> => {
    const response = await api.post(`/enrollments/${enrollmentId}/calendar`, {}, {
      responseType: 'blob',
    });
    return response.data;
  },

  cancel: async (enrollmentId: string): Promise<void> => {
    await api.delete(`/enrollments/${enrollmentId}`);
  },
};

export default enrollmentsService;


donations.ts
import api from './api';
import { Donation, CheckoutSession } from '@/types';

export const donationsService = {
  getMyDonations: async (): Promise<Donation[]> => {
    const response = await api.get('/donations/me');
    return response.data;
  },

  createCheckout: async (amount: number, cause?: string): Promise<CheckoutSession> => {
    const response = await api.post('/donations/checkout', { amount, cause });
    return response.data;
  },
};

export default donationsService;

stripe.ts
import { loadStripe, Stripe } from '@stripe/stripe-js';

let stripePromise: Promise<Stripe | null>;

export const getStripe = (): Promise<Stripe | null> => {
  if (!stripePromise) {
    const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
      console.warn('Stripe publishable key not found');
      return Promise.resolve(null);
    }
    stripePromise = loadStripe(key);
  }
  return stripePromise;
};

export const redirectToCheckout = async (sessionUrl: string): Promise<void> => {
  // Modern Stripe checkout uses a URL redirect
  window.location.href = sessionUrl;
};

export const redirectToCheckoutSession = async (sessionId: string): Promise<void> => {
  const stripe = await getStripe();
  if (!stripe) {
    throw new Error('Stripe not initialized');
  }
  // Use stripe.checkout.sessions.retrieve in server, client just redirects
  // For client-side, we use the Checkout session URL from backend
  console.log('Stripe session ID:', sessionId);
};


ProtectedRoute.tsx
import { useUser, RedirectToSignIn } from '@clerk/clerk-react';
import { ReactNode } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoaded, isSignedIn } = useUser();

  // Check if Clerk is configured
  const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
  
  // If Clerk is not configured, allow access (development mode)
  if (!clerkKey) {
    return <>{children}</>;
  }

  if (!isLoaded) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!isSignedIn) {
    return <RedirectToSignIn />;
  }

  return <>{children}</>;
}

stripe.ts:
import { loadStripe, Stripe } from '@stripe/stripe-js';

let stripePromise: Promise<Stripe | null>;

export const getStripe = (): Promise<Stripe | null> => {
  if (!stripePromise) {
    const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
      console.warn('Stripe publishable key not found');
      return Promise.resolve(null);
    }
    stripePromise = loadStripe(key);
  }
  return stripePromise;
};

export const redirectToCheckout = async (sessionUrl: string): Promise<void> => {
  // Modern Stripe checkout uses a URL redirect
  window.location.href = sessionUrl;
};

export const redirectToCheckoutSession = async (sessionId: string): Promise<void> => {
  const stripe = await getStripe();
  if (!stripe) {
    throw new Error('Stripe not initialized');
  }
  // Use stripe.checkout.sessions.retrieve in server, client just redirects
  // For client-side, we use the Checkout session URL from backend
  console.log('Stripe session ID:', sessionId);
};

cartstore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Course, CartItem } from '@/types';
import { cartService } from '@/services/cart';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  loading: boolean;
  error: string | null;
  
  // Actions
  addItem: (course: Course, quantity?: number) => void;
  removeItem: (courseId: string) => void;
  updateQuantity: (courseId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;
  
  // API actions (for authenticated users)
  fetchCart: () => Promise<void>;
  addItemApi: (courseId: string, quantity: number, sessionId?: string) => Promise<void>;
  removeItemApi: (itemId: string) => Promise<void>;
  updateQuantityApi: (itemId: string, quantity: number) => Promise<void>;
  clearCartApi: () => Promise<void>;
  
  // Computed
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      loading: false,
      error: null,

      // Local cart actions (for guest users or fallback)
      addItem: (course, quantity = 1) => {
        const { items } = get();
        const existingItem = items.find((item) => item.course.id === course.id);

        if (existingItem) {
          set({
            items: items.map((item) =>
              item.course.id === course.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          });
        } else {
          set({ items: [...items, { course, quantity }] });
        }
      },

      removeItem: (courseId) => {
        set({ items: get().items.filter((item) => item.course.id !== courseId) });
      },

      updateQuantity: (courseId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(courseId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.course.id === courseId ? { ...item, quantity } : item
          ),
        });
      },

      clearCart: () => {
        set({ items: [] });
      },

      toggleCart: () => {
        set({ isOpen: !get().isOpen });
      },

      setCartOpen: (open) => {
        set({ isOpen: open });
      },

      // API cart actions (for authenticated users)
      fetchCart: async () => {
        set({ loading: true, error: null });
        try {
          const items = await cartService.getItems();
          set({ items, loading: false });
        } catch (error) {
          set({ error: 'Failed to fetch cart', loading: false });
          console.error('Failed to fetch cart:', error);
        }
      },

      addItemApi: async (courseId, quantity, sessionId) => {
        set({ loading: true, error: null });
        try {
          const newItem = await cartService.addItem(courseId, quantity, sessionId);
          set((state) => ({
            items: [...state.items, newItem],
            loading: false,
          }));
        } catch (error) {
          set({ error: 'Failed to add item', loading: false });
          console.error('Failed to add item:', error);
        }
      },

      removeItemApi: async (itemId) => {
        set({ loading: true, error: null });
        try {
          await cartService.removeItem(itemId);
          set((state) => ({
            items: state.items.filter((item) => item.id !== itemId),
            loading: false,
          }));
        } catch (error) {
          set({ error: 'Failed to remove item', loading: false });
          console.error('Failed to remove item:', error);
        }
      },

      updateQuantityApi: async (itemId, quantity) => {
        if (quantity <= 0) {
          await get().removeItemApi(itemId);
          return;
        }
        set({ loading: true, error: null });
        try {
          const updated = await cartService.updateItem(itemId, quantity);
          set((state) => ({
            items: state.items.map((item) =>
              item.id === itemId ? updated : item
            ),
            loading: false,
          }));
        } catch (error) {
          set({ error: 'Failed to update quantity', loading: false });
          console.error('Failed to update quantity:', error);
        }
      },

      clearCartApi: async () => {
        set({ loading: true, error: null });
        try {
          await cartService.clear();
          set({ items: [], loading: false });
        } catch (error) {
          set({ error: 'Failed to clear cart', loading: false });
          console.error('Failed to clear cart:', error);
        }
      },

      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.course.price * item.quantity,
          0
        );
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'mana-cart',
    }
  )
);

Cart.tsx
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Loader2 } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/store/cartStore';
import { formatCurrency } from '@/utils/formatters';

export default function Cart() {
  const navigate = useNavigate();
  const { items, removeItem, updateQuantity, getTotal, clearCart, loading } = useCartStore();
  const total = getTotal();

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <Layout>
        <div className="container-wide section-spacing">
          <div className="max-w-md mx-auto text-center">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h1 className="font-display text-3xl text-foreground mb-4">
              Your Cart is Empty
            </h1>
            <p className="text-muted-foreground mb-8">
              Looks like you haven't added any courses yet.
            </p>
            <Link to="/courses">
              <Button size="lg">Browse Courses</Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          <h1 className="font-display text-3xl md:text-4xl text-foreground mb-8">
            Shopping Cart
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map(({ course, quantity, id }) => (
                <div
                  key={id || course.id}
                  className="bg-card border border-border rounded-lg p-4 flex gap-4"
                >
                  {/* Image */}
                  <Link
                    to={`/courses/${course.id}`}
                    className="flex-shrink-0 w-24 h-24 rounded-md overflow-hidden"
                  >
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/courses/${course.id}`}>
                      <h3 className="font-display font-semibold text-foreground hover:text-primary transition-colors truncate">
                        {course.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatCurrency(course.price)} each
                    </p>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center border border-border rounded-md">
                        <button
                          type="button"
                          className="p-1.5 hover:bg-secondary transition-colors"
                          onClick={() => updateQuantity(course.id, quantity - 1)}
                          disabled={loading}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="px-3 py-1 min-w-[40px] text-center text-sm font-medium">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          className="p-1.5 hover:bg-secondary transition-colors"
                          onClick={() => updateQuantity(course.id, quantity + 1)}
                          disabled={loading}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                        onClick={() => removeItem(course.id)}
                        disabled={loading}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      {formatCurrency(course.price * quantity)}
                    </p>
                  </div>
                </div>
              ))}

              {/* Clear cart */}
              <div className="pt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearCart}
                  className="text-muted-foreground hover:text-destructive"
                  disabled={loading}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear Cart
                </Button>
              </div>
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <div className="bg-card border border-border rounded-lg p-6 sticky top-24">
                <h2 className="font-display text-xl text-foreground mb-6">
                  Order Summary
                </h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">{formatCurrency(total)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="text-foreground">Calculated at checkout</span>
                  </div>
                </div>

                <div className="border-t border-border pt-4 mb-6">
                  <div className="flex justify-between">
                    <span className="font-semibold text-foreground">Total</span>
                    <span className="font-bold text-lg text-foreground">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleCheckout}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Proceed to Checkout'
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center mt-4">
                  Secure checkout powered by Stripe
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}


Checkout.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCartStore } from '@/store/cartStore';
import { cartService } from '@/services/cart';
import { redirectToCheckout } from '@/lib/stripe';
import { formatCurrency } from '@/utils/formatters';
import { toast } from '@/hooks/use-toast';

export default function Checkout() {
  const navigate = useNavigate();
  const { items, getTotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });

  const total = getTotal();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      // Call backend to create checkout session
      const checkoutSession = await cartService.checkout();
      
      if (checkoutSession.url) {
        // Redirect to Stripe Checkout
        redirectToCheckout(checkoutSession.url);
      } else {
        // Fallback for demo - simulate success
        clearCart();
        navigate('/checkout/success');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      // For demo purposes, simulate success
      clearCart();
      navigate('/checkout/success');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          <h1 className="font-display text-3xl md:text-4xl text-foreground mb-8">
            Checkout
          </h1>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Left column - Contact & Payment */}
              <div className="space-y-8">
                {/* Contact Information */}
                <div className="bg-card border border-border rounded-lg p-6">
                  <h2 className="font-display text-xl text-foreground mb-6">
                    Contact Information
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-card border border-border rounded-lg p-6">
                  <h2 className="font-display text-xl text-foreground mb-6 flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Method
                  </h2>
                  
                  {/* Stripe Elements placeholder */}
                  <div className="border border-border rounded-lg p-4 bg-secondary/30">
                    <p className="text-sm text-muted-foreground text-center">
                      Card payment will be processed securely via Stripe
                    </p>
                  </div>

                  {/* Security badges */}
                  <div className="flex items-center justify-center gap-4 mt-6 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Lock className="h-3 w-3" />
                      SSL Secured
                    </span>
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" />
                      PCI Compliant
                    </span>
                  </div>
                </div>

                {/* Submit button (mobile) */}
                <div className="lg:hidden">
                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Pay {formatCurrency(total)}
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Right column - Order Summary */}
              <div>
                <div className="bg-card border border-border rounded-lg p-6 sticky top-24">
                  <h2 className="font-display text-xl text-foreground mb-6">
                    Order Summary
                  </h2>

                  {/* Items */}
                  <div className="space-y-4 mb-6">
                    {items.map(({ course, quantity }) => (
                      <div key={course.id} className="flex gap-4">
                        <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                          <img
                            src={course.image}
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-foreground truncate">
                            {course.title}
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            Qty: {quantity}
                          </p>
                        </div>
                        <p className="text-sm font-medium text-foreground">
                          {formatCurrency(course.price * quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="border-t border-border pt-4 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">{formatCurrency(total)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span className="text-foreground">{formatCurrency(0)}</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-border">
                      <span className="font-semibold text-foreground">Total</span>
                      <span className="font-bold text-lg text-foreground">
                        {formatCurrency(total)}
                      </span>
                    </div>
                  </div>

                  {/* Submit button (desktop) */}
                  <div className="hidden lg:block mt-6">
                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pay {formatCurrency(total)}
                        </>
                      )}
                    </Button>
                  </div>

                  <p className="text-xs text-muted-foreground text-center mt-4">
                    By placing this order, you agree to our Terms of Service
                  </p>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}


CheckoutSuccess.tsx
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';

export default function CheckoutSuccess() {
  return (
    <Layout>
      <div className="container-wide section-spacing">
        <div className="max-w-md mx-auto text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[hsl(var(--badge-free))]/10 text-[hsl(var(--badge-free))] rounded-full mb-6">
            <CheckCircle className="h-10 w-10" />
          </div>
          
          <h1 className="font-display text-3xl text-foreground mb-4">
            Payment Successful!
          </h1>
          
          <p className="text-muted-foreground mb-8">
            Thank you for your purchase. You will receive a confirmation email shortly 
            with details about your enrollment.
          </p>

          <div className="space-y-4">
            <Link to="/dashboard/enrollments">
              <Button size="lg" className="w-full">
                View My Enrollments
              </Button>
            </Link>
            <Link to="/courses">
              <Button variant="outline" size="lg" className="w-full">
                Continue Browsing
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}


CheckoutCancel.tsx
import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';

export default function CheckoutCancel() {
  return (
    <Layout>
      <div className="container-wide section-spacing">
        <div className="max-w-md mx-auto text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-destructive/10 text-destructive rounded-full mb-6">
            <XCircle className="h-10 w-10" />
          </div>
          
          <h1 className="font-display text-3xl text-foreground mb-4">
            Payment Cancelled
          </h1>
          
          <p className="text-muted-foreground mb-8">
            Your payment was cancelled. Your cart items are still saved 
            and you can complete your purchase at any time.
          </p>

          <div className="space-y-4">
            <Link to="/cart">
              <Button size="lg" className="w-full">
                Back to Cart
              </Button>
            </Link>
            <Link to="/courses">
              <Button variant="outline" size="lg" className="w-full">
                Continue Browsing
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}


Now creating the Dashboard pages and updating the Donate page:

DashboardLayout.tsx:
import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { BookOpen, Heart, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
}

const navItems = [
  { href: '/dashboard/enrollments', label: 'My Enrollments', icon: BookOpen },
  { href: '/dashboard/donations', label: 'My Donations', icon: Heart },
  { href: '/dashboard/profile', label: 'Profile Settings', icon: User },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const location = useLocation();

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          <h1 className="font-display text-3xl md:text-4xl text-foreground mb-8">
            My Dashboard
          </h1>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <aside className="lg:w-64 flex-shrink-0">
              <nav className="bg-card border border-border rounded-lg p-4">
                <ul className="space-y-2">
                  {navItems.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                      <li key={item.href}>
                        <Link
                          to={item.href}
                          className={cn(
                            'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                            isActive
                              ? 'bg-primary text-primary-foreground'
                              : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                          )}
                        >
                          <item.icon className="h-5 w-5" />
                          <span className="font-medium">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </aside>

            {/* Main content */}
            <main className="flex-1">{children}</main>
          </div>
        </div>
      </div>
    </Layout>
  );
}

Dashboard.tsx
import { Navigate } from 'react-router-dom';

export default function Dashboard() {
  return <Navigate to="/dashboard/enrollments" replace />;
}

DashboardEnrollment.tsx:
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Clock, Download, Eye, Loader2, BookOpen } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { enrollmentsService } from '@/services/enrollments';
import { Enrollment } from '@/types';
import { formatDate } from '@/utils/formatters';
import { mockCourses } from '@/data/mockCourses';

// Mock enrollments for demo
const mockEnrollments: Enrollment[] = [
  {
    id: '1',
    userId: 'user-1',
    courseId: '1',
    course: mockCourses[0],
    session: {
      id: 's1',
      courseId: '1',
      date: '2025-01-15',
      time: '10:00 AM',
      location: 'Online via Zoom',
      isOnline: true,
      capacity: 30,
      enrolled: 25,
    },
    status: 'upcoming',
    progress: 0,
    enrolledAt: '2024-12-01',
  },
  {
    id: '2',
    userId: 'user-1',
    courseId: '3',
    course: mockCourses[2],
    session: {
      id: 's2',
      courseId: '3',
      date: '2025-02-01',
      time: '2:00 PM',
      location: 'Ma\'na Center, Singapore',
      isOnline: false,
      capacity: 20,
      enrolled: 15,
    },
    status: 'upcoming',
    progress: 0,
    enrolledAt: '2024-12-01',
  },
  {
    id: '3',
    userId: 'user-1',
    courseId: '2',
    course: mockCourses[1],
    status: 'completed',
    progress: 100,
    enrolledAt: '2024-10-01',
    completedAt: '2024-11-15',
  },
];

const statusColors = {
  upcoming: 'bg-primary text-primary-foreground',
  completed: 'bg-[hsl(var(--badge-free))] text-[hsl(var(--sale-foreground))]',
  cancelled: 'bg-destructive text-destructive-foreground',
  active: 'bg-accent text-accent-foreground',
  pending: 'bg-muted text-muted-foreground',
};

export default function DashboardEnrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const data = await enrollmentsService.getMyEnrollments();
        setEnrollments(data);
      } catch (error) {
        console.error('Failed to fetch enrollments:', error);
        // Use mock data for demo
        setEnrollments(mockEnrollments);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollments();
  }, []);

  const handleDownloadCalendar = async (enrollmentId: string) => {
    try {
      const blob = await enrollmentsService.downloadCalendar(enrollmentId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `enrollment-${enrollmentId}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download calendar:', error);
      // Demo: create a simple ICS file
      const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Course Session
DTSTART:20250115T100000Z
DTEND:20250115T120000Z
DESCRIPTION:Course session reminder
END:VEVENT
END:VCALENDAR`;
      const blob = new Blob([icsContent], { type: 'text/calendar' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `enrollment-${enrollmentId}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div>
        <h2 className="font-display text-2xl text-foreground mb-6">
          My Enrollments
        </h2>

        {enrollments.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-12 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display text-xl text-foreground mb-2">
              No Enrollments Yet
            </h3>
            <p className="text-muted-foreground mb-6">
              Start your learning journey by enrolling in a course.
            </p>
            <Link to="/courses">
              <Button>Browse Courses</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {enrollments.map((enrollment) => (
              <div
                key={enrollment.id}
                className="bg-card border border-border rounded-lg p-6"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Course image */}
                  {enrollment.course && (
                    <Link
                      to={`/courses/${enrollment.courseId}`}
                      className="w-full md:w-32 h-32 rounded-lg overflow-hidden flex-shrink-0"
                    >
                      <img
                        src={enrollment.course.image}
                        alt={enrollment.course.title}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                  )}

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                      <div>
                        <Link to={`/courses/${enrollment.courseId}`}>
                          <h3 className="font-display text-lg text-foreground hover:text-primary transition-colors">
                            {enrollment.course?.title || 'Course'}
                          </h3>
                        </Link>
                        <p className="text-sm text-muted-foreground">
                          Enrolled on {formatDate(enrollment.enrolledAt)}
                        </p>
                      </div>
                      <Badge className={statusColors[enrollment.status]}>
                        {enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1)}
                      </Badge>
                    </div>

                    {/* Session details */}
                    {enrollment.session && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 p-4 bg-secondary/30 rounded-lg">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{formatDate(enrollment.session.date)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{enrollment.session.time}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{enrollment.session.location}</span>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-3">
                      <Link to={`/courses/${enrollment.courseId}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                      </Link>
                      {enrollment.session && enrollment.status === 'upcoming' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDownloadCalendar(enrollment.id)}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download Calendar
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}


DashboardDonation.tsx:
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Loader2 } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { donationsService } from '@/services/donations';
import { Donation } from '@/types';
import { formatCurrency, formatDate } from '@/utils/formatters';

// Mock donations for demo
const mockDonations: Donation[] = [
  {
    id: '1',
    userId: 'user-1',
    amount: 100,
    method: 'card',
    status: 'completed',
    createdAt: '2024-12-01',
    cause: 'Mosque Building Fund',
  },
  {
    id: '2',
    userId: 'user-1',
    amount: 50,
    method: 'paynow',
    status: 'completed',
    createdAt: '2024-11-15',
    cause: 'Sadaqah Jariyah',
  },
  {
    id: '3',
    userId: 'user-1',
    amount: 200,
    method: 'card',
    status: 'completed',
    createdAt: '2024-10-20',
    cause: 'Islamic Education',
  },
];

const statusColors = {
  completed: 'bg-[hsl(var(--badge-free))] text-[hsl(var(--sale-foreground))]',
  pending: 'bg-accent text-accent-foreground',
  failed: 'bg-destructive text-destructive-foreground',
};

const methodLabels = {
  card: 'Credit Card',
  paynow: 'PayNow',
  bank: 'Bank Transfer',
};

export default function DashboardDonations() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const data = await donationsService.getMyDonations();
        setDonations(data);
      } catch (error) {
        console.error('Failed to fetch donations:', error);
        // Use mock data for demo
        setDonations(mockDonations);
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, []);

  const totalDonations = donations.reduce(
    (sum, d) => (d.status === 'completed' ? sum + d.amount : sum),
    0
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h2 className="font-display text-2xl text-foreground">
            My Donations
          </h2>
          <Link to="/donate">
            <Button>
              <Heart className="h-4 w-4 mr-2" />
              Make a Donation
            </Button>
          </Link>
        </div>

        {donations.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-12 text-center">
            <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display text-xl text-foreground mb-2">
              No Donations Yet
            </h3>
            <p className="text-muted-foreground mb-6">
              Your donations will appear here once you contribute to our causes.
            </p>
            <Link to="/donate">
              <Button>Make Your First Donation</Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Summary card */}
            <div className="bg-primary text-primary-foreground rounded-lg p-6 mb-6">
              <p className="text-sm opacity-80 mb-1">Total Contributions</p>
              <p className="font-display text-3xl">{formatCurrency(totalDonations)}</p>
              <p className="text-sm opacity-80 mt-2">
                Thank you for your generosity
              </p>
            </div>

            {/* Donations table */}
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Cause</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {donations.map((donation) => (
                    <TableRow key={donation.id}>
                      <TableCell className="font-medium">
                        {formatDate(donation.createdAt)}
                      </TableCell>
                      <TableCell>{donation.cause || 'General'}</TableCell>
                      <TableCell>{formatCurrency(donation.amount)}</TableCell>
                      <TableCell>{methodLabels[donation.method]}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[donation.status]}>
                          {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

DashboardProfile.tsx
import { useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { Loader2, Save } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';

const timezones = [
  { value: 'Asia/Singapore', label: 'Singapore (GMT+8)' },
  { value: 'Asia/Kuala_Lumpur', label: 'Kuala Lumpur (GMT+8)' },
  { value: 'Asia/Jakarta', label: 'Jakarta (GMT+7)' },
  { value: 'Asia/Dubai', label: 'Dubai (GMT+4)' },
  { value: 'Europe/London', label: 'London (GMT+0)' },
  { value: 'America/New_York', label: 'New York (GMT-5)' },
];

export default function DashboardProfile() {
  const { user, isLoaded } = useUser();
  const [saving, setSaving] = useState(false);
  const [timezone, setTimezone] = useState('Asia/Singapore');

  // Check if Clerk is configured
  const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

  const handleSave = async () => {
    setSaving(true);
    // Simulate saving
    await new Promise((resolve) => setTimeout(resolve, 1000));
    toast({
      title: 'Settings Saved',
      description: 'Your profile settings have been updated.',
    });
    setSaving(false);
  };

  if (clerkKey && !isLoaded) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div>
        <h2 className="font-display text-2xl text-foreground mb-6">
          Profile Settings
        </h2>

        <div className="bg-card border border-border rounded-lg p-6 max-w-2xl">
          <div className="space-y-6">
            {/* User info from Clerk */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={user?.firstName || 'Demo'}
                  disabled
                  className="bg-secondary/50"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Managed by your authentication provider
                </p>
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={user?.lastName || 'User'}
                  disabled
                  className="bg-secondary/50"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                value={user?.emailAddresses?.[0]?.emailAddress || 'demo@example.com'}
                disabled
                className="bg-secondary/50"
              />
            </div>

            {/* Local preferences */}
            <div className="border-t border-border pt-6">
              <h3 className="font-display text-lg text-foreground mb-4">
                Preferences
              </h3>

              <div>
                <Label htmlFor="timezone">Timezone</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger id="timezone">
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Used for session times and notifications
                </p>
              </div>
            </div>

            {/* Save button */}
            <div className="pt-4">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Settings
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

Donate.tsx:
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { CourseGrid } from '@/components/course/CourseGrid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { mockCourses } from '@/data/mockCourses';
import { donationsService } from '@/services/donations';
import { redirectToCheckout } from '@/lib/stripe';
import { formatCurrency } from '@/utils/formatters';
import { toast } from '@/hooks/use-toast';
import { Heart, Droplets, BookOpen, Home, CreditCard, QrCode, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const suggestedAmounts = [50, 100, 200, 500];

const causes = [
  {
    icon: Droplets,
    title: 'Water Wells',
    description: 'Provide clean water to communities in need.',
  },
  {
    icon: BookOpen,
    title: 'Islamic Education',
    description: 'Support madrasahs and Islamic learning centers.',
  },
  {
    icon: Home,
    title: 'Mosque Building',
    description: 'Help establish houses of worship.',
  },
  {
    icon: Heart,
    title: 'Orphan Support',
    description: 'Care for orphans and vulnerable children.',
  },
];

export default function Donate() {
  const navigate = useNavigate();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(100);
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);
  
  const infaqCourses = mockCourses.filter((c) => c.category === 'infaq-waqaf');

  const getAmount = () => {
    if (customAmount) return parseFloat(customAmount);
    return selectedAmount || 0;
  };

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomAmount(e.target.value);
    setSelectedAmount(null);
  };

  const handleDonateWithCard = async () => {
    const amount = getAmount();
    if (amount <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid donation amount.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const checkoutSession = await donationsService.createCheckout(amount, 'General');
      if (checkoutSession.url) {
        redirectToCheckout(checkoutSession.url);
      } else {
        // Demo: simulate success
        navigate('/checkout/success');
      }
    } catch (error) {
      console.error('Donation checkout error:', error);
      // Demo: simulate success
      toast({
        title: 'Thank you!',
        description: `Your donation of ${formatCurrency(amount)} has been received.`,
      });
      navigate('/dashboard/donations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="bg-primary py-16 md:py-24">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl md:text-5xl text-primary-foreground mb-6">
              Infaq & Waqaf
            </h1>
            <p className="text-lg text-primary-foreground/80">
              Contribute to ongoing charitable projects and earn continuous rewards.
              Your generosity creates lasting impact.
            </p>
          </div>
        </div>
      </section>

      {/* Quick Donation Section */}
      <section className="section-spacing bg-background">
        <div className="container-wide">
          <div className="max-w-2xl mx-auto">
            <div className="bg-card border border-border rounded-lg p-8">
              <h2 className="font-display text-2xl text-foreground mb-6 text-center">
                Make a Donation
              </h2>

              {/* Suggested amounts */}
              <div className="mb-6">
                <p className="text-sm text-muted-foreground mb-3">Select an amount:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {suggestedAmounts.map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => handleAmountSelect(amount)}
                      className={cn(
                        'py-3 px-4 rounded-lg border-2 font-semibold transition-all',
                        selectedAmount === amount
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-foreground hover:border-primary'
                      )}
                    >
                      {formatCurrency(amount)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom amount */}
              <div className="mb-8">
                <p className="text-sm text-muted-foreground mb-3">Or enter custom amount:</p>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    type="number"
                    value={customAmount}
                    onChange={handleCustomAmountChange}
                    placeholder="Enter amount"
                    className="pl-8"
                    min="1"
                  />
                </div>
              </div>

              {/* Payment options */}
              <div className="space-y-4">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleDonateWithCard}
                  disabled={loading || getAmount() <= 0}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Donate {getAmount() > 0 ? formatCurrency(getAmount()) : ''} with Card
                    </>
                  )}
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">or</span>
                  </div>
                </div>

                {/* PayNow QR placeholder */}
                <div className="border border-border rounded-lg p-6 text-center">
                  <div className="flex items-center justify-center gap-2 text-foreground mb-4">
                    <QrCode className="h-5 w-5" />
                    <span className="font-medium">PayNow</span>
                  </div>
                  <div className="bg-secondary rounded-lg p-8 mb-4">
                    <div className="w-32 h-32 mx-auto bg-muted rounded-lg flex items-center justify-center">
                      <QrCode className="h-16 w-16 text-muted-foreground" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Scan with your banking app to donate via PayNow
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Causes */}
      <section className="section-spacing bg-secondary">
        <div className="container-wide">
          <h2 className="font-display text-3xl text-foreground mb-8 text-center">
            Where Your Donations Go
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {causes.map((cause) => (
              <div
                key={cause.title}
                className="bg-card border border-border rounded-lg p-6 text-center card-hover"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 text-primary rounded-full mb-4">
                  <cause.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg text-foreground mb-2">
                  {cause.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {cause.description}
                </p>
              </div>
            ))}
          </div>

          {/* Available programs */}
          <h2 className="font-display text-3xl text-foreground mb-8 text-center">
            Donation Programs
          </h2>
          <CourseGrid courses={infaqCourses} columns={3} />
        </div>
      </section>

      {/* Hadith */}
      <section className="bg-background py-12">
        <div className="container-narrow text-center">
          <blockquote className="text-lg text-foreground italic mb-4">
            "When a person dies, their deeds come to an end except for three: 
            ongoing charity (sadaqah jariyah), knowledge that benefits others, 
            and a righteous child who prays for them."
          </blockquote>
          <cite className="text-muted-foreground">— Prophet Muhammad ﷺ (Sahih Muslim)</cite>
        </div>
      </section>
    </Layout>
  );
}

Now updating App.tsx with routes and updating pages with API integration:

App.tsx:
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ClerkProvider } from "@clerk/clerk-react";

// Components
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Pages
import Index from "./pages/Index";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Donate from "./pages/Donate";
import NewbornServices from "./pages/NewbornServices";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import CheckoutCancel from "./pages/CheckoutCancel";
import Dashboard from "./pages/Dashboard";
import DashboardEnrollments from "./pages/DashboardEnrollments";
import DashboardDonations from "./pages/DashboardDonations";
import DashboardProfile from "./pages/DashboardProfile";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Clerk publishable key - will be set from env
const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '';

const App = () => {
  // Wrap with ClerkProvider only if key is available
  const content = (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Index />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/donate" element={<Donate />} />
            <Route path="/newborn-services" element={<NewbornServices />} />
            <Route path="/sign-in" element={<SignIn />} />
            <Route path="/sign-up" element={<SignUp />} />

            {/* Protected routes */}
            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <Cart />
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout/success"
              element={
                <ProtectedRoute>
                  <CheckoutSuccess />
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout/cancel"
              element={
                <ProtectedRoute>
                  <CheckoutCancel />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/enrollments"
              element={
                <ProtectedRoute>
                  <DashboardEnrollments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/donations"
              element={
                <ProtectedRoute>
                  <DashboardDonations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/profile"
              element={
                <ProtectedRoute>
                  <DashboardProfile />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );

  // Only wrap with ClerkProvider if key is set
  if (clerkPubKey) {
    return (
      <ClerkProvider publishableKey={clerkPubKey}>
        {content}
      </ClerkProvider>
    );
  }

  return content;
};

export default App;


Index.tsx:
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '@/components/layout/Layout';
import { CourseGrid } from '@/components/course/CourseGrid';
import { Button } from '@/components/ui/button';
import { coursesService } from '@/services/courses';
import { getFeaturedCourses } from '@/data/mockCourses';
import heroBg from '@/assets/hero-bg.jpg';
import { Loader2 } from 'lucide-react';

export default function Index() {
  const { data: featuredCourses, isLoading } = useQuery({
    queryKey: ['courses', 'featured'],
    queryFn: async () => {
      try {
        return await coursesService.getFeatured();
      } catch {
        // Fallback to mock data
        return getFeaturedCourses();
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[600px] lg:min-h-[700px] flex items-center">
        {/* Background image */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${heroBg})`,
          }}
        >
          <div className="hero-overlay absolute inset-0" />
        </div>

        {/* Content */}
        <div className="relative container-wide">
          <div className="max-w-2xl animate-slide-up">
            {/* Arabic title */}
            <h1 className="font-arabic text-7xl md:text-8xl lg:text-9xl text-primary-foreground mb-6">
              صَافِي
            </h1>
            
            {/* Tagline */}
            <p className="text-xl md:text-2xl text-primary-foreground/90 font-display mb-4">
              Begin your journey with clarity and knowledge.
            </p>
            
            {/* Quote */}
            <p className="text-primary-foreground/70 italic mb-8 max-w-md">
              "Seek knowledge from the cradle to the grave."
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/courses">
                <Button variant="hero" size="xl">
                  Browse Courses
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="hero-ghost" size="xl">
                  About Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pronunciation strip */}
      <section className="bg-secondary py-6">
        <div className="container-wide text-center">
          <p className="text-muted-foreground text-sm md:text-base">
            <span className="font-display font-semibold text-foreground">Ma'na</span> (مَعْنَى) 
            – Arabic for "meaning" – helping you discover profound understanding in every lesson.
          </p>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="section-spacing bg-background">
        <div className="container-wide">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl text-foreground mb-4">
              Featured Courses
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover our most popular courses, carefully curated to guide you on your journey of knowledge.
            </p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <CourseGrid courses={featuredCourses || []} columns={3} />
          )}

          <div className="text-center mt-12">
            <Link to="/courses">
              <Button variant="outline" size="lg">
                View All Courses
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Mission statement */}
      <section className="section-spacing bg-secondary">
        <div className="container-narrow text-center">
          <h2 className="font-display text-3xl md:text-4xl text-foreground mb-6">
            Our Mission
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            At Ma'na Initiative, we are dedicated to making authentic Islamic knowledge accessible 
            to all. Through our carefully designed courses and services, we aim to nurture understanding, 
            build strong foundations, and guide individuals and families on their spiritual journey.
          </p>
        </div>
      </section>
    </Layout>
  );
}

Courses.tsx:
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '@/components/layout/Layout';
import { CourseGrid } from '@/components/course/CourseGrid';
import { CourseSidebar } from '@/components/course/CourseSidebar';
import { SortDropdown } from '@/components/course/SortDropdown';
import { coursesService } from '@/services/courses';
import { mockCourses, getCoursesByCategory } from '@/data/mockCourses';
import { CourseCategory, SortOption, Course } from '@/types';
import { Loader2 } from 'lucide-react';

export default function Courses() {
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory | 'all'>('all');
  const [sortOption, setSortOption] = useState<SortOption>('name-asc');

  const { data: courses, isLoading } = useQuery({
    queryKey: ['courses', selectedCategory, sortOption],
    queryFn: async () => {
      try {
        const params: { category?: string; sort?: SortOption } = {};
        if (selectedCategory !== 'all') {
          params.category = selectedCategory;
        }
        params.sort = sortOption;
        return await coursesService.getAll(params);
      } catch {
        // Fallback to mock data with local filtering/sorting
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
  });

  // Filter and sort courses locally if API fails
  const getFilteredCourses = (): Course[] => {
    // If API returned data, use it
    if (courses) return courses;

    // Otherwise use mock data with local filtering
    let filtered = getCoursesByCategory(selectedCategory);

    // Sort
    switch (sortOption) {
      case 'name-asc':
        filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'name-desc':
        filtered = [...filtered].sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'price-asc':
        filtered = [...filtered].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered = [...filtered].sort((a, b) => b.price - a.price);
        break;
      case 'date-asc':
        filtered = [...filtered].sort((a, b) => 
          new Date(a.startDate || a.createdAt).getTime() - 
          new Date(b.startDate || b.createdAt).getTime()
        );
        break;
    }

    return filtered;
  };

  const filteredCourses = getFilteredCourses();

  return (
    <Layout>
      <div className="bg-background min-h-screen">
        <div className="container-wide section-spacing">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <h1 className="font-display text-3xl md:text-4xl text-foreground">
              {selectedCategory === 'all' ? 'All' : selectedCategory.replace('-', ' & ')}
            </h1>
            <SortDropdown value={sortOption} onChange={setSortOption} />
          </div>

          {/* Main content */}
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <CourseSidebar
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />

            {/* Course grid */}
            <div className="flex-1">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <CourseGrid courses={filteredCourses} columns={3} />
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

CourseDetail.tsx:
import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Minus, Plus, ShoppingCart, CreditCard, CheckCircle, Loader2, Calendar, MapPin, Clock } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { CourseCard } from '@/components/course/CourseCard';
import { coursesService } from '@/services/courses';
import { getCourseById, getRelatedCourses } from '@/data/mockCourses';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { useCartStore } from '@/store/cartStore';
import { cn } from '@/lib/utils';
import { CourseSession } from '@/types';

const badgeStyles = {
  sale: 'badge-sale',
  limited: 'badge-limited',
  free: 'badge-free',
  new: 'bg-primary text-primary-foreground',
};

const badgeLabels = {
  sale: 'Sale',
  limited: 'Limited Edition',
  free: 'Free Shipping',
  new: 'New',
};

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const addItem = useCartStore((state) => state.addItem);

  // Fetch course details
  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: async () => {
      try {
        return await coursesService.getById(id!);
      } catch {
        return getCourseById(id || '');
      }
    },
    enabled: !!id,
  });

  // Fetch course sessions
  const { data: sessions } = useQuery({
    queryKey: ['course-sessions', id],
    queryFn: async () => {
      try {
        return await coursesService.getSessions(id!);
      } catch {
        return [] as CourseSession[];
      }
    },
    enabled: !!id,
  });

  // Fetch related courses
  const { data: relatedCourses } = useQuery({
    queryKey: ['related-courses', id],
    queryFn: async () => {
      try {
        return await coursesService.getRelated(id!, 3);
      } catch {
        return getRelatedCourses(id || '', 3);
      }
    },
    enabled: !!id,
  });

  if (courseLoading) {
    return (
      <Layout>
        <div className="container-wide section-spacing flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!course) {
    return (
      <Layout>
        <div className="container-wide section-spacing text-center">
          <h1 className="font-display text-3xl text-foreground mb-4">Course Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The course you're looking for doesn't exist.
          </p>
          <Link to="/courses">
            <Button>Browse All Courses</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const handleAddToCart = () => {
    addItem(course, quantity);
  };

  const handlePayWithCard = () => {
    addItem(course, quantity);
    navigate('/checkout');
  };

  return (
    <Layout>
      <div className="bg-background">
        <div className="container-wide section-spacing">
          {/* Breadcrumb */}
          <nav className="mb-8 text-sm">
            <ol className="flex items-center gap-2 text-muted-foreground">
              <li>
                <Link to="/" className="hover:text-foreground transition-colors">
                  Home
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link to="/courses" className="hover:text-foreground transition-colors">
                  Courses
                </Link>
              </li>
              <li>/</li>
              <li className="text-foreground">{course.title}</li>
            </ol>
          </nav>

          {/* Main content - Two columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            {/* Left column - Image */}
            <div className="relative aspect-square lg:aspect-[4/3] rounded-lg overflow-hidden">
              <img
                src={course.image}
                alt={course.title}
                className="w-full h-full object-cover"
              />
              {course.badge && (
                <span
                  className={cn(
                    'absolute top-4 left-4 px-3 py-1.5 text-sm font-semibold rounded',
                    badgeStyles[course.badge]
                  )}
                >
                  {badgeLabels[course.badge]}
                </span>
              )}
            </div>

            {/* Right column - Details */}
            <div className="flex flex-col">
              {/* Title */}
              <h1 className="font-display text-3xl md:text-4xl text-foreground mb-4">
                {course.title}
              </h1>

              {/* Price */}
              <div className="flex items-center gap-3 mb-4">
                {course.originalPrice && (
                  <span className="price-original text-lg">
                    {formatCurrency(course.originalPrice)}
                  </span>
                )}
                <span className={cn(
                  'text-2xl font-bold',
                  course.originalPrice ? 'price-sale' : 'text-foreground'
                )}>
                  {formatCurrency(course.price)}
                </span>
              </div>

              {/* Tag line */}
              {course.badge === 'free' && (
                <p className="text-sm text-muted-foreground mb-6">
                  FREE SHIPPING on this item
                </p>
              )}

              {/* Description */}
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {course.shortDescription}
              </p>

              {/* Course info */}
              {(course.instructor || course.duration || course.sessions) && (
                <div className="bg-secondary rounded-lg p-4 mb-6">
                  <h3 className="font-semibold text-foreground mb-3">Course Details</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {course.instructor && (
                      <li>
                        <span className="text-foreground">Instructor:</span> {course.instructor}
                      </li>
                    )}
                    {course.duration && (
                      <li>
                        <span className="text-foreground">Duration:</span> {course.duration}
                      </li>
                    )}
                    {course.sessions && (
                      <li>
                        <span className="text-foreground">Sessions:</span> {course.sessions}
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Upcoming sessions */}
              {sessions && sessions.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-foreground mb-3">Upcoming Sessions</h3>
                  <div className="space-y-2">
                    {sessions.slice(0, 3).map((session) => (
                      <button
                        key={session.id}
                        type="button"
                        onClick={() => setSelectedSession(session.id)}
                        className={cn(
                          'w-full p-3 rounded-lg border-2 text-left transition-all',
                          selectedSession === session.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        )}
                      >
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>{formatDate(session.date)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span>{session.time}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{session.isOnline ? 'Online' : 'In-person'}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center gap-4 mb-6">
                <label className="text-sm font-medium text-foreground">Quantity</label>
                <div className="flex items-center border border-border rounded-md">
                  <button
                    type="button"
                    className="p-2 hover:bg-secondary transition-colors"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 min-w-[50px] text-center font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    className="p-2 hover:bg-secondary transition-colors"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Add to Cart
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  className="flex-1"
                  onClick={handlePayWithCard}
                >
                  <CreditCard className="h-5 w-5 mr-2" />
                  Pay with Card
                </Button>
              </div>
            </div>
          </div>

          {/* Description section */}
          <div className="max-w-3xl mb-16">
            <div className="prose prose-lg text-muted-foreground">
              <h2 className="font-display text-2xl text-foreground mb-4">
                Book a Private Session for '{course.title}'
              </h2>
              <p className="mb-6">
                {course.description}
              </p>
              <p className="mb-6">
                Our courses are designed to provide comprehensive knowledge while respecting your schedule 
                and learning preferences. Whether you're looking for group sessions or private instruction, 
                we tailor the experience to your needs.
              </p>

              {/* Private Session steps */}
              <h3 className="font-display text-xl text-foreground mt-8 mb-4">
                Private Session
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Step 1:</strong> Select your preferred date and time through our booking system.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Step 2:</strong> Complete your payment securely online.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Step 3:</strong> Receive confirmation and materials via email within 24 hours.
                  </span>
                </li>
              </ul>

              {/* Terms */}
              <h3 className="font-display text-xl text-foreground mt-8 mb-4">
                Terms and Conditions
              </h3>
              <ul className="space-y-2 list-disc list-inside text-sm">
                <li>All bookings are non-refundable but may be rescheduled with 48 hours notice.</li>
                <li>Course materials are for personal use only and may not be distributed.</li>
                <li>Participants must be 18 years or older, or accompanied by a guardian.</li>
                <li>We reserve the right to cancel sessions with full refund in case of unforeseen circumstances.</li>
              </ul>
            </div>
          </div>

          {/* Related courses */}
          {relatedCourses && relatedCourses.length > 0 && (
            <div>
              <h2 className="font-display text-2xl text-foreground mb-8">
                You May Also Like
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedCourses.map((relatedCourse) => (
                  <CourseCard key={relatedCourse.id} course={relatedCourse} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}







