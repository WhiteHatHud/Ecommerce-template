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

// Cart types
export interface CartItem {
  course: Course;
  quantity: number;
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
  status: 'active' | 'completed' | 'pending';
  progress: number;
  enrolledAt: string;
  completedAt?: string;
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
