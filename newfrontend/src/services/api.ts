import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

// API base URL from environment
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Store to hold getToken function from Clerk
let getTokenFunction: (() => Promise<string | null>) | null = null;

// Function to set the token getter (called from App or components)
export const setAuthTokenGetter = (getToken: () => Promise<string | null>) => {
  getTokenFunction = getToken;
};

// Request interceptor for Clerk auth token
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Get token from Clerk if available
    if (getTokenFunction) {
      try {
        const token = await getTokenFunction();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.error('Error getting auth token:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle common errors
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Handle unauthorized
          console.error('Unauthorized - redirecting to login');
          break;
        case 403:
          console.error('Forbidden');
          break;
        case 404:
          console.error('Not found');
          break;
        case 500:
          console.error('Server error');
          break;
        default:
          console.error('API Error:', error.response.data);
      }
    }
    return Promise.reject(error);
  }
);

// API methods matching backend endpoints
export const coursesApi = {
  // GET /api/courses
  getAll: (params?: { category?: string; level?: string; is_published?: boolean }) =>
    api.get('/api/courses', { params }),

  // GET /api/courses/{id}
  getById: (id: string) => api.get(`/api/courses/${id}`),

  // GET /api/courses/{id}/sessions
  getSessions: (id: string) => api.get(`/api/courses/${id}/sessions`),
};

export const cartApi = {
  // GET /api/cart/items
  get: () => api.get('/api/cart/items'),

  // POST /api/cart/items
  add: (course_id: string) =>
    api.post('/api/cart/items', { course_id }),

  // DELETE /api/cart/items/{id}
  remove: (cart_item_id: string) =>
    api.delete(`/api/cart/items/${cart_item_id}`),
};

export const enrollmentApi = {
  // GET /api/enrollments/me
  getMyEnrollments: () => api.get('/api/enrollments/me'),

  // GET /api/enrollments/{id}
  getById: (id: string) => api.get(`/api/enrollments/${id}`),

  // POST /api/enrollments/{id}/calendar
  downloadCalendar: (id: string) =>
    api.post(`/api/enrollments/${id}/calendar`, {}, { responseType: 'blob' }),
};

export const checkoutApi = {
  // POST /api/cart/checkout
  createSession: () => api.post('/api/cart/checkout'),
};

export const userApi = {
  // POST /api/user/profile
  getProfile: () => api.post('/api/user/profile'),
};

export const adminApi = {
  // DELETE /api/admin/courses/{id}
  deleteCourse: (courseId: string) => api.delete(`/api/admin/courses/${courseId}`),

  // GET /api/admin/courses/{id}
  getCourseById: (courseId: string) => api.get(`/api/admin/courses/${courseId}`),

  // PATCH /api/admin/courses/{id}
  updateCourse: (courseId: string, data: any) => api.patch(`/api/admin/courses/${courseId}`, data),
};

export default api;
